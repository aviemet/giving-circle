class Presentations::ActiveController < ApplicationController
  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :theme, id: -> { params[:theme_slug] }, scope: -> { circle.themes }, find_by: :slug

  expose :presentations, -> { search(theme.presentations.includes_associated) }
  expose :presentation, id: -> { params[:presentation_slug] }, scope: -> { theme.presentations.includes_associated }, find_by: :slug
  expose :public_presentation,
    model: "Presentation",
    id: -> { params[:presentation_slug] },
    scope: -> { circle.presentations.includes(:slides, :theme) },
    find_by: :slug

  strong_params :presentation, permit: [:name]

  sortable_fields %w(name)

  # @route GET /:circle_slug/p/:presentation_slug (circle_public_presentation)
  def public_show
    disable_menu_rendering

    # The single, public entrypoint for watching a presentation
    authorize public_presentation, policy_class: Presentation::ActivePolicy

    render inertia: "Presentations/Active/PublicShow", props: {
      presentation: public_presentation.render(:presentation),
      theme: public_presentation.theme.render(:persisted),
      circle: circle.render(:persisted)
    }
  end

  # @route GET /:circle_slug/p/:presentation_slug/memberships (circle_public_presentation_memberships)
  def public_memberships
    authorize public_presentation, policy_class: Presentation::ActivePolicy

    memberships = public_presentation.memberships

    render json: {
      memberships: memberships.map { |m| m.render(:persisted) }
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/admin (theme_presentation_controls)
  def index
    authorize presentation

    render inertia: "Presentations/Active/Index", props: {
      presentation: -> { presentation.render(:show) },
      interactions: -> { presentation.interactions.order(:created_at).render(:controls) },
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/admin/overview (theme_presentation_overview)
  def overview
    authorize presentation

    render inertia: "Presentations/Active/Overview", props: {}
  end

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/admin/members (theme_presentation_members)
  def members
    authorize presentation

    finalist_interaction = PresentationValues::Finalists.finalist_source_interaction(presentation)
    finalist_interaction&.sync_interaction_memberships!

    presentation_memberships = presentation.presentations_memberships
      .includes(membership: { person: :user })
      .joins(:membership)
      .order("memberships.name ASC")

    render inertia: "Presentations/Active/Members", props: {
      presentation: -> { presentation.render(:persisted) },
      members: -> { Presentations::Active::MemberSerializer.render(presentation_memberships) },
      available_memberships: -> {
        circle.memberships.where.not(id: presentation.memberships.select(:id)).order(:name).render(:persisted)
      },
      finalist_interaction_slug: -> { finalist_interaction&.slug },
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/admin/messaging (theme_presentation_admin_messaging)
  def messaging
    authorize presentation, :messaging?

    render inertia: "Presentations/Active/Messaging", props: {
      presentation: -> { presentation.render(:persisted) },
      presentation_messages: -> { presentation.messages.order(created_at: :desc).render(:index) },
      circle: -> { circle.render(:persisted) },
      theme: -> { theme.render(:persisted) },
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/admin/settings (theme_presentation_admin_settings)
  def settings
    authorize presentation

    render inertia: "Presentations/Active/Settings", props: {}
  end
end
