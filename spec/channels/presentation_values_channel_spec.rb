require "rails_helper"

RSpec.describe PresentationValuesChannel, type: :channel do
  let(:presentation) { create(:presentation) }
  let(:org) { create(:org, circle: presentation.circle) }

  before do
    user = create(:user)
    user.add_role(:editor, presentation.circle)
    stub_connection(current_user: user)
    PresentationValues::RedisStore.reset!
    create(:presentations_org, presentation: presentation, org: org)
    create(:presentation_interaction, presentation: presentation)
  end

  it "subscribes and streams for the presentation" do
    subscribe(presentation_id: presentation.id)

    expect(subscription).to be_confirmed
    expect(subscription).to have_stream_for(presentation)
  end

  it "transmits presentation values on subscribe" do
    subscribe(presentation_id: presentation.id)

    expect(transmissions.last).to include(
      "type" => "presentation_values_updated",
      "presentation_values" => {
        "allocated_totals" => [
          {
            "org_id" => org.id,
            "allocated_cents" => 0,
            "currency" => "USD",
          },
        ],
        "vote_counts" => [],
        "money_totals" => [],
        "rank_totals" => [],
        "org_vote_totals" => [],
        "pledge_totals" => [],
        "finalist_org_ids" => [org.id],
        "funding_totals" => [
          {
            "org_id" => org.id,
            "funding_cents" => 0,
            "currency" => "USD",
          },
        ],
        "funded_org_ids" => [],
        "leverage" => {
          "total_ask_cents" => 0,
          "remaining_cents" => 0,
          "currency" => "USD",
        },
      },
    )
  end

  it "rejects outsiders" do
    stub_connection(current_user: create(:user))

    subscribe(presentation_id: presentation.id)

    expect(subscription).to be_rejected
  end

  it "rejects admins of another circle" do
    other_admin = create(:user)
    other_admin.add_role(:admin, create(:circle))
    stub_connection(current_user: other_admin)

    subscribe(presentation_id: presentation.id)

    expect(subscription).to be_rejected
  end
end
