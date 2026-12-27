# == Schema Information
#
# Table name: themes
#
#  id                    :uuid             not null, primary key
#  description           :text
#  funding_goal_cents    :integer
#  funding_goal_currency :string           default("USD"), not null
#  heading               :string
#  name                  :string           not null
#  published_at          :datetime
#  slug                  :string
#  status                :integer          default(0)
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  circle_id             :uuid             not null
#
# Indexes
#
#  index_themes_on_circle_id  (circle_id)
#  index_themes_on_slug       (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (circle_id => circles.id)
#
class Theme < ApplicationRecord
  include BooleanTimestamp
  include FundingGoal

  extend FriendlyId
  friendly_id :name, use: [:slugged, :history]

  include PgSearchable
  pg_search_config(against: [:name])

  enum :status, { draft: 0, current: 1, past: 2, future: 3 }
  boolean_timestamp :published

  resourcify

  validates :name, presence: true

  belongs_to :circle

  has_many :presentations, dependent: :destroy

  has_many :themes_orgs, dependent: :destroy
  has_many :orgs, -> {
    # Merge ask values from join table onto org records
    select(FundingGoal.org_columns(ThemesOrg, :theme))
      .includes(:circle)
      # Override count method which would error with the above select statement
      .extending {
        def count(args = :all)
          except(:select).calculate(:count, args)
        end
      }
  }, through: :themes_orgs

  scope :visible_to_members, -> { where.not(status: :draft) }
  scope :includes_associated, -> { includes([:circle, :presentations, :themes_orgs, { presentations: :slides }]) }
end
