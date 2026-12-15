import type { MouseEvent } from 'react';
export type Theme = 'dark' | 'light';
export declare const EASE: readonly [number, number, number, number];
export declare function useTheme(): { theme: Theme; toggle: (e?: MouseEvent) => void };
export declare function useMedia(query: string): boolean;
export type PaletteId = 'ember' | 'cyan' | 'amber' | 'mint';
export declare const PALETTES: ReadonlyArray<{ id: PaletteId; name: string }>;
export declare function usePalette(): { palette: PaletteId; setPalette: (p: PaletteId) => void };
