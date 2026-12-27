class CirclePolicy < ApplicationPolicy
  class Scope < Scope
  end

  def index?
    user.present?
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
