import { app, gsap, $, $$, EASE } from './app';

/** "ALL RISE": gavel taps twice, letters drop in, the sheet wipes up. ≤1.5s, skippable. */
export function playIntro(onReveal: () => void) {
  const root = document.documentElement;
  const el = $('#intro');
  if (!root.classList.contains('play-intro') || !el) { onReveal(); return; }
  try { sessionStorage.setItem('ccv-intro', '1'); } catch { /* ignore */ }
  app.lenis?.stop();
  window.scrollTo(0, 0);

  const head = $('.gavel-head', el);
  const tap = $('.gavel-tap', el);
  const letters = $$('.intro__word span', el);
  let revealed = false;
  const reveal = () => { if (!revealed) { revealed = true; onReveal(); } };

  const tl = gsap.timeline({ onComplete: done });
  tl.set(head, { rotate: -30 })
    .to(head, { rotate: 0, duration: 0.13, ease: 'power2.in' }, 0.05)
    .set(tap, { opacity: 1 }, 0.18)
    .to(head, { rotate: -16, duration: 0.14, ease: 'power2.out' }, 0.18)
    .set(tap, { opacity: 0 }, 0.26)
    .to(head, { rotate: 0, duration: 0.11, ease: 'power2.in' }, 0.32)
    .set(tap, { opacity: 1 }, 0.43)
    .set(tap, { opacity: 0 }, 0.56)
    .from(letters, { yPercent: 70, rotate: (i) => (i % 2 ? 6 : -6), duration: 0.38, stagger: 0.035, ease: EASE.out }, 0.2)
    .call(reveal, [], 0.95)
    .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.52, ease: EASE.big }, 0.95);

  const skip = () => tl.progress(1);
  const evts = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
  evts.forEach((e) => window.addEventListener(e, skip, { once: true, passive: true }));

  function done() {
    evts.forEach((e) => window.removeEventListener(e, skip));
    reveal();
    root.classList.remove('play-intro');
    el!.remove();
    app.lenis?.start();
  }
}
