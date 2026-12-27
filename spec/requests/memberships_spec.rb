require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/members", type: :request do
  def invalid_attributes
    { membership: { name: "" } }
  end

  describe "GET /index" do
    login_super_admin

    it "renders a successful response" do
      membership = create(:membership)

      get circle_memberships_url(membership.circle)

      expect(response).to be_successful
    end
  end

  describe "GET /show" do
    login_super_admin

    it "renders a successful response" do
      membership = create(:membership)

      get membership_url(membership.circle, membership)

      expect(response).to be_successful
    end
  end

  describe "GET /new" do
    login_super_admin

    it "renders a successful response" do
      get new_circle_membership_url(@admin.circles.first)

      expect(response).to be_successful
    end
  end

  describe "GET /edit" do
    login_super_admin

    it "renders a successful response" do
      membership = create(:membership)

      get edit_membership_url(membership.circle, membership)

      expect(response).to be_successful
    end
  end

  describe "POST /create" do
    login_super_admin

    context "with valid parameters" do
      it "creates a new Membership" do
        circle = @admin.circles.first
        attributes = attributes_for(:membership, circle:)
        attributes[:person_id] = create(:person).id

        expect {
          post circle_memberships_url(circle), params: { membership: attributes }
        }.to change(Membership, :count).by(1)
      end

      it "redirects to the created membership" do
        circle = @admin.circles.first
        attributes = attributes_for(:membership, circle:)
        attributes[:person_id] = create(:person).id

        post circle_memberships_url(circle), params: { membership: attributes }

        expect(response).to redirect_to(membership_url(Membership.last.circle, Membership.last))
        expect(flash[:notice]).to eq(I18n.t("memberships.notices.created"))
      end
    end

    context "with invalid parameters" do
      it "does not create a new Membership" do
        circle = create(:circle)

        expect {
          post circle_memberships_url(circle), params: invalid_attributes
        }.not_to change(Membership, :count)
      end

      it "redirects back to the new membership page" do
        circle = create(:circle)
        post circle_memberships_url(circle), params: invalid_attributes

        expect(response).to redirect_to(new_circle_membership_url(circle))
      end
    end
  end

  describe "PATCH /update" do
    login_super_admin

    context "with valid parameters" do
      it "updates the requested membership" do
        membership = create(:membership, { circle: @admin.circles.first })
        new_attributes = attributes_for(:membership, circle: membership.circle)

        patch membership_url(membership.circle, membership), params: { membership: new_attributes }
        membership.reload

        expect(membership.name).to eq(new_attributes[:name])
      end

      it "redirects to the membership" do
        membership = create(:membership, { circle: @admin.circles.first })
        new_attributes = attributes_for(:membership, circle: membership.circle)

        patch membership_url(membership.circle, membership), params: { membership: new_attributes }
        membership.reload

        expect(response).to redirect_to(membership_url(membership.circle, membership))
        expect(flash[:notice]).to eq(I18n.t("memberships.notices.updated"))
      end
    end

    context "with invalid parameters" do
      it "redirects back to the edit membership page" do
        membership = create(:membership)

        patch membership_url(membership.circle, membership), params: invalid_attributes

        expect(response).to redirect_to(edit_membership_url(membership.circle, membership))
      end
    end
  end

  describe "DELETE /destroy" do
    login_super_admin

    it "destroys the requested membership" do
      membership = create(:membership)

      expect {
        delete membership_url(membership.circle, membership)
      }.to change(Membership, :count).by(-1)
    end

    it "redirects to the members list" do
      membership = create(:membership, circle: @admin.circles.first)

      delete membership_url(membership.circle, membership)

      expect(response).to redirect_to(circle_memberships_url(@admin.circles.first))
      expect(flash[:notice]).to eq(I18n.t("memberships.notices.destroyed"))
    end
  end

  describe "DELETE a member who has responded" do
    login_super_admin

    it "keeps every selected member and explains why" do
      circle = @admin.circles.first
      presentation = create(:presentation, theme: create(:theme, circle:))
      responder, other = create_list(:membership, 2, circle:)
      presentation.add_memberships(Membership.where(id: responder.id))
      create(
        :presentation_interaction_response,
        presentation_interaction: create(:presentation_interaction, presentation:),
        membership: responder,
      )

      delete circle_memberships_path(circle), params: { ids: [other.id, responder.id] }

      expect(response).to redirect_to(circle_memberships_path(circle))
      expect(flash[:alert]).to include(responder.name)
      expect(Membership.where(id: [responder, other])).to contain_exactly(responder, other)
    end
  end

  describe "DELETE several" do
    login_super_admin

    it "destroys only the selected records in this circle" do
      circle = @admin.circles.first
      selected = create_list(:membership, 2, circle:)
      kept = create(:membership, circle:)
      elsewhere = create(:membership)

      delete circle_memberships_path(circle), params: { ids: [*selected, elsewhere].map(&:id) }

      expect(response).to redirect_to(circle_memberships_path(circle))
      expect(Membership.where(id: [*selected, kept, elsewhere])).to contain_exactly(kept, elsewhere)
    end
  end
end
