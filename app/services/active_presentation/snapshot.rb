module ActivePresentation
  class Snapshot
    def self.call(presentation)
      {
        interactions: presentation.interactions.order(:created_at).map { |interaction|
          {
            id: interaction.id,
            slug: interaction.slug,
            accepting_responses: interaction.accepting_responses,
          }
        },
        element_controls: presentation.element_controls,
        deck_version: presentation.deck_version,
      }
    end
  end
end
