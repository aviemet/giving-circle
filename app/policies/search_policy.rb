# Searches every circle at once, so only super admins may use it.
class SearchPolicy < ApplicationPolicy
  def index?
    super_admin?
  end
end
