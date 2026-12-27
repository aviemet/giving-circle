# Builds circles that own one of everything, and addresses every route that names a circle.
module CircleIsolation
  OwnedCircle = Struct.new(:circle, :records) do
    # The value that fills a route parameter with this circle's record.
    def param(route, name)
      record = if [:slug, :id].include?(name)
                 records.fetch(RECORD_BY_CONTROLLER.fetch(route.controller))
               else
                 records.fetch(name)
               end
      name == :id ? record.id : record.slug
    end
  end

  Route = Struct.new(:verb, :pattern, :controller, :action) do
    def params
      pattern.scan(/:(\w+)/).flatten.map(&:to_sym)
    end

    # Records from the first circle up to the given parameter, and from the second one after it.
    def path(outer, inner = outer, switch_at: params.size)
      params.each_with_index.reduce(pattern) do |path, (name, index)|
        source = index < switch_at ? outer : inner
        path.sub(":#{name}", source.param(self, name))
      end
    end

    def to_s
      "#{verb} #{pattern}"
    end
  end

  # The record that `:slug` or `:id` stands for in each controller.
  RECORD_BY_CONTROLLER = {
    "api/presentations" => :presentation_slug,
    "api/presentations/interaction_memberships" => :interaction_membership,
    "api/presentations/interactions" => :interaction_slug,
    "api/presentations/messages" => :message,
    "api/presentations/slides" => :slide,
    "api/templates" => :template_slug,
    "api/templates/slides" => :template_slide,
    "api/themes" => :theme_slug,
    "memberships" => :membership_slug,
    "memberships/invitations" => :invitation,
    "orgs" => :org,
    "presentations/elements" => :element,
    "presentations/interaction_responses" => :interaction_response,
    "presentations/interactions" => :interaction_slug,
    "presentations/memberships" => :membership_slug,
    "presentations/messages" => :message,
    "presentations/slides" => :slide,
    "settings/admins" => :admin,
    "settings/integrations" => :integration,
    "settings/interaction_config_templates" => :interaction_config_template,
    "settings/message_templates" => :message_template,
    "settings/templates" => :template_slug,
    "settings/templates/slides" => :template_slide,
    "theme_orgs" => :org,
  }.freeze

  # A circle's own public pages, open to everyone on purpose.
  PUBLIC_ACTIONS = ["circles#about", "themes#about", "orgs#about"].freeze

  # Returns the same sample data whichever circle is named.
  SAMPLE_DATA_ACTIONS = ["api/circles#mock"].freeze

  # Elements are a library shared by every circle, which only super admins manage.
  SHARED_RECORD_CONTROLLERS = ["presentations/elements"].freeze

  OWNED_MODELS = [
    Circle, Theme, Org, ThemesOrg, Person, Membership, MembershipsPerson, MembershipInvitation, Role,
    Presentation, PresentationsMembership, PresentationsOrg, Slide, SlideParent,
    Presentation::Interaction, Presentation::InteractionMembership, Presentation::InteractionResponse, Presentation::Message,
    Template, InteractionConfigTemplate, MessageTemplate, Integration
  ].freeze

  # Every route that names a circle, except redirects and routes that lead to no action.
  def circle_routes
    Rails.application.routes.routes.filter_map do |route|
      pattern = route.path.spec.to_s.delete_suffix("(.:format)")
      controller = route.defaults[:controller]
      next unless pattern.include?(":circle_slug") && controller

      action = route.defaults[:action]
      next if [*PUBLIC_ACTIONS, *SAMPLE_DATA_ACTIONS].include?("#{controller}##{action}")
      next unless "#{controller}_controller".camelize.constantize.action_methods.include?(action)

      Route.new(route.verb, pattern, controller, action)
    end
  end

  # Every name holds the given name, so it can be searched for in a response.
  def create_owned_circle(name)
    circle = create(:circle, name:)
    theme = create(:theme, circle:, name: "#{name} theme")
    org = create(:org, circle:, name: "#{name} org")
    create(:themes_org, theme:, org:)
    membership = create(:membership, circle:, name: "#{name} member")
    template = create(:template, circle:, name: "#{name} template")
    presentation = create(:presentation, theme:, template:, name: "#{name} presentation", active: true)
    interaction = create(:presentation_interaction, presentation:, name: "#{name} interaction", accepting_responses: true)
    admin = create(:user)
    admin.add_role(:admin, circle)

    OwnedCircle.new(circle, {
      circle_slug: circle,
      theme_slug: theme,
      org:,
      membership_slug: membership,
      invitation: create(:membership_invitation, membership:),
      presentation_slug: presentation,
      slide: create(:slide, presentation:, title: "#{name} slide"),
      interaction_slug: interaction,
      interaction_membership: interaction.interaction_memberships.find_by!(membership:),
      interaction_response: create(:presentation_interaction_response, presentation_interaction: interaction, membership:),
      message: create(:presentation_message, presentation:, name: "#{name} message"),
      element: create(:presentation_element),
      template_slug: template,
      template_slide: create(:slide, template:, title: "#{name} template slide"),
      interaction_config_template: create(:interaction_config_template, circle:, name: "#{name} interaction template"),
      message_template: create(:message_template, circle:, name: "#{name} message template"),
      integration: create(:integration, circle:, name: "#{name} integration"),
      admin:,
    })
  end

  def owned_data
    OWNED_MODELS.index_with { |model| model.unscoped.order(:id).map(&:attributes) }
  end

  # Values that some actions read before they look up their record. Each action ignores the rest.
  def request_body(owned)
    {
      ids: owned.records.values.map(&:id),
      integration: { name: "Renamed" },
      invitation: { person_id: owned.records[:membership_slug].person_id, email: "invited@example.com" },
      orgs: [{ name: "Renamed" }],
      presentation_interaction_membership: { votes: 3 },
      slide: { title: "Renamed" },
    }
  end

  # Sends a request, reports what it did to the circles' data, and then undoes it.
  def request_and_undo(route, path, owned:)
    before = owned_data
    changed = nil

    ActiveRecord::Base.transaction(requires_new: true) do
      public_send(route.verb.downcase, path, params: route.verb == "GET" ? {} : request_body(owned))
      changed = owned_data != before
      raise ActiveRecord::Rollback
    end

    changed
  end
end
