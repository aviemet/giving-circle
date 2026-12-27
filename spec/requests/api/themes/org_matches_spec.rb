require "rails_helper"
require_relative "../../../support/devise"

RSpec.describe "Api::Themes::OrgMatches", type: :request do
  def sign_in_admin_of(circle)
    user = create(:user)
    user.confirm
    user.add_role(:admin, circle)
    sign_in user
  end

  it "returns matching orgs with what they asked for in past themes" do
    circle = create(:circle)
    theme = create(:theme, circle:)
    past_theme = create(:theme, circle:, name: "Housing")
    org = create(:org, circle:, name: "Food Bank")
    create(:themes_org, theme: past_theme, org:, ask_cents: 500_000)
    sign_in_admin_of(circle)

    post api_circle_theme_org_matches_path(circle, theme), params: { orgs: [{ name: "food bank" }, { name: "New Org" }] }, as: :json

    expect(response).to be_successful
    match = response.parsed_body.sole
    expect(match).to include("row" => 1, "repeated_in_file" => false)
    expect(match["orgs"].sole["id"]).to eq(org.id)
    expect(match["orgs"].sole["rounds"].sole).to include("theme_id" => past_theme.id, "theme_name" => "Housing")
    expect(match["orgs"].sole["rounds"].sole["ask"]).to include("cents" => 500_000)
  end

  it "is refused to admins of other circles" do
    theme = create(:theme)
    sign_in_admin_of(create(:circle))

    post api_circle_theme_org_matches_path(theme.circle, theme), params: { orgs: [{ name: "Food Bank" }] }, as: :json

    expect(response).to have_http_status(:forbidden)
  end
end
