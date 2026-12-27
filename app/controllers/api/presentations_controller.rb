class Api::PresentationsController < Api::ApiController
  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug

  expose :presentations, -> { search(circle.presentations.includes_associated) }
  expose(
    :presentation,
    id: -> { params[:slug] || params[:presentation_slug] },
    scope: -> { circle.presentations.includes_associated },
    find_by: :slug,
  )

  strong_params :presentation, permit: [:name, :theme_id]

  # @route POST /api/circles/:circle_slug/presentations (api_circle_presentations)
  def create
    authorize Presentation.new(theme: Theme.new(circle:))
  end

  # @route PATCH /api/circles/:circle_slug/presentations/:slug (api_circle_presentation)
  # @route PUT /api/circles/:circle_slug/presentations/:slug (api_circle_presentation)
  def update
    authorize presentation
  end

  # @route DELETE /api/circles/:circle_slug/presentations/:slug (api_circle_presentation)
  def destroy
    authorize presentation
  end
end
