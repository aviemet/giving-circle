class Memberships::ShowSerializer < Memberships::PersistedSerializer
  include Owned

  has_many :members, serializer: Memberships::PersonSerializer
end
