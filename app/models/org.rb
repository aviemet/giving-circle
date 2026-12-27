# == Schema Information
#
# Table name: orgs
#
#  id          :uuid             not null, primary key
#  description :string
#  name        :string           not null
#  slug        :string
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  circle_id   :uuid             not null
#
# Indexes
#
#  index_orgs_on_circle_id  (circle_id)
#  index_orgs_on_slug       (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (circle_id => circles.id)
#
class Org < ApplicationRecord
  extend FriendlyId
  friendly_id :name, use: [:slugged, :history]

  include PgSearchable
  pg_search_config(
    against: [:name, :description],
  )

  resourcify

  validates :name, presence: true

  attribute :ask_cents
  attribute :own_ask_cents
  attribute :ask_currency
  monetize :ask_cents, allow_blank: true, allow_nil: true, numericality: { greater_than_or_equal_to: 0 }

  monetize :own_ask_cents, with_model_currency: :ask_currency, allow_nil: true, disable_validation: true

  belongs_to :circle

  has_many :themes_orgs, dependent: :destroy
  has_many :themes, through: :themes_orgs

  has_many :presentations_orgs, dependent: :destroy
  has_many :presentations, through: :presentations_orgs

  scope :includes_associated, -> { includes([:presentations_orgs, :presentations, :themes_orgs, :themes]) }

  # The ask belongs to the org's place in the theme, not to the org itself.
  def self.build_for_theme(theme, attributes)
    new(attributes).tap do |org|
      org.circle = theme.circle
      org.themes_orgs.build(theme:, ask: org.ask)
    end
  end
end
