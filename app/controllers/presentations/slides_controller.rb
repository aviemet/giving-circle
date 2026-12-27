class Presentations::SlidesController < ApplicationController
  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :theme, id: -> { params[:theme_slug] }, scope: -> { circle.themes }, find_by: :slug
  expose :presentation, id: -> { params[:presentation_slug] }, scope: -> { theme.presentations }, find_by: :slug

  expose :slides, ->{ search(presentation.slides.includes_associated) }
  expose :slide, id: ->{ params[:slug] }, scope: ->{ presentation.slides }, find: ->(id, scope) { scope.friendly.find(id) }

  strong_params :slide, permit: [:title, data: {}]

  sortable_fields %w(title data)

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides (theme_presentation_slides)
  def index
    authorize presentation

    render inertia: "Presentations/Slides/Index", props: {
      slides: -> { presentation.slides.includes_associated.render(:deck) },
      template_update_count: -> { Presentations::TemplateUpdates.new(presentation).changes.size },
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides/:slug (theme_presentation_slide)
  def show
    authorize slide, policy_class: Presentation::SlidePolicy

    render inertia: "Presentations/Slides/Show", props: {
      slide: -> { slide.render(:show) }
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides/new (new_theme_presentation_slide)
  def new
    authorize Slide.new(presentation:), policy_class: Presentation::SlidePolicy

    render inertia: "Presentations/Slides/New", props: {
      slide: Slide.new.render(:form_data)
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides/:slug/edit (edit_theme_presentation_slide)
  def edit
    authorize slide, policy_class: Presentation::SlidePolicy

    render inertia: "Presentations/Slides/Edit", props: {
      slide: slide.render(:edit),
      slides: -> { presentation.slides.includes_associated.render(:deck) },
    }
  end

  # @route POST /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides (theme_presentation_slides)
  def create
    authorize Slide.new(presentation:), policy_class: Presentation::SlidePolicy

    slide.presentation = presentation

    if slide.save
      ActivePresentation::Cache.schedule_refresh(presentation.id)
      redirect_to theme_presentation_slide_url(
        params[:circle_slug],
        params[:theme_slug],
        params[:presentation_slug],
        slide,
      ), notice: t("slides.notices.created")
    else
      redirect_to new_theme_presentation_slide_url(
        params[:circle_slug],
        params[:theme_slug],
        params[:presentation_slug],
      ), inertia: { errors: slide.errors }
    end
  end

  # @route PATCH /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides/:slug (theme_presentation_slide)
  # @route PUT /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides/:slug (theme_presentation_slide)
  def update
    authorize slide, policy_class: Presentation::SlidePolicy

    if slide.update(slide_params)
      ActivePresentation::Cache.schedule_refresh(presentation.id)
      redirect_to theme_presentation_slide_url(
        params[:circle_slug],
        params[:theme_slug],
        params[:presentation_slug],
        slide,
      ), notice: t("slides.notices.updated")
    else
      redirect_to edit_theme_presentation_slide_url(
        params[:circle_slug],
        params[:theme_slug],
        params[:presentation_slug],
        slide,
      ), inertia: { errors: slide.errors }
    end
  end

  # @route DELETE /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/slides/:slug (theme_presentation_slide)
  def destroy
    authorize slide, policy_class: Presentation::SlidePolicy

    slide.destroy!
    ActivePresentation::Cache.schedule_refresh(presentation.id)
    redirect_to theme_presentation_slides_url(params[:circle_slug], params[:theme_slug], params[:presentation_slug]), notice: t("slides.notices.destroyed")
  end

end
