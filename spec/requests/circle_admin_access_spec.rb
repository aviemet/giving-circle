require "rails_helper"
require_relative "../support/devise"

RSpec.describe "Circle admin access", type: :request do
  def sign_in_admin_of(circle)
    user = create(:user)
    user.confirm
    user.add_role(:admin, circle)
    sign_in user
  end

  # Every page here belongs to the given circle.
  def admin_pages(circle)
    theme = create(:theme, circle:)
    org = create(:org, circle:)
    create(:themes_org, theme:, org:)
    membership = create(:membership, circle:)
    presentation = create(:presentation, theme:)
    slide = create(:slide, presentation:)
    interaction = create(:presentation_interaction, presentation:)

    [
      circle_path(circle),
      edit_circle_path(circle),
      circle_memberships_path(circle),
      new_circle_membership_path(circle),
      membership_path(circle, membership),
      edit_membership_path(circle, membership),
      circle_orgs_path(circle),
      new_circle_org_path(circle),
      org_path(circle, org),
      circle_themes_path(circle),
      new_circle_theme_path(circle),
      theme_path(circle, theme),
      theme_orgs_path(circle, theme),
      new_theme_org_path(circle, theme),
      theme_orgs_import_path(circle, theme),
      edit_theme_org_path(circle, theme, org),
      theme_presentations_path(circle, theme),
      new_theme_presentation_path(circle, theme),
      theme_presentation_path(circle, theme, presentation),
      theme_presentation_slides_path(circle, theme, presentation),
      new_theme_presentation_slide_path(circle, theme, presentation),
      edit_theme_presentation_slide_path(circle, theme, presentation, slide),
      theme_presentation_interactions_path(circle, theme, presentation),
      new_theme_presentation_interaction_path(circle, theme, presentation),
      theme_presentation_interaction_path(circle, theme, presentation, interaction),
      theme_presentation_interaction_responses_path(circle, theme, presentation, interaction),
      new_theme_presentation_interaction_response_path(circle, theme, presentation, interaction),
    ]
  end

  it "opens every page of the admin's own circle" do
    circle = create(:circle)
    sign_in_admin_of(circle)

    statuses = [*admin_pages(circle), settings_admins_path(circle)].index_with { |path| get(path) }

    expect(statuses.reject { |_path, status| status == 200 }).to be_empty
  end

  it "opens no page of another circle" do
    sign_in_admin_of(create(:circle))

    statuses = admin_pages(create(:circle)).index_with { |path| get(path) }

    expect(statuses.reject { |_path, status| status == 302 }).to be_empty
  end

  it "opens only the circle and theme pages to a member" do
    circle = create(:circle)
    pages = admin_pages(circle)
    user = create(:user)
    user.confirm
    create(:membership, circle:, person: user.person)
    circle.themes.sole.update!(status: :current)
    sign_in user

    opened = pages.select { |path| get(path) == 200 }

    expect(opened).to contain_exactly(circle_path(circle), theme_path(circle, circle.themes.sole))
  end

  it "adds an organization to the admin's circle" do
    circle = create(:circle)
    sign_in_admin_of(circle)

    expect {
      post circle_orgs_path(circle), params: { org: { name: "Food Bank" } }
    }.to change(circle.orgs, :count).by(1)
  end

  it "does not add an organization to another circle" do
    other_circle = create(:circle)
    sign_in_admin_of(create(:circle))

    expect {
      post circle_orgs_path(other_circle), params: { org: { name: "Food Bank" } }
    }.not_to change(Org, :count)
  end

  it "does not delete circles" do
    circle = create(:circle)
    sign_in_admin_of(circle)

    expect { delete circle_path(circle) }.not_to change(Circle, :count)
  end

  it "does not move a presentation to another circle's theme" do
    circle = create(:circle)
    presentation = create(:presentation, theme: create(:theme, circle:))
    sign_in_admin_of(circle)

    patch theme_presentation_path(circle, presentation.theme, presentation),
      params: { presentation: { name: "Renamed", theme_id: create(:theme).id } }

    expect(presentation.reload).to have_attributes(name: "Renamed", circle:)
  end

  it "edits the slides of its own presentations and templates only" do
    circle = create(:circle)
    presentation = create(:presentation, theme: create(:theme, circle:))
    template = create(:template, circle:)
    other_presentation = create(:presentation)
    other_template = create(:template)
    sign_in_admin_of(circle)
    slide = { slide: { title: "Welcome", data: { content: [] } } }

    post api_circle_presentation_slides_path(circle, presentation), params: slide, as: :json
    expect(response).to have_http_status(:created)
    post api_circle_template_slides_path(circle, template), params: slide, as: :json
    expect(response).to have_http_status(:created)

    post api_circle_presentation_slides_path(circle, other_presentation), params: slide, as: :json
    expect(response).to have_http_status(:not_found)
    post api_circle_template_slides_path(circle, other_template), params: slide, as: :json
    expect(response).to have_http_status(:not_found)
  end
end
