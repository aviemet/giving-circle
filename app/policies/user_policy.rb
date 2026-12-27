class UserPolicy < ApplicationPolicy
  class Scope < Scope
  end

  def update_table_preferences?
    own_record? || circle_admin?
  end

  def update_user_preferences?
    own_record? || circle_admin?
  end

  private

  def own_record?
    user.present? && user == record
  end
end
