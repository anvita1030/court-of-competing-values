import { app, gsap, $, $$, EASE } from './app';

/** "ALL RISE": gavel taps twice, letters drop in, the sheet wipes up. ~2.6s, skippable. */
export function playIntro(onReveal: () => void) {
  const root = document.documentElement;
  const el = $('#intro');
  if (!root.classList.contains('play-intro') || !el) { onReveal(); return; }
  app.lenis?.stop();
  window.scrollTo(0, 0);

  const head = $('.gavel-head', el);
  const tap = $('.gavel-tap', el);
  const letters = $$('.intro__word span', el);
  let revealed = false;
  const reveal = () => { if (!revealed) { revealed = true; onReveal(); } };

  const tl = gsap.timeline({ onComplete: done });
  tl.set(head, { rotate: -30 })
    .set(letters, { yPercent: 80, opacity: 0 })
    // two unhurried taps
    .to(head, { rotate: 0, duration: 0.22, ease: 'power2.in' }, 0.15)
    .set(tap, { opacity: 1 }, 0.37)
    .to(head, { rotate: -22, duration: 0.3, ease: 'power2.out' }, 0.37)
    .set(tap, { opacity: 0 }, 0.52)
    .to(head, { rotate: 0, duration: 0.2, ease: 'power2.in' }, 0.72)
    .set(tap, { opacity: 1 }, 0.92)
    .set(tap, { opacity: 0 }, 1.12)
    .to(head, { rotate: -8, duration: 0.4, ease: EASE.out }, 0.92)
    // "ALL RISE" — letters rise one by one
    .to(letters, { yPercent: 0, opacity: 1, rotate: 0, duration: 0.6, stagger: 0.07, ease: 'back.out(1.6)' }, 0.55)
    .call(reveal, [], 1.95)
    .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.75, ease: EASE.big }, 1.95);
  gsap.set(letters, { rotate: (i) => (i % 2 ? 8 : -8) });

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
