---
paths:
  - "spec/**/*.rb"
---

# RSpec

- RSpec + FactoryBot. Avoid `let`; arrange state inside each example. Some older specs use `let`; do not extend the pattern.
- Use the Inertia RSpec helpers in request specs that check Inertia responses or props.
- `be_successful` is enough for ordinary Inertia pages. For pages with lazy props, also assert the component and props, because a bare success can hide a broken lazy evaluation.
