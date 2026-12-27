class Presentations::TemplateUpdateSerializer < ApplicationSerializer
  object_as :change

  attribute :id, type: :string do
    change.source.id
  end

  attribute :title, type: :string do
    change.source.title.to_s
  end

  attribute :thumbnail_url, type: :string, optional: true do
    change.source.thumbnail_url
  end

  attribute :current_title, type: :string, optional: true do
    change.slide&.title
  end

  attribute :current_thumbnail_url, type: :string, optional: true do
    change.slide&.thumbnail_url
  end

  attribute :added, type: :boolean do
    change.added?
  end

  attribute :edited, type: :boolean do
    change.edited?
  end
end
