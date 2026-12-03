import { app, gsap, ScrollTrigger, $, $$, EASE } from './app';

/** Hand-drawn strokes draw themselves on as they enter view. */
export function initDraw() {
  $$<SVGPathElement>('path[data-draw]').forEach((path) => {
    const svg = path.ownerSVGElement!;
    const vb = svg.viewBox.baseVal;
    const len = () => path.getTotalLength() * Math.max(1, svg.getBoundingClientRect().width / (vb?.width || 1)) * 1.05 + 4;
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
      strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut',
      scrollTrigger: { trigger: svg, start: 'top 82%', toggleActions: 'play none none reverse', invalidateOnRefresh: true },
    });
  });
}

/** Section bands slide in like a turned page. */
export function initBands() {
  $$('[data-band]').forEach((band) => {
    const title = band.querySelector('.band__title');
    const tl = gsap.timeline({ scrollTrigger: { trigger: band, start: 'top 85%', toggleActions: 'play none none none' } });
    tl.from(band, { clipPath: 'inset(0% 100% 0% 0% round 14px)', duration: 0.8, ease: EASE.big })
      .from(band.children, { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, ease: EASE.out }, 0.3);
    void title;
  });
}

/** Justice cards stagger in. */
export function initCards() {
  $$('[data-cards]').forEach((grid) => {
    gsap.from(grid.children, {
      y: 48, opacity: 0, rotate: (i) => [-1.5, 1, -0.6][i % 3], duration: 0.85, stagger: 0.13, ease: EASE.out,
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: grid, start: 'top 80%', toggleActions: 'play none none none' },
    });
  });
}

/** Spectrum markers slide into position; matrix columns and markers highlight each other. */
export function initSpectrum() {
  const spec = $('[data-spectrum]');
  if (!spec) return;
  const track = $('.spectrum__track', spec)!;
  const markers = $$('[data-marker]', spec);
  gsap.set(markers, { xPercent: -50 });
  if (!app.reduce) {
    gsap.timeline({ scrollTrigger: { trigger: spec, start: 'top 85%', end: 'top 35%', scrub: 0.6, invalidateOnRefresh: true } })
      .from(markers, {
        x: (_i, el: HTMLElement) => ((50 - Number(el.dataset.pos)) / 100) * track.offsetWidth,
        opacity: 0, scale: 0.6, stagger: 0.08, ease: EASE.out, duration: 1,
      });
  }
  const hot = (slug: string | null) => {
    $$('[data-col], [data-marker]').forEach((el) => {
      el.classList.toggle('is-hot', !!slug && (el.dataset.col === slug || el.dataset.marker === slug));
    });
  };
  $$('[data-col], [data-marker]').forEach((el) => {
    const slug = el.dataset.col ?? el.dataset.marker ?? null;
    el.addEventListener('pointerenter', () => hot(slug));
    el.addEventListener('pointerleave', () => hot(null));
    el.addEventListener('focus', () => hot(slug));
    el.addEventListener('blur', () => hot(null));
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hot(null); });
}

/** Recommendation cards deal in one after another. */
export function initPolicy() {
  const recs = $$('[data-rec]');
  if (!recs.length || app.reduce) return;
  gsap.timeline({ scrollTrigger: { trigger: '[data-recs]', start: 'top 88%', end: 'top 40%', scrub: 0.6 } })
    .from(recs, { y: 90, x: -30, rotate: (i) => [-6, 4, -3][i % 3], opacity: 0, stagger: 0.18, duration: 0.6, ease: EASE.out });
}

/** Close: the gavel taps once more and the empty bench sinks away. */
export function initClose() {
  const close = $('#close');
  if (!close || app.reduce) return;
  const head = $('.gavel-head', close);
  const tap = $('.gavel-tap', close);
  gsap.timeline({ scrollTrigger: { trigger: '.close__title', start: 'top 85%', toggleActions: 'play none none reset' } })
    .from('.close__title', { y: 30, opacity: 0, duration: 0.7, ease: EASE.out }, 0)
    .fromTo(head, { rotate: -30 }, { rotate: 0, duration: 0.16, ease: 'power2.in' }, 0.35)
    .set(tap, { opacity: 1 }, 0.5)
    .to(head, { rotate: -10, duration: 0.25, ease: EASE.out }, 0.5)
    .set(tap, { opacity: 0 }, 0.68);
  gsap.fromTo('[data-close-bench]', { yPercent: -8 }, {
    yPercent: 46, ease: 'none',
    scrollTrigger: { trigger: '.close__stage', start: 'top 85%', end: 'bottom bottom', scrub: 0.5 },
  });
}

/** Thin scroll progress line + current chapter label. */
export function initChrome() {
  const bar = $('[data-progress]');
  if (bar) {
    const setX = gsap.quickSetter(bar, 'scaleX');
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => setX(s.progress) });
  }
  const label = $('[data-chapter-label]');
  const num = $('[data-chapter-num]');
  const name = $('[data-chapter-name]');
  if (!label || !num || !name) return;
  // Recompute from whichever chapter is active: toggle callbacks can fire out of order on
  // fast (Lenis) jumps across several sections.
  const sections = $$('[data-chapter]');
  let shown: Element | null = null;
  let triggers: ScrollTrigger[] = [];
  triggers = sections.map((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 40%', end: 'bottom 40%', onToggle: () => update() }));
  function update() {
    let idx = -1;
    triggers.forEach((t, i) => { if (t.isActive) idx = i; });
    const sec = idx >= 0 ? sections[idx] : null;
    if (sec === shown) return;
    shown = sec;
    const title = sec?.dataset.chapter ?? '';
    label!.classList.toggle('is-on', !!title);
    if (!title) return;
    name!.textContent = title;
    const n = sec!.querySelector('.band__num')?.textContent?.trim();
    num!.textContent = n ?? '';
    num!.style.display = n ? '' : 'none';
  }
  ScrollTrigger.addEventListener('refresh', update);
}
