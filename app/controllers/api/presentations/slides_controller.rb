class Api::Presentations::SlidesController < Api::ApiController
  include SlideDeckActions

  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :presentation, id: -> { params[:presentation_slug] }, scope: -> { circle.presentations.includes_associated }, find_by: :slug

  expose :slides, -> { presentation.slides.includes_associated }
  expose :slide, id: -> { params[:slug] }, scope: -> { presentation.slides }, find: ->(id, scope) { scope.friendly.find(id) }

  strong_params :slide, permit: [:title, :thumbnail, data: {}]

  # @route POST /api/circles/:circle_slug/presentations/:presentation_slug/slides (api_circle_presentation_slides)
  def create
    authorize Slide.new(presentation:), policy_class: slide_policy

    slide.presentation = presentation

    if slide.save
      deck_changed
      render json: slide.render(:deck), status: :created
    else
      render json: { errors: slide.errors }, status: :unprocessable_content
    end
  end

  # @route PATCH /api/circles/:circle_slug/presentations/:presentation_slug/slides/:slug (api_circle_presentation_slide)
  # @route PUT /api/circles/:circle_slug/presentations/:presentation_slug/slides/:slug (api_circle_presentation_slide)
  def update
    authorize slide, policy_class: slide_policy

    if slide.update(slide_params)
      deck_changed
      render json: slide.render(:deck), status: :accepted
    else
      render json: { errors: slide.errors }, status: :unprocessable_content
    end
  end

  private

  def deck
    presentation
  end

  def slide_policy
    Presentation::SlidePolicy
  end

  def deck_changed
    ActivePresentation::Cache.schedule_refresh(presentation.id)
  end
end
