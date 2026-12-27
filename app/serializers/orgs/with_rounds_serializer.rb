# An org with every theme it has taken part in, newest first.
class Orgs::WithRoundsSerializer < Orgs::PersistedSerializer
  has_many :rounds, serializer: Themes::Orgs::RoundSerializer do
    org.themes_orgs.sort_by(&:created_at).reverse
  end
end
