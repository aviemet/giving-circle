require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/presentations", type: :request do
  def invalid_attributes
    { presentation: { name: "" } }
  end

  describe "GET /index" do
    login_super_admin

    it "renders a successful response" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first))

      get theme_presentations_url(presentation.circle, presentation.theme)

      expect(response).to be_successful
    end
  end

  describe "GET /show" do
    login_super_admin

    it "renders a successful response" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first))

      get theme_presentation_url(presentation.circle, presentation.theme, presentation)

      expect(response).to be_successful
    end
  end

  describe "GET /new" do
    login_super_admin

    it "renders a successful response" do
      theme = create(:theme, circle: @admin.circles.first)

      get new_theme_presentation_url(theme.circle, theme)

      expect(response).to be_successful
    end
  end

  describe "GET /settings" do
    login_super_admin

    it "renders a successful response" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first))

      get theme_presentation_settings_url(presentation.circle, presentation.theme, presentation)

      expect(response).to be_successful
    end
  end

  describe "POST /create" do
    login_super_admin

    context "with valid parameters" do
      it "creates a new Presentation" do
        theme = create(:theme, circle: @admin.circles.first)
        template = create(:template, circle: theme.circle)
        presentation_attrs = attributes_for(:presentation).merge(template_id: template.id)

        expect {
          post theme_presentations_url(theme.circle, theme), params: { presentation: presentation_attrs }
        }.to change(Presentation, :count).by(1)
      end

      it "redirects to the presentation editor" do
        theme = create(:theme, circle: @admin.circles.first)
        template = create(:template, circle: theme.circle)
        presentation_attrs = attributes_for(:presentation).merge(template_id: template.id)

        post theme_presentations_url(theme.circle, theme), params: { presentation: presentation_attrs }

        expect(response).to redirect_to(theme_presentation_slides_url(theme.circle, theme, Presentation.last))
        expect(flash[:notice]).to eq(I18n.t("presentations.notices.created"))
      end

      it "copies template slides when template_id is present" do
        theme = create(:theme, circle: @admin.circles.first)
        template = create(:template, circle: theme.circle)
        slide = create(:slide, title: "Template Slide")
        template.slides << slide
        presentation_attrs = attributes_for(:presentation).merge(template_id: template.id)

        post theme_presentations_url(theme.circle, theme), params: { presentation: presentation_attrs }

        presentation = Presentation.last
        expect(presentation.slides.count).to eq(1)
        expect(presentation.slides.first.title).to eq("Template Slide")
      end

      it "copies the interactions and messages of the template" do
        theme = create(:theme, circle: @admin.circles.first)
        template = create(:template, circle: theme.circle)
        template.replace_interaction_config_templates([create(:interaction_config_template, circle: theme.circle, name: "Vote")])
        template.message_templates = [create(:message_template, circle: theme.circle, name: "Invitation")]
        presentation_attrs = attributes_for(:presentation).merge(template_id: template.id)

        post theme_presentations_url(theme.circle, theme), params: { presentation: presentation_attrs }

        presentation = Presentation.last
        expect(presentation.interactions.map(&:name)).to eq(["Vote"])
        expect(presentation.messages.map(&:name)).to eq(["Invitation"])
      end

      it "refuses a template from another circle" do
        theme = create(:theme, circle: @admin.circles.first)
        presentation_attrs = attributes_for(:presentation).merge(template_id: create(:template).id)

        expect {
          post theme_presentations_url(theme.circle, theme), params: { presentation: presentation_attrs }
        }.not_to change(Presentation, :count)
      end
    end

    context "with invalid parameters" do
      it "does not create a new Presentation" do
        theme = create(:theme, circle: @admin.circles.first)

        expect {
          post theme_presentations_url(theme.circle, theme), params: invalid_attributes
        }.not_to change(Presentation, :count)
      end

      it "redirects back to the new presentation page" do
        theme = create(:theme, circle: @admin.circles.first)

        post theme_presentations_url(theme.circle, theme), params: invalid_attributes

        expect(response).to redirect_to(new_theme_presentation_url(theme.circle, theme))
      end

    end
  end

  describe "PATCH /update" do
    login_super_admin

    context "with valid parameters" do
      it "updates the requested presentation" do
        presentation = create(:presentation)
        new_attributes = attributes_for(:presentation)

        patch theme_presentation_url(presentation.circle, presentation.theme, presentation), params: { presentation: new_attributes }
        presentation.reload

        expect(presentation.name).to eq(new_attributes[:name])
      end

      it "persists finalist_count in presentation settings" do
        presentation = create(:presentation)

        patch theme_presentation_url(presentation.circle, presentation.theme, presentation), params: {
          presentation: {
            name: presentation.name,
            settings: { finalist_count: 3 },
          },
        }
        presentation.reload

        expect(presentation.settings.finalist_count).to eq(3)
      end

      it "changes the amounts and the stored totals" do
        theme = create(:theme, funding_goal_cents: 500_00)
        create(:themes_org, theme:, org: create(:org, circle: theme.circle), ask_cents: 200_00)
        presentation = create(:presentation, theme:)
        entry = presentation.presentations_orgs.sole
        expect(PresentationValues::Cache.fetch(presentation.id)[:leverage]).to include(total_ask_cents: 200_00)

        patch theme_presentation_url(presentation.circle, theme, presentation), params: {
          presentation: { funding_goal: "750", presentations_orgs_attributes: { "0" => { id: entry.id, ask: "" } } },
        }

        expect(presentation.reload.funding_goal).to eq(Money.from_amount(750))
        expect(presentation.orgs.sole.ask).to eq(Money.from_amount(750))
        expect(PresentationValues::Cache.fetch(presentation.id)[:leverage]).to include(total_ask_cents: 750_00)
      end

      it "does not change amounts while live, or the amounts of another presentation" do
        presentation = create(:presentation, funding_goal_cents: 500_00, active: true)
        foreign_entry = create(:presentations_org, ask_cents: 100_00)
        url = theme_presentation_url(presentation.circle, presentation.theme, presentation)

        patch url, params: { presentation: { funding_goal: "750" } }
        expect(session[:inertia_errors]).to include(:funding_goal)

        patch url, params: { presentation: { presentations_orgs_attributes: { "0" => { id: foreign_entry.id, ask: "5" } } } }
        expect(response).to have_http_status(:not_found)

        expect(presentation.reload.funding_goal).to eq(Money.from_amount(500))
        expect(foreign_entry.reload.ask).to eq(Money.from_amount(100))
      end

      it "redirects to the presentation" do
        presentation = create(:presentation)

        patch theme_presentation_url(presentation.circle, presentation.theme, presentation), params: { presentation: attributes_for(:presentation) }
        presentation.reload

        expect(response).to redirect_to(theme_presentation_url(presentation.circle, presentation.theme, presentation))
        expect(flash[:notice]).to eq(I18n.t("presentations.notices.updated"))

      end
    end

    context "with invalid parameters" do
      it "redirects back to the settings page" do
        presentation = create(:presentation)

        patch theme_presentation_url(presentation.circle, presentation.theme, presentation), params: invalid_attributes

        expect(response).to redirect_to(theme_presentation_settings_url(presentation.circle, presentation.theme, presentation))
      end

    end
  end

  describe "POST /activate" do
    login_super_admin

    it "activates an inactive presentation" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first), active: false)

      post theme_presentation_activate_url(presentation.circle, presentation.theme, presentation)

      expect(presentation.reload.active).to be(true)
    end

    it "redirects to the presentation controls" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first), active: false)

      post theme_presentation_activate_url(presentation.circle, presentation.theme, presentation)

      expect(response).to redirect_to(theme_presentation_controls_url(presentation.circle, presentation.theme, presentation))
    end

    it "redirects when already active" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first), active: true)

      post theme_presentation_activate_url(presentation.circle, presentation.theme, presentation)

      expect(response).to redirect_to(theme_presentation_controls_url(presentation.circle, presentation.theme, presentation))
      expect(presentation.reload.active).to be(true)
    end

    context "when logged in as a circle admin" do
      login_user(:admin)

      it "activates the presentation" do
        circle = @user.roles.first.resource
        theme = create(:theme, circle:)
        presentation = create(:presentation, theme:, active: false)

        post theme_presentation_activate_url(circle, theme, presentation)

        expect(presentation.reload.active).to be(true)
      end
    end

    context "when logged in as a theme editor" do
      it "does not activate the presentation" do
        circle = create(:circle)
        theme = create(:theme, circle:)
        presentation = create(:presentation, theme:, active: false)
        user = create(:user)
        user.confirm
        user.add_role(:editor, theme)
        sign_in user
        referer = theme_presentation_url(circle, theme, presentation)

        post theme_presentation_activate_url(circle, theme, presentation),
          headers: { "HTTP_REFERER" => referer }

        expect(response).to redirect_to(referer)
        expect(presentation.reload.active).to be(false)
      end
    end

    context "when not authorized" do
      it "does not activate the presentation" do
        presentation = create(:presentation, active: false)
        user = create(:user)
        user.confirm
        sign_in user
        referer = theme_presentation_url(presentation.circle, presentation.theme, presentation)

        post theme_presentation_activate_url(presentation.circle, presentation.theme, presentation),
          headers: { "HTTP_REFERER" => referer }

        expect(response).to redirect_to(referer)
        expect(presentation.reload.active).to be(false)
      end
    end
  end

  describe "POST /deactivate" do
    context "when logged in as a circle admin" do
      login_user(:admin)

      it "ends the presentation" do
        circle = @user.roles.first.resource
        presentation = create(:presentation, theme: create(:theme, circle:), active: true)

        post theme_presentation_deactivate_url(circle, presentation.theme, presentation)

        expect(response).to redirect_to(theme_presentation_url(circle, presentation.theme, presentation))
        expect(presentation.reload.active).to be(false)
      end
    end

    context "when not an admin" do
      login_user(:editor)

      it "leaves the presentation running" do
        circle = @user.roles.first.resource
        presentation = create(:presentation, theme: create(:theme, circle:), active: true)

        post theme_presentation_deactivate_url(circle, presentation.theme, presentation)

        expect(presentation.reload.active).to be(true)
      end
    end
  end

  describe "POST /save_as_template" do
    login_super_admin

    it "creates a new template from the presentation" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first))
      slide = create(:slide, title: "Event Slide")
      presentation.slides << slide

      expect {
        post theme_presentation_save_as_template_url(
          presentation.circle,
          presentation.theme,
          presentation,
        ), params: { name: "Saved Template", mode: "new" }
      }.to change(Template, :count).by(1)

      expect(response).to redirect_to(settings_template_url(presentation.circle, Template.last))
      expect(Template.last.slides.count).to eq(1)
    end

    it "updates the source template when mode is update_source" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first))
      slide = create(:slide, title: "Updated Slide")
      presentation.slides << slide

      post theme_presentation_save_as_template_url(
        presentation.circle,
        presentation.theme,
        presentation,
      ), params: { mode: "update_source" }

      expect(response).to redirect_to(settings_template_url(presentation.circle, presentation.template))
      expect(presentation.template.reload.slides.first.title).to eq("Updated Slide")
    end

    it "alerts when update_source has no source template" do
      presentation = create(:presentation, theme: create(:theme, circle: @admin.circles.first))
      presentation.update!(template: nil)

      post theme_presentation_save_as_template_url(
        presentation.circle,
        presentation.theme,
        presentation,
      ), params: { mode: "update_source" }

      expect(response).to redirect_to(
        theme_presentation_path(presentation.circle, presentation.theme, presentation),
      )
      expect(flash[:alert]).to eq(I18n.t("presentations.alerts.no_source_template"))
    end
  end

  describe "DELETE /destroy" do
    login_super_admin

    it "destroys the requested presentation" do
      presentation = create(:presentation)

      expect {
        delete theme_presentation_url(presentation.circle, presentation.theme, presentation)
      }.to change(Presentation, :count).by(-1)
    end

    it "redirects to the presentations list" do
      theme = create(:theme)
      presentation = create(:presentation, theme:)

      delete theme_presentation_url(presentation.circle, presentation.theme, presentation)

      expect(response).to redirect_to(theme_presentations_url(theme.circle, theme))
      expect(flash[:notice]).to eq(I18n.t("presentations.notices.destroyed"))
    end
  end
end
