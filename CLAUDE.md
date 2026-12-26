# Giving Circle

Rails + Inertia + React (Mantine) app for running giving circles: Circles have Themes, Themes have Presentations, and members respond to live Interactions during a Presentation.

Before any non-trivial work, read `.cursor/giving_circle.mdx`. It is the shared architecture and gotchas document (domain invariants, Visual Editor/Puck, forms, serializers, tooling). Unshipped product intent is in `.cursor/project_goals.mdx`. File-type conventions load from `.claude/rules/`.

These project rules override generic language habits. Do not invent "cleaner" alternatives.

## Commands

- Dev server: `yarn dev` (Overmind: Rails on 3000 plus Vite)
- Type check: `yarn tsc`
- Lint: `yarn eslint <paths>`, `bundle exec rubocop <paths>`
- Frontend tests: `yarn vitest run tests/<path>` (paths are relative to `app/frontend`); browser tests: `yarn test:browser --run`
- Rails tests: `bundle exec rspec <paths>`
- Regenerate all generated code (needs the database): `bundle exec rails prepare`

`yarn verify` autofixes the whole repo (`eslint --fix`, `rubocop -A`). Prefer linting only the files you touched. `yarn test` is watch mode; use `yarn test:once` for the full suite.

## Generated files: never edit by hand

| Output | Source | Command |
| --- | --- | --- |
| `app/frontend/types/serializers/` | `app/serializers/` | `bundle exec rails types:generate` |
| `routes.js`, `routes.d.ts`, `urlParams.ts` in `app/frontend/lib/routes/` | `config/routes.rb` | `bundle exec rails annotate:routes` |
| `app/frontend/lib/locales/*.json` | `config/locales/**/*.yml` | `bundle exec rails i18n:export` |
| `@route` comments in controllers | `config/routes.rb` | `bundle exec rails annotate:routes` |

## Working style

- The primary goal is human-readable code. Work only on the task at hand.
- Use only ASCII punctuation in code, comments, docs, and commit messages: straight quotes, hyphens, no em-dashes.
- When a design choice has several valid options, settle the contract first, apply it everywhere, and do not change it mid-task without saying so.
- Fix the root cause at the source of truth, not the last UI layer that looks wrong. Label temporary mitigations and say what remains.

## Testing and honesty

- Every behavior change needs new or updated tests. Run them and the related ones, and fix failures before finishing.
- Do not claim what you did not verify. Unit tests do not prove the UI works in a browser; say "I have not verified X" instead.
- If the user says something is broken, reproduce it before arguing from tests or theory.
- "Done" means every acceptance criterion is met, including persistence, reload, and empty states. If only part is fixed, say exactly what still fails.

## Git

Conventional commits with the emoji style already in the log, e.g. `feat: 🎸 adds messaging`, `fix: 🐛 ...`, `chore: 🤖 ...`, `test: 💍 ...`.

## Maintaining these docs

`.cursor/giving_circle.mdx` is almost never updated. Add a note only if it is a stable invariant, is not discoverable from a few minutes in the code, is not already documented, and its absence would cause a wrong product or architecture decision. Keep it to one or two sentences in the matching section. Never record bug-fix history, file paths, helper names, or framework defaults. When adding a note, delete bullets that fail this test.

`.cursor/rules/` and `.claude/rules/` cover the same conventions for different tools. When a convention changes, update both.
