# @wwwaiyan/design

Shared design foundation for `wwwaiyan-portfolio-v4` and `wwwaiyan-landing`: Ember, Cyan, Amber and Mint colour tokens (dark and light), fonts, base styles and theme logic. Page layouts and components stay in each site.

## Use

```ts
// vite.config.ts
import { wysDesign } from '@wwwaiyan/design/vite';
export default defineConfig({ plugins: [react(), wysDesign()] });
```

```css
/* first lines of the site stylesheet */
@import '@wwwaiyan/design/tokens.css';
@import '@wwwaiyan/design/base.css';
```

```ts
import { PALETTES, usePalette, useTheme, useMedia, EASE } from '@wwwaiyan/design/theme';
```

The plugin adds `<script src="/theme-init.js">` to `index.html` and ships the file, so the theme applies before first paint without an inline script (CSP friendly). Do not add your own pre-paint script.

Use `wysDesign({ defaultTheme: "dark" })` for a dark first visit. Without a default the theme follows the system. Saved choices take priority. `usePalette()` returns `palette` and `setPalette`, with Ember as the initial palette.

## Tokens

`--bg --surface --surface-2 --line --text --soft --muted --accent --accent-text --on-accent --dot --sans --mono --ease --radius`

## Releasing a change

1. Edit, bump `version` in `package.json`, commit, tag `vX.Y.Z`, push the tag.
2. In each site: `bun add github:wwwaiyan/wwwaiyan-design#vX.Y.Z` (or merge the Renovate PR).
3. Check both sites in dark and light before merging.

Install in a site: `bun add github:wwwaiyan/wwwaiyan-design#v1.2.0`. For local work on the package itself, a site can temporarily point at `file:../wwwaiyan-design`.
