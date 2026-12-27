class Themes::FormDataSerializer < ThemeSerializer
  attribute :funding_goal, type: :number, optional: true do
    theme.funding_goal&.to_f
  end
end
