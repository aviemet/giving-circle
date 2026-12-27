class Themes::Orgs::FormDataSerializer < Orgs::FormDataSerializer
  attribute :ask, type: :number, optional: true do
    org.ask&.to_f
  end
end
