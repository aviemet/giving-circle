class Presentation::ActivePolicy < ApplicationPolicy

  class Scope < ApplicationPolicy::Scope
  end

  def public_show?
    return false unless record
    return true if user.has_role?(:super_admin) || user.has_role?(:admin, record.circle)
    return false unless record.active?

    user.circles.include?(record.circle)
  end

  # Memberships carry each member's funds, which are private.
  def public_memberships?
    circle_admin?
  end
end
