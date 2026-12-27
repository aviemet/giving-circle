require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::MessageTemplates", type: :request do
  describe "GET /settings/:circle_slug/message_templates" do
    login_super_admin

    it "renders a successful response" do
      circle = @admin.circles.first
      create(:message_template, circle: circle)

      get settings_message_templates_path(circle)

      expect(response).to be_successful
    end
  end

  describe "POST /settings/:circle_slug/message_templates" do
    login_super_admin

    it "creates a message template" do
      circle = @admin.circles.first

      expect {
        post settings_message_templates_path(circle), params: {
          message_template: {
            name: "Reminder",
            medium: "email",
            subject: "Hello",
            body: "<p>Body</p>",
          },
        }
      }.to change(MessageTemplate, :count).by(1)

      expect(response).to redirect_to(edit_settings_message_template_path(circle, MessageTemplate.last))
    end
  end

  describe "DELETE several" do
    login_super_admin

    it "destroys only the selected records in this circle" do
      circle = @admin.circles.first
      selected = create_list(:message_template, 2, circle:)
      kept = create(:message_template, circle:)
      elsewhere = create(:message_template)

      delete settings_message_templates_path(circle), params: { ids: [*selected, elsewhere].map(&:id) }

      expect(response).to redirect_to(settings_message_templates_path(circle))
      expect(MessageTemplate.where(id: [*selected, kept, elsewhere])).to contain_exactly(kept, elsewhere)
    end
  end
end
