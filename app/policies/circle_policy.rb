class CirclePolicy < ApplicationPolicy
  class Scope < Scope
  end

  def index?
    user.present?
  end

  # Opens the circle's page, which shows less to members than to admins.
  def visit?
    show? || circle_member?
  end

  def about?
    true
  end

  def create?
    super_admin?
  end

  def destroy?
    super_admin?
  end

  private

  def circle
    record if record.is_a?(Circle)
  end
end
