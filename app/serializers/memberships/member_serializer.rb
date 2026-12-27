class Memberships::MemberSerializer < Memberships::PersonSerializer
  attribute :account_email, type: :string, optional: true do
    person.user&.email
  end
end
