import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { app, gsap, ScrollTrigger, $, scrollToEl, scrollToY } from './app';
import { playIntro } from './intro';
import { heroEntrance, heroScroll } from './hero';
import { initProblem } from './problem';
import { initComic } from './comic';
import { initVote } from './vote';
import { initBands, initCards, initChrome, initClose, initDraw, initMatrix, initPolicy, initResponses, initSpectrum, initTableScroll } from './sections';
import { initReader, parseHash } from './reader';

declare global { interface Window { __ccvReady?: boolean } }
window.__ccvReady = true;

if ('scrollRestoration' in history && parseHash()) history.scrollRestoration = 'manual';

// Smooth scrolling (off under reduced motion; the reader uses native scroll).
if (!app.reduce) {
  const lenis = new Lenis({ autoRaf: false, lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  app.lenis = lenis;
}

// In-page anchors go through Lenis; a few land on pinned-sequence positions.
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || a.hasAttribute('data-open')) return;
  const id = a.getAttribute('href')!.slice(1);
  if (!id || id.startsWith('opinion/') || id.startsWith('policy/')) return;
  const target = id === 'top' ? document.body : document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  if (target instanceof HTMLDetailsElement) openDetails(target);
  const override = app.anchorOverrides.get(id)?.();
  if (id === 'top') scrollToY(0, { duration: 1.6 });
  else if (override != null) scrollToY(override, { duration: 1.4 });
  else scrollToEl(target);
  const focusEl = id === 'top' ? $('#hero-title') : target;
  if (focusEl) {
    if (!focusEl.hasAttribute('tabindex')) focusEl.setAttribute('tabindex', '-1');
    focusEl.focus({ preventScroll: true });
  }
});

/** Open a collapsed <details> (the references) and let pinned positions re-measure. */
function openDetails(d: HTMLDetailsElement) {
  if (d.open) return;
  d.open = true;
  app.lenis?.resize(); // the page just grew: let smooth scrolling reach the new bottom
  ScrollTrigger.refresh();
}
const refs = $<HTMLDetailsElement>('[data-refs]');
refs?.addEventListener('toggle', () => { app.lenis?.resize(); ScrollTrigger.refresh(); });
window.addEventListener('hashchange', () => {
  if (location.hash === '#references' && refs) { openDetails(refs); scrollToEl(refs); }
});

// Build sections in scroll order.
// Order matters: triggers below the pinned comic must be created after its pin so their
// start/end positions include the pin spacing.
if (!app.reduce) heroScroll();
initComic();
initVote();
initSpectrum();
if (!app.reduce) {
  initBands();
  initCards();
  initDraw();
  initResponses();
  initMatrix();
  initClose();
}
initPolicy();
initTableScroll();
initChrome();
initProblem().then(() => ScrollTrigger.refresh());
const reader = initReader();

if (parseHash()) {
  document.documentElement.classList.remove('play-intro');
  if (!app.reduce) heroEntrance();
  requestAnimationFrame(() => { ScrollTrigger.refresh(); reader.openFromLoad(); });
} else if (location.hash === '#references' && refs) {
  document.documentElement.classList.remove('play-intro');
  if (!app.reduce) heroEntrance();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  openDetails(refs);
  const land = () => { ScrollTrigger.refresh(); scrollToEl(refs, { immediate: true }); };
  requestAnimationFrame(land);
  window.addEventListener('load', () => requestAnimationFrame(land), { once: true });
} else if (!app.reduce) {
  playIntro(heroEntrance);
}

// Re-measure once fonts and late images settle.
document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
