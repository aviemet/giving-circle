# A person as seen by the admins of a circle they belong to.
class Memberships::PersonSerializer < ApplicationSerializer
  object_as :person

  attributes(
    id: { type: :string, optional: true },
    first_name: { type: :string },
    last_name: { type: :string },
    name: { type: :string },
  )

  attribute :has_account, type: :boolean do
    person.account?
  end
end
