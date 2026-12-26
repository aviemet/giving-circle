require "rails_helper"

RSpec.describe ActivePresentation::Snapshot do
  it "includes element_controls from the presentation" do
    presentation = create(:presentation, element_controls: {
      "slide-id" => {
        "timer-1" => {
          "Timer" => {
            "duration" => { "minutes" => 3, "seconds" => 0 },
          },
        },
      },
    },)

    result = described_class.call(presentation)

    expect(result[:element_controls]).to eq(presentation.element_controls)
  end

  it "includes the deck version so clients can notice slide edits" do
    presentation = create(:presentation)

    expect(described_class.call(presentation)[:deck_version]).to eq(presentation.deck_version)
  end
end
