import { gsap, ScrollTrigger, $, $$, EASE } from './app';

export function heroEntrance() {
  const hero = $('.hero');
  if (!hero) return;
  const q = $('[data-hero-qtext]', hero)!;
  // Letter the central question in word by word (kept as real text for screen readers).
  const text = (q.textContent ?? '').trim();
  const words = text.split(/\s+/);
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  q.innerHTML = `<span class="sr-only">${esc(text)}</span><span aria-hidden="true">${words
    .map((w) => `<span style="display:inline-block">${esc(w)}</span>`).join(' ')}</span>`;
  gsap.set(q, { opacity: 1 });

  const tl = gsap.timeline({ defaults: { ease: EASE.out } });
  tl.fromTo('[data-hero-in]', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.09 }, 0)
    .from('.hero__title .line', { yPercent: 40, rotate: (i) => (i ? 1.5 : -1.5), duration: 0.9, stagger: 0.1 }, 0)
    .from($$('[aria-hidden] span', q), { opacity: 0, y: '0.5em', duration: 0.5, stagger: 0.028 }, 0.35)
    .from('[data-hero-bench]', { yPercent: 70, duration: 1, ease: EASE.out }, 0.15);
}

export function heroScroll() {
  const hero = $('.hero');
  if (!hero) return;
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5 } })
    .to('[data-hero-bench]', { yPercent: 75, ease: 'none' }, 0)
    .to('[data-hero-sky]', { opacity: 0, ease: 'none' }, 0)
    .to('.hero__inner', { y: () => -window.innerHeight * 0.12, ease: 'none' }, 0)
    .to('.cue', { opacity: 0, ease: 'none', duration: 0.3 }, 0);
  ScrollTrigger.refresh();
}
