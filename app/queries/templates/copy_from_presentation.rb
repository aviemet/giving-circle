# Saves a presentation as a new template, or back into an existing one.
class Templates::CopyFromPresentation
  def self.call(presentation:, name: nil, template: nil)
    new(presentation:, name:, template:).call
  end

  def initialize(presentation:, name: nil, template: nil)
    @presentation = presentation
    @name = name
    @template = template
  end

  def call
    Template.transaction do
      @template ||= Template.create!(
        name: @name.presence || "#{@presentation.name} Template",
        circle: @presentation.circle,
      )
      @template.update!(settings: @presentation[:settings].to_h.slice(*Presentation::Settings::TEMPLATE_KEYS))
      save_slides
      save_interactions
      save_messages
      @presentation.mark_template_synced! if updating_source?
    end

    @template
  end

  private

  def updating_source?
    @presentation.template_id == @template.id
  end

  # Slides are matched to the ones they were copied from, so other presentations stay linked to them.
  def save_slides
    existing = @template.slides.reload.index_by(&:id)
    saved_ids = @presentation.slides.map { |slide| save_slide(slide, existing[slide.source_slide_id]).id }
    leftover = existing.values.reject { |slide| saved_ids.include?(slide.id) }
    unseen, removed = leftover.partition { |slide| slide.slide_parent.created_at > last_synced_at }

    removed.each(&:destroy!)
    @template.slides.reset
    @template.reorder_slides(saved_ids + unseen.map(&:id))
  end

  def save_slide(slide, template_slide)
    if template_slide
      template_slide.replace_content_with(slide)
    else
      template_slide = @template.copy_slide(slide)
    end
    slide.update!(source_slide: template_slide, source_digest: template_slide.content_digest) if updating_source?

    template_slide
  end

  # Template slides added after this are new to the presentation, not removed from it.
  def last_synced_at
    @presentation.template_synced_at || @presentation.created_at
  end

  def save_interactions
    current = @template.interaction_config_templates.to_a
    library = @template.circle.interaction_config_templates

    @template.replace_interaction_config_templates(
      @presentation.interactions.order(:created_at).map do |interaction|
        library_item(library, current, interaction, [:config, :member_ui, :interaction_ui_template_id])
      end,
    )
  end

  def save_messages
    current = @template.message_templates.to_a
    library = @template.circle.message_templates

    @template.message_templates = @presentation.messages.order(:created_at).map { |message|
      library_item(library, current, message, [:medium, :subject, :body])
    }.uniq
  end

  # The library is shared by the whole circle, so an item that other templates use is never changed.
  def library_item(library, current, record, content_keys)
    content = content_keys.index_with { |key| record[key] }
    same = ->(item) { content.all? { |key, value| item[key] == value } }

    item = current.find { |candidate| candidate.name == record.name }
    current.delete(item)
    return item if item && same.call(item)

    if item && item.templates.where.not(id: @template.id).none?
      item.update!(content)
      return item
    end

    library.where(name: record.name).find(&same) || library.create!(name: record.name, **content)
  end
end
