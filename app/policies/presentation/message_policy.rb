class Presentation::MessagePolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
  end

  private

  def circle
    record.try(:presentation)&.circle
  end
end
