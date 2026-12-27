# == Schema Information
#
# Table name: circles
#
#  id         :uuid             not null, primary key
#  mock_data  :boolean          default(FALSE), not null
#  name       :string           not null
#  settings   :jsonb            not null
#  slug       :string
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_circles_on_slug  (slug) UNIQUE
#
class Circle < ApplicationRecord
  extend FriendlyId
  friendly_id :name, use: [:slugged, :history]

  include PgSearchable
  pg_search_config(against: [:name])

  resourcify

  validates :name, presence: true

  has_many :themes, dependent: :restrict_with_error
  has_many :orgs, dependent: :restrict_with_error
  has_many :memberships, dependent: :restrict_with_error
  has_many :templates, dependent: :restrict_with_error
  has_many :interaction_config_templates, dependent: :restrict_with_error
  has_many :message_templates, dependent: :restrict_with_error
  has_many :integrations, dependent: :destroy
  has_many :presentations, through: :themes

  has_many_attached :fonts

  scope :includes_associated, -> { includes([:presentations, :memberships, :orgs, :themes]) }

  def settings
    Circle::Settings.new(self)
  end

  def settings=(value)
    write_attribute(:settings, value.to_h.stringify_keys)
  end

  def admins
    User.where(id: User.joins(:roles).where(roles: { name: "admin", resource_type: "Circle", resource_id: id }).select(:id))
  end

  # People on this circle's memberships who can sign in and are not admins yet.
  def admin_candidates
    additional_people = MembershipsPerson.where(membership: memberships)

    User.where(person_id: memberships.select(:person_id))
      .or(User.where(person_id: additional_people.select(:person_id)))
      .where.not(id: admins.select(:id))
  end

  # Returns false for the last admin. The lock keeps two admins from being removed at the same moment.
  def remove_admin(user)
    with_lock do
      next false if admins.where.not(id: user.id).none?

      user.remove_role(:admin, self)
      true
    end
  end

  # MockCircle should be used if mock data is needed, these scopes separate the two models
  default_scope { where(mock_data: false) }
  scope :with_mock, -> { unscoped }
  scope :mock_only, -> { unscoped.where(mock_data: true) }
end
