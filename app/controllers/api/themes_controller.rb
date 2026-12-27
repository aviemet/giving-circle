class Api::ThemesController < Api::ApiController
  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :theme, id: -> { params[:slug] }, scope: -> { circle.themes }, find_by: :slug

  # @route POST /api/circles/:circle_slug/themes (api_circle_themes)
  def create
    authorize Theme.new(circle:)
  end

  # @route PATCH /api/circles/:circle_slug/themes/:slug (api_circle_theme)
  # @route PUT /api/circles/:circle_slug/themes/:slug (api_circle_theme)
  def update
    authorize theme
  end

  def destroy
  end
end
