import { app, gsap, ScrollTrigger, $, $$, EASE, scrollToY } from './app';

/**
 * Case background: eight panels play one at a time in a pinned stage.
 * Timeline units are "vh of scroll" so pacing is independent of screen height.
 */
const PANEL_TO_PARAGRAPH = [0, 0, 1, 2, 2, 2, 3, 3];
const STEP = 80; // vh of scroll per panel
// The lifted question settles at 14vh (CSS .lift-q / .vote.after-pin). The vote section starts
// rising into view 86vh before the pin ends; a short tail keeps that rise overlapping the lift
// so the question never sits alone above an empty screen.
const TAIL = 36;

type Vars = gsap.TweenVars;
/** Per-transition variations — one family: slide / zoom / lift / cut / tilt. */
const TRANSITIONS: Record<number, { dur: number; out: Vars; from: Vars; ease?: string; origin?: string }> = {
  1: { dur: 30, out: { xPercent: -14, rotate: -3, scale: 0.94 }, from: { xPercent: 16, rotate: 3, scale: 0.96 } },
  // 2→3: zoom out of the phone in Michael's hand
  2: { dur: 32, out: { scale: 1.9, transformOrigin: '74% 56%' }, from: { scale: 0.18, transformOrigin: '74% 56%' }, ease: 'power3.out' },
  3: { dur: 30, out: { yPercent: -12, rotate: -2, scale: 0.95 }, from: { yPercent: 14, rotate: 1.5 } },
  // 4→5: hard cut for the arrest
  4: { dur: 5, out: {}, from: { scale: 1.06 }, ease: 'power4.out' },
  5: { dur: 30, out: { xPercent: 14, rotate: 3, scale: 0.94 }, from: { xPercent: -16, rotate: -3 } },
  6: { dur: 30, out: { yPercent: 10, scale: 0.95 }, from: { yPercent: -10, rotate: -1 } },
  7: { dur: 32, out: { xPercent: -10, rotate: -4, scale: 0.94 }, from: { xPercent: 8, yPercent: 6, rotate: 6, transformOrigin: '100% 100%' } },
};

export function initComic() {
  const sec = $('#case');
  const pin = $('[data-comic-pin]');
  const vote = $('#vote');
  if (!sec || !pin || !vote) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', () => buildPinned(sec, pin, vote));
  mm.add('(max-width: 899px), (max-height: 559px)', () => {
    if (app.reduce) return;
    $$('.comic-item', sec).forEach((item) => {
      gsap.from(item, { y: 36, autoAlpha: 0, duration: 0.8, ease: EASE.out, scrollTrigger: { trigger: item, start: 'top 88%', toggleActions: 'play none none none' } });
    });
  });
}

