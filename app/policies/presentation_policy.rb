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
    circle_admin?
  end

  # Anyone who can create a presentation can also turn one into a template.
  def save_as_template?
    create? || circle_admin?
  end

  def update_from_template?
    circle_admin?
  end
end
