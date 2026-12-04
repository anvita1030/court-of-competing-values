import { app, gsap, ScrollTrigger, $, $$, EASE, scrollToY } from './app';

type Vote = 'affirm' | 'reverse';

export function initVote() {
  const sec = $('#vote');
  const ruling = $('[data-ruling]');
  if (!sec || !ruling) return;
  const choices = $$<HTMLButtonElement>('.choice', sec);
  const you = $('[data-you]', sec)!;
  const youText = $('[data-you-text]', sec)!;
  const live = $('[data-ruling-live]', sec)!;
  const stamp = $('[data-stamp]', sec)!;
  const scene = $('[data-scene]', sec)!;
  const tallies = $$('[data-tally]', sec);
  const majorityFigures = $$('[data-group="majority"] [data-seat-figure]', sec);
  const dissentFigures = $$('[data-group="dissent"] [data-seat-figure]', sec);
  let tl: gsap.core.Timeline | null = null;

  // ---- Scale of justice: rocks undecided until the Court rules, then settles toward Affirm ----
  const beam = $('[data-beam]', sec);
  const pans = $$('[data-pan]', sec);
  const qs = $$('[data-q]', sec);
  const panOrigins = pans.map((p) => `${parseFloat(getComputedStyle(p).getPropertyValue('--ox'))} 46`);
  const tilt = (deg: number, vars: gsap.TweenVars = {}) => {
    if (!beam) return gsap.timeline();
    const t = gsap.timeline();
    t.to(beam, { rotation: deg, svgOrigin: '160 46', ...vars }, 0);
    pans.forEach((p, i) => t.to(p, { rotation: -deg, svgOrigin: panOrigins[i], ...vars }, 0));
    return t;
  };
  let rock: gsap.core.Timeline | null = null;
  const startRocking = () => {
    if (!beam || app.reduce) return;
    rock?.kill();
    rock = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } });
    // Uneven swings read as "undecided" rather than a metronome.
    [-11, 8, -5, 10, -8, 4, -2].forEach((d, i) => rock!.add(tilt(d, { duration: 1.1 + (i % 3) * 0.35, ease: 'sine.inOut' })));
    qs.forEach((q, i) => {
      rock!.fromTo(q, { opacity: 0, y: 8, scale: 0.6, transformOrigin: '50% 100%' },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: EASE.pop, repeat: 1, yoyo: true, repeatDelay: 1.2 }, 0.6 + i * 1.9);
    });
  };
  const settle = (at = 0) => {
    rock?.kill(); rock = null;
    gsap.to(qs, { opacity: 0, duration: 0.3, overwrite: true });
    if (app.reduce) { tilt(-14, { duration: 0 }); return; }
    // the Court weighs it… then Affirm comes down
    const t = gsap.timeline({ delay: at });
    t.add(tilt(9, { duration: 0.5, ease: 'sine.inOut' })).add(tilt(-6, { duration: 0.45, ease: 'sine.inOut' }))
      .add(tilt(-14, { duration: 0.9, ease: 'elastic.out(1, 0.45)' }));
  };
  startRocking();
  // Only rock while on screen.
  if (beam) ScrollTrigger.create({ trigger: beam.ownerSVGElement!, start: 'top bottom', end: 'bottom top',
    onToggle: (st) => { if (rock) st.isActive ? rock.play() : rock.pause(); } });

  /** Scroll as little as possible so the bench scene and tally are in view, keeping the buttons if they fit. */
  // Seat the colonnade's bases exactly at the bottom of the benches (names/chips vary with type size).
  const alignColonnade = () => {
    const bench = $('.seat__bench', sec);
    if (!bench) return;
    const below = scene.getBoundingClientRect().bottom - bench.getBoundingClientRect().bottom;
    scene.style.setProperty('--below-bench', `${Math.max(0, Math.round(below))}px`);
  };
  window.addEventListener('resize', () => { if (ruling.classList.contains('is-shown')) alignColonnade(); });
  const frameRuling = () => {
    const vh = window.innerHeight;
    const abs = (el: Element | null) => (el ? el.getBoundingClientRect().top + window.scrollY : 0);
    const choicesTop = abs($('.vote__choices', sec));
    const sceneTop = abs(scene);
    const tally = $('.ruling__tally', sec)!;
    const tallyBottom = abs(tally) + tally.offsetHeight;
    const lo = tallyBottom - vh * 0.94;            // lowest scroll that still shows the tally
    let hi = choicesTop - vh * 0.05;               // highest scroll that still shows the buttons
    if (hi < lo) hi = sceneTop - vh * 0.04;        // can't fit both: keep the scene's top instead
    const y = window.scrollY;
    const target = y < lo ? lo : y > hi ? hi : y;
    if (Math.abs(target - y) > 4) scrollToY(Math.max(lo, Math.min(target, hi)), { duration: 1.1 });
  };

  // The vote lives only in memory: every page load starts undecided.
  let vote: Vote | null = null;

  const renderChoice = () => {
    choices.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vote === vote)));
    sec.classList.toggle('has-voted', !!vote);
    if (vote) {
      youText.textContent = vote === 'affirm' ? 'You sided with the majority.' : 'You sided with the dissent.';
      you.hidden = false;
    } else you.hidden = true;
  };

  const play = (opts: { scroll?: boolean } = {}) => {
    tl?.kill();
    ruling.classList.add('is-shown');
    sec.classList.add('is-ruled');
    live.textContent = `The Court affirms, ${tallies[0]?.dataset.tally} to ${tallies[1]?.dataset.tally}. ${vote ? youText.textContent : ''}`;
    alignColonnade();
    ScrollTrigger.refresh();
    if (opts.scroll) requestAnimationFrame(frameRuling);

    if (app.reduce) {
      gsap.fromTo([scene, $('[data-ruling-text]', sec)], { opacity: 0 }, { opacity: 1, duration: 0.6 });
      gsap.set('[data-vote-bg]', { opacity: 1 });
      gsap.set('[data-glow]', { opacity: 1 });
      settle();
      return;
    }

    const counter = tallies.map(() => ({ v: 0 }));
    tl = gsap.timeline({ defaults: { ease: EASE.out } });
    tl.fromTo('[data-vote-bg]', { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0)
      .fromTo('[data-bench-row]', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8 }, 0.15)
      .fromTo('[data-colonnade]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9 }, 0.05)
      .fromTo('.bench-chip', { opacity: 0, y: 10, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.12, ease: EASE.pop }, 0.5)
      .set('[data-glow]', { opacity: 0 }, 0)
      .set([...majorityFigures, ...dissentFigures], { yPercent: 102 }, 0)
      .set(stamp, { autoAlpha: 0 }, 0)
      .set(you, { autoAlpha: 0 }, 0)
      .set('[data-ruling-text]', { autoAlpha: 0 }, 0);
    // Justices rise one by one from behind the bench: majority, then the dissent.
    majorityFigures.forEach((f, i) => tl!.to(f, { yPercent: 0, duration: 0.7, ease: 'back.out(1.5)' }, 0.75 + i * 0.32));
    tl.to(dissentFigures, { yPercent: 0, duration: 0.7, ease: 'back.out(1.5)' }, 0.75 + majorityFigures.length * 0.32 + 0.2);
    const tallyAt = tl.duration();
    tl.to('[data-ruling-text]', { autoAlpha: 1, duration: 0.4 }, tallyAt - 0.1);
    tallies.forEach((el, i) => {
      const target = Number(el.dataset.tally);
      el.textContent = '0';
      tl!.to(counter[i], { v: target, duration: 0.25 * target + 0.2, ease: 'none', snap: { v: 1 },
        onUpdate: () => { el.textContent = String(counter[i].v); } }, tallyAt);
    });
    // AFFIRMED thunks onto the scene, once, with a tiny screen-shake.
    const stampAt = tallyAt + 0.95;
    tl.fromTo(stamp, { autoAlpha: 0, scale: 2.6, rotate: -16 }, { autoAlpha: 1, scale: 1, rotate: -8, duration: 0.32, ease: 'power4.in' }, stampAt)
      .to(scene, { keyframes: { x: [0, -7, 6, -4, 2, 0], y: [0, 3, -2, 1, 0, 0] }, duration: 0.32, ease: 'none' }, stampAt + 0.32)
      .to('[data-glow]', { opacity: 1, duration: 0.9, ease: 'power1.out' }, stampAt + 0.3)
      .fromTo(you, { autoAlpha: 0, scale: 0.7, y: 10 }, { autoAlpha: vote ? 1 : 0, scale: 1, y: 0, duration: 0.5, ease: EASE.pop }, stampAt + 0.6);
    settle(Math.max(0, stampAt - 1.85));
  };

  choices.forEach((b) => b.addEventListener('click', () => {
    vote = b.dataset.vote as Vote;
    renderChoice();
    play({ scroll: true });
  }));
  $('[data-vote="skip"]', sec)?.addEventListener('click', () => play({ scroll: true }));
  $('[data-replay]', sec)?.addEventListener('click', () => play());

  renderChoice();
}
