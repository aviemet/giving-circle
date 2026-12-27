require "active_support/concern"

module InertiaShare::Menu
  extend ActiveSupport::Concern

  included do
    inertia_share active_circle: lambda {
      return if instance_variable_get(:@disable_menu_rendering)

      if params[:circle_slug]
        # Use the circle from the controller if already loaded
        menu_circle = if defined?(circle) && circle&.persisted?
                        circle
                      elsif defined?(presentation) && presentation&.persisted?
                        presentation.circle
                      else
                        Circle.find_by(slug: params[:circle_slug])
                      end
        menu_circle&.render(:inertia_share)
      end
    }

    inertia_share active_theme: lambda {
      return if instance_variable_get(:@disable_menu_rendering)

      if params[:theme_slug]
        menu_theme = if defined?(theme) && theme&.persisted?
                       theme
                     elsif defined?(presentation) && presentation&.persisted?
                       presentation.theme
                     else
                       Theme.joins(:circle).find_by(slug: params[:theme_slug], circles: { slug: params[:circle_slug] })
                     end
        menu_theme&.render(:inertia_share)
      end
    }

    inertia_share active_presentation: lambda {
      return if instance_variable_get(:@disable_menu_rendering)

      if params[:presentation_slug]
        menu_presentation = if defined?(presentation) && presentation&.persisted?
                              presentation
                            else
                              Presentation.joins(theme: :circle).find_by(slug: params[:presentation_slug], circles: { slug: params[:circle_slug] })
                            end
        menu_presentation&.render(:inertia_share)
      end
    }

    inertia_share circles: lambda {
      return if instance_variable_get(:@disable_menu_rendering)

      scope = if current_user&.has_role?(:super_admin)
                Circle.order(:name)
              else
                current_user&.circles
              end
      scope&.includes(:themes)&.render(:inertia_share)
    }
  end

  def disable_menu_rendering
    @disable_menu_rendering = true
  end
end
