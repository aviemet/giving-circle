# == Schema Information
#
# Table name: slide_parents
#
#  id              :uuid             not null, primary key
#  order           :integer
#  parentable_type :string           not null
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  parentable_id   :uuid             not null
#  slide_id        :uuid             not null
#
# Indexes
#
#  index_slide_parents_on_parentable                         (parentable_type,parentable_id)
#  index_slide_parents_on_parentable_type_and_parentable_id  (parentable_type,parentable_id)
#  index_slide_parents_on_slide_id                           (slide_id)
#
# Foreign Keys
#
#  fk_rails_...  (slide_id => slides.id)
#
class SlideParent < ApplicationRecord
  include PgSearchable

  pg_search_config(
    associated_against: {
      slide: [], parentable: [],
    },
  )

  tracked # public_activity
  resourcify # rolify

  belongs_to :slide
  belongs_to :parentable, polymorphic: true

  before_create :place_last, if: -> { order.nil? }
  after_create :increment_template_version, if: -> { parentable.is_a?(Template) }

  scope :in_deck_order, -> { order(arel_table[:order].asc.nulls_first, arel_table[:created_at].asc) }
  scope :includes_associated, -> { includes([:slide, :parentable]) }

  private

  def increment_template_version
    parentable.increment!(:version) # rubocop:disable Rails/SkipsModelValidations
  end

  def place_last
    self.order = SlideParent.where(parentable: parentable).maximum(:order).to_i + 1
  end
end
