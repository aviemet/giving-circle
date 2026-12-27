require "rails_helper"

RSpec.describe Interactions::MemberUiPresets do
  it "leaves the background color out, so new screens follow each member's light or dark mode" do
    presets = [described_class::ALLOCATION, described_class::FINALIST_VOTE, described_class::PLEDGES, described_class::ORG_VOTE]

    expect(presets.map { |preset| preset.dig("root", "props", "background", "color") }).to all(eq(""))
  end
end
