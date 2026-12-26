---
paths:
  - "**/*.rb"
  - "**/*.rake"
---

# Rails

- App UI is Inertia + React. Do not build Rails views for it; pass data as Inertia props.
- Authorization: Pundit. Jobs: GoodJob.
- Controllers: `strong_params` and `sortable_fields` from `ApplicationController`; `decent_exposure` where already used.
- Serializers: `oj_serializers`. Computed attributes need the `attribute` block form; a bare `def` is ignored. Regenerate the TypeScript types after changing one.
- Validation failures `redirect_to` with `inertia: { errors: ... }`, not a 422 render.
- Query objects go in `app/queries/`. Non-trivial business logic goes in service objects in `app/services/`. Use concerns where they match existing patterns.
- Eager load associations that feed Inertia props to avoid N+1s. Exception: never `includes` or `preload` `Theme#orgs` or `Presentation#orgs`; it raises `PG::UndefinedTable`.
- Do not hardcode English in `errors.add`; validation copy lives in locale YAML.
- During active development, edit the original migration instead of stacking throwaway ones.
