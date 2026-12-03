import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/** One easing family for the whole site (mirrors the CSS custom properties). */
export const EASE = { out: 'power3.out', big: 'expo.inOut', pop: 'back.out(1.6)', in: 'power2.in' } as const;

export const app = {
  lenis: null as Lenis | null,
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  base: import.meta.env.BASE_URL.replace(/\/$/, ''),
  /** Registered by the comic module so anchors can land on pinned positions. */
  anchorOverrides: new Map<string, () => number | null>(),
};

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

export const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/** Scroll the page (through Lenis when present). */
export function scrollToY(y: number, opts: { immediate?: boolean; duration?: number } = {}) {
  if (app.lenis) app.lenis.scrollTo(y, { immediate: !!opts.immediate, duration: opts.duration ?? 1.2, force: true });
  else window.scrollTo({ top: y, behavior: opts.immediate || app.reduce ? 'auto' : 'smooth' });
}

export function scrollToEl(el: Element, opts: { immediate?: boolean; offset?: number } = {}) {
  const y = el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? -24);
  scrollToY(Math.max(0, y), opts);
}

export { gsap, ScrollTrigger };
