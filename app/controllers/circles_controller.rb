class CirclesController < ApplicationController
  skip_before_action :authenticate_user!, only: [:about]

  # Circles where the user has a role, and circles they are a member of.
  expose :circles, -> {
    Circle.where(id: current_user.circles.pluck(:id)).or(current_user.member_circles).includes(:memberships).order(:name)
  }
  expose :circle, id: -> { params[:circle_slug] }, scope: -> { Circle.includes_associated }, find_by: :slug

  strong_params :circle, permit: [:name]

  sortable_fields %w(name)

  # @route GET /circles (circles)
  def index
    authorize circles

    render inertia: "Circles/Index", props: {
      available_circles: -> { circles.render(:index) },
      live_presentations: -> { LivePresentations.for(user: current_user).render(:live) },
      recent_themes: -> { Themes::DashboardSerializer.render(RecentThemes.for(user: current_user)) },
      can_create_circle: policy(Circle.new).create?,
    }
  end

  # @route GET /:circle_slug (circle)
  def show
    authorize circle, :visit?
    return show_to_member unless policy(circle).show?

    render inertia: "Circles/Show", props: {
      circle: -> { circle.render(:show) },
      themes: -> { circle.themes.render(:index) }
    }
  end

  # @route GET /:circle_slug/about (about_circle)
  def about
    disable_menu_rendering
    authorize circle

    render inertia: "Public/Circles/About", props: {
      circle: -> { circle.render(:persisted) },
    }
  end

  # @route GET /circles/new (new_circle)
  def new
    authorize Circle.new

    render inertia: "Circles/New", props: {
      circle: Circle.new.render(:form_data)
    }
  end

  # @route GET /:circle_slug/edit (edit_circle)
  def edit
    authorize circle

    render inertia: "Circles/Edit", props: {
      circle: circle.render(:edit)
    }
  end

  # @route POST /circles (circles)
  def create
    authorize Circle.new

    if circle.save
      current_user.add_role(:admin, circle)
      redirect_to [circle], notice: t("circles.notices.created")
    else
      redirect_to new_circle_path, inertia: { errors: circle.errors }
    end
  end

  # @route PATCH /:circle_slug (circle)
  # @route PUT /:circle_slug (circle)
  def update
    authorize circle

    if circle.update(circle_params)
      redirect_to circle, notice: t("circles.notices.updated")
    else
      redirect_to edit_circle_path, inertia: { errors: circle.errors }
    end
  end

  # @route DELETE /:circle_slug (circle)
  def destroy
    authorize circle

    circle.destroy
    redirect_to circles_url, notice: t("circles.notices.destroyed")
  end

  private

  def show_to_member
    disable_menu_rendering

    render inertia: "Circles/Member", props: {
      circle: -> { circle.render(:persisted) },
      themes: -> { circle.themes.visible_to_members.includes(:circle).order(:name).render(:persisted) },
      live_presentations: -> { LivePresentations.for(user: current_user).where(theme: circle.themes).render(:live) },
    }
  end
end
