# A theme together with the goal that applies to orgs without a specific amount.
class Themes::FundingSerializer < Themes::InertiaShareSerializer
  currency_for(:funding_goal)
end
