module Admin
  class Settings::AdminsController < Settings::CircleSettingsController
    # @route GET /settings/:circle_slug/admins (settings_admins)
    def index
      render inertia: "Settings/Admins/Index", props: {
        admins: -> { Circles::AdminSerializer.render(circle.admins.includes(:person).order(:email)) },
        candidates: -> { Circles::AdminSerializer.render(circle.admin_candidates.includes(:person).order(:email)) },
      }
    end

    # @route POST /settings/:circle_slug/admins (settings_admins)
    def create
      circle.admin_candidates.find(params.expect(:user_id)).add_role(:admin, circle)

      redirect_to settings_admins_path(circle), notice: t("settings.admins.notices.added")
    end

    # @route DELETE /settings/:circle_slug/admins/:id (settings_admin)
    def destroy
      admin = circle.admins.find(params.expect(:id))

      if circle.remove_admin(admin)
        redirect_to after_removal_path(admin), notice: t("settings.admins.notices.removed")
      else
        redirect_to settings_admins_path(circle), alert: t("settings.admins.errors.last_admin")
      end
    end

    private

    # Admins who remove themselves can no longer open this page.
    def after_removal_path(admin)
      return circles_path if admin == current_user && !current_user.has_role?(:super_admin)

      settings_admins_path(circle)
    end
  end
end
