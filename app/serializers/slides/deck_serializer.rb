# Slides as listed in a deck, without their (large) content.
class Slides::DeckSerializer < ApplicationSerializer
  object_as :slide

  attributes(
    :id,
    :title,
    slug: { type: :string },
  )

  attribute :thumbnail_url, type: :string, optional: true do
    slide.thumbnail_url
  end
end
