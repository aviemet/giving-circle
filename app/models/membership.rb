# == Schema Information
#
# Table name: memberships
#
#  id             :uuid             not null, primary key
#  active         :boolean          default(TRUE), not null
#  funds_cents    :integer          default(0), not null
#  funds_currency :string           default("USD"), not null
#  name           :string           not null
#  number         :string
#  slug           :string
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  circle_id      :uuid             not null
#  person_id      :uuid             not null
#
# Indexes
#
#  index_memberships_on_circle_id  (circle_id)
#  index_memberships_on_person_id  (person_id)
#  index_memberships_on_slug       (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (circle_id => circles.id)
#  fk_rails_...  (person_id => people.id)
#
class Membership < ApplicationRecord
  ###
  # A Membership models the relationship of 1 or more People as a single Membership entity
  # This allows joint membership relationships for families
  ###

  extend FriendlyId
  friendly_id :name, use: [:slugged, :history]

  include PgSearchable
  pg_search_config(
    against: [:name, :number, :funds_cents, :active],
  )

  resourcify

  after_initialize :set_default_funds, if: :new_record?

  monetize :funds_cents, numericality: { greater_than_or_equal_to: 0 }

  # Runs first so the slug is built from the default name
  before_validation :set_default_name, on: :create, prepend: true

  # Must run before the dependent associations below are destroyed
  before_destroy :keep_when_responses_exist, unless: :destroyed_by_association

  belongs_to :circle

  validates :name, presence: true
  validates :number, presence: true

  # Primary member
  belongs_to :person

  # Optional other co-members
  has_many :memberships_people, dependent: :destroy
  has_many :others, source: :person, through: :memberships_people

  has_many :invitations, class_name: "MembershipInvitation", dependent: :destroy

  has_many :presentations_memberships, dependent: :destroy
  has_many :presentations, through: :presentations_memberships

  scope :includes_associated, -> { includes([]) }

  # Memberships that a person is on, as the primary or an additional member.
  scope :including_person, ->(person_id) {
    where(person_id:).or(where(id: MembershipsPerson.where(person_id:).select(:membership_id)))
  }

  accepts_nested_attributes_for :person

  def members
    [person, *others].compact
  end

  def pending_invitations
    invitations.pending
  end

  private

  def keep_when_responses_exist
    return unless Presentation::InteractionResponse.exists?(membership_id: id)

    errors.add(:base, I18n.t("memberships.validations.has_responses", name:))
    throw :abort
  end

  def set_default_funds
    self.funds_cents ||= 0
  end

  def set_default_name
    self.name = person&.name if name.blank?
  end
end
