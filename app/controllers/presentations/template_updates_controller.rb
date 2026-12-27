class Presentations::TemplateUpdatesController < ApplicationController
  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :theme, id: -> { params[:theme_slug] }, scope: -> { circle.themes }, find_by: :slug
  expose :presentation, id: -> { params[:presentation_slug] }, scope: -> { theme.presentations }, find_by: :slug

  before_action -> { authorize presentation, :update_from_template? }

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/template_updates (theme_presentation_template_updates)
  def index
    render inertia: "Presentations/TemplateUpdates/Index", props: {
      template_updates: -> {
        Presentations::TemplateUpdateSerializer.render(Presentations::TemplateUpdates.new(presentation).changes)
      },
      template: -> { presentation.template&.render(:persisted) },
      template_version: -> { presentation.template&.version },
    }
  end

  # @route POST /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/template_updates (theme_presentation_template_updates)
  def create
    Presentations::TemplateUpdates.new(presentation).apply(
      params.permit(source_slide_ids: [])[:source_slide_ids].to_a,
      version: params.expect(:template_version).to_i,
    )
    ActivePresentation::Cache.schedule_refresh(presentation.id)

    redirect_to theme_presentation_slides_path(params[:circle_slug], params[:theme_slug], presentation),
      notice: t("presentations.template_updates.notices.applied")
  rescue Presentations::TemplateUpdates::OutdatedVersionError
    redirect_to theme_presentation_template_updates_path(params[:circle_slug], params[:theme_slug], presentation),
      alert: t("presentations.template_updates.notices.outdated")
  end
end
