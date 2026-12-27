class ThemePolicy < ApplicationPolicy
  class Scope < Scope
  end

  THEME_EDIT_ROLES = [:admin, :editor].freeze

  def about?
    true
  end

  def show?
    update?
  end

  def update?
    circle_admin? || (user.present? && THEME_EDIT_ROLES.any? { |role| user.has_role?(role, record) })
  end
  alias edit? update?
end
