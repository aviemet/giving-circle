class Template::SlidePolicy < ApplicationPolicy

  class Scope < ApplicationPolicy::Scope
  end

  private

  def circle
    record.try(:template)&.circle
  end
end
