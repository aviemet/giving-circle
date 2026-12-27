class Api::Themes::OrgMatchesController < Api::ApiController
  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :theme, id: -> { params[:theme_slug] }, scope: -> { circle.themes }, find_by: :slug

  # @route POST /api/circles/:circle_slug/themes/:theme_slug/org_matches (api_circle_theme_org_matches)
  def create
    authorize Org.new(circle:), :import?

    rows = params.expect(orgs: [[:name]]).map(&:to_h)
    matches = Orgs::ThemeImport.new(theme:, rows:).matches

    render json: Orgs::ImportMatchSerializer.render(matches)
  end
end
