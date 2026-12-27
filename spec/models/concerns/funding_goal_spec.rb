require "rails_helper"

RSpec.describe FundingGoal do
  def theme_with_orgs(goal:, asks:)
    theme = create(:theme, funding_goal_cents: goal)
    asks.each do |name, ask_cents|
      create(:themes_org, theme:, org: create(:org, circle: theme.circle, name:), ask_cents:)
    end
    theme
  end

  def asks(owner)
    owner.orgs.reload.to_h { |org| [org.name, org.ask.cents] }
  end

  it "uses an org's specific amount, or else the goal" do
    theme = theme_with_orgs(goal: 500_00, asks: { "Specific" => 200_00, "Blank" => nil, "Zero" => 0 })

    expect(asks(theme)).to eq("Specific" => 200_00, "Blank" => 500_00, "Zero" => 500_00)
    expect(theme.orgs.to_h { |org| [org.name, org.own_ask&.cents] }).to eq("Specific" => 200_00, "Blank" => nil, "Zero" => nil)
  end

  it "is zero, which means no limit, without a goal or a specific amount" do
    expect(asks(theme_with_orgs(goal: nil, asks: { "Blank" => nil }))).to eq("Blank" => 0)
  end

  it "gives each theme's entries that theme's goal" do
    org = create(:org)
    first = create(:theme, circle: org.circle, funding_goal_cents: 100_00)
    second = create(:theme, circle: org.circle, funding_goal_cents: 300_00)
    [first, second].each { |theme| create(:themes_org, theme:, org:, ask_cents: nil) }

    expect([first, second].map { |theme| theme.orgs.sole.ask.cents }).to eq([100_00, 300_00])
  end

  it "refuses a negative goal" do
    expect(build(:theme, funding_goal_cents: -1)).not_to be_valid
  end

  describe "a presentation" do
    it "starts with the theme's amounts and ignores later changes to the theme" do
      theme = theme_with_orgs(goal: 500_00, asks: { "Specific" => 200_00, "Blank" => nil })
      presentation = create(:presentation, theme:)

      theme.update!(funding_goal_cents: 900_00)
      theme.themes_orgs.find_each { |themes_org| themes_org.update!(ask_cents: 700_00) }
      presentation.presentations_orgs.find_each(&:save!)

      expect(asks(presentation)).to eq("Specific" => 200_00, "Blank" => 500_00)
    end

    it "changes its own amounts only while it is not live" do
      theme = theme_with_orgs(goal: 500_00, asks: { "Blank" => nil })
      presentation = create(:presentation, theme:)
      entry = presentation.presentations_orgs.sole
      expect(presentation.update(funding_goal_cents: 600_00)).to be(true)
      expect(entry.update(ask_cents: 50_00)).to be(true)

      presentation.update!(active: true)

      expect(presentation.update(funding_goal_cents: 700_00)).to be(false)
      expect(presentation.reload.update(presentations_orgs_attributes: [{ id: entry.id, ask: "70" }])).to be(false)
      expect(presentation.reload.update(name: "Renamed")).to be(true)
      expect(asks(presentation)).to eq("Blank" => 50_00)
    end

    it "uses the goal for funded orgs and leverage" do
      theme = theme_with_orgs(goal: 100_00, asks: { "Specific" => 200_00, "Blank" => nil })
      presentation = create(:presentation, theme:)
      totals = presentation.orgs.map { |org| { org_id: org.id, allocated_cents: 100_00, currency: "USD" } }

      values = PresentationValues::Composer.enrich(presentation, { allocated_totals: totals })

      expect(values[:funded_org_ids]).to eq([presentation.orgs.find_by!(name: "Blank").id])
      expect(values[:leverage]).to include(total_ask_cents: 300_00, remaining_cents: 100_00)
    end
  end
end
