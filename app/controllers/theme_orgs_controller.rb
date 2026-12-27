class ThemeOrgsController < ApplicationController
  MAX_IMPORT_ERRORS = 5

  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :theme, id: -> { params[:theme_slug] }, scope: -> { circle.themes }, find_by: :slug

  expose :orgs, -> { search(theme.orgs.includes_associated) }
  expose :org, id: -> { params[:slug] }, scope: -> { orgs }, find_by: :slug

  strong_params :org, permit: [:name, :ask, :description]

  strong_params :orgs do
    self.map do |org|
      org.permit(%i(name ask description decision)).to_h
    end
  end

  sortable_fields %w(name slug description)

  # @route GET /:circle_slug/themes/:theme_slug/orgs (theme_orgs)
  def index
    authorize Org.new(circle:)

    paginated_orgs = paginate(orgs, :theme_orgs)

    render inertia: "ThemeOrgs/Index", props: {
      orgs: -> { Themes::Orgs::ShowSerializer.render(paginated_orgs) },
      pagination: -> { {
        count: orgs.size,
        **pagination_data(paginated_orgs)
      } },
      theme: -> { theme.render(:inertia_share) },
      circle: -> { circle.render(:persisted) }
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/orgs/:slug (theme_org)
  def show
    authorize org
    render inertia: "ThemeOrgs/Show", props: {
      org: Themes::Orgs::ShowSerializer.render(org),
      theme: theme.render(:inertia_share),
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/orgs/new (new_theme_org)
  def new
    authorize Org.new(circle:)

    render inertia: "ThemeOrgs/New", props: {
      org: Themes::Orgs::FormDataSerializer.render(Org.new),
      theme: theme.render(:inertia_share),
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/orgs/:slug/edit (edit_theme_org)
  def edit
    authorize org
    render inertia: "ThemeOrgs/Edit", props: {
      org: Themes::Orgs::EditSerializer.render(org),
      theme: theme.render(:inertia_share),
    }
  end

  # @route GET /:circle_slug/themes/:theme_slug/orgs/import (theme_orgs_import)
  def import
    authorize Org.new(circle:)

    render inertia: "ThemeOrgs/Import", props: {
      theme: -> { theme.render(:inertia_share) },
      circle: -> { circle.render(:persisted) }
    }
  end

  # @route POST /:circle_slug/themes/:theme_slug/orgs (theme_orgs)
  def create
    authorize Org.new(circle:)

    params.key?(:orgs) ? import_orgs : add_org
  end

  # @route PATCH /:circle_slug/themes/:theme_slug/orgs/:slug (theme_org)
  # @route PUT /:circle_slug/themes/:theme_slug/orgs/:slug (theme_org)
  def update
    authorize org

    if update_org_and_ask
      redirect_to theme_org_path(params[:circle_slug], params[:theme_slug], org), notice: t("orgs.notices.updated")
    else
      redirect_to edit_theme_org_path(params[:circle_slug], params[:theme_slug], org), inertia: { errors: org.errors }
    end
  end

  # @route DELETE /:circle_slug/themes/:theme_slug/orgs/:slug (theme_org)
  def destroy
    authorize org

    ThemesOrg.find_by!(theme: theme, org: org).destroy!
    redirect_to theme_orgs_path(params[:circle_slug], params[:theme_slug]), notice: t("theme_orgs.notices.destroyed")
  end

  private

  def update_org_and_ask
    Org.transaction do
      raise ActiveRecord::Rollback unless org.update(org_params)

      theme.themes_orgs.find_by!(org:).update!(ask: org.ask || 0) if org_params.key?(:ask)
      true
    end
  end

  # The same rules as an import, so a returning org is not added to the circle twice.
  def add_org
    row = params.expect(org: %i(name ask description decision)).to_h
    theme_import = Orgs::ThemeImport.new(theme:, rows: [row])

    theme_import.save

    if theme_import.added_orgs.any?
      added_org = theme_import.added_orgs.first
      redirect_to theme_org_path(params[:circle_slug], params[:theme_slug], added_org), notice: t("theme_orgs.notices.created")
    else
      redirect_to new_theme_org_path(params[:circle_slug], params[:theme_slug]), inertia: { errors: theme_import.field_errors.fetch(1, {}) }
    end
  end

  def import_orgs
    theme_import = Orgs::ThemeImport.new(theme:, rows: orgs_params)

    theme_import.save

    if theme_import.row_errors.any?
      redirect_to theme_orgs_import_path(params[:circle_slug], params[:theme_slug]), alert: import_errors(theme_import.row_errors)
    else
      redirect_to theme_orgs_path(params[:circle_slug], params[:theme_slug]), notice: t("theme_orgs.notices.bulk_created", count: theme_import.added_count)
    end
  end

  def import_errors(errors)
    rows = errors.first(MAX_IMPORT_ERRORS).map do |row, message|
      t("theme_orgs.errors.import_row", row:, errors: message)
    end

    [t("theme_orgs.errors.import_failed"), *rows].join(" ")
  end
end
