# What a member needs to join a running presentation.
class Presentations::LiveSerializer < ApplicationSerializer
  object_as :presentation

  attributes :id, :name

  attribute :slug, type: :string do
    presentation.slug
  end

  attribute :theme_name, type: :string do
    presentation.theme.name
  end

  belongs_to :circle, serializer: Circles::OptionsSerializer
end
