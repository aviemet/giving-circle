class OrgPolicy < ApplicationPolicy
  class Scope < Scope
  end

  def import?
    create?
  end

  def about?
    true
  end
end
