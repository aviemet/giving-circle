require "rails_helper"

RSpec.describe Orgs::ThemeImport do
  def import(theme, *rows)
    described_class.new(theme:, rows:).tap(&:save)
  end

  it "keeps one org with an ask for each theme when it returns for another round" do
    circle = create(:circle)
    first_theme = create(:theme, circle:)
    second_theme = create(:theme, circle:)
    import(first_theme, { name: "Food Bank", ask: 5000, description: "Meals" })
    org = circle.orgs.sole

    result = import(second_theme, { name: "food  bank ", ask: 8000, description: "Changed", decision: org.id })

    expect(result.row_errors).to be_empty
    expect(circle.orgs.sole).to have_attributes(name: "Food Bank", description: "Meals")
    expect(first_theme.themes_orgs.sole.ask).to eq(Money.from_amount(5000))
    expect(second_theme.themes_orgs.sole.ask).to eq(Money.from_amount(8000))
  end

  it "creates a separate org when told that the name is a coincidence" do
    circle = create(:circle)
    create(:org, circle:, name: "Food Bank")

    import(create(:theme, circle:), { name: "Food Bank", ask: 1, decision: "different" })

    expect(circle.orgs.where(name: "Food Bank").count).to eq(2)
  end

  it "saves nothing while a matching name has no decision" do
    circle = create(:circle)
    create(:org, circle:, name: "Food Bank")
    theme = create(:theme, circle:)

    result = import(theme, { name: "River Trust", ask: 1 }, { name: "FOOD BANK", ask: 1 })

    expect(result.row_errors.keys).to eq([2])
    expect(theme.themes_orgs.count).to eq(0)
    expect(circle.orgs.count).to eq(1)
  end

  it "asks about names repeated within the file" do
    theme = create(:theme)

    result = import(theme, { name: "Food Bank", ask: 1 }, { name: "food bank", ask: 2 })

    expect(result.row_errors.keys).to eq([1, 2])
  end

  it "leaves out skipped rows" do
    theme = create(:theme)

    result = import(theme, { name: "Food Bank", ask: 1, decision: "different" }, { name: "Food Bank", ask: 1, decision: "skip" })

    expect(result.added_count).to eq(1)
    expect(theme.themes_orgs.count).to eq(1)
  end

  it "never adds the same org to a theme twice" do
    theme = create(:theme)
    org = create(:org, circle: theme.circle, name: "Food Bank")
    create(:themes_org, theme:, org:)

    result = import(theme, { name: "Food Bank", ask: 1, decision: org.id })

    expect(result.row_errors.keys).to eq([1])
    expect(theme.themes_orgs.count).to eq(1)
  end

  it "exposes the orgs it added, whether new or returning" do
    theme = create(:theme)
    returning = create(:org, circle: theme.circle, name: "Food Bank")

    result = import(theme, { name: "Food Bank", ask: 1, decision: returning.id }, { name: "River Trust", ask: 1 })

    expect(result.added_orgs).to eq([returning, theme.circle.orgs.find_by!(name: "River Trust")])
  end

  it "keeps the errors of each failed row by field" do
    theme = create(:theme)
    org = create(:org, circle: theme.circle, name: "Food Bank")
    create(:themes_org, theme:, org:)

    result = import(theme, { name: "" }, { name: "Food Bank" }, { name: "Food Bank", decision: org.id })

    expect(result.field_errors.keys).to eq([1, 2, 3])
    expect(result.field_errors.values).to all(include(:name))
    expect(result.field_errors[3]).to eq(name: I18n.t("theme_orgs.validations.uniqueness"))
  end

  it "refuses an org from another circle" do
    theme = create(:theme)

    result = import(theme, { name: "Food Bank", ask: 1, decision: create(:org).id })

    expect(result.row_errors.keys).to eq([1])
    expect(theme.themes_orgs.count).to eq(0)
  end

  it "finds matches in the circle only, with their earlier rounds" do
    theme = create(:theme)
    org = create(:org, circle: theme.circle, name: "Food Bank")
    create(:org, name: "River Trust")

    matches = described_class.new(theme:, rows: [{ name: "River Trust" }, { name: " food bank" }]).matches

    expect(matches.map(&:row)).to eq([2])
    expect(matches.sole.orgs).to eq([org])
  end
end
