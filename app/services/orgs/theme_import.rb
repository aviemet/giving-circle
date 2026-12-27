# Adds orgs to a theme, from the rows of a file or from the form for a single org.
#
# An org keeps one record across every theme it takes part in, and each theme holds its own ask.
# Sharing a name suggests, but does not prove, that two orgs are the same, so a person decides.
class Orgs::ThemeImport
  # Decisions for a row. Any other decision is the id of the existing org it refers to.
  DIFFERENT = "different".freeze
  SKIP = "skip".freeze

  Match = Data.define(:row, :name, :repeated_in_file, :orgs)

  # The messages for each failed row, by the field they belong to.
  attr_reader :field_errors
  attr_reader :added_orgs

  def initialize(theme:, rows:)
    @theme = theme
    @circle = theme.circle
    @rows = rows.map(&:with_indifferent_access)
    @row_errors = {}
    @field_errors = {}
    @added_orgs = []
  end

  # One sentence for each failed row.
  def row_errors
    @row_errors.transform_values(&:to_sentence)
  end

  def added_count
    added_orgs.size
  end

  # Rows that share a name with an org in the circle, or with another row.
  def matches
    orgs_by_name = @circle.orgs.includes(themes_orgs: :theme).group_by { |org| normalize(org.name) }
    name_counts = @rows.map { |row| normalize(row[:name]) }.tally

    @rows.each.with_index(1).filter_map do |row, number|
      name = normalize(row[:name])
      orgs = orgs_by_name.fetch(name, [])
      repeated_in_file = name_counts[name] > 1
      next if name.empty? || (orgs.empty? && !repeated_in_file)

      Match.new(row: number, name: row[:name], repeated_in_file:, orgs:)
    end
  end

  # Saves every row, or none if any has an error, so a corrected file can be imported again.
  def save
    Org.transaction do
      # Keeps two imports from adding the same org at the same time.
      @circle.lock!
      undecided = matches.to_set(&:row)

      @rows.each.with_index(1) do |row, number|
        save_row(row, number, needs_decision: undecided.include?(number))
      end
      raise ActiveRecord::Rollback if @field_errors.any?
    end
  end

  private

  def save_row(row, number, needs_decision:)
    decision = row[:decision].presence
    return if decision == SKIP
    return add_name_error(number, I18n.t("theme_orgs.errors.decision_needed", name: row[:name])) if needs_decision && decision.nil?

    record = decision.nil? || decision == DIFFERENT ? new_org(row) : new_round(row, decision)
    return add_name_error(number, I18n.t("theme_orgs.errors.org_not_found")) if record.nil?
    return add_record_errors(number, record) unless record.save

    @added_orgs << (record.is_a?(ThemesOrg) ? record.org : record)
  end

  def new_org(row)
    Org.build_for_theme(@theme, row.slice(:name, :ask, :description))
  end

  # The existing org keeps its own name and description.
  def new_round(row, org_id)
    org = @circle.orgs.find_by(id: org_id)
    ThemesOrg.new(theme: @theme, org:, ask: row[:ask].presence || 0) if org
  end

  def add_name_error(number, message)
    @row_errors[number] = [message]
    @field_errors[number] = { name: message }
  end

  def add_record_errors(number, record)
    @row_errors[number] = record.errors.full_messages
    @field_errors[number] = record.errors.to_hash.transform_values(&:to_sentence)
    # The form has no theme field. An org that is already in the theme is found by its name.
    @field_errors[number].transform_keys!(theme_id: :name)
  end

  def normalize(name)
    name.to_s.squish.downcase
  end
end
