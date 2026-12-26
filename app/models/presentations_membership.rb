# == Schema Information
#
# Table name: presentations_memberships
#
#  id              :uuid             not null, primary key
#  funds_cents     :integer
#  funds_currency  :string           default("USD"), not null
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  membership_id   :uuid             not null
#  presentation_id :uuid             not null
#
# Indexes
#
#  index_presentations_memberships_on_membership_id    (membership_id)
#  index_presentations_memberships_on_presentation_id  (presentation_id)
#
# Foreign Keys
#
#  fk_rails_...  (membership_id => memberships.id)
#  fk_rails_...  (presentation_id => presentations.id)
#
class PresentationsMembership < ApplicationRecord
  belongs_to :presentation
  belongs_to :membership

  monetize :funds_cents, allow_nil: true

  before_destroy :keep_when_responses_exist, unless: :destroyed_by_association
  after_destroy :remove_interaction_memberships

  private

  def keep_when_responses_exist
    return unless Presentation::InteractionResponse.exists?(
      membership_id: membership_id,
      presentation_interaction_id: presentation.interactions.select(:id),
    )

    errors.add(:base, I18n.t("presentations.active.members.validations.has_responses"))
    throw :abort
  end

  def remove_interaction_memberships
    Presentation::InteractionMembership
      .where(membership_id: membership_id, presentation_interaction_id: presentation.interactions.select(:id))
      .destroy_all
  end
end
