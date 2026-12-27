class Memberships::ShowSerializer < Memberships::PersistedSerializer
  include Owned

  has_many :members, serializer: Memberships::MemberSerializer
  has_many :pending_invitations, serializer: MembershipInvitationSerializer
end
