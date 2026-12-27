class Orgs::ImportMatchSerializer < ApplicationSerializer
  object_as :match

  attribute :id, type: :string do
    match.row.to_s
  end

  attribute :row, type: :number do
    match.row
  end

  attribute :name, type: :string do
    match.name
  end

  attribute :repeated_in_file, type: :boolean do
    match.repeated_in_file
  end

  has_many :orgs, serializer: Orgs::WithRoundsSerializer
end
