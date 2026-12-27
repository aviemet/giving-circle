require "rails_helper"

RSpec.describe MembershipInvitation do
  include ActiveSupport::Testing::TimeHelpers

  def find_by_link(token)
    described_class.find_by_token_for(:accept, token)
  end

  it "requires a valid email and stores it in lower case" do
    expect(build(:membership_invitation, email: "nope")).not_to be_valid
    expect(create(:membership_invitation, email: " Ana@Example.com ").email).to eq("ana@example.com")
  end

  it "finds the invitation from its link until it expires" do
    invitation = create(:membership_invitation)
    token = invitation.generate_token_for(:accept)

    expect(find_by_link(token)).to eq(invitation)
    travel_to(15.days.from_now) do
      expect(find_by_link(token)).to be_nil
      expect(invitation).to be_expired
    end
  end

  it "stops an old link from working after a change" do
    { sent_at: 1.minute.from_now, email: "new@example.com", accepted_at: Time.current }.each do |attribute, value|
      invitation = create(:membership_invitation)
      token = invitation.generate_token_for(:accept)
      invitation.update!(attribute => value)

      expect(find_by_link(token)).to be_nil
    end
  end
end
