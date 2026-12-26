class PresentationPolicy < ApplicationPolicy
  class Scope < Scope
  end

  def activate?
    circle_admin?
  end

  def deactivate?
    circle_admin?
  end

  def switch_slide?
    circle_admin?
  end

  def manage_members?
    circle_admin?
  end

  def subscribe?
    return false unless user
    return true if user.has_role?(:super_admin) || user.circles.include?(record.circle)

    record.membership_for_user(user).present?
  end

  def controls?
    circle_admin?
  end

  def index?
    circle_admin?
  end

  def overview?
    circle_admin?
  end

  def members?
    circle_admin?
  end

  def messaging?
    circle_admin?
  end

  def settings?
    circle_admin?
  end

  def show?
    true
  end

  def save_as_template?
    true
  end

  private

  def circle_admin?
    return false unless user

    user.has_role?(:super_admin) || user.has_role?(:admin, record.circle)
  end
end
