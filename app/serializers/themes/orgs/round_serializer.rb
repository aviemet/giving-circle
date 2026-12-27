# One theme an org took part in, with what it asked for that time.
class Themes::Orgs::RoundSerializer < ApplicationSerializer
  object_as :themes_org

  attribute :id, type: :string do
    themes_org.id
  end

  attribute :theme_id, type: :string do
    themes_org.theme_id
  end

  attribute :theme_name, type: :string do
    themes_org.theme.name
  end

  currency_for(:ask, from: :effective_ask)
end
