module Api
  class ApiController < ApplicationController
    skip_before_action :verify_authenticity_token

    private

    def user_not_authorized(_exception)
      head :forbidden
    end
  end
end
