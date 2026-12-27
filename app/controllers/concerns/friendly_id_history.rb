module FriendlyIdHistory
  extend ActiveSupport::Concern

  class_methods do
    # The block returns the records the address may lead to, which belong to the circle in the URL.
    def historical_slug_redirect_values(slug_param, &)
      before_action :handle_historical_slug_redirect

      define_method :handle_historical_slug_redirect do
        return unless params[slug_param]

        record = instance_exec(&).friendly.find(params.expect(slug_param))
        return unless should_redirect_for_historical_slug?(record, slug_param)

        # The new address contains the record's name, so it is only for people who can open the record.
        authorize record, :show?
        redirect_to current_record_path(record, slug_param), status: :moved_permanently
      end
    end
  end

  private

  def should_redirect_for_historical_slug?(record, slug_param)
    # Default implementation - controllers can override
    params[slug_param] != record.slug
  end

  # The address of the current request, with the record's slug replaced.
  def current_record_path(record, slug_param)
    url_for(request.path_parameters.merge(slug_param => record.slug, only_path: true))
  end
end
