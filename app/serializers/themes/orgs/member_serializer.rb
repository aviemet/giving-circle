# An org as members of the circle see it.
class Themes::Orgs::MemberSerializer < Orgs::PersistedSerializer
  currency_for(:ask)
end
