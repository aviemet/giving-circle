# An account that manages a circle, or could.
class Circles::AdminSerializer < ApplicationSerializer
  object_as :user

  attributes :id, :email

  attribute :name, type: :string do
    user.person&.name.presence || user.email
  end
end
