// @wwwaiyan/design: theme hooks shared by both sites.
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const read = () => {
  try {
    const s = localStorage.getItem('theme');
    return s === 'dark' || s === 'light' ? s : null;
  } catch {
    return null;
  }
};

export const EASE = [0.22, 1, 0.36, 1];

/** Saved choice, else system preference. Toggle plays a circular reveal from the click point
 *  (skipped when reduced motion is on or View Transitions are unsupported). */
export function useTheme() {
  const [theme, setTheme] = useState(() => read() ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('theme', theme); } catch { /* storage blocked */ }
  }, [theme]);

  const toggle = (e) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next);
      return;
    }
    const x = e?.clientX || innerWidth - 40;
    const y = e?.clientY || 32;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => flushSync(() => setTheme(next))).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  };
  return { theme, toggle };
}

/** Live media query match. */
export function useMedia(q) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}
