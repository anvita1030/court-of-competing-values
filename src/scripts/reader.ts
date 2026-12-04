import { app, gsap, $, $$, EASE, scrollToEl } from './app';

type Kind = 'opinion' | 'policy';
const HASH = /^#(opinion|policy)\/([a-z-]+)(?:\/([a-z0-9-]+))?$/;
/** Documents of one kind, in reading order, from the build-time templates. */
const orderOf = (kind: Kind) =>
  $$<HTMLTemplateElement>(`template[data-kind="${kind}"]`).map((t) => t.dataset.slug!);

export const parseHash = (h = location.hash) => {
  const m = h.match(HASH);
  if (!m) return null;
  const kind = m[1] as Kind;
  return orderOf(kind).includes(m[2]) ? { kind, slug: m[2], sec: m[3] ?? null } : null;
};

export function initReader() {
  const dialog = $<HTMLDialogElement>('[data-reader]');
  if (!dialog) return { openFromLoad: () => {} };
  const sheet = $('[data-sheet]', dialog)!;
  const scroller = $('[data-reader-scroll]', dialog)!;
  const title = $('[data-reader-title]', dialog)!;
  const fw = $('[data-reader-fw]', dialog)!;
  const thumb = $('[data-reader-thumb]', dialog)!;
  const thumbImg = $<HTMLImageElement>('[data-reader-thumb-img]', dialog)!;
  const thumbNum = $('[data-reader-num]', dialog)!;
  const progress = $('[data-reader-progress]', dialog)!;
  const tocBtn = $<HTMLButtonElement>('[data-toc-btn]', dialog)!;
  const tocList = $('[data-toc-list]', dialog)!;
  const tocWrap = $('[data-toc]', dialog)!;
  const copied = $('[data-copied]', dialog)!;
  const ghost = $('[data-ghost]', dialog)!;
  const scrim = $('[data-scrim]', dialog)!;
  const html = document.documentElement;

  let kind: Kind = 'opinion';
  let current: string | null = null;
  let opener: HTMLElement | null = null;
  let closing = false;
  const ORDERS: Record<Kind, string[]> = { opinion: orderOf('opinion'), policy: orderOf('policy') };
  const NOUN: Record<Kind, string> = { opinion: 'opinion', policy: 'recommendation' };

  const tpl = (k: Kind, slug: string) => document.getElementById(`tpl-${k}-${slug}`) as HTMLTemplateElement | null;
  const cardLink = (k: Kind, slug: string, sec?: string | null) =>
    (sec === 'response' && $<HTMLElement>(`[data-open="${slug}"][data-sec="response"]`)) ||
    $<HTMLElement>(`[data-open="${slug}"]${k === 'policy' ? '[data-kind="policy"]' : ':not([data-kind="policy"])'}`);
  const hashFor = (k: Kind, slug: string, sec?: string | null) => `#${k}/${slug}${sec ? `/${sec}` : ''}`;
  const urlFor = (hash: string) => `${location.pathname}${location.search}${hash}`;

  // ---------- content ----------
  function fill(k: Kind, slug: string) {
    const t = tpl(k, slug)!;
    kind = k;
    current = slug;
    scroller.replaceChildren(t.content.cloneNode(true));
    scroller.scrollTo({ top: 0, behavior: 'instant' });
    title.textContent = t.dataset.title ?? '';
    fw.textContent = t.dataset.sub ?? '';
    thumb.dataset.side = k === 'policy' ? 'policy' : t.dataset.side ?? '';
    if (k === 'policy') {
      thumbImg.hidden = true;
      thumbNum.textContent = t.dataset.number ?? '';
    } else {
      thumbImg.hidden = false;
      thumbNum.textContent = '';
      thumbImg.src = t.dataset.figure ?? '';
      thumbImg.setAttribute('style', t.dataset.head ?? '');
    }
    dialog.setAttribute('aria-label', k === 'policy' ? `${t.dataset.sub}: ${t.dataset.title}` : `${t.dataset.title} — opinion`);
    $<HTMLButtonElement>('.reader__tools [data-prev]', dialog)!.setAttribute('aria-label', `Previous ${NOUN[k]}`);
    $<HTMLButtonElement>('.reader__tools [data-next]', dialog)!.setAttribute('aria-label', `Next ${NOUN[k]}`);
    const ORDER = ORDERS[k];
    const i = ORDER.indexOf(slug);
    // At either end, the missing direction becomes a smaller "back to the main page" button.
    const first = i === 0, last = i === ORDER.length - 1;
    $$<HTMLButtonElement>('[data-prev]', dialog).forEach((b) => { b.hidden = first; b.disabled = first; });
    $$<HTMLButtonElement>('[data-next]', dialog).forEach((b) => { b.hidden = last; b.disabled = last; });
    $$<HTMLButtonElement>('[data-home]', dialog).forEach((b) => { b.hidden = b.dataset.homeAt === 'first' ? !first : !last; });
    const sections = JSON.parse(t.dataset.sections ?? '[]') as { key: string; roman: string; title: string }[];
    tocWrap.hidden = sections.length === 0;
    tocList.innerHTML = sections
      .map((s) => `<li><a href="${hashFor(k, slug, s.key)}" data-sec="${s.key}">${s.roman ? `<b>${s.roman}.</b> ` : ''}${s.title}</a></li>`)
      .join('');
    setToc(false);
    updateProgress();
  }

  function jumpTo(sec: string, smooth = true) {
    const h = $<HTMLElement>(`[data-sec="${sec}"]`, scroller);
    if (!h) return;
    const top = h.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 16;
    scroller.scrollTo({ top, behavior: smooth && !app.reduce ? 'smooth' : 'instant' });
    h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
  }

  const updateProgress = () => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    progress.style.transform = `scaleX(${max > 0 ? scroller.scrollTop / max : 0})`;
  };
  scroller.addEventListener('scroll', updateProgress, { passive: true });

  // ---------- warm-up ----------
  // Load the slip serif and lay one opinion out off-screen while idle, so the first open doesn't
  // pay for font download, shaping and hyphenation in the middle of the animation.
  let warmed = false;
  const warm = () => {
    if (warmed) return;
    warmed = true;
    document.fonts?.load('400 1em "Slip Serif"');
    document.fonts?.load('700 1em "Slip Serif"');
    document.fonts?.load('italic 400 1em "Slip Serif"');
    const t = tpl('opinion', ORDERS.opinion[0]);
    if (!t) return;
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;left:-10000px;top:0;width:min(100vw,760px);visibility:hidden;pointer-events:none;contain:layout paint';
    probe.appendChild(t.content.cloneNode(true));
    document.body.appendChild(probe);
    void probe.offsetHeight; // force layout once
    document.fonts?.ready.then(() => { void probe.offsetHeight; setTimeout(() => probe.remove(), 50); });
  };
  const idle = (cb: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(cb, { timeout: 4000 }) : setTimeout(cb, 2500));
  window.addEventListener('load', () => setTimeout(() => idle(warm), 1500), { once: true });
  ['pointerover', 'focusin'].forEach((ev) => document.addEventListener(ev, (e) => {
    if ((e.target as Element).closest?.('[data-open]')) warm();
  }, { passive: true }));

  // ---------- open / close ----------

  function open(k: Kind, slug: string, opts: { sec?: string | null; from?: HTMLElement | null; push?: boolean } = {}) {
    if (!tpl(k, slug)) return;
    const wasOpen = dialog!.open;
    fill(k, slug);
    if (opts.push) history.pushState({ ccvReader: `${k}/${slug}` }, '', urlFor(hashFor(k, slug, opts.sec)));
    if (wasOpen) { if (opts.sec) jumpTo(opts.sec, false); return; }

    opener = opts.from ?? cardLink(k, slug, opts.sec);
    app.lenis?.stop();
    html.classList.add('reader-open');
    dialog!.showModal();
    title.focus({ preventScroll: true });
    if (opts.sec) {
      // Re-land after the slip serif loads and the entrance settles (both shift layout).
      const sec = opts.sec, slug0 = slug;
      const land = () => { if (current === slug0 && dialog!.open) jumpTo(sec, false); };
      requestAnimationFrame(land);
      document.fonts?.ready.then(land);
      setTimeout(land, 950);
    }

    if (app.reduce) {
      gsap.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      return;
    }
    // FLIP with transforms only: a blank paper "ghost" grows from the card to full screen (cheap,
    // composited), then the real sheet fades in over it. The sheet's text layout happens while it is
    // invisible, before any motion starts, so the expansion itself never stalls.
    const from = cardRect();
    // opacity (not visibility) so the title can take focus while the sheet is still transparent
    gsap.set(sheet, { opacity: 0 });
    gsap.set(scrim, { opacity: 0 });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!dialog!.open) return;
      const tl = gsap.timeline({ defaults: { ease: EASE.big } });
      tl.to(scrim, { opacity: 1, duration: 0.45, ease: 'power1.out' }, 0);
      if (from) {
        gsap.set(ghost, { display: 'block', ...from });
        tl.to(ghost, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.6 }, 0)
          .to(sheet, { opacity: 1, duration: 0.22, ease: 'power1.out' }, 0.5)
          .set(ghost, { display: 'none' });
      } else {
        tl.fromTo(sheet, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: EASE.out, clearProps: 'transform' }, 0);
      }
    }));
  }

  /** The clicked card's rect expressed as a transform of the full-viewport ghost. */
  function cardRect() {
    const card = opener?.closest('.jcard, .response, .prow') as HTMLElement | null;
    const r = card?.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    if (!r || r.bottom <= 0 || r.top >= vh) return null;
    return { x: r.left, y: r.top, scaleX: r.width / vw, scaleY: r.height / vh };
  }

  /** User-initiated close: route through history so Back/Forward stay coherent. */
  function requestClose() {
    if (!dialog!.open || closing) return;
    if (history.state?.ccvReader) history.back(); // popstate → finishClose
    else { history.replaceState(null, '', urlFor('')); finishClose(); }
  }

  function finishClose() {
    if (!dialog!.open || closing) return;
    closing = true;
    setToc(false);
    const done = () => {
      dialog!.close();
      html.classList.remove('reader-open');
      gsap.set([sheet, ghost, scrim], { clearProps: 'all' });
      app.lenis?.start();
      closing = false;
      current = null;
      const target = opener && document.contains(opener) ? opener : null;
      target?.focus({ preventScroll: true });
    };
    if (app.reduce) { gsap.to(sheet, { opacity: 0, duration: 0.2, onComplete: done }); return; }
    const to = cardRect();
    const tl = gsap.timeline({ defaults: { ease: EASE.big }, onComplete: done });
    if (to) {
      gsap.set(ghost, { display: 'block', x: 0, y: 0, scaleX: 1, scaleY: 1 });
      tl.to(sheet, { opacity: 0, duration: 0.16, ease: 'power1.in' }, 0)
        .to(ghost, { ...to, duration: 0.5 }, 0.1)
        .to(ghost, { opacity: 0, duration: 0.15, ease: 'power1.in' }, 0.48)
        .to(scrim, { opacity: 0, duration: 0.4, ease: 'power1.in' }, 0.2);
    } else {
      tl.to(sheet, { opacity: 0, y: 18, duration: 0.3, ease: EASE.in }, 0).to(scrim, { opacity: 0, duration: 0.3 }, 0);
    }
  }

  function step(delta: number) {
    if (!current) return;
    const ORDER = ORDERS[kind];
    const next = ORDER[ORDER.indexOf(current) + delta];
    if (!next) return;
    history.replaceState(history.state?.ccvReader ? { ccvReader: `${kind}/${next}` } : null, '', urlFor(hashFor(kind, next)));
    const art = scroller.firstElementChild;
    gsap.to(art, {
      opacity: 0, x: -24 * delta, duration: app.reduce ? 0 : 0.18, ease: EASE.in,
      onComplete: () => {
        fill(kind, next);
        gsap.fromTo(scroller.firstElementChild, { opacity: 0, x: 24 * delta }, { opacity: 1, x: 0, duration: app.reduce ? 0 : 0.35, ease: EASE.out, clearProps: 'all' });
        title.focus({ preventScroll: true });
      },
    });
  }

  // ---------- TOC ----------
  function setToc(on: boolean) {
    tocList.hidden = !on;
    tocBtn.setAttribute('aria-expanded', String(on));
  }
  tocBtn.addEventListener('click', () => setToc(tocList.hidden));
  tocList.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-sec]');
    if (!a || !current) return;
    e.preventDefault();
    setToc(false);
    history.replaceState(history.state, '', urlFor(hashFor(kind, current, a.dataset.sec)));
    jumpTo(a.dataset.sec!);
  });
  dialog.addEventListener('click', (e) => {
    if (!tocList.hidden && !(e.target as Element).closest('[data-toc]')) setToc(false);
  });

  // ---------- copy link ----------
  let copiedTimer = 0;
  $('[data-copy]', dialog)!.addEventListener('click', async () => {
    if (!current) return;
    const url = `${location.origin}${app.base}/${hashFor(kind, current)}`;
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch {
      const ta = document.createElement('textarea');
      ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      dialog!.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    copied.textContent = ok ? 'Link copied' : url;
    copied.classList.add('is-on');
    clearTimeout(copiedTimer);
    copiedTimer = window.setTimeout(() => copied.classList.remove('is-on'), 2200);
  });

  // ---------- wiring ----------
  dialog.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (t.closest('[data-home]')) requestClose();
    else if (t.closest('[data-prev]')) step(-1);
    else if (t.closest('[data-next]')) step(1);
    else if (t.closest('[data-close]')) requestClose();
  });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); if (!tocList.hidden) setToc(false); else requestClose(); });

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-open]');
    if (!a) return;
    e.preventDefault();
    open(a.dataset.kind === 'policy' ? 'policy' : 'opinion', a.dataset.open!, { from: a, push: true, sec: a.dataset.sec ?? null });
  });

  window.addEventListener('popstate', () => {
    const r = parseHash();
    if (r) open(r.kind, r.slug, { sec: r.sec });
    else finishClose();
  });

  return {
    /** Fresh load on #opinion/<slug>: set the landing page underneath, then open instantly. */
    openFromLoad() {
      const r = parseHash();
      if (!r) return;
      const from = cardLink(r.kind, r.slug, r.sec);
      // Land the page underneath on the card the reader belongs to.
      const under = r.kind === 'policy' ? from?.closest('.prow') ?? $('#policy')
        : r.sec === 'response' ? from?.closest('.response') ?? $('#dissent')
        : $(ORDERS.opinion.indexOf(r.slug) < 3 ? '#majority' : '#dissent');
      if (under) scrollToEl(under, { immediate: true, offset: -40 });
      open(r.kind, r.slug, { sec: r.sec, from });
    },
  };
}
