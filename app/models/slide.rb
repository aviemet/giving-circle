# == Schema Information
#
# Table name: slides
#
#  id              :uuid             not null, primary key
#  data            :jsonb
#  slug            :string
#  source_digest   :string
#  title           :string
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  source_slide_id :uuid
#
# Indexes
#
#  index_slides_on_slug             (slug)
#  index_slides_on_source_slide_id  (source_slide_id)
#
# Foreign Keys
#
#  fk_rails_...  (source_slide_id => slides.id)
#
class Slide < ApplicationRecord
  include PgSearchable

  extend FriendlyId
  friendly_id :title, use: [:history, :scoped], scope: :deck_key

  after_update :increment_template_version, if: :saved_change_to_content?

  def should_generate_new_friendly_id?
    title_changed? || super
  end

  pg_search_config(against: [:title, :data, :slug])

  tracked # public_activity
  resourcify # rolify

  has_many_attached :images
  has_one_attached :thumbnail

  has_one :slide_parent, dependent: :delete
  has_one :template, through: :slide_parent, source: :parentable, source_type: "Template"
  has_one :presentation, through: :slide_parent, source: :parentable, source_type: "Presentation"

  belongs_to :source_slide, class_name: "Slide", optional: true
  has_many :copies, class_name: "Slide", foreign_key: :source_slide_id, dependent: :nullify, inverse_of: :source_slide

  scope :includes_associated, -> { includes([:slide_parent, :template, :presentation, { thumbnail_attachment: :blob }]) }

  def parent
    template || presentation
  end

  # Slugs are unique per deck, so the scope must be stable across requests.
  def deck_key
    return if parent.nil?

    "#{parent.class.name}:#{parent.id}"
  end

  # Identifies what the slide shows, whatever the key order of its data.
  def content_digest
    Digest::SHA256.hexdigest([title, sort_keys(data)].to_json)
  end

  def replace_content_with(source, **attributes)
    transaction do
      update!(title: source.title, data: source.data.deep_dup, **attributes)
      source.thumbnail.attached? ? copy_thumbnail_from(source) : thumbnail.detach
    end
  end

  def copy_thumbnail_from(source)
    return unless source.thumbnail.attached?

    thumbnail.attach(source.thumbnail.blob)
  end

  def thumbnail_url
    return unless thumbnail.attached?

    blob = thumbnail.blob
    "/rails/active_storage/blobs/redirect/#{blob.signed_id}/#{ERB::Util.url_encode(blob.filename.to_s)}"
  end

  before_destroy :nullify_active_slide_references

  private

  def nullify_active_slide_references
    Presentation.where(active_slide_id: id).update_all(active_slide_id: nil) # rubocop:disable Rails/SkipsModelValidations
    SlideParent.where(slide_id: id).delete_all
  end

  def increment_template_version
    template&.increment!(:version) # rubocop:disable Rails/SkipsModelValidations
  end

  def saved_change_to_content?
    saved_change_to_title? || saved_change_to_data?
  end

  def sort_keys(value)
    case value
    when Hash then value.sort.to_h { |key, nested| [key, sort_keys(nested)] }
    when Array then value.map { |nested| sort_keys(nested) }
    else value
    end
  end
end
