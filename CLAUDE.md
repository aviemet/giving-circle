# Giving Circle

Rails + Inertia + React (Mantine) app for running giving circles: Circles have Themes, Themes have Presentations, and members respond to live Interactions during a Presentation.

This file is read by both Claude Code and Cursor. Shared project docs live in `.project/`:

- `.project/architecture.md`: domain invariants and gotchas (Visual Editor/Puck, forms, serializers, tooling). Read it before any non-trivial work.
- `.project/goals.md`: product intent that has not shipped yet. Read it when planning or designing a feature.

File-type conventions live in `.cursor/rules/` and load automatically for matching files.

These project rules override generic language habits. Do not invent alternate "cleaner" patterns.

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

- The primary goal is human-readable code. Work only on the task at hand, and limit the response to it.
- Use only ASCII punctuation in code, comments, docs, and commit messages: straight quotes, hyphens, no em-dashes.
- When a design choice has several valid options, settle the contract first (naming, source of truth, fallbacks), write it down in one place, apply it everywhere, and do not change it mid-task without saying so.
- Fix the root cause at the source of truth, not the last UI layer that looks wrong. Label temporary mitigations and say what remains.

## Testing and honesty

- Every behavior change needs new or updated tests. Run them and the related ones, and fix failures before finishing.
- Do not claim what you did not verify. Prove behavior where the user experiences it: unit tests do not prove the UI works in a browser. Say "I have not verified X" instead of implying success, and never report a check you did not run.
- If the user says something is broken, reproduce it before arguing from tests or theory.
- "Done" means every acceptance criterion is met, including persistence, reload, and empty states. If only part is fixed, say exactly what still fails.

## Git

Conventional commits with the emoji style already in the log, e.g. `feat: 🎸 adds messaging`, `fix: 🐛 ...`, `chore: 🤖 ...`, `test: 💍 ...`.

## Maintaining these docs

### `.project/architecture.md`

Almost never updated. Add a note only if all of these are true:

- Without it, a future agent would make a wrong product or architecture decision, not merely work slower.
- It is a stable invariant: where truth lives, which surface owns a behavior, a constraint invisible in the code, or a trap that looks correct and is not.
- It will still matter after the next rename, file split, or refactor.
- It is not already documented, and a competent reader would not find it from a few minutes in the code or config.

Never record bug-fix history, file paths, component splits, helper/type/field names, CSS or Puck internals, or framework and tooling defaults. Keep a note to one or two sentences in the matching section; do not add a section for a one-off. When adding a note, delete bullets that fail this test. Prefer deleting over rewriting.

### `.project/goals.md`

Unshipped product intent. Update it when a goal is adopted, narrowed, or reprioritized. Remove a goal once it ships.

### Rules

The real rule files are `.cursor/rules/*.mdc`. Each `.claude/rules/*.md` is a symlink to one of them, so edit only the `.cursor/rules/` file. Rules carry frontmatter for both tools: keep `globs` (Cursor) and `paths` (Claude Code) in sync, and quote glob patterns so the YAML parses. When adding a rule, add its symlink:

```sh
ln -s ../../.cursor/rules/name.mdc .claude/rules/name.md
```

Rules that apply to every task belong in this file, not in a rule file.
