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
class ThemeSerializer < ApplicationSerializer
  object_as :theme

  identifier :slug

  attributes(
    :name,
    :heading,
    :description,
    :published_at,
    :status,
  )
end
