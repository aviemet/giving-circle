---
paths:
  - "app/frontend/**/*.tsx"
  - "app/frontend/**/*.css.ts"
---

# Styling

- No Tailwind. Use Mantine components via `@/components`, and Linaria CSS modules.
- Put styles in `Component.css.ts` next to the component, built with Linaria's `css` template literals. Do not use inline style objects for static styles.
- Each `.css.ts` file starts with:

  ```ts
  import { css } from "@linaria/core"

  import { vars } from "@/lib/theme"
  ```

- Import `theme` and `vars` from `@/lib/theme`, never the `@/lib` barrel. Linaria evaluates `.css.ts` in Node, and the barrel pulls in browser-only modules that crash it.
- In components, use `import * as classes from "./Component.css"` and pass every `className` through `clsx(...)`, even a single class.
- Surface and hover colors must work in both color schemes: use `vars.lightSelector` / `vars.darkSelector` or Mantine CSS variables.
- Do not nest `:global(.mantine-*)` under a Linaria class; it leaks. Use `& .mantine-*` or Mantine `classNames`.
