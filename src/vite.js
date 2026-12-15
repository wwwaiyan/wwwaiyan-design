// @wwwaiyan/design: Vite plugin that serves /theme-init.js in dev and emits it in the build,
// and adds the <script> tag to index.html. Sites never keep their own copy.
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./theme-init.js', import.meta.url), 'utf8');
const FILE = 'theme-init.js';

export function wysDesign() {
  return {
    name: 'wys-design',
    // Resolve React from the site, never from this package (one React copy, works with linked installs).
    config: () => ({ resolve: { dedupe: ['react', 'react-dom'] } }),
    configureServer(server) {
      server.middlewares.use(`/${FILE}`, (_req, res) => {
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
        res.end(source);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: FILE, source });
    },
    transformIndexHtml() {
      return [{ tag: 'script', attrs: { src: `/${FILE}` }, injectTo: 'head-prepend' }];
    },
  };
}
