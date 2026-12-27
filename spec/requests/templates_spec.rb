require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/templates", type: :request do
  describe "GET /show" do
    login_super_admin

    it "renders a successful response with template slides" do
      circle = @admin.circles.first
      template = create(:template, circle:)
      slide = create(:slide, title: "Intro")
      template.slides << slide

      get settings_template_url(circle, template)

      expect(response).to be_successful
      expect(inertia).to render_component("Templates/Show")
    end
  end

  describe "GET /index" do
    login_super_admin

    it "renders a successful response when themes have orgs" do
      circle = @admin.circles.first
      theme = create(:theme, circle:)
      org = create(:org, circle:)
      create(:themes_org, theme:, org:)
      create(:template, circle:)

      get settings_templates_url(circle)

      expect(response).to be_successful
      expect(inertia).to render_component("Templates/Index")
    end
  end

  describe "GET /edit" do
    login_super_admin

    it "renders the template editor" do
      circle = @admin.circles.first
      template = create(:template, circle:)

      get edit_settings_template_url(circle, template)

      expect(response).to be_successful
      expect(inertia).to render_component("Templates/Edit")
    end
  end

  describe "POST /create" do
    login_super_admin

    it "creates a template and opens its deck" do
      circle = @admin.circles.first

      expect {
        post settings_templates_url(circle), params: {
          template: { name: "Kickoff deck" },
        }
      }.to change(Template, :count).by(1)

      template = Template.last
      expect(template.name).to eq("Kickoff deck")
      expect(response).to redirect_to(settings_template_path(circle.slug, template))
    end

    it "redirects with errors when save fails" do
      circle = @admin.circles.first

      post settings_templates_url(circle), params: {
        template: { name: "" },
      }

      expect(response).to redirect_to(settings_templates_path(circle.slug))
    end
  end

  describe "PATCH /update" do
    login_super_admin

    it "updates the template" do
      circle = @admin.circles.first
      template = create(:template, circle:, name: "Original")

      patch settings_template_url(circle, template), params: {
        template: { name: "Renamed" },
      }

      expect(template.reload.name).to eq("Renamed")
      expect(response).to redirect_to(settings_template_path(circle, template))
    end

    it "saves the event setup, keeping the interaction order and ignoring other circles" do
      circle = @admin.circles.first
      template = create(:template, circle:)
      first, second = create_list(:interaction_config_template, 2, circle:)
      message = create(:message_template, circle:)
      elsewhere = create(:interaction_config_template)

      patch settings_template_url(circle, template), params: {
        template: {
          settings: { finalist_count: 3 },
          interaction_config_template_ids: [second.id, elsewhere.id, first.id],
          message_template_ids: [message.id],
        },
      }, as: :json

      template.reload
      expect(template.settings["finalist_count"].to_i).to eq(3)
      expect(template.interaction_config_templates).to eq([second, first])
      expect(template.message_templates).to eq([message])
    end

    it "can remove every interaction and message" do
      circle = @admin.circles.first
      template = create(:template, circle:)
      template.replace_interaction_config_templates([create(:interaction_config_template, circle:)])
      template.message_templates = [create(:message_template, circle:)]

      patch settings_template_url(circle, template), params: {
        template: { interaction_config_template_ids: [], message_template_ids: [], settings: { finalist_count: 5 } },
      }, as: :json

      template.reload
      expect(template.interaction_config_templates).to be_empty
      expect(template.message_templates).to be_empty
    end

    it "redirects with errors when update fails" do
      circle = @admin.circles.first
      template = create(:template, circle:, name: "Original")

      patch settings_template_url(circle, template), params: {
        template: { name: "" },
      }

      expect(response).to redirect_to(edit_settings_template_path(circle, template))
    end
  end

  describe "DELETE /destroy" do
    login_super_admin

    it "destroys the template and redirects to index" do
      circle = @admin.circles.first
      template = create(:template, circle:)

      expect {
        delete settings_template_url(circle, template)
      }.to change(Template, :count).by(-1)

      expect(response).to redirect_to(settings_templates_path(circle))
    end
  end

  describe "DELETE several templates" do
    login_super_admin

    it "destroys only the selected templates in this circle" do
      circle = @admin.circles.first
      selected = create_list(:template, 2, circle:)
      kept = create(:template, circle:)
      elsewhere = create(:template)

      delete settings_templates_url(circle), params: { ids: [*selected, elsewhere].map(&:id) }

      expect(response).to redirect_to(settings_templates_path(circle))
      expect(Template.where(id: [*selected, kept, elsewhere])).to contain_exactly(kept, elsewhere)
    end
  end

  describe "GET old circle templates path" do
    login_super_admin

    it "redirects to settings templates" do
      circle = @admin.circles.first

      get "/#{circle.slug}/templates"

      expect(response).to redirect_to("/settings/#{circle.slug}/templates")
      expect(response).to have_http_status(:moved_permanently)
    end
  end
end
