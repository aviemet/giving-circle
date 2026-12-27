require "rails_helper"
require_relative "../support/devise"

# How someone on a membership, without a role, gets around their circle.
RSpec.describe "Member access", type: :request do
  def sign_in_person(person)
    sign_in create(:user, person:, confirmed_at: Time.current)
  end

  def listed_circles
    get circles_path
    inertia.props[:available_circles].pluck(:id)
  end

  it "opens the circle to its primary and additional members" do
    membership = create(:membership)
    additional = create(:person)
    membership.others << additional

    [membership.person, additional].each do |person|
      sign_in_person(person)

      expect(listed_circles).to eq([membership.circle.id])
      get circle_path(membership.circle)
      expect(response).to be_successful
      expect(inertia.component).to eq("Circles/Member")
    end
  end

  it "does not open the circle to inactive members, members of another circle, or users without a person" do
    circle = create(:circle)
    theme = create(:theme, circle:, status: :current)
    inactive = create(:membership, circle:, active: false)

    [inactive.person, create(:membership).person, nil].each do |person|
      sign_in_person(person)

      expect(listed_circles).not_to include(circle.id)
      [circle_path(circle), theme_path(circle, theme)].each do |path|
        get path
        expect(response).to redirect_to(home_path)
      end
    end
  end

  it "shows a theme's organizations with the amounts that apply to them" do
    membership = create(:membership)
    theme = create(:theme, circle: membership.circle, status: :past, funding_goal_cents: 500_00)
    create(:themes_org, theme:, org: create(:org, circle: theme.circle, name: "Food Bank"), ask_cents: nil)
    create(:themes_org, theme:, org: create(:org, circle: theme.circle, name: "River Trust"), ask_cents: 200_00)
    sign_in_person(membership.person)

    get theme_path(theme.circle, theme)

    expect(inertia.component).to eq("Themes/Member")
    expect(inertia.props[:orgs].map { |org| [org[:name], org[:ask][:cents]] }).to eq([["Food Bank", 500_00], ["River Trust", 200_00]])
  end

  it "does not open a draft theme" do
    membership = create(:membership)
    theme = create(:theme, circle: membership.circle, status: :draft)
    sign_in_person(membership.person)

    get theme_path(theme.circle, theme)

    expect(response).to redirect_to(home_path)
  end

  it "lists a presentation only while it is live" do
    membership = create(:membership)
    presentation = create(:presentation, theme: create(:theme, circle: membership.circle, status: :current))
    sign_in_person(membership.person)
    live = -> {
      get circles_path
      inertia.props[:live_presentations].pluck(:name)
    }

    expect(live.call).to be_empty
    presentation.activate
    expect(live.call).to eq([presentation.name])
    presentation.deactivate
    expect(live.call).to be_empty
  end

  it "keeps the admin pages for an admin who is also a member, and lists the circle once" do
    membership = create(:membership)
    theme = create(:theme, circle: membership.circle)
    presentation = create(:presentation, theme:, active: true)
    user = create(:user, person: membership.person, confirmed_at: Time.current)
    user.add_role(:admin, membership.circle)
    sign_in user

    expect(listed_circles).to eq([membership.circle.id])
    expect(inertia.props[:live_presentations].pluck(:id)).to eq([presentation.id])
    get circle_path(membership.circle)
    expect(inertia.component).to eq("Circles/Show")
    get theme_path(membership.circle, theme)
    expect(inertia.component).to eq("Themes/Show")
  end

  it "offers to create circles only to those who can" do
    sign_in_person(create(:person))
    get circles_path
    expect(inertia.props[:can_create_circle]).to be(false)

    super_admin = create(:user, confirmed_at: Time.current)
    super_admin.add_role(:super_admin)
    sign_in super_admin
    get circles_path
    expect(inertia.props[:can_create_circle]).to be(true)
  end
end
