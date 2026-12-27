# == Schema Information
#
# Table name: templates_interaction_config_templates
#
#  id                             :uuid             not null, primary key
#  order                          :integer          not null
#  created_at                     :datetime         not null
#  updated_at                     :datetime         not null
#  interaction_config_template_id :uuid             not null
#  template_id                    :uuid             not null
#
# Indexes
#
#  index_templates_interaction_config_templates_on_config       (interaction_config_template_id)
#  index_templates_interaction_config_templates_on_template_id  (template_id)
#  index_templates_interaction_config_templates_uniqueness      (template_id,interaction_config_template_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (interaction_config_template_id => interaction_config_templates.id)
#  fk_rails_...  (template_id => templates.id)
#
class TemplatesInteractionConfigTemplate < ApplicationRecord
  belongs_to :template
  belongs_to :interaction_config_template

  validates :interaction_config_template_id, uniqueness: { scope: :template_id }
  validates :order, presence: true
end
