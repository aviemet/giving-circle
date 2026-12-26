class ActivePresentationChannel < ApplicationCable::Channel
  def subscribed
    presentation = Presentation.find(params[:presentation_id])
    return reject unless PresentationPolicy.new(current_user, presentation).subscribe?

    stream_for presentation

    # The cached snapshot is only refreshed while active, and slide switches bypass it.
    snapshot = presentation.active? ? ActivePresentation::Cache.fetch(presentation.id) : ActivePresentation::Snapshot.call(presentation)

    transmit({
      type: "active_presentation_updated",
      active_presentation: snapshot.merge(active_slide_id: presentation.active_slide_id),
    })
  end

  def unsubscribed
    # Any cleanup needed when channel is unsubscribed
  end

  def switch_slide(data)
    presentation = Presentation.find(params[:presentation_id])
    return unless PresentationPolicy.new(current_user, presentation).switch_slide?

    slide = presentation.slides.find(data["slide_id"])

    presentation.update!(active_slide: slide)

    ActivePresentationChannel.broadcast_to(presentation, {
      type: "slide_switched",
      active_slide: slide.id
    })
  end

  def self.broadcast_state(presentation, snapshot)
    broadcast_to(presentation, {
      type: "active_presentation_updated",
      active_presentation: snapshot,
    })
  end
end
