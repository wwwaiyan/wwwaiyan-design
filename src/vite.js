// @wwwaiyan/design: Vite plugin. Everything a site needs from the design system that is not CSS:
// - /theme-init.js (pre-paint theme script): served in dev, emitted in the build, <script> injected
// - /favicon.svg (WYS mark): built from tokens.css, served in dev, emitted in the build, <link> injected
// - <meta name="theme-color"> for light and dark: read from tokens.css
// Sites never keep their own copy of these, so a colour change in tokens.css reaches all of them.
import { readFileSync } from 'node:fs';

const THEME_FILE = 'theme-init.js';
const ICON_FILE = 'favicon.svg';
const themeInit = readFileSync(new URL('./theme-init.js', import.meta.url), 'utf8');
const tokens = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

/** Read a custom property from the `:root` (light) or `.dark` block of tokens.css. */
export function token(name, mode = 'light') {
  const block = tokens.match(mode === 'dark' ? /\.dark(?:,[^{]*)?\{([^}]*)\}/ : /:root(?:,[^{]*)?\{([^}]*)\}/)?.[1] ?? '';
  const value = block.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim();
  if (!value) throw new Error(`@wwwaiyan/design: token --${name} (${mode}) not found in tokens.css`);
  return value;
}

/** The WYS mark: dark background with the dark-mode accent, so it reads on any browser tab. */
export function favicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="${token('bg', 'dark')}"/>
  <path d="M12 18l8 28 8-18 8 18 8-28" fill="none" stroke="${token('accent', 'dark')}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}

const serve = (type, body) => (_req, res) => {
  res.setHeader('Content-Type', type);
  res.end(body);
};

export function wysDesign({ defaultTheme } = {}) {
  return {
    name: 'wys-design',
    // Resolve React from the site, never from this package (one React copy, works with linked installs).
    config: () => ({ resolve: { dedupe: ['react', 'react-dom'] } }),
    configureServer(server) {
      server.middlewares.use(`/${THEME_FILE}`, serve('text/javascript; charset=utf-8', themeInit));
      server.middlewares.use(`/${ICON_FILE}`, serve('image/svg+xml', favicon()));
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: THEME_FILE, source: themeInit });
      this.emitFile({ type: 'asset', fileName: ICON_FILE, source: favicon() });
    },
    transformIndexHtml() {
      return [
        { tag: 'script', attrs: { src: `/${THEME_FILE}`, ...(defaultTheme && { 'data-default-theme': defaultTheme }) }, injectTo: 'head-prepend' },
        { tag: 'meta', attrs: { name: 'theme-color', content: token('bg', 'dark'), media: '(prefers-color-scheme: dark)' }, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'theme-color', content: token('bg', 'light'), media: '(prefers-color-scheme: light)' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: `/${ICON_FILE}` }, injectTo: 'head' },
      ];
    },
  };
}
