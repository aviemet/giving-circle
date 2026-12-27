# == Schema Information
#
# Table name: membership_invitations
#
#  id            :uuid             not null, primary key
#  accepted_at   :datetime
#  email         :string           not null
#  sent_at       :datetime         not null
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  invited_by_id :uuid
#  membership_id :uuid             not null
#  person_id     :uuid             not null
#
# Indexes
#
#  index_membership_invitations_on_invited_by_id                (invited_by_id)
#  index_membership_invitations_on_membership_id_and_person_id  (membership_id,person_id) UNIQUE
#  index_membership_invitations_on_person_id                    (person_id)
#
# Foreign Keys
#
#  fk_rails_...  (invited_by_id => users.id) ON DELETE => nullify
#  fk_rails_...  (membership_id => memberships.id)
#  fk_rails_...  (person_id => people.id)
#
class MembershipInvitationSerializer < ApplicationSerializer
  object_as :membership_invitation

  attributes(
    :id,
    :person_id,
    :email,
    expired?: { as: :expired, type: :boolean },
  )
end
