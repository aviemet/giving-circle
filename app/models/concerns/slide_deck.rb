# An ordered set of slides owned by a Template or a Presentation.
module SlideDeck
  extend ActiveSupport::Concern

  # Raised when an order does not list exactly the slides in the deck.
  class OutdatedOrderError < StandardError; end

  included do
    # Must run before the join rows are deleted, or the slides are orphaned.
    before_destroy :destroy_slides, prepend: true

    has_many :slide_parents, -> { in_deck_order }, as: :parentable, dependent: :delete_all, inverse_of: :parentable
    has_many :slides, through: :slide_parents
  end

  # `slides.destroy_all` on a through association only removes the join rows.
  def destroy_slides
    slides.to_a.each(&:destroy!)
    slides.reset
    slide_parents.reset
  end

  def reorder_slides(slide_ids)
    parents = slide_parents.reload.index_by(&:slide_id)
    raise OutdatedOrderError unless parents.keys.sort == slide_ids.sort

    transaction do
      slide_ids.each.with_index(1) { |slide_id, position| parents[slide_id].update!(order: position) }
    end
    slides.reset
    slide_parents.reset
  end

  def duplicate_slide(slide)
    transaction do
      copy = copy_slide(slide, title: I18n.t("slides.duplicate_title", title: slide.title))
      ids = slides.reload.map(&:id) - [copy.id]
      reorder_slides(ids.insert(ids.index(slide.id) + 1, copy.id))
      copy
    end
  end

  # Adds a copy of the slide to the end of this deck.
  def copy_slide(slide, **attributes)
    copy = slide.dup
    copy.assign_attributes(source_slide: nil, source_digest: nil, slug: nil, **attributes)
    copy.public_send("#{model_name.singular}=", self)
    copy.save!
    copy.copy_thumbnail_from(slide)
    slides.reset
    copy
  end
end
