---
paths:
  - "app/frontend/**/*.{ts,tsx}"
---

# TypeScript and React

## Types

- Never typecast. `as` is forbidden except `as const`. The one other exception is `{} as T` for context/event types in XState `setup()`. Older code contains casts; do not copy them.
- Never use `any`, and do not use `unknown` as an escape hatch. Fix the types.
- Only `===` and `!==`. The `== null` idiom is also forbidden; write `value !== null && value !== undefined`, narrow the type, or return early.
- Prefer interfaces over types, and maps over enums. Let return types be inferred unless ambiguous or constraining a public API.
- Define types in the module they describe. No feature-local `types.ts` files. Truly shared types go in `app/frontend/types`.

## Modules

- A folder's `index.ts` is its public API only. Do not re-export internal helpers or private subcomponents. If a helper is needed elsewhere, move it to `lib/`.
- Named exports (`export function Name`), one component per file from the start.
- Exception: Inertia entry components in `pages/` MUST use a default export; the `urlParams` generator depends on it.
- Import lodash-style helpers from `es-toolkit/compat`.

## Where code goes (`app/frontend`)

- `components/`: general, reusable, including the Mantine proxies. Import UI from here, not from Mantine directly.
- `domains/`: domain-specific components
- `features/`: feature-specific components
- `layouts/`: layout components
- `lib/`: non-React code and shared hooks
- `pages/`: Inertia entry points
- `queries/`: react-query hooks; follow `queries/index.ts`
- `store/`: zustand, for truly frontend-only state. Most state belongs on the server. Keep slices small.

## Style

- Functional and declarative; no classes. Return early for simple edge cases. Nested ternaries are forbidden.
- Handlers start with `handle`, booleans with a verb (`isLoading`, `canSubmit`), hooks with `use`.
- Use complete words, except `err`, `req`, `res`, `props`, `ref`.
- React 19: pass `ref` as a normal prop, and refactor `forwardRef` when you encounter it.
- Clean up effects in `useEffect`.
- User-visible strings go through `useTranslation` / `t()`; see the locale rules.

## Tests

- Vitest and React Testing Library, in `app/frontend/tests`, mirroring the source path. Real-browser tests are named `*.browser.test.ts(x)`.
- Assert user-facing behavior, not layout or ARIA shape.
