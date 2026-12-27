class Presentations::FormDataSerializer < PresentationSerializer
  has_many :slides, serializer: Slides::FormDataSerializer

  attribute :template_id, type: :string do
    presentation.template_id
  end

  attribute :funding_goal, type: :number, optional: true do
    presentation.funding_goal&.to_f
  end

  # Named after the nested attributes that the form sends back.
  has_many :presentations_orgs_attributes, serializer: Presentations::Orgs::AmountSerializer do
    presentation.presentations_orgs.includes(:org).sort_by { |presentations_org| presentations_org.org.name.downcase }
  end
end
