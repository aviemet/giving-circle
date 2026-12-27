require "rails_helper"
require_relative "../support/devise"

# Members' names and funds may only reach that member and the admins of their circle.
RSpec.describe "Member privacy", type: :request do
  def create_private_member(circle)
    create(:membership, circle:, name: "Private Member", funds_cents: 987_654)
  end

  def sign_in_with_role(role = nil, resource = nil)
    user = create(:user)
    user.confirm
    user.add_role(role, resource) if role
    sign_in user
    user
  end

  def expect_no_member_data
    expect(response.body).not_to include("Private Member")
    expect(response.body).not_to include("987654")
    expect(response.body).not_to include("9876.54")
  end

  describe "the public circle about page" do
    it "sends the circle without its members, themes, or settings" do
      circle = create(:circle, name: "Open Circle")
      create(:theme, circle:, name: "Unannounced Theme")
      create_private_member(circle)

      get about_circle_path(circle)

      expect(response).to be_successful
      expect(response.body).to include("Open Circle")
      expect(response.body).not_to include("Unannounced Theme")
      expect_no_member_data
    end
  end

  describe "a member's page" do
    it "sends their email and invitation to admins of the circle only" do
      circle = create(:circle)
      membership = create_private_member(circle)
      membership.others << create(:user, email: "joined@example.com").person
      create(:membership_invitation, membership:, email: "invited@example.com")

      sign_in_with_role(:admin, circle)
      get membership_path(circle, membership)
      expect(response.body).to include("joined@example.com", "invited@example.com")

      [[:admin, create(:circle)], [:editor, circle], [nil, nil]].each do |role, resource|
        sign_in_with_role(role, resource)
        get membership_path(circle, membership)
        expect(response).not_to be_successful
        expect(response.body).not_to include("joined@example.com")
        expect(response.body).not_to include("invited@example.com")
        expect_no_member_data
      end
    end
  end

  describe "the pages a member can open" do
    it "leave out other members, drafts, and presentations that are not live" do
      circle = create(:circle)
      other_member = create_private_member(circle)
      theme = create(:theme, circle:, status: :current, name: "Open Theme")
      create(:theme, circle:, status: :draft, name: "Unannounced Theme")
      user = sign_in_with_role
      membership = create(:membership, circle:, person: user.person, funds_cents: 123_456)
      create(:presentation, theme:, name: "Quiet Rehearsal")
      live = create(:presentation, theme:, name: "Live Vote", active: true)
      create(:presentation, theme:, name: "Someone Else's Vote", active: true).presentations_memberships.find_by!(membership:).destroy!

      [circles_path, circle_path(circle), theme_path(circle, theme)].each do |path|
        get path

        expect(response).to be_successful
        expect(response.body).to include("Open Theme")
        expect(inertia.props[:live_presentations].pluck(:id)).to eq([live.id])
        expect(response.body).not_to include("Unannounced Theme")
        expect(response.body).not_to include("Quiet Rehearsal")
        expect(response.body).not_to include(other_member.slug)
        expect(response.body).not_to include("123456")
        expect_no_member_data
      end
    end
  end

  describe "circle search" do
    it "is refused to members" do
      circle = create(:circle)
      create_private_member(circle)
      create(:membership, circle:, person: sign_in_with_role.person)

      get api_circle_spotlights_path(circle_slug: circle.slug)

      expect(response).to have_http_status(:forbidden)
      expect_no_member_data
    end

    it "is refused to users outside the circle" do
      circle = create(:circle)
      create_private_member(circle)
      sign_in_with_role(:admin, create(:circle))

      get api_circle_spotlights_path(circle_slug: circle.slug)

      expect(response).to have_http_status(:forbidden)
      expect_no_member_data
    end

    it "is refused to non-admins in the circle" do
      circle = create(:circle)
      create_private_member(circle)
      sign_in_with_role(:editor, circle)

      get api_circle_spotlights_path(circle_slug: circle.slug)

      expect(response).to have_http_status(:forbidden)
      expect_no_member_data
    end

    it "works for admins of the circle" do
      circle = create(:circle)
      create_private_member(circle)
      sign_in_with_role(:admin, circle)

      get api_circle_spotlights_path(circle_slug: circle.slug)

      expect(response).to be_successful
      expect(response.parsed_body["memberships"].pluck("name")).to eq(["Private Member"])
    end
  end

  describe "the search across all circles" do
    it "is refused to circle admins" do
      sign_in_with_role(:admin, create(:circle))

      get api_searches_path, params: { search: "example" }

      expect(response).to have_http_status(:forbidden)
    end
  end

  describe "the memberships of a live presentation" do
    it "are refused to other members" do
      circle = create(:circle)
      membership = create_private_member(circle)
      presentation = create(:presentation, theme: create(:theme, circle:), active: true)
      presentation.add_memberships([membership])
      sign_in_with_role(:editor, circle)

      get circle_public_presentation_memberships_path(circle, presentation)

      expect_no_member_data
    end
  end

  describe "pages reached through another circle's address" do
    it "does not list the other circle's members" do
      own_circle = create(:circle)
      other_circle = create(:circle)
      create_private_member(other_circle)
      presentation = create(:presentation, theme: create(:theme, circle: own_circle))
      sign_in_with_role(:admin, own_circle)

      get theme_presentation_members_path(other_circle, presentation.theme, presentation)

      expect(response).to have_http_status(:not_found)
      expect_no_member_data
    end
  end
end
