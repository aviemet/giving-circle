# == Schema Information
#
# Table name: interaction_config_templates
#
#  id                         :uuid             not null, primary key
#  config                     :jsonb            not null
#  member_ui                  :jsonb            not null
#  name                       :string           not null
#  slug                       :string           not null
#  created_at                 :datetime         not null
#  updated_at                 :datetime         not null
#  circle_id                  :uuid             not null
#  interaction_ui_template_id :uuid
#
# Indexes
#
#  idx_on_interaction_ui_template_id_fa86b6fe6b              (interaction_ui_template_id)
#  index_interaction_config_templates_on_circle_id           (circle_id)
#  index_interaction_config_templates_on_circle_id_and_slug  (circle_id,slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (circle_id => circles.id)
#  fk_rails_...  (interaction_ui_template_id => interaction_ui_templates.id)
#
class InteractionConfigTemplate < ApplicationRecord
  extend FriendlyId
  include InteractionMemberUiConfig

  friendly_id :name, use: [:slugged, :scoped], scope: :circle

  include PgSearchable

  pg_search_config(against: [:name, :slug, :config])

  resourcify

  belongs_to :circle
  belongs_to :interaction_ui_template, optional: true

  has_many :templates_interaction_config_templates, dependent: :delete_all
  has_many :templates, through: :templates_interaction_config_templates

  validates :name, presence: true
  validates :slug, presence: true, uniqueness: { scope: :circle_id }
  validates :config, presence: true
  validate :validate_config_structure

  scope :includes_associated, -> { includes([:circle, :interaction_ui_template]) }

  def should_generate_new_friendly_id?
    name_changed? || super
  end

  private

  def validate_config_structure
    Interactions::ConfigValidator.validate(self)
  end
end
