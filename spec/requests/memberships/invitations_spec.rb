require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Memberships::Invitations", type: :request do
  include ActiveJob::TestHelper

  def sign_in_admin_of(circle)
    user = create(:user)
    user.confirm
    user.add_role(:admin, circle)
    sign_in user
    user
  end

  def invite(membership, person, email)
    perform_enqueued_jobs do
      post membership_invitations_path(membership.circle, membership), params: { invitation: { person_id: person.id, email: } }
    end
  end

  # Leaves out the confirmation emails of the accounts created by a test
  def invited_emails
    ActionMailer::Base.deliveries.select { |mail| mail.subject.include?("invited") }
  end

  def link_from(mail)
    mail.text_part.decoded[%r{https?://\S+/invitation\?token=\S+}]
  end

  it "emails a working link to the invited person" do
    membership = create(:membership)
    admin = sign_in_admin_of(membership.circle)

    invite(membership, membership.person, "Ana@example.com")

    expect(membership.invitations.sole).to have_attributes(email: "ana@example.com", invited_by: admin)
    mail = ActionMailer::Base.deliveries.last
    expect(mail.to).to eq(["ana@example.com"])
    expect(mail.subject).to include(membership.circle.name)
    sign_out admin
    get link_from(mail)
    expect(inertia.props[:status]).to eq("new_account")
  end

  it "replaces the invitation and its link when sent again" do
    membership = create(:membership)
    sign_in_admin_of(membership.circle)
    invite(membership, membership.person, "ana@example.com")
    old_link = link_from(ActionMailer::Base.deliveries.last)

    invite(membership, membership.person, "ana@example.com")

    expect(membership.invitations.count).to eq(1)
    get old_link
    expect(inertia.props[:status]).to eq("invalid")
  end

  it "sends nothing for an invalid email" do
    membership = create(:membership)
    sign_in_admin_of(membership.circle)

    invite(membership, membership.person, "nope")

    expect(membership.invitations).to be_empty
    expect(invited_emails).to be_empty
    follow_redirect!
    expect(inertia.props[:errors]).to include(:email)
  end

  it "does not invite someone who has an account or is not on the membership" do
    membership = create(:membership, person: create(:user).person)
    sign_in_admin_of(membership.circle)

    invite(membership, membership.person, "ana@example.com")
    expect(flash[:alert]).to eq(I18n.t("invitations.errors.has_account"))
    invite(membership, create(:person), "ana@example.com")
    expect(response).to have_http_status(:not_found)

    expect(MembershipInvitation.count).to eq(0)
  end

  it "cancels an invitation" do
    invitation = create(:membership_invitation)
    sign_in_admin_of(invitation.circle)

    delete membership_invitation_path(invitation.circle, invitation.membership, invitation)

    expect(MembershipInvitation.count).to eq(0)
  end

  it "is refused to admins of other circles" do
    invitation = create(:membership_invitation)
    membership = invitation.membership
    membership.others << create(:person)
    sign_in_admin_of(create(:circle))

    invite(membership, membership.others.first, "ana@example.com")
    delete membership_invitation_path(membership.circle, membership, invitation)

    expect(MembershipInvitation.all).to contain_exactly(invitation)
    expect(invited_emails).to be_empty
  end

  it "is cancelled when the person is removed from the membership" do
    membership = create(:membership)
    membership.others << create(:person)
    create(:membership_invitation, membership:, person: membership.others.first)
    sign_in_admin_of(membership.circle)

    patch membership_path(membership.circle, membership), as: :json, params: { membership: { others: [] } }

    expect(membership.reload.others).to be_empty
    expect(MembershipInvitation.count).to eq(0)
  end
end
