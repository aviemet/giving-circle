require "rails_helper"
require_relative "../support/devise"
require_relative "../support/circle_isolation"

# One circle's data cannot be reached from another circle. Routes are read from the application,
# so a new route that names a circle is covered here without being added.
RSpec.describe "Circle isolation", type: :request do
  include CircleIsolation

  def sign_in_admin_of(*circles)
    user = create(:user)
    user.confirm
    circles.each { |circle| user.add_role(:admin, circle) }
    sign_in user
    # Keeps the session, which a first request that ends in an error would lose.
    get circles_path
    user
  end

  # Joins the user to the circle's presentation as an ordinary member.
  def join_presentation(user, owned)
    membership = create(:membership, circle: owned.circle, person: user.person)
    create(:presentations_membership, presentation: owned.records[:presentation_slug], membership:)
  end

  def outcome(changed)
    "#{response.status}#{" to #{response.location}" if response.redirect?}#{' and changed data' if changed}"
  end

  def refused?
    response.not_found? || response.forbidden? || (response.redirect? && URI(response.location).path == "/")
  end

  # Error pages in the test environment are debug pages, so what they say does not count.
  def reveals?(text)
    !response.not_found? && response.body.include?(text)
  end

  it "finds every record at its own address" do
    owned = create_owned_circle("Open Meadow")
    join_presentation(sign_in_admin_of(owned.circle), owned)

    failures = circle_routes.filter_map do |route|
      request_and_undo(route, route.path(owned), owned:)
      signed_out = response.redirect? && URI(response.location).path == new_user_session_path
      "#{route}: #{outcome(false)}" if response.not_found? || signed_out
    end

    expect(failures).to eq([])
  end

  it "refuses every address of another circle" do
    own = create_owned_circle("Open Meadow")
    other = create_owned_circle("Hidden Valley")
    sign_in_admin_of(own.circle)

    failures = circle_routes.filter_map do |route|
      changed = request_and_undo(route, route.path(other), owned: other)
      next if refused? && !changed && !reveals?("Hidden Valley")

      "#{route}: #{outcome(changed)}"
    end

    expect(failures).to eq([])
  end

  it "does not find a record of one circle at the address of another, even for an admin of both" do
    own = create_owned_circle("Open Meadow")
    other = create_owned_circle("Hidden Valley")
    user = sign_in_admin_of(own.circle, other.circle)
    join_presentation(user, own)
    join_presentation(user, other)

    failures = circle_routes.flat_map do |route|
      last_param = route.params.size - 1
      last_param -= 1 if CircleIsolation::SHARED_RECORD_CONTROLLERS.include?(route.controller) && route.params.include?(:slug)

      (1..last_param).filter_map do |switch_at|
        path = route.path(own, other, switch_at:)
        changed = request_and_undo(route, path, owned: other)
        "#{route.verb} #{path}: #{outcome(changed)}" unless response.not_found? && !changed
      end
    end

    expect(failures).to eq([])
  end

  it "says nothing about another circle named in the address of the user's own presentation" do
    own = create_owned_circle("Open Meadow")
    other = create_owned_circle("Hidden Valley")
    join_presentation(sign_in_admin_of(own.circle), own)

    failures = circle_routes.filter_map do |route|
      next if route.params.size == 1

      path = route.path(other, own, switch_at: 1)
      changed = request_and_undo(route, path, owned: own)
      next if refused? && !changed && !reveals?("Hidden Valley")

      "#{route.verb} #{path}: #{outcome(changed)}"
    end

    expect(failures).to eq([])
  end

  describe "records named in the body of a request" do
    it "refuses another circle's records in a message" do
      own = create_owned_circle("Open Meadow")
      other = create_owned_circle("Hidden Valley")
      sign_in_admin_of(own.circle)
      theme, presentation, message = own.records.values_at(:theme_slug, :presentation_slug, :message)

      {
        integration_id: other.records[:integration].id,
        message_template_id: other.records[:message_template].id,
        skip_interaction_id: other.records[:interaction_slug].id,
      }.each do |name, id|
        attributes = { name: "Reminder", medium: "email", subject: "Hello", body: "Hello", name => id }

        expect {
          post theme_presentation_messages_path(own.circle, theme, presentation), params: { presentation_message: attributes }
          patch theme_presentation_message_path(own.circle, theme, presentation, message), params: { presentation_message: { name => id } }
        }.not_to change { owned_data[Presentation::Message] }, "expected #{name} to be refused"
      end
    end

    it "does not delete another circle's records in bulk" do
      own = create_owned_circle("Open Meadow")
      other = create_owned_circle("Hidden Valley")
      sign_in_admin_of(own.circle)

      {
        circle_memberships_path(own.circle) => :membership_slug,
        settings_integrations_path(own.circle) => :integration,
        settings_templates_path(own.circle) => :template_slug,
        settings_interaction_templates_path(own.circle) => :interaction_config_template,
        settings_message_templates_path(own.circle) => :message_template,
      }.each do |path, name|
        expect { delete path, params: { ids: [other.records[name].id] } }
          .not_to change { owned_data }, "expected #{path} to delete nothing"
      end
    end

    it "does not add another circle's member to a presentation" do
      own = create_owned_circle("Open Meadow")
      other = create_owned_circle("Hidden Valley")
      sign_in_admin_of(own.circle)
      theme, presentation = own.records.values_at(:theme_slug, :presentation_slug)

      expect {
        post theme_presentation_memberships_path(own.circle, theme, presentation),
          params: { membership_ids: [other.records[:membership_slug].id] }
      }.not_to(change { owned_data })
    end

    it "does not record a response for another circle's member" do
      own = create_owned_circle("Open Meadow")
      other = create_owned_circle("Hidden Valley")
      sign_in_admin_of(own.circle)
      theme, presentation, interaction, interaction_response =
        own.records.values_at(:theme_slug, :presentation_slug, :interaction_slug, :interaction_response)
      attributes = {
        membership_id: other.records[:membership_slug].id,
        response_data: { allocations: [{ org_id: own.records[:org].id, amount_cents: 100 }] },
      }

      expect {
        post theme_presentation_interaction_responses_path(own.circle, theme, presentation, interaction),
          params: { presentation_interaction_response: attributes }
        patch theme_presentation_interaction_response_path(own.circle, theme, presentation, interaction, interaction_response),
          params: { presentation_interaction_response: attributes }
      }.not_to(change { owned_data })
    end

    it "does not take another circle's slides into a deck" do
      own = create_owned_circle("Open Meadow")
      other = create_owned_circle("Hidden Valley")
      sign_in_admin_of(own.circle)

      {
        api_circle_presentation_slide_order_path(own.circle, own.records[:presentation_slug]) => :slide,
        api_circle_template_slide_order_path(own.circle, own.records[:template_slug]) => :template_slide,
      }.each do |path, name|
        expect { patch path, params: { slide_ids: [own.records[name].id, other.records[name].id] }, as: :json }
          .not_to change { owned_data }, "expected #{path} to change nothing"
        expect(response).to have_http_status(:unprocessable_content)
      end
    end

    it "does not make another circle's member an admin" do
      own = create_owned_circle("Open Meadow")
      other = create_owned_circle("Hidden Valley")
      outsider = create(:user, person: other.records[:membership_slug].person)
      sign_in_admin_of(own.circle)

      expect { post settings_admins_path(own.circle), params: { user_id: outsider.id } }
        .not_to(change { own.circle.admins.pluck(:id).sort })
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "addresses from before a rename" do
    it "leads people who can open the presentation to its new address" do
      own = create_owned_circle("Open Meadow")
      theme, presentation = own.records.values_at(:theme_slug, :presentation_slug)
      sign_in_admin_of(own.circle)
      old_path = theme_presentation_path(own.circle, theme, presentation)
      presentation.update!(name: "Spring Night", slug: nil)

      get old_path

      expect(response).to redirect_to(theme_presentation_path(own.circle, theme, presentation))
      expect(response).to have_http_status(:moved_permanently)
      expect(response.location).to include("spring-night")
    end

    it "leads admins to the new address of a template" do
      own = create_owned_circle("Open Meadow")
      template = own.records[:template_slug]
      sign_in_admin_of(own.circle)
      old_path = settings_template_path(own.circle, template)
      template.update!(name: "Spring Night")

      get old_path

      expect(response).to redirect_to(settings_template_path(own.circle, template))
      expect(response.location).to include("spring-night")
    end

    it "does not tell outsiders the new name" do
      own = create_owned_circle("Open Meadow")
      other = create_owned_circle("Hidden Valley")
      theme, presentation, template = other.records.values_at(:theme_slug, :presentation_slug, :template_slug)
      sign_in_admin_of(own.circle)
      old_paths = [
        theme_presentation_path(other.circle, theme, presentation),
        theme_presentation_path(own.circle, own.records[:theme_slug], presentation),
        settings_template_path(other.circle, template),
        settings_template_path(own.circle, template),
        api_circle_template_path(other.circle, template),
        api_circle_template_path(own.circle, template),
      ]
      presentation.update!(name: "Spring Night", slug: nil)
      template.update!(name: "Spring Night")

      old_paths.each do |path|
        path.start_with?("/api") ? patch(path) : get(path)

        expect(refused?).to be(true), "expected #{path} to be refused, got #{outcome(false)}"
        expect(response.location.to_s).not_to include("spring-night")
      end
    end
  end
end
