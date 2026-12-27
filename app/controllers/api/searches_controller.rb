class Api::SearchesController < Api::ApiController
  # GET api/searches
  # @route GET /api/searches (api_searches)
  def index
    authorize :search

    render json: SearchSerializer.many(
      PgSearch.multisearch(params[:search])
      .order(:searchable_type, :content),
    )
  end

end
