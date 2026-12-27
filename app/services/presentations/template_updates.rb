# Offers template slides that were added or changed since a presentation last looked.
class Presentations::TemplateUpdates
  # Raised when the template changed after the offered updates were shown.
  class OutdatedVersionError < StandardError; end

  Change = Data.define(:source, :slide) do
    def added?
      slide.nil?
    end

    def edited?
      !added? && slide.content_digest != slide.source_digest
    end
  end

  def initialize(presentation)
    @presentation = presentation
    @template = presentation.template
  end

  def changes
    return [] if @template.nil? || @presentation.template_version.to_i >= @template.version

    template_parents.filter_map do |slide_parent|
      source = slide_parent.slide
      slide = local_copies[source.id]
      next unless slide ? changed?(source, slide) : slide_parent.created_at > last_synced_at

      Change.new(source:, slide:)
    end
  end

  # Slides are changed in place, so anything that refers to them keeps working.
  def apply(source_slide_ids, version:)
    raise OutdatedVersionError if @template.nil?

    @presentation.transaction do
      @template.lock!
      raise OutdatedVersionError unless @template.version == version

      changes.select { |change| source_slide_ids.include?(change.source.id) }.each { |change| apply_change(change) }
      @presentation.mark_template_synced!
    end
  end

  private

  def apply_change(change)
    digest = change.source.content_digest
    return change.slide.replace_content_with(change.source, source_digest: digest) unless change.added?

    copy = @presentation.copy_slide(change.source, source_slide: change.source, source_digest: digest)
    place_as_in_template(copy, change.source)
    local_copies[change.source.id] = copy
  end

  # Follows the slide it comes after in the template, or goes first.
  def place_as_in_template(copy, source)
    source_ids = template_parents.map(&:slide_id)
    previous_ids = source_ids.take(source_ids.index(source.id)).reverse
    previous_copy = local_copies.values_at(*previous_ids).compact.first

    ids = @presentation.slides.reload.map(&:id) - [copy.id]
    position = previous_copy ? ids.index(previous_copy.id) + 1 : 0
    @presentation.reorder_slides(ids.insert(position, copy.id))
  end

  def changed?(source, slide)
    digest = source.content_digest
    digest != slide.source_digest && digest != slide.content_digest
  end

  def last_synced_at
    @presentation.template_synced_at || @presentation.created_at
  end

  def template_parents
    @template_parents ||= @template.slide_parents.includes(slide: { thumbnail_attachment: :blob }).to_a
  end

  def local_copies
    @local_copies ||= @presentation.slides
      .includes(thumbnail_attachment: :blob)
      .select(&:source_slide_id)
      .index_by(&:source_slide_id)
  end
end
