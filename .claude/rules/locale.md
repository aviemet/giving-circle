---
paths:
  - "config/locales/**/*.yml"
  - "app/frontend/**/*.{ts,tsx}"
---

# Locales

- Edit strings in YAML under `config/locales/`, nested by model (e.g. `config/locales/circles/circles.en.yml`). Then run `bundle exec rails i18n:export`; never edit `app/frontend/lib/locales/*.json`.
- App languages are `config.i18n.available_locales` in `config/application.rb`. Add a locale there when adding YAML for it. Do not offer rails-i18n gem locales as picker languages.
- For react-i18next plurals use flat keys (`foo_one`, `foo_other`), not nested `foo: { one:, other: }`, which breaks `t("foo", { count })`.
- Dynamic `t()` key paths may need `ignore_unused` in `config/i18n-tasks.yml`.
- After locale changes run `bundle exec rspec spec/i18n_spec.rb`.
