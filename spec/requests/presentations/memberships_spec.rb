require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Presentations::Memberships", type: :request do
  describe "as a circle admin" do
    login_user(:admin)

    it "adds circle members to the presentation" do
      circle = @user.roles.first.resource
      presentation = create(:presentation, theme: create(:theme, circle:))
      membership = create(:membership, circle:)
      outsider = create(:membership)

      post theme_presentation_memberships_path(circle, presentation.theme, presentation),
        params: { membership_ids: [membership.id, outsider.id] }

      expect(response).to redirect_to(theme_presentation_members_path(circle, presentation.theme, presentation))
      expect(presentation.reload.memberships).to contain_exactly(membership)
    end

    it "removes a member who has not responded" do
      circle = @user.roles.first.resource
      membership = create(:membership, circle:)
      presentation = create(:presentation, theme: create(:theme, circle:))
      interaction = create(:presentation_interaction, presentation:)

      delete theme_presentation_membership_path(circle, presentation.theme, presentation, membership.id)

      expect(presentation.reload.memberships).to be_empty
      expect(interaction.interaction_memberships.reload).to be_empty
    end

    it "keeps a member who has responded" do
      circle = @user.roles.first.resource
      membership = create(:membership, circle:)
      presentation = create(:presentation, theme: create(:theme, circle:))
      interaction = create(:presentation_interaction, presentation:)
      build(:presentation_interaction_response, presentation_interaction: interaction, membership:).save!(validate: false)

      delete theme_presentation_membership_path(circle, presentation.theme, presentation, membership.id)

      expect(flash[:alert]).to eq(I18n.t("presentations.active.members.validations.has_responses"))
      expect(presentation.reload.memberships).to contain_exactly(membership)
    end
  end

  describe "as a user who is not an admin" do
    login_user(:editor)

    it "does not add members" do
      circle = @user.roles.first.resource
      presentation = create(:presentation, theme: create(:theme, circle:))
      membership = create(:membership, circle:)

      post theme_presentation_memberships_path(circle, presentation.theme, presentation),
        params: { membership_ids: [membership.id] }

      expect(presentation.reload.memberships).to be_empty
    end
  end
end
