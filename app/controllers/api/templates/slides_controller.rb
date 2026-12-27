class Api::Templates::SlidesController < Api::ApiController
  include SlideDeckActions

  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :template, id: -> { params[:template_slug] }, scope: -> { circle.templates.includes_associated }, find_by: :slug

  expose :slides, -> { template.slides.includes_associated }
  expose :slide, id: -> { params[:slug] }, scope: -> { template.slides }, find: ->(id, scope) { scope.friendly.find(id) }

  strong_params :slide, permit: [:title, :thumbnail, data: {}]

  # @route POST /api/circles/:circle_slug/templates/:template_slug/slides (api_circle_template_slides)
  def create
    authorize Slide.new(template:), policy_class: slide_policy

    slide.template = template

    if slide.save
      render json: slide.render(:deck), status: :created
    else
      render json: { errors: slide.errors }, status: :unprocessable_content
    end
  end

  # @route PATCH /api/circles/:circle_slug/templates/:template_slug/slides/:slug (api_circle_template_slide)
  # @route PUT /api/circles/:circle_slug/templates/:template_slug/slides/:slug (api_circle_template_slide)
  def update
    authorize slide, policy_class: slide_policy

    if slide.update(slide_params)
      render json: slide.render(:deck), status: :accepted
    else
      render json: { errors: slide.errors }, status: :unprocessable_content
    end
  end

  private

  def deck
    template
  end

  def slide_policy
    Template::SlidePolicy
  end
end
