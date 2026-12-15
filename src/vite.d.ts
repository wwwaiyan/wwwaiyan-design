import type { Plugin } from 'vite';
/** Vite plugin: theme-init script, favicon and theme-color metas, all derived from this package. */
export declare function wysDesign(options?: { defaultTheme?: 'light' | 'dark' }): Plugin;
/** Read a custom property from tokens.css (`:root` for light, `.dark` for dark). Throws if missing. */
export declare function token(name: string, mode?: 'light' | 'dark'): string;
/** The WYS favicon SVG, built from the dark bg and dark accent tokens. */
export declare function favicon(): string;
