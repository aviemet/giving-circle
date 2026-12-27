# A theme or presentation can set one funding goal for all of its orgs.
#
# An org's ask is the most it can be given: its own specific amount if it has one, or else the goal.
# An ask of zero means there is no limit.
module FundingGoal
  extend ActiveSupport::Concern

  included do
    monetize :funding_goal_cents, allow_nil: true, numericality: { greater_than_or_equal_to: 0 }
  end

  # The columns that give each org its ask when it is loaded through the given join model.
  def self.org_columns(join_model, owner_name)
    owner = join_model.reflect_on_association(owner_name)
    join_table = join_model.table_name
    owner_table = owner.klass.table_name

    <<~SQL.squish
      orgs.*,
      COALESCE(
        NULLIF(#{join_table}.ask_cents, 0),
        (SELECT funding_goal_cents FROM #{owner_table} WHERE #{owner_table}.id = #{join_table}.#{owner.foreign_key}),
        0
      ) AS ask_cents,
      NULLIF(#{join_table}.ask_cents, 0) AS own_ask_cents,
      #{join_table}.ask_currency AS ask_currency
    SQL
  end
end
