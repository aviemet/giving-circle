require "rails_helper"

RSpec.describe ActivePresentationChannel, type: :channel do
  def user_with_role(role, circle)
    create(:user).tap { |user| user.add_role(role, circle) }
  end

  it "subscribes circle members and sends the live slide" do
    presentation = create(:presentation)
    slide = create(:slide)
    presentation.slides << slide
    presentation.update!(active_slide: slide)
    stub_connection(current_user: user_with_role(:editor, presentation.circle))

    subscribe(presentation_id: presentation.id)

    expect(subscription).to be_confirmed
    expect(subscription).to have_stream_for(presentation)
    expect(transmissions.last["active_presentation"]).to include("active_slide_id" => slide.id)
  end

  it "subscribes presentation members without a circle role" do
    presentation = create(:presentation)
    user = create(:user)
    membership = create(:membership, circle: presentation.circle, person: user.person)
    create(:presentations_membership, presentation:, membership:)
    stub_connection(current_user: user)

    subscribe(presentation_id: presentation.id)

    expect(subscription).to be_confirmed
  end

  it "rejects outsiders" do
    presentation = create(:presentation)
    stub_connection(current_user: create(:user))

    subscribe(presentation_id: presentation.id)

    expect(subscription).to be_rejected
  end

  it "lets circle admins switch the active slide" do
    presentation = create(:presentation)
    slide = create(:slide)
    presentation.slides << slide
    stub_connection(current_user: user_with_role(:admin, presentation.circle))
    subscribe(presentation_id: presentation.id)

    expect {
      perform :switch_slide, { "slide_id" => slide.id }
    }.to have_broadcasted_to(presentation).with(type: "slide_switched", active_slide: slide.id)

    expect(presentation.reload.active_slide).to eq(slide)
  end

  it "ignores slide switches from members who are not admins" do
    presentation = create(:presentation)
    slide = create(:slide)
    presentation.slides << slide
    stub_connection(current_user: user_with_role(:editor, presentation.circle))
    subscribe(presentation_id: presentation.id)

    perform :switch_slide, { "slide_id" => slide.id }

    expect(presentation.reload.active_slide).to be_nil
  end

  it "rejects admins of another circle" do
    presentation = create(:presentation)
    stub_connection(current_user: user_with_role(:admin, create(:circle)))

    subscribe(presentation_id: presentation.id)

    expect(subscription).to be_rejected
  end

  it "does not show another circle's slide" do
    presentation = create(:presentation)
    slide = create(:slide, presentation: create(:presentation))
    stub_connection(current_user: user_with_role(:admin, presentation.circle))
    subscribe(presentation_id: presentation.id)

    expect { perform :switch_slide, { "slide_id" => slide.id } }.to raise_error(ActiveRecord::RecordNotFound)

    expect(presentation.reload.active_slide).to be_nil
  end
end
