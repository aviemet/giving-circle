require "rails_helper"
require_relative "../support/devise"

RSpec.describe "Accepting an invitation", type: :request do
  def token_for(invitation)
    invitation.generate_token_for(:accept)
  end

  def confirmed_user(**attributes)
    create(:user, confirmed_at: Time.current, **attributes)
  end

  def accept(token, password: nil)
    patch invitation_path, params: { token:, user: { password: }.compact }.compact_blank
  end

  def visitor_status(token)
    get invitation_path(token:)
    inertia.props[:status]
  end

  it "creates a confirmed account for the invited person" do
    invitation = create(:membership_invitation, email: "ana@example.com")
    token = token_for(invitation)
    expect(visitor_status(token)).to eq("new_account")

    accept(token, password: "Complex1!")

    expect(response).to redirect_to(about_circle_path(invitation.circle))
    user = User.find_by!(email: "ana@example.com")
    expect(user).to have_attributes(person: invitation.person, confirmed?: true)
    expect(controller.current_user).to eq(user)
    expect(user.roles).to be_empty
    expect(invitation.reload.accepted_at).to be_present
  end

  it "explains what is wrong with a password and leaves the invitation open" do
    invitation = create(:membership_invitation)
    token = token_for(invitation)

    ["abc", nil].each do |password|
      accept(token, password:)
      follow_redirect!
      expect(inertia.props[:errors]).to include(:password)
    end

    expect(User.exists?(email: invitation.email)).to be(false)
    expect(visitor_status(token)).to eq("new_account")
  end

  it "asks someone with an account to sign in, then brings them back" do
    invitation = create(:membership_invitation)
    user = confirmed_user(email: invitation.email, password: "Complex1!")
    token = token_for(invitation)

    expect(visitor_status(token)).to eq("sign_in")
    accept(token, password: "Another1!")
    expect(invitation.reload.accepted_at).to be_nil

    post user_session_path, params: { user: { email: user.email, password: "Complex1!" } }
    expect(response).to redirect_to(invitation_path(token:))
    expect(visitor_status(token)).to eq("accept")
  end

  it "links the invited person to an account that has none" do
    invitation = create(:membership_invitation)
    user = confirmed_user(email: invitation.email, person: nil)
    sign_in user

    accept(token_for(invitation))

    expect(user.reload.person).to eq(invitation.person)
  end

  it "puts a member of another circle in the place of the entered person" do
    user = confirmed_user
    other_membership = create(:membership, person: user.person)
    primary = create(:membership_invitation, email: user.email)
    shared = create(:membership)
    shared.others << create(:person)
    additional = create(:membership_invitation, membership: shared, person: shared.others.first, email: user.email)
    placeholders = [primary.person_id, additional.person_id]
    sign_in user

    [primary, additional].each { |invitation| accept(token_for(invitation)) }

    expect(primary.membership.reload.person).to eq(user.person)
    expect(shared.reload.others).to contain_exactly(user.person)
    expect(other_membership.reload.person).to eq(user.person)
    expect(Person.where(id: placeholders)).to be_empty
    expect([primary, additional].map { |invitation| invitation.reload.accepted_at }).to all(be_present)
  end

  it "does not add someone to a membership twice" do
    user = confirmed_user
    membership = create(:membership, person: user.person)
    membership.others << create(:person)
    invitation = create(:membership_invitation, membership:, person: membership.others.first, email: user.email)
    sign_in user

    accept(token_for(invitation))

    follow_redirect!
    expect(inertia.props[:errors]).to include(base: I18n.t("invitations.errors.already_member"))
    expect(invitation.reload.accepted_at).to be_nil
  end

  it "is refused to an account with a different email" do
    invitation = create(:membership_invitation)
    user = confirmed_user
    sign_in user
    token = token_for(invitation)

    expect(visitor_status(token)).to eq("wrong_account")
    accept(token)

    expect(invitation.reload.accepted_at).to be_nil
    expect(invitation.membership.reload.person).not_to eq(user.person)
  end

  it "says nothing about invitations whose link does not work" do
    invitation = create(:membership_invitation)
    token = token_for(invitation)
    accept(token, password: "Complex1!")
    cancelled = create(:membership_invitation)
    cancelled_token = token_for(cancelled)
    cancelled.destroy!

    [token, cancelled_token, "made-up", nil].each do |broken_token|
      get invitation_path(token: broken_token)
      expect(inertia.props).to include(status: "invalid", email: nil, circle_name: nil)
    end
    expect { accept(token, password: "Complex1!") }.not_to change(User, :count)
  end
end
