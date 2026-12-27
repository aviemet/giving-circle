class Presentation::InteractionResponsePolicy < ApplicationPolicy

  class Scope < ApplicationPolicy::Scope
  end

  private

  def circle
    record.try(:presentation_interaction)&.presentation&.circle
  end
end
