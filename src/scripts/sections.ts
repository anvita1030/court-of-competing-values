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

/** Section bands wipe open left→right once, with the lettering settling in just behind. */
export function initBands() {
  $$('[data-band]').forEach((band) => {
    const kids = Array.from(band.children);
    // Initial hidden state comes from CSS (.motion [data-band]) so nothing renders then re-animates.
    gsap.timeline({ scrollTrigger: { trigger: band, start: 'top 88%', toggleActions: 'play none none none' } })
      .fromTo(band, { clipPath: 'inset(0% 100% 0% 0% round 14px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 0.75, ease: 'power3.inOut', immediateRender: false })
      .fromTo(kids, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.06, ease: EASE.out, immediateRender: false }, 0.28)
      .add(() => { band.classList.add('is-in'); gsap.set([band, ...kids], { clearProps: 'clipPath,opacity,transform' }); });
  });
}

/** Justice cards stagger in. */
export function initCards() {
  $$('[data-cards]').forEach((grid) => {
    gsap.from($$('.jcard', grid), {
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
  // Keep each marker's bubble inside the viewport: shift it sideways, the tail stays on the marker.
  const fit = (m: HTMLElement) => {
    const tip = $('.marker__tip', m);
    if (!tip) return;
    // Measure from layout (not the transitioning transform): bubble centred on the marker.
    const mr = m.getBoundingClientRect();
    const w = tip.offsetWidth;
    const left = mr.left + mr.width / 2 - w / 2;
    const pad = 10, vw = document.documentElement.clientWidth;
    const dx = left < pad ? pad - left : left + w > vw - pad ? vw - pad - (left + w) : 0;
    tip.style.setProperty('--dx', `${Math.round(dx)}px`);
  };
  const hot = (slug: string | null) => {
    $$('[data-col], [data-marker]').forEach((el) => {
      const on = !!slug && (el.dataset.col === slug || el.dataset.marker === slug);
      el.classList.toggle('is-hot', on);
      if (on && el.dataset.marker) fit(el);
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

/** Each policy row: the comic slides in from its own side, then the text follows. Once per row. */
export function initPolicy() {
  $$('[data-prow]').forEach((row) => {
    const comic = $('[data-prow-comic]', row)!;
    const text = $$('[data-prow-text] > *', row);
    const dir = row.classList.contains('prow--flip') ? 1 : -1;
    const st = { trigger: row, start: 'top 78%', toggleActions: 'play none none none' } as const;
    if (app.reduce) {
      gsap.from([comic, ...text], { opacity: 0, duration: 0.6, clearProps: 'opacity', scrollTrigger: st });
      return;
    }
    gsap.timeline({ scrollTrigger: st, defaults: { ease: EASE.out } })
      .from(comic, { x: 40 * dir, rotate: 1.5 * dir, opacity: 0, duration: 0.8, clearProps: 'transform,opacity' }, 0)
      .from(text, { y: 18, opacity: 0, duration: 0.55, stagger: 0.09, clearProps: 'transform,opacity' }, 0.3);
  });
}

/** "The Majority Responds": the bubble draws its outline, the faces pop in, the text fades up. Once. */
export function initResponses() {
  $$('[data-response]').forEach((bubble) => {
    const lines = $$<SVGPathElement>('[data-response-line]', bubble);
    const fills = $$('.response__fill', bubble);
    const faces = $$('[data-response-face]', bubble);
    const label = $('.response__label', bubble);
    const text = $('[data-response-text]', bubble);
    // Rendered length of each outline (the main shape is stretched, so scale by its box).
    const len = (p: SVGPathElement) => {
      const svg = p.ownerSVGElement!;
      const vb = svg.viewBox.baseVal;
      const r = svg.getBoundingClientRect();
      return p.getTotalLength() * Math.max(r.width / vb.width, r.height / vb.height) * 1.1 + 8;
    };
    const tl = gsap.timeline({ paused: true, defaults: { ease: EASE.out } });
    lines.forEach((p, i) => {
      tl.fromTo(p, { strokeDasharray: () => len(p), strokeDashoffset: () => len(p) },
        { strokeDashoffset: 0, duration: i === 0 ? 0.9 : 0.3, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' }, i === 0 ? 0 : 0.75);
    });
    tl.fromTo(fills, { opacity: 0 }, { opacity: 1, duration: 0.5, clearProps: 'opacity' }, 0.35)
      .fromTo(faces, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, stagger: 0.1, ease: EASE.pop, clearProps: 'transform,opacity' }, 0.6)
      .fromTo(label, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4, clearProps: 'transform,opacity' }, 0.85)
      .fromTo(text, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, clearProps: 'transform,opacity' }, 0.95);
    tl.progress(0); // start hidden (it sits well below the fold, so there's no flash)
    let played = false;
    ScrollTrigger.create({ trigger: bubble, start: 'top 82%', onEnter: () => {
      if (played) return;
      played = true;
      tl.invalidate().restart(); // re-measure outline lengths now that layout has settled
    } });
  });
}

/** Verdict row: the NO / YES stamps thunk down one by one, left to right, once. */
export function initMatrix() {
  const groups = [$('[data-verdict-row]'), ...$$('.mcard__row--verdict')].filter(Boolean) as HTMLElement[];
  groups.forEach((g) => {
    const stamps = $$('[data-vstamp]', g);
    if (!stamps.length) return;
    gsap.set(stamps, { opacity: 0 });
    gsap.timeline({ scrollTrigger: { trigger: g, start: 'top 82%', toggleActions: 'play none none none' } })
      .fromTo(stamps, { opacity: 0, scale: 2.4, rotate: -18 },
        { opacity: 1, scale: 1, rotate: (_i, el: HTMLElement) => (el.classList.contains('vstamp--no') ? -6 : -4), duration: 0.28, ease: 'power4.in', stagger: 0.22, clearProps: 'transform,opacity' })
      .add(() => g.classList.add('is-stamped'));
  });
}

/** Wide table on narrower screens: show soft shadows at whichever edge has more to scroll. */
export function initTableScroll() {
  const frame = $('[data-matrix-frame]');
  const sc = $('[data-matrix-scroll]');
  if (!frame || !sc) return;
  const update = () => {
    const max = sc.scrollWidth - sc.clientWidth;
    frame.classList.toggle('can-l', sc.scrollLeft > 2);
    frame.classList.toggle('can-r', max - sc.scrollLeft > 2);
  };
  sc.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/** Close: the gavel taps once more, the bench settles, and tiny justices waddle about. */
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
  gsap.fromTo('[data-close-bench]', { yPercent: -6 }, {
    yPercent: 18, ease: 'none',
    scrollTrigger: { trigger: '.close__stage', start: 'top 85%', end: 'bottom bottom', scrub: 0.5 },
  });
  initParade();
}

/**
 * Mini justices wander the courtroom floor: cut-out bodies, stubby legs, and a deliberately
 * choppy stepped bob, like paper cut-outs. Runs only while the stage is on screen.
 */
function initParade() {
  const stage = $('.close__stage');
  const walkers = $$('[data-walker]');
  if (!stage || !walkers.length) return;
  const rand = gsap.utils.random;
  let running = false;

  const states = walkers.map((w, i) => {
    const bob = w.querySelector('[data-bob]')!;
    const legL = w.querySelectorAll('[data-leg="l"]');
    const legR = w.querySelectorAll('[data-leg="r"]');
    const maxX = () => Math.max(0, stage.clientWidth - w.offsetWidth);
    let x = maxX() * ((i + 0.5) / walkers.length) + rand(-30, 30);
    gsap.set(w, { left: 0, x });
    // Stepped (two-pose) waddle: no in-betweens, on purpose.
    const step = rand(0.15, 0.2);
    const waddle = gsap.timeline({ repeat: -1, paused: true })
      .set(bob, { y: -5, rotation: 5 }, 0).set(legL, { rotation: 22, transformOrigin: '50% 0%' }, 0).set(legR, { rotation: -14, transformOrigin: '50% 0%' }, 0)
      .set(bob, { y: 0, rotation: -5 }, step).set(legL, { rotation: -14 }, step).set(legR, { rotation: 22 }, step)
      .set({}, {}, step * 2);
    const st = { move: null as gsap.core.Tween | null, wait: null as gsap.core.Tween | null, waddle };
    const stand = () => { waddle.pause(0); gsap.set(bob, { y: 0, rotation: 0 }); gsap.set([...legL, ...legR], { rotation: 0 }); };
    const next = () => {
      if (!running) return;
      const target = rand(0, maxX());
      const dist = Math.abs(target - x);
      if (dist < 40) { st.wait = gsap.delayedCall(0.3, next); return; }
      waddle.play();
      st.move = gsap.to(w, {
        x: target, duration: dist / rand(34, 62), ease: 'none',
        onUpdate: () => { x = gsap.getProperty(w, 'x') as number; },
        onComplete: () => {
          x = target; stand();
          // Pause to look around (a little hop now and then), then wander off again.
          if (Math.random() < 0.35) gsap.to(bob, { y: -16, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' });
          st.wait = gsap.delayedCall(rand(0.6, 2.6), next);
        },
      });
    };
    w.addEventListener('click', () => gsap.to(bob, { y: -26, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' }));
    return { st, next, stand };
  });

  ScrollTrigger.create({
    trigger: stage, start: 'top bottom', end: 'bottom top',
    onToggle: (self) => {
      running = self.isActive;
      states.forEach(({ st, next, stand }, i) => {
        if (running) {
          if (st.move?.isActive() || st.move?.paused()) { st.move.resume(); st.waddle.play(); }
          else if (st.wait?.paused()) st.wait.resume();
          else st.wait = gsap.delayedCall(0.2 + i * 0.35, next);
        } else {
          st.move?.pause(); st.wait?.pause(); stand();
        }
      });
    },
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
