class Circles::IndexSerializer < Circles::PersistedSerializer
  attribute :memberships_count, type: :number do
    circle.memberships.size
  end
end
