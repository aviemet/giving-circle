class Memberships::EditSerializer < Memberships::PersistedSerializer
  attribute :funds, type: :number do
    membership.funds.to_f
  end

  has_one :person, serializer: Memberships::PersonSerializer
  has_many :others, serializer: Memberships::PersonSerializer
end
