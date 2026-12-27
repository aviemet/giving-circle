# Deck actions shared by the template and presentation slide APIs.
# Controllers define `deck` and `slide_policy`, and may override `deck_changed`.
module SlideDeckActions
  extend ActiveSupport::Concern

  def duplicate
    authorize slide, :create?, policy_class: slide_policy

    deck.duplicate_slide(slide)
    render_changed_deck
  end

  def reorder
    authorize Slide.new(deck.model_name.singular => deck), :update?, policy_class: slide_policy

    deck.reorder_slides(params.expect(slide_ids: []))
    render_changed_deck
  rescue SlideDeck::OutdatedOrderError
    render json: { errors: { slide_ids: [t("slides.errors.deck_changed")] } }, status: :unprocessable_content
  end

  def destroy
    authorize slide, policy_class: slide_policy

    slide.destroy!
    render_changed_deck
  end

  private

  def render_changed_deck
    deck_changed
    render json: { slides: deck.slides.includes_associated.reload.render(:deck) }
  end

  def deck_changed; end
end
