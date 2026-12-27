# == Schema Information
#
# Table name: presentation_interaction_responses
#
#  id                          :uuid             not null, primary key
#  response_data               :jsonb            not null
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#  membership_id               :uuid             not null
#  presentation_interaction_id :uuid             not null
#  submission_id               :uuid
#
# Indexes
#
#  idx_on_presentation_interaction_id_d5003055ab                 (presentation_interaction_id)
#  idx_pres_interaction_responses_on_interaction_and_membership  (presentation_interaction_id,membership_id)
#  idx_pres_interaction_responses_on_membership_and_submission   (membership_id,submission_id) UNIQUE
#  index_presentation_interaction_responses_on_membership_id     (membership_id)
#
# Foreign Keys
#
#  fk_rails_...  (membership_id => memberships.id)
#  fk_rails_...  (presentation_interaction_id => presentation_interactions.id)
#
class Presentation::InteractionResponse < ApplicationRecord
  include PgSearchable

  pg_search_config(
    against: [:response_data],
    associated_against: {
      presentation_interaction: [:name, :slug],
      membership: [],
    },
  )

  INTEGER_KEYS = %w[amount_cents rank].freeze

  resourcify
  belongs_to :presentation_interaction, class_name: "Presentation::Interaction"
  belongs_to :membership

  before_validation :store_integers_as_numbers

  validate :membership_belongs_to_presentation
  validate :validate_response_data_structure

  after_commit :schedule_presentation_values_refresh, on: [:create, :update, :destroy]

  scope :includes_associated, -> { includes([:presentation_interaction, :membership]) }

  private

  # Forms submit every value as text, but readers of response_data expect numbers.
  def store_integers_as_numbers
    self.response_data = with_integers(response_data)
  end

  def with_integers(value)
    case value
    when Array
      value.map { |item| with_integers(item) }
    when Hash
      value.to_h do |key, item|
        is_integer_text = INTEGER_KEYS.include?(key.to_s) && item.to_s.match?(/\A-?\d+\z/)
        [key, is_integer_text ? item.to_i : with_integers(item)]
      end
    else
      value
    end
  end

  def membership_belongs_to_presentation
    presentation = presentation_interaction&.presentation
    return if presentation.blank? || membership.blank?
    return if presentation.presentations_memberships.exists?(membership_id: membership_id)

    errors.add(:membership, I18n.t("presentations.interaction_responses.validations.membership_belongs_to_presentation"))
  end

  def validate_response_data_structure
    Interactions::ResponseDataValidator.validate(self)
  end

  def schedule_presentation_values_refresh
    presentation = presentation_interaction&.presentation
    return unless presentation

    PresentationValues::Cache.schedule_refresh(presentation.id)
  end
end
