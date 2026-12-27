require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Presentations::TemplateUpdates", type: :request do
  describe "with a super admin" do
    login_super_admin

    it "lists the updates and applies the chosen ones" do
      circle = @admin.circles.first
      template = create(:template, circle:)
      template.slides << create(:slide, title: "Before")
      presentation = template.create_presentation("Night", create(:theme, circle:))
      source = template.slides.reload.first
      source.update!(title: "After")
      path = theme_presentation_template_updates_path(circle, presentation.theme, presentation)

      get path
      expect(response).to be_successful
      expect(response.body).to include("After")

      post path, params: { source_slide_ids: [source.id], template_version: template.reload.version }
      expect(response).to redirect_to(theme_presentation_slides_path(circle, presentation.theme, presentation))
      expect(presentation.slides.reload.map(&:title)).to eq(["After"])
    end

    it "asks for another look when the template changed meanwhile" do
      circle = @admin.circles.first
      template = create(:template, circle:)
      template.slides << create(:slide)
      presentation = template.create_presentation("Night", create(:theme, circle:))
      path = theme_presentation_template_updates_path(circle, presentation.theme, presentation)

      post path, params: { source_slide_ids: [], template_version: 0 }

      expect(response).to redirect_to(path)
      expect(flash[:alert]).to eq(I18n.t("presentations.template_updates.notices.outdated"))
    end
  end

  describe "with an admin of a different circle" do
    login_user(:admin)

    it "changes nothing" do
      template = create(:template)
      template.slides << create(:slide, title: "Before")
      presentation = template.create_presentation("Night", create(:theme, circle: template.circle))
      source = template.slides.reload.first
      source.update!(title: "After")

      post theme_presentation_template_updates_path(template.circle, presentation.theme, presentation),
        params: { source_slide_ids: [source.id], template_version: template.reload.version }
      post theme_presentation_save_as_template_path(template.circle, presentation.theme, presentation), params: { mode: "new" }

      expect(presentation.slides.reload.map(&:title)).to eq(["Before"])
      expect(Template.count).to eq(1)
    end
  end
end
