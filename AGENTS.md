# AGENTS.md: wwwaiyan-design (`@wwwaiyan/design`)

The shared design system for Wai Yan Soe's sites. **It is the single source of truth for colour, type, motion and theme.** Sites import it and never define design values themselves.

**Skills** (in `.agents/skills/`; Claude Code reads them through `.claude/skills`):
- `wys-session`: start and end of every session, and the repo map
- `wys-design-system`: how to change or add design values
- `wys-verify-site`: checks and screenshots for the sites

## What is in here

| File | Purpose |
| :--- | :--- |
| `src/tokens.css` | Ember tokens. Light in `:root`, dark in `.dark`: `--bg --surface --surface-2 --line --text --soft --muted --accent --accent-text --on-accent --dot`, plus `--sans --mono --ease`, the shape scale `--radius-xs/-sm/-md`, `--radius`, `--radius-lg`, `--radius-pill`, elevation `--scrim --shadow-float`, and the `--glass-*` material tokens |
| `src/base.css` | Reset, focus ring, selection, `.sr-only`, `.skip`, view-transition rule |
| `src/theme.js` (`.d.ts`) | `useTheme()` (toggle with a circular reveal, skipped under reduced motion), `useMedia()`, `EASE` |
| `src/theme-init.js` | Pre-paint script: localStorage theme, otherwise the system preference |
| `src/vite.js` (`.d.ts`) | `wysDesign()`: dedupes React; serves and emits `theme-init.js` and `favicon.svg`; injects the script, favicon and `theme-color` metas. `token()` and `favicon()` read from `tokens.css` |

**Used by:** `../wwwaiyan-portfolio-v4` and `../wwwaiyan-landing`. Not used by `wwwaiyan-portfolio-v3`, which stays frozen.

## Rules

- Change light and dark values together. Text tokens must meet WCAG AA in both themes.
- A new colour must be a **semantic** token (named for its role), and only after the user agrees, for changes beyond the approved palettes.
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

- 2026-12-15: v1.3.0 proposed on feat/palette-picker. Ember, Cyan, Amber and Mint support light and dark modes. Sites may set a defaultTheme in wysDesign. Saved choices take priority. Review via PR before release.

- 2026-12-15: v1.4.0 proposed on feat/palette-picker: glass material. `--glass-fill`, `--glass-blur`, `--glass-edge`, `--glass-highlight`, `--glass-shadow`, `--glass-control`, `--glass-control-hover` (light and dark, built from the colour tokens so all palettes follow), and `src/materials.css` (`.glass`, `.glass .glass-control`, exported as `./materials.css`). One hairline edge and one faint top highlight only, after the user found the first header too heavy on white outlines. Text on glass is `--text`: worst case 5.85:1 over a solid accent (Mint dark). Handles reduced transparency, more contrast and no backdrop-filter.

- 2026-12-15: v1.5.0 proposed on feat/palette-picker: shape scale (`--radius-xs` 3, `--radius-sm` 8, `--radius-md` 12, `--radius` 18, `--radius-lg` 24, `--radius-pill`) and elevation (`--scrim`, `--shadow-float`). base.css focus ring and skip link use `--radius-sm`. Portfolio v4 went from 16 different px radii to the scale. Skill now allows layout-only custom properties in sites and adds a radius check.

**As of 2026-12-15:**
- **Done:**
  - v1.0.0: tokens, base, theme and plugin (`cc6bda7`)
  - v1.1.0: the plugin generates the favicon and `theme-color` from the tokens (`e52fd9f`)
  - Skills, AGENTS.md and commit hook (`d2627e7`)
  - v1.2.0, from a UI/UX review:
    - All text and accent pairs measured at WCAG AA or better in both themes. The lowest is light `on-accent` on `accent`, at 4.98.
    - The theme is saved only when the user toggles. Until then it follows the OS setting, even when that changes. Before, the first load saved the theme and froze it.
    - The browser bar colour now follows the active theme, including a manual toggle.
    - Added a `prefers-contrast: more` block, `text-size-adjust`, and a more robust `.sr-only`.
  - `shot.mjs` now fails when a page renders nothing (`988c86e`, from a parallel session).
- **Published 2026-12-15:** public repo https://github.com/wwwaiyan/wwwaiyan-design, tag `v1.2.0`. Remote `git@wwwaiyan-github:wwwaiyan/wwwaiyan-design.git` (an SSH alias on the main laptop; on others use `git@github.com:`).
- **Next:**
  1. In each site's own session, switch to `"@wwwaiyan/design": "github:wwwaiyan/wwwaiyan-design#v1.2.0"`, run `bun install`, check, and commit. Their README and AGENTS.md still say `v1.1.0`.
  2. Sync the skills to the sites (rsync line in `wys-session`). `shot.mjs` changed in `988c86e`.
- **Ideas, not done:**
  - Visible borders for form controls need 3:1 against the background, and `--line` gives only about 1.3:1. If a site adds inputs, add a `--control-border` token.
  - Add a `scroll-offset` token if both sites keep repeating `scroll-margin-top`.
