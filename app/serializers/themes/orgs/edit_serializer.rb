class Themes::Orgs::EditSerializer < Orgs::EditSerializer
  attribute :ask, type: :number, optional: true do
    org.ask&.to_f
  end
end
