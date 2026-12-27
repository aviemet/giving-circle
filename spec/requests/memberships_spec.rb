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
        attributes[:person] = attributes_for(:person)

        expect {
          post circle_memberships_url(circle), params: { membership: attributes }
        }.to change(Membership, :count).by(1)
      end

      it "redirects to the created membership" do
        circle = @admin.circles.first
        attributes = attributes_for(:membership, circle:)
        attributes[:person] = attributes_for(:person)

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

  describe "saving the people and funds of a membership" do
    login_super_admin

    it "adds a member with funds and additional people" do
      circle = @admin.circles.first

      post circle_memberships_path(circle), as: :json, params: { membership: {
        name: "",
        number: "7",
        funds: "1250.50",
        active: "false",
        person: { first_name: "Ana", last_name: "Ruiz" },
        others: [{ id: "", first_name: "Luis", last_name: "Ruiz" }],
      } }

      membership = circle.reload.memberships.sole
      expect(membership).to have_attributes(name: "Ana Ruiz", number: "7", funds: Money.from_amount(1250.50), active: false)
      expect(membership.members.map(&:name)).to eq(["Ana Ruiz", "Luis Ruiz"])
    end

    it "saves nothing and explains each problem when a value is invalid" do
      circle = @admin.circles.first

      expect {
        post circle_memberships_path(circle), as: :json, params: { membership: {
          number: "7",
          funds: "-1",
          person: { first_name: "Ana", last_name: "" },
          others: [{ first_name: "", last_name: "Ruiz" }],
        } }
      }.not_to change(Person, :count)

      expect(circle.reload.memberships).to be_empty
      follow_redirect!
      expect(inertia.props[:errors].keys.map(&:to_s)).to include("funds", "person.last_name", "others.0.first_name")
    end

    it "does not attach a person chosen by id" do
      circle = @admin.circles.first
      outsider = create(:membership).person

      post circle_memberships_path(circle), as: :json, params: { membership: { number: "7", person_id: outsider.id } }
      expect(circle.reload.memberships).to be_empty

      membership = create(:membership, circle:)
      patch membership_path(circle, membership), as: :json, params: { membership: {
        others: [{ id: outsider.id, first_name: "Taken", last_name: "Over" }],
      } }
      expect(membership.reload.others).to be_empty
      expect(outsider.reload.first_name).not_to eq("Taken")
    end

    it "renames, adds, and removes additional people" do
      circle = @admin.circles.first
      membership = create(:membership, circle:)
      kept, removed = create_list(:person, 2)
      with_account = create(:user).person
      membership.others = [kept, removed, with_account]

      patch membership_path(circle, membership), as: :json, params: { membership: { others: [
        { id: kept.id, first_name: "Renamed", last_name: "Person" },
        { id: "", first_name: "New", last_name: "Person" },
      ] } }

      expect(membership.reload.others.map(&:name)).to contain_exactly("Renamed Person", "New Person")
      expect(Person.exists?(removed.id)).to be(false)
      expect(Person.exists?(with_account.id)).to be(true)
    end

    it "keeps additional people when they are left out and removes them when the list is empty" do
      circle = @admin.circles.first
      membership = create(:membership, circle:)
      membership.others = [create(:person)]

      patch membership_path(circle, membership), as: :json, params: { membership: { number: "8" } }
      expect(membership.reload.others.count).to eq(1)

      patch membership_path(circle, membership), as: :json, params: { membership: { others: [] } }
      expect(membership.reload.others.count).to eq(0)
    end

    it "does not rename people who have an account" do
      circle = @admin.circles.first
      primary, other = create_list(:user, 2).map(&:person)
      membership = create(:membership, circle:, person: primary)
      membership.others = [other]
      names = [primary.name, other.name]

      patch membership_path(circle, membership), as: :json, params: { membership: {
        funds: "20",
        person: { first_name: "Changed", last_name: "Name" },
        others: [{ id: other.id, first_name: "Changed", last_name: "Name" }],
      } }

      expect(membership.reload.members.map(&:name)).to eq(names)
      expect(membership.funds).to eq(Money.from_amount(20))
    end

    it "sends the saved values to the edit form" do
      circle = @admin.circles.first
      membership = create(:membership, circle:, funds_cents: 125_050)
      membership.others = [create(:person)]

      get edit_membership_path(circle, membership)

      expect(inertia.props[:membership]).to include(funds: 1250.5)
      expect(inertia.props[:membership][:others].sole).to include(id: membership.others.sole.id, has_account: false)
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
