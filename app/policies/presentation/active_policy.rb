class Presentation::ActivePolicy < ApplicationPolicy

  class Scope < ApplicationPolicy::Scope
  end

  def public_show?
    return false unless record
    return true if user.has_role?(:super_admin) || user.has_role?(:admin, record.circle)
    return false unless record.active?

    user.circles.include?(record.circle)
  end

  def public_memberships?
    public_show?
  end
end
