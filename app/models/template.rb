# == Schema Information
#
# Table name: templates
#
#  id         :uuid             not null, primary key
#  name       :string
#  settings   :jsonb            not null
#  slug       :string
#  version    :integer          default(0), not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  circle_id  :uuid             not null
#
# Indexes
#
#  index_templates_on_circle_id  (circle_id)
#  index_templates_on_slug       (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (circle_id => circles.id)
#
class Template < ApplicationRecord
  extend FriendlyId
  friendly_id :name, use: [:slugged, :history]

  include PgSearchable
  include SlideDeck
  include FinalistCountSetting
  pg_search_config(
    against: [:name, :settings, :slug, :slides],
  )

  resourcify

  before_update :regenerate_slug

  has_many_attached :images

  belongs_to :circle

  validates :name, presence: true

  has_many :presentations, dependent: :nullify

  has_many :templates_message_templates, dependent: :delete_all
  has_many :message_templates, through: :templates_message_templates

  has_many :templates_interaction_config_templates,
    -> { order(:order) },
    dependent: :delete_all,
    inverse_of: :template
  has_many :interaction_config_templates, through: :templates_interaction_config_templates

  scope :includes_associated, -> { includes([:slides, :message_templates]) }

  # Creates a presentation holding everything in this template.
  def create_presentation(name, theme)
    presentation = Presentation.new(theme:, name:, template: self)
    raise ActiveRecord::RecordInvalid, presentation unless presentation.save_with_template_contents

    presentation
  end

  # Interactions keep the order in which they are given.
  def replace_interaction_config_templates(config_templates)
    transaction do
      templates_interaction_config_templates.delete_all
      config_templates.uniq.each.with_index(1) do |interaction_config_template, order|
        templates_interaction_config_templates.create!(interaction_config_template:, order:)
      end
    end
    interaction_config_templates.reset
  end

  def settings=(value)
    super((settings || {}).merge(value.to_h.stringify_keys))
  end

  private

  def regenerate_slug
    return unless will_save_change_to_attribute?(:name)

    # Force slug regeneration
    self.slug = name.parameterize if name.present?
  end
end
