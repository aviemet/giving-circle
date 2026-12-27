# Invites one person on a membership to join with an account that has the invited email.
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
class MembershipInvitation < ApplicationRecord
  EXPIRES_IN = 14.days

  belongs_to :membership
  belongs_to :person
  belongs_to :invited_by, class_name: "User", optional: true

  delegate :circle, to: :membership

  normalizes :email, with: ->(email) { email.strip.downcase }

  validates :email, presence: true, format: { with: Devise.email_regexp, allow_blank: true }
  validates :sent_at, presence: true
  validates :person_id, uniqueness: { scope: :membership_id }

  scope :pending, -> { where(accepted_at: nil) }

  # A link stops working once the invitation is sent again, changed, accepted, or deleted.
  generates_token_for :accept, expires_in: EXPIRES_IN do
    [email, sent_at, accepted_at]
  end

  def expired?
    sent_at < EXPIRES_IN.ago
  end
end
