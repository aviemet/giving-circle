class Themes::Orgs::EditSerializer < Orgs::EditSerializer
  # Only a specific amount, so saving the form does not turn the theme's goal into one.
  attribute :ask, type: :number, optional: true do
    org.own_ask&.to_f
  end
end
