# One org's specific amount, in the form that edits a presentation.
class Presentations::Orgs::AmountSerializer < ApplicationSerializer
  object_as :presentations_org

  attributes :id

  attribute :org_name, type: :string do
    presentations_org.org.name
  end

  attribute :ask, type: :number, optional: true do
    presentations_org.ask&.nonzero?&.to_f
  end
end
