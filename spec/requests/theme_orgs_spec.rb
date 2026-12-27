require "rails_helper"
require_relative "../support/devise"

RSpec.describe "ThemeOrgs", type: :request do
  def invalid_attributes
    { org: { name: "" } }
  end

  describe "GET /index" do
    login_super_admin

    it "renders a successful response" do
      theme = create(:theme, circle: @admin.circles.first)
      org = create(:org, circle: @admin.circles.first)
      create(:themes_org, { org:, theme: })

      get theme_orgs_url(org.circle, theme)

      expect(response).to be_successful
    end
  end

  describe "GET /show" do
    login_super_admin

    it "renders a successful response" do
      theme = create(:theme, circle: @admin.circles.first)
      org = create(:org, circle: @admin.circles.first)
      create(:themes_org, { org:, theme: })

      get theme_org_url(theme.circle, theme, org)

      expect(response).to be_successful
    end
  end

  describe "GET /new" do
    login_super_admin

    it "renders a successful response" do
      theme = create(:theme, circle: @admin.circles.first)

      get new_theme_org_url(theme.circle, theme)

      expect(response).to be_successful
    end
  end

  describe "GET /edit" do
    login_super_admin

    it "renders a successful response" do
      theme = create(:theme, circle: @admin.circles.first)
      org = create(:org, circle: @admin.circles.first)
      create(:themes_org, { org:, theme: })

      get edit_theme_org_url(theme.circle, theme, org)

      expect(response).to be_successful
    end
  end

  describe "GET /import" do
    login_super_admin

    it "renders a successful response" do
      theme = create(:theme, circle: @admin.circles.first)

      get theme_orgs_import_url(theme.circle, theme)

      expect(response).to be_successful
    end
  end

  describe "GET /index with search and sort" do
    login_super_admin

    it "filters and sorts orgs" do
      theme = create(:theme, circle: @admin.circles.first)
      matching = create(:org, circle: @admin.circles.first, name: "Alpha Search Org")
      other = create(:org, circle: @admin.circles.first, name: "Beta Other Org")
      create(:themes_org, theme:, org: matching)
      create(:themes_org, theme:, org: other)

      get theme_orgs_url(theme.circle, theme), params: { search: "Alpha", sort: "name", direction: "desc" }

      expect(response).to be_successful
    end

    it "strips empty query params and direction without sort" do
      theme = create(:theme, circle: @admin.circles.first)

      get theme_orgs_url(theme.circle, theme), params: { search: "", direction: "asc" }

      expect(response).to redirect_to("#{theme_orgs_url(theme.circle, theme)}?")
    end
  end

  describe "POST /create" do
    login_super_admin

    it "saves the ask for this theme" do
      theme = create(:theme, circle: @admin.circles.first)

      post theme_orgs_url(theme.circle, theme), params: { org: { name: "Food Bank", ask: "12500.50" } }

      expect(theme.themes_orgs.sole.ask).to eq(Money.from_amount(12_500.50))
    end

    context "when importing rows" do
      it "adds every org to the theme with its ask" do
        theme = create(:theme, circle: @admin.circles.first)
        rows = [
          { name: "Food Bank", ask: 5000, description: "Meals" },
          { name: "River Trust", ask: nil, description: "" },
        ]

        post theme_orgs_url(theme.circle, theme), params: { orgs: rows }, as: :json

        expect(response).to redirect_to(theme_orgs_url(theme.circle, theme))
        expect(flash[:notice]).to eq(I18n.t("theme_orgs.notices.bulk_created", count: 2))
        expect(theme.orgs.map(&:name)).to contain_exactly("Food Bank", "River Trust")
        expect(theme.orgs.map(&:circle).uniq).to eq([theme.circle])
        expect(theme.themes_orgs.map(&:ask)).to contain_exactly(Money.from_amount(5000), Money.from_amount(0))
      end

      it "adds a returning org to the theme without copying it" do
        theme = create(:theme, circle: @admin.circles.first)
        org = create(:org, circle: theme.circle, name: "Food Bank")

        expect {
          post theme_orgs_url(theme.circle, theme), params: { orgs: [{ name: "Food Bank", ask: 5, decision: org.id }] }, as: :json
        }.not_to change(Org, :count)

        expect(theme.orgs.sole).to eq(org)
      end

      it "imports nothing and names the row when one is invalid" do
        theme = create(:theme, circle: @admin.circles.first)

        expect {
          post theme_orgs_url(theme.circle, theme), params: { orgs: [{ name: "Food Bank" }, { name: "" }] }, as: :json
        }.not_to change(Org, :count)

        expect(response).to redirect_to(theme_orgs_import_url(theme.circle, theme))
        expect(flash[:alert]).to include("Row 2")
      end
    end

    context "with valid parameters" do
      context "when adding a new org to the theme" do
        it "creates a new Org and adds it to a theme" do
          theme = create(:theme, circle: @admin.circles.first)

          expect {
            post theme_orgs_url(theme.circle, theme), params: {
              org: attributes_for(:org, circle: theme.circle),
            }
          }.to change(Org, :count).by(1)
            .and change(ThemesOrg, :count).by(1)
        end

        it "redirects to the created org" do
          theme = create(:theme, circle: @admin.circles.first)

          post theme_orgs_url(theme.circle, theme), params: { org: attributes_for(:org, circle: theme.circle) }

          expect(response).to redirect_to(theme_org_url(theme.circle, theme, Org.last))
          expect(flash[:notice]).to eq(I18n.t("theme_orgs.notices.created"))
        end
      end
    end

    context "with invalid parameters" do
      it "does not create a new Org" do
        theme = create(:theme)

        expect {
          post theme_orgs_url(theme.circle, theme), params: invalid_attributes
        }.not_to change(Org, :count)
      end

      it "redirects back to the new org page" do
        theme = create(:theme)

        post theme_orgs_url(theme.circle, theme), params: invalid_attributes

        expect(response).to redirect_to(new_theme_org_url(theme.circle, theme))
      end

    end
  end

  describe "PATCH /update" do
    login_super_admin

    context "with valid parameters" do
      it "updates the requested org" do
        theme = create(:theme, circle: @admin.circles.first)
        org = create(:org, circle: @admin.circles.first)
        create(:themes_org, theme:, org:)
        new_name = "Updated Org In Theme"

        patch theme_org_url(theme.circle, theme, org), params: { org: { name: new_name, description: org.description } }

        expect(org.reload.name).to eq(new_name)
      end

      it "redirects to the org" do
        theme = create(:theme, circle: @admin.circles.first)
        org = create(:org, circle: @admin.circles.first)
        create(:themes_org, theme:, org:)

        patch theme_org_url(theme.circle, theme, org), params: { org: { name: org.name, description: org.description } }

        expect(response).to redirect_to(theme_org_url(theme.circle, theme, org))
      end
    end

    context "with invalid parameters" do
      it "redirects back to the edit org page" do
        theme = create(:theme, circle: @admin.circles.first)
        org = create(:org, circle: @admin.circles.first)
        create(:themes_org, theme:, org:)

        patch theme_org_url(theme.circle, theme, org), params: invalid_attributes

        expect(response).to redirect_to(edit_theme_org_url(theme.circle, theme, org))
      end
    end
  end

  describe "DELETE /destroy" do
    login_super_admin

    it "removes the org from the theme" do
      theme = create(:theme, circle: @admin.circles.first)
      org = create(:org, circle: @admin.circles.first)
      create(:themes_org, theme:, org:)

      expect {
        delete theme_org_url(theme.circle, theme, org)
      }.to change { ThemesOrg.where(theme:, org:).count }.by(-1)
    end

    it "redirects to the orgs list" do
      theme = create(:theme, circle: @admin.circles.first)
      org = create(:org, circle: @admin.circles.first)
      create(:themes_org, theme:, org:)

      delete theme_org_url(theme.circle, theme, org)

      expect(response).to redirect_to(theme_orgs_url(theme.circle, theme))
    end
  end

  describe "changing the ask" do
    login_super_admin

    it "saves the new ask and leaves it alone when it is not sent" do
      theme = create(:theme, circle: @admin.circles.first)
      org = create(:org, circle: theme.circle)
      themes_org = create(:themes_org, theme:, org:)

      patch theme_org_url(theme.circle, theme, org), params: { org: { ask: "750" } }
      expect(themes_org.reload.ask).to eq(Money.from_amount(750))

      patch theme_org_url(theme.circle, theme, org), params: { org: { description: "New" } }
      expect(themes_org.reload.ask).to eq(Money.from_amount(750))
    end
  end
end
