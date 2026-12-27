module Admin
  class Settings::TemplatesController < Settings::CircleSettingsController
    include FriendlyIdHistory
    historical_slug_redirect_values(:slug) { circle.templates }

    expose :templates, -> { search(circle.templates.includes_associated) }
    expose(
      :template,
      id: -> { params[:slug] },
      scope: -> { circle.templates.includes_associated },
      find: ->(id, scope) { scope.friendly.find(id) },
    )

    strong_params :template, permit: [:name, settings: [:finalist_count], images: [], slides: [
      :slide_index, slide: [
        :id, :name, :order, :data
      ],
    ]]

    sortable_fields %w(name)

    # @route GET /settings/:circle_slug/templates (settings_templates)
    def index
      paginated_templates = paginate(templates, :templates)

      render inertia: "Templates/Index", props: {
        templates: -> { paginated_templates.render(:index) },
        themes: -> { circle.themes.order(:name).includes(:circle).render(:index) },
        pagination: -> { {
          count: templates.size,
          **pagination_data(paginated_templates)
        } },
        circle: -> { circle.render(:options) },
      }
    end

    # @route GET /settings/:circle_slug/templates/:slug (settings_template)
    def show
      render inertia: "Templates/Show", props: {
        template: -> { template.render(:persisted) },
        slides: -> { template.slides.includes_associated.render(:deck) },
        themes: -> { circle.themes.order(:name).includes(:circle).render(:index) },
        finalist_count: -> { template.settings["finalist_count"]&.to_i || Presentation::Settings::FINALIST_COUNT_DEFAULT },
        interaction_config_template_ids: -> { template.interaction_config_templates.map(&:id) },
        message_template_ids: -> { template.message_templates.map(&:id) },
        interaction_config_templates: -> { circle.interaction_config_templates.order(:name).render(:persisted) },
        message_templates: -> { circle.message_templates.order(:name).render(:persisted) },
      }
    end

    # @route GET /settings/:circle_slug/templates/:slug/edit (edit_settings_template)
    def edit
      render inertia: "Templates/Edit", props: {
        template: template.render(:edit)
      }
    end

    # @route POST /settings/:circle_slug/templates (settings_templates)
    def create
      template = Template.new(template_params)
      template.circle = circle

      if template.save
        redirect_to settings_template_path(circle.slug, template), notice: t("templates.notices.created")
      else
        redirect_to settings_templates_path(circle.slug), inertia: { errors: template.errors }
      end
    end

    # @route PATCH /settings/:circle_slug/templates/:slug (settings_template)
    # @route PUT /settings/:circle_slug/templates/:slug (settings_template)
    def update
      if template.update(template_params)
        update_event_contents
        redirect_to settings_template_path(circle, template), notice: t("templates.notices.updated")
      else
        redirect_to edit_settings_template_path(circle, template), inertia: { errors: template.errors }
      end
    end

    # @route DELETE /settings/:circle_slug/templates (settings_templates)
    # @route DELETE /settings/:circle_slug/templates/:slug (settings_template)
    def destroy
      doomed_templates = params[:slug] ? [template] : circle.templates.where(id: params.expect(ids: []))
      Template.transaction { doomed_templates.each(&:destroy!) }

      redirect_to settings_templates_path(circle), notice: t("templates.notices.destroyed")
    end

    private

    # Only the lists that were sent are changed.
    def update_event_contents
      contents = params.permit(template: [interaction_config_template_ids: [], message_template_ids: []])[:template] || {}

      if (ids = contents[:interaction_config_template_ids])
        config_templates = circle.interaction_config_templates.where(id: ids).in_order_of(:id, ids)
        template.replace_interaction_config_templates(config_templates)
      end

      if (ids = contents[:message_template_ids])
        template.message_templates = circle.message_templates.where(id: ids)
      end
    end
  end
end
