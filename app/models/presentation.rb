# == Schema Information
#
# Table name: presentations
#
#  id                    :uuid             not null, primary key
#  active                :boolean          default(FALSE), not null
#  element_controls      :jsonb            not null
#  funding_goal_cents    :integer
#  funding_goal_currency :string           default("USD"), not null
#  name                  :string           not null
#  settings              :jsonb
#  slug                  :string
#  template_synced_at    :datetime
#  template_version      :integer
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  active_slide_id       :uuid
#  template_id           :uuid
#  theme_id              :uuid             not null
#
# Indexes
#
#  index_presentations_on_active_slide_id  (active_slide_id)
#  index_presentations_on_slug             (slug) UNIQUE
#  index_presentations_on_template_id      (template_id)
#  index_presentations_on_theme_id         (theme_id)
#
# Foreign Keys
#
#  fk_rails_...  (active_slide_id => slides.id)
#  fk_rails_...  (template_id => templates.id)
#  fk_rails_...  (theme_id => themes.id)
#
class Presentation < ApplicationRecord
  extend FriendlyId

  friendly_id :name, use: [:slugged, :history]

  include PgSearchable
  include SlideDeck
  include FinalistCountSetting
  include FundingGoal

  pg_search_config(
    against: [:name, :template],
  )

  resourcify

  validates :name, presence: true
  validate :template_must_belong_to_circle, if: :template_id_changed?
  validate :funding_goal_is_locked_while_live, on: :update, if: :funding_goal_cents_changed?

  belongs_to :theme, optional: false
  delegate :circle, to: :theme, allow_nil: true

  has_many :presentations_orgs, dependent: :destroy
  has_many :orgs, -> {
    select(FundingGoal.org_columns(PresentationsOrg, :presentation))
      .extending {
        def count(args = :all)
          except(:select).calculate(:count, args)
        end
      }
  }, through: :presentations_orgs

  # Only changes the amounts of orgs already in the presentation.
  accepts_nested_attributes_for :presentations_orgs, reject_if: ->(attributes) { attributes["id"].blank? }

  has_many :presentations_memberships, dependent: :destroy
  has_many :memberships, through: :presentations_memberships
  has_many :members, through: :memberships, source: :people

  has_many :people, through: :memberships

  has_many :presentations_elements, dependent: :destroy
  has_many :elements, through: :presentations_elements, dependent: :nullify

  has_many :interactions, class_name: "Presentation::Interaction", dependent: :destroy
  has_many :messages, class_name: "Presentation::Message", dependent: :destroy

  belongs_to :active_slide, class_name: "Slide", optional: true

  belongs_to :template, optional: true

  before_create :copy_funding_goal_from_theme
  after_create :sync_orgs_from_theme
  after_create :add_circle_memberships

  scope :includes_associated, -> { includes([:theme, :memberships, :presentations_orgs, :slides, :template]) }

  def activate
    self.update(active: true)
  end

  def deactivate
    transaction do
      interactions.accepting_responses.find_each(&:close_responses!)
      update!(active: false)
    end
  end

  # Changes whenever a slide is added, removed, moved, or edited.
  def deck_version
    Digest::SHA256.hexdigest(slides.map { |slide| "#{slide.id}:#{slide.updated_at.to_f}" }.join(","))
  end

  def add_memberships(new_memberships)
    existing_ids = presentations_memberships.pluck(:membership_id)

    transaction do
      new_memberships.reject { |membership| existing_ids.include?(membership.id) }.each do |membership|
        presentations_memberships.create!(membership: membership, funds: membership.funds)
      end
      interactions.find_each(&:sync_interaction_memberships!)
    end
  end

  def accepting_interaction
    interactions.accepting_responses.first
  end

  def membership_for_user(user)
    return if user.blank? || user.person_id.blank?

    memberships
      .left_outer_joins(:memberships_people)
      .where(
        "memberships.person_id = :person_id OR memberships_people.person_id = :person_id",
        person_id: user.person_id,
      )
      .distinct
      .first
  end

  def available_funds_for(membership)
    return if membership.blank?

    presentations_memberships.find_by(membership_id: membership.id)&.funds
  end

  # Saves a new presentation together with the contents of its template, or nothing at all.
  def save_with_template_contents
    transaction do
      raise ActiveRecord::Rollback unless save

      copy_template_contents if template
      true
    end || false
  end

  # Marks everything now in the template as seen, whether or not it was copied.
  def mark_template_synced!
    update!(template_version: template.reload.version, template_synced_at: Time.current)
  end

  def merge_element_control!(slide_id:, element_id:, element_type:, control:, value:)
    controls = element_controls.deep_dup
    controls[slide_id] ||= {}
    controls[slide_id][element_id] ||= {}
    controls[slide_id][element_id][element_type] ||= {}
    controls[slide_id][element_id][element_type][control] = value
    update!(element_controls: controls)
  end

  def settings
    Presentation::Settings.new(self)
  end

  def settings=(value)
    merged = data_settings.merge(value.to_h.stringify_keys)
    write_attribute(:settings, merged)
  end

  private

  def data_settings
    raw = self[:settings]
    raw.is_a?(Hash) ? raw.stringify_keys : {}
  end

  def template_must_belong_to_circle
    return if template.nil? || circle.nil? || template.circle_id == circle.id

    errors.add(:template_id, :invalid)
  end

  def copy_template_contents
    self.settings = template.settings.slice(*Presentation::Settings::TEMPLATE_KEYS).merge(data_settings)
    template.slides.each do |slide|
      copy_slide(slide, source_slide: slide, source_digest: slide.content_digest)
    end
    template.interaction_config_templates.each do |config_template|
      Presentation::Interaction.copy_from_template!(presentation: self, config_template:)
    end
    template.message_templates.each do |message_template|
      Presentation::Message.copy_from_template!(presentation: self, message_template:)
    end
    mark_template_synced!
  end

  def funding_goal_is_locked_while_live
    errors.add(:funding_goal, I18n.t("presentations.validations.amounts_locked")) if active?
  end

  # A presentation starts with the theme's amounts. Changing the theme later does not affect it.
  def copy_funding_goal_from_theme
    self.funding_goal ||= theme.funding_goal
  end

  def sync_orgs_from_theme
    return unless theme.present? && orgs.empty?

    orgs << theme.orgs
  end

  def add_circle_memberships
    return if circle.blank?

    add_memberships(circle.memberships.where(active: true))
  end
end
