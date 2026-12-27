class Circles::FontPolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
  end

  def index?
    circle_role?
  end

  def create?
    circle_role?
  end

  private

  def circle_role?
    return false unless user

    return true if user.has_role?(:super_admin)

    user.circles.include?(record)
  end
end
