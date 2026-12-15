# AGENTS.md: wwwaiyan-design (`@wwwaiyan/design`)

The shared design system for Wai Yan Soe's sites. **It is the single source of truth for colour, type, motion and theme.** Sites import it and never define design values themselves.

**Skills** (in `.agents/skills/`; Claude Code reads them through `.claude/skills`):
- `wys-session`: start and end of every session, and the repo map
- `wys-design-system`: how to change or add design values
- `wys-verify-site`: checks and screenshots for the sites

## What is in here

| File | Purpose |
| :--- | :--- |
| `src/tokens.css` | Ember tokens. Light in `:root`, dark in `.dark`: `--bg --surface --surface-2 --line --text --soft --muted --accent --accent-text --on-accent --dot`, plus `--sans --mono --ease --radius` |
| `src/base.css` | Reset, focus ring, selection, `.sr-only`, `.skip`, view-transition rule |
| `src/theme.js` (`.d.ts`) | `useTheme()` (toggle with a circular reveal, skipped under reduced motion), `useMedia()`, `EASE` |
| `src/theme-init.js` | Pre-paint script: localStorage theme, otherwise the system preference |
| `src/vite.js` (`.d.ts`) | `wysDesign()`: dedupes React; serves and emits `theme-init.js` and `favicon.svg`; injects the script, favicon and `theme-color` metas. `token()` and `favicon()` read from `tokens.css` |

**Used by:** `../wwwaiyan-portfolio-v4` and `../wwwaiyan-landing`. Not used by `wwwaiyan-portfolio-v3`, which stays frozen.

## Rules

- Change light and dark values together. Text tokens must meet WCAG AA in both themes.
- A new colour must be a **semantic** token (named for its role), and only after the user agrees, since the palette is Ember only.
- Semver: a patch for value tweaks, a minor for a new token or export, a major for a removed or renamed token.
- After any change, rebuild **both** sites and check dark and light (`wys-verify-site`).
- No secrets. No em dashes in any user-facing text. Get the user's OK before pushing, tagging or creating repos.
- **Git:** commit as `wwwaiyan <hello.waiyansoe@gmail.com>`, with subjects starting `feat: ` or `fix: ` and no co-author lines. `.githooks/commit-msg` enforces this; enable it with `git config core.hooksPath .githooks` (skill `wys-session`).

## Commands

No build step: the package ships `src/` as is. To smoke-test the plugin:

```bash
node -e "import('./src/vite.js').then(m => console.log(m.token('bg','dark'), m.token('accent','dark')))"
```

## Status (update at the end of every session)

**As of 2026-12-15:**
- **Done:**
  - v1.0.0: tokens, base, theme and plugin (`cc6bda7`)
  - v1.1.0: the plugin now also generates the favicon and `theme-color` from the tokens. This fixed v4, which still had the old cyan v3 favicon.
  - Added the skills and this file.
- **Not yet:** the GitHub repo `wwwaiyan/wwwaiyan-design` does not exist yet. The sites use `file:../wwwaiyan-design`.
- **Next:**
  1. With the user's OK, create the **public** repo (it holds only CSS and JS, and a public repo means Vercel needs no token).
  2. Push and tag `v1.1.0`.
  3. Point both sites at `github:wwwaiyan/wwwaiyan-design#v1.1.0`.
- **Waiting on the user:** approval to create and push the repo.
