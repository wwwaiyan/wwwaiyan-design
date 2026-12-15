---
name: wys-verify-site
description: Use before saying a change is done, fixed or ready in wwwaiyan-portfolio-v4 or wwwaiyan-landing, before committing UI work, after a design system change, or when the user asks for screenshots or reports a blank page or broken layout.
---

# Verify a WYS site

A change is done only when all of these pass and you have looked at the screenshots. Report results as they are, including failures.

## 1. Checks

```bash
bun run lint
bun run typecheck
bun run test          # landing page only (Vitest)
bun run build
```

## 2. Screenshots (built site, both themes, both sizes)

```bash
bun run build && bunx vite preview --port 4173 --strictPort &   # stop it when done
S=.agents/skills/wys-verify-site/scripts/shot.mjs
node $S --url http://localhost:4173/ --out /tmp/wys-shots --size desktop --theme dark  --stops '[0,1,2]'
node $S --url http://localhost:4173/ --out /tmp/wys-shots --size desktop --theme light --stops '[0]'
node $S --url http://localhost:4173/ --out /tmp/wys-shots --size mobile  --theme light --stops '[0,1]'
node $S --url http://localhost:4173/ --out /tmp/wys-shots --size mobile  --theme dark --reduce --stops '[0]'
```

- Sizes: desktop is 1440×900, mobile is 390×844.
- A stop can be a number (viewport heights) or a CSS selector.
- Exit code 2 means horizontal overflow or a page exception. Fix it before going on.
- Open the PNGs and look at them: text contrast, nothing clipped, the theme applied, motion off with `--reduce`.
- Expected overflow inside the portfolio Toolkit marquee is clipped by its container. The page-level `scrollWidth` must still equal `clientWidth`.

## 3. Also check the dev server

`bun run dev`, then run the same script against it (portfolio `:3000`, landing `:3100`). Dev mode runs React StrictMode and catches bugs the build hides. Example: an effect that returns `window.scrollTo(...)` blanks the page in new Chrome, because `scrollTo` now returns a Promise.

## 4. When headers or outside resources change

`vercel.json` has a strict CSP:
- Images are allowed only from this site, Medium's CDN and Credly. The feed API is `api.rss2json.com`.
- To test, serve `dist/` with the headers from `vercel.json` and listen for `securitypolicyviolation` events. Zero violations is the bar.
- A new outside host needs the user's OK and a CSP change.

## 5. Lighthouse (local only)

```bash
bunx lighthouse@12 http://localhost:4173/ --quiet --chrome-flags="--headless=new" --output=json --output-path=/tmp/lh.json
```

- Targets: accessibility 1.0, best practices 1.0, SEO 1.0, performance 0.9 or better, CLS 0.
- Never run `lhci autorun` with public upload.
