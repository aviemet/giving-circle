# For records whose settings may include a finalist count.
module FinalistCountSetting
  extend ActiveSupport::Concern

  included do
    validate :finalist_count_must_be_positive
  end

  private

  def finalist_count_must_be_positive
    raw = self[:settings]
    return unless raw.is_a?(Hash) && raw.key?("finalist_count")
    return if raw["finalist_count"].to_i >= 1

    errors.add(:settings, :finalist_count_must_be_positive)
  end
end