function buildPinned(sec: HTMLElement, pin: HTMLElement, vote: HTMLElement) {
  // --- Move the single set of panel/text nodes into the stage (moved back on revert) ---
  const moves: [Node, ParentNode, Node | null][] = [];
  const move = (node: Element, to: Element) => { moves.push([node, node.parentNode!, node.nextSibling]); to.appendChild(node); };
  $$('[data-panel]', sec).forEach((p) => move(p, $(`[data-slot="${p.dataset.panel}"]`, pin)!));
  $$('[data-fact]', sec).forEach((p) => move(p, $(`[data-fact-slot="${p.dataset.fact}"]`, pin)!));
  const note = $('[data-note]', sec);
  if (note) move(note, $('[data-fact-slot="note"]', pin)!);
  sec.classList.add('is-pinned');
  vote.classList.add('after-pin');

  const slots = $$('[data-slot]', pin);
  const facts = [...$$('[data-fact-slot]', pin)];
  const thumbs = $$<HTMLButtonElement>('[data-thumb]', pin);
  const count = $('[data-count]', pin)!;
  const lift = $('[data-lift]', pin)!;
  const liftText = $('[data-lift-text]', pin)!;
  const frame = $('[data-frame]', pin)!;
  // A band-coloured patch hides panel 8's own lettering while the live heading takes over.
  const patch = document.createElement('div');
  patch.className = 'lift-patch';
  slots[7].appendChild(patch);
  const hint = $('[data-scroll-hint]', pin);
  const fade = [$('.comic-pin__head', pin), $('.filmstrip', pin), $('[data-facts]', pin), hint].filter(Boolean) as HTMLElement[];

  // --- Build the timeline ---
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  gsap.set(slots, { autoAlpha: 0 });
  gsap.set(slots[0], { autoAlpha: 1 });
  gsap.set(facts, { autoAlpha: 0, y: 18 });
  gsap.set(facts[0], { autoAlpha: 1, y: 0 });

  const rest: number[] = [0];
  let t = 36;
  const swapFact = (from: Element, to: Element, at: number) => {
    tl.to(from, { autoAlpha: 0, y: -18, duration: 10, ease: EASE.in }, at)
      .fromTo(to, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 12, ease: EASE.out, immediateRender: false }, at + 8);
  };
  for (let i = 1; i < slots.length; i++) {
    const tr = TRANSITIONS[i];
    const outEl = slots[i - 1];
    const inEl = slots[i];
    if (tr.dur < 10) {
      tl.set(outEl, { autoAlpha: 0 }, t).fromTo(inEl, { autoAlpha: 1, ...tr.from }, { scale: 1, duration: tr.dur, ease: tr.ease, immediateRender: false }, t);
    } else {
      tl.to(outEl, { ...tr.out, autoAlpha: 0, duration: tr.dur * 0.8, ease: EASE.in }, t)
        .fromTo(inEl, { autoAlpha: 0, ...tr.from },
          { autoAlpha: 1, xPercent: 0, yPercent: 0, rotate: 0, scale: 1, duration: tr.dur, ease: tr.ease ?? 'back.out(1.35)', immediateRender: false },
          t + tr.dur * 0.2);
    }
    if (PANEL_TO_PARAGRAPH[i] !== PANEL_TO_PARAGRAPH[i - 1]) swapFact(facts[PANEL_TO_PARAGRAPH[i - 1]], facts[PANEL_TO_PARAGRAPH[i]], t);
    t += tr.dur + 4;
    rest.push(t);
    t += STEP - tr.dur - 4;
  }
  // The hint has done its job by panel 8.
  if (hint) tl.to(hint, { autoAlpha: 0, y: 10, duration: 14 }, t - STEP + 8);
  // Hold on panel 8, then the footnote takes over the text column.
  swapFact(facts[3], facts[4], t);
  const noteAt = t + 20;
  t += 60;

  // The question lifts out of panel 8's band and becomes the next section's heading.
  const liftFrom = () => {
    const f = frame.getBoundingClientRect();
    gsap.set(lift, { clearProps: 'transform' });
    const l = lift.getBoundingClientRect();
    const textW = liftText.offsetWidth || 1;
    // In the art, the band's lettering is centred at 91% height and spans ~81.5% of the width.
    return {
      x: f.left + f.width / 2 - (l.left + l.width / 2),
      y: f.top + f.height * 0.906 - (l.top + l.height / 2),
      scale: (f.width * 0.811) / textW,
    };
  };
  let lf = { x: 0, y: 0, scale: 1 };
  tl.fromTo(lift, { autoAlpha: 0, x: () => lf.x, y: () => lf.y, scale: () => lf.scale },
    { autoAlpha: 1, duration: 5, immediateRender: false }, t)
    .fromTo(patch, { opacity: 0 }, { opacity: 1, duration: 5, immediateRender: false }, t)
    .to(slots[7], { scale: 0.86, yPercent: 16, autoAlpha: 0, duration: 20, ease: EASE.in }, t + 4)
    .to(fade, { autoAlpha: 0, duration: 16 }, t + 4)
    .to(lift, { x: 0, y: 0, scale: 1, duration: 40, ease: 'power3.inOut' }, t + 6);
  // Question marks pop around the settled question while the vote rises in under it.
  const marks = $$('[data-mark]', lift);
  if (marks.length) {
    tl.fromTo(marks, { autoAlpha: 0, scale: 0.3, y: 14 },
      { autoAlpha: 1, scale: 1, y: 0, duration: 8, stagger: 3, ease: 'back.out(2.2)', immediateRender: false }, t + 30)
      .to(marks, { y: (i) => (i % 2 ? -10 : 8), rotate: (i) => (i % 2 ? 14 : -12), duration: 30, ease: 'sine.inOut', stagger: 2 }, t + 40)
      .to(marks, { autoAlpha: 0, scale: 0.6, duration: 6, stagger: 1 }, t + 48 + TAIL - 12);
  }
  t += 48;
  // Tail: the vote section (with its buttons) rises in under the settled question.
  tl.to({}, { duration: TAIL }, t);

  // --- Scroll binding ---
  let current = -1;
  const setCurrent = (i: number) => {
    if (i === current) return;
    current = i;
    count.textContent = String(i + 1);
    thumbs.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
  };
  const syncQuestion = (p: number) => {
    const done = p > 0.9995;
    vote.classList.toggle('q-handoff', !done);
    lift.style.visibility = done ? 'hidden' : '';
  };
  const st = ScrollTrigger.create({
    trigger: pin,
    start: 'top top',
    end: () => `+=${(tl.duration() * window.innerHeight) / 100}`,
    pin: true,
    scrub: 0.6,
    animation: tl,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onRefreshInit: () => { lf = liftFrom(); },
    onRefresh: (self) => syncQuestion(self.progress),
    onUpdate: (self) => {
      syncQuestion(self.progress);
      const time = self.progress * tl.duration();
      let i = 0;
      for (let k = 0; k < rest.length; k++) if (time >= rest[k] - 12) i = k;
      setCurrent(i);
    },
  });
  syncQuestion(st.progress);
  setCurrent(0);

  const timeToY = (time: number) => st.start + (time / tl.duration()) * (st.end - st.start);
  const onThumb = (e: Event) => {
    const i = Number((e.currentTarget as HTMLElement).dataset.thumb);
    scrollToY(timeToY(rest[i] + 6), { duration: 1.1 });
  };
  thumbs.forEach((b) => b.addEventListener('click', onThumb));
  app.anchorOverrides.set('case-note', () => timeToY(noteAt + 10));

  return () => {
    thumbs.forEach((b) => b.removeEventListener('click', onThumb));
    app.anchorOverrides.delete('case-note');
    sec.classList.remove('is-pinned');
    vote.classList.remove('after-pin', 'q-handoff');
    lift.style.visibility = '';
    for (let k = moves.length - 1; k >= 0; k--) {
      const [node, parent, next] = moves[k];
      parent.insertBefore(node, next);
    }
    patch.remove();
    gsap.set([...slots, ...facts, ...fade, lift, ...$$('[data-mark]', lift)], { clearProps: 'all' });
  };
}
