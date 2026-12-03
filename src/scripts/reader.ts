import { app, gsap, ScrollTrigger, $, $$, EASE, scrollToEl } from './app';

const ORDER = ['anaja', 'kodakandla', 'sudarsanam', 'bentham-mill', 'macintyre-hobbes'];
const HASH = /^#opinion\/([a-z-]+)(?:\/([a-z0-9-]+))?$/;

export const parseHash = (h = location.hash) => {
  const m = h.match(HASH);
  return m && ORDER.includes(m[1]) ? { slug: m[1], sec: m[2] ?? null } : null;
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
  const progress = $('[data-reader-progress]', dialog)!;
  const tocBtn = $<HTMLButtonElement>('[data-toc-btn]', dialog)!;
  const tocList = $('[data-toc-list]', dialog)!;
  const tocWrap = $('[data-toc]', dialog)!;
  const copied = $('[data-copied]', dialog)!;
  const page = $('#page')!;
  const html = document.documentElement;

  let current: string | null = null;
  let opener: HTMLElement | null = null;
  let closing = false;

  const tpl = (slug: string) => document.getElementById(`tpl-${slug}`) as HTMLTemplateElement | null;
  const cardLink = (slug: string) => $<HTMLElement>(`[data-open="${slug}"]`);
  const hashFor = (slug: string, sec?: string | null) => `#opinion/${slug}${sec ? `/${sec}` : ''}`;
  const urlFor = (hash: string) => `${location.pathname}${location.search}${hash}`;

  // ---------- content ----------
  function fill(slug: string) {
    const t = tpl(slug)!;
    current = slug;
    scroller.replaceChildren(t.content.cloneNode(true));
    scroller.scrollTo({ top: 0, behavior: 'instant' });
    title.textContent = t.dataset.justice ?? '';
    fw.textContent = t.dataset.framework ?? '';
    thumb.dataset.side = t.dataset.side ?? '';
    thumbImg.src = t.dataset.figure ?? '';
    thumbImg.setAttribute('style', t.dataset.head ?? '');
    dialog.setAttribute('aria-label', `${t.dataset.justice} — opinion`);
    const i = ORDER.indexOf(slug);
    // At either end, the missing direction becomes a smaller "back to the main page" button.
    const first = i === 0, last = i === ORDER.length - 1;
    $$<HTMLButtonElement>('[data-prev]', dialog).forEach((b) => { b.hidden = first; b.disabled = first; });
    $$<HTMLButtonElement>('[data-next]', dialog).forEach((b) => { b.hidden = last; b.disabled = last; });
    $$<HTMLButtonElement>('[data-home]', dialog).forEach((b) => { b.hidden = b.dataset.homeAt === 'first' ? !first : !last; });
    const sections = JSON.parse(t.dataset.sections ?? '[]') as { key: string; roman: string; title: string }[];
    tocWrap.hidden = sections.length === 0;
    tocList.innerHTML = sections
      .map((s) => `<li><a href="${hashFor(slug, s.key)}" data-sec="${s.key}"><b>${s.roman}.</b> ${s.title}</a></li>`)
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

  // ---------- open / close ----------
  const pinActive = () => ScrollTrigger.getAll().some((s) => s.pin && s.isActive);

  function open(slug: string, opts: { sec?: string | null; from?: HTMLElement | null; push?: boolean } = {}) {
    if (!tpl(slug)) return;
    const wasOpen = dialog!.open;
    fill(slug);
    if (opts.push) history.pushState({ ccvReader: slug }, '', urlFor(hashFor(slug, opts.sec)));
    if (wasOpen) { if (opts.sec) jumpTo(opts.sec, false); return; }

    opener = opts.from ?? cardLink(slug);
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
    // FLIP: the clicked card expands into the paper sheet.
    const card = opener?.closest('.jcard') as HTMLElement | null;
    const r = card?.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    if (r && r.bottom > 0 && r.top < vh) {
      gsap.fromTo(sheet,
        { clipPath: `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 14px)` },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.7, ease: EASE.big, clearProps: 'clipPath' });
    } else {
      gsap.fromTo(sheet, { yPercent: 4, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: EASE.out, clearProps: 'transform,opacity' });
    }
    gsap.fromTo(scroller.firstElementChild, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.3, ease: EASE.out, clearProps: 'all' });
    if (!pinActive()) {
      gsap.set(page, { transformOrigin: `50% ${window.scrollY + vh / 2}px` });
      gsap.to(page, { scale: 0.965, duration: 0.7, ease: EASE.big });
    }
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
      gsap.set(sheet, { clearProps: 'all' });
      app.lenis?.start();
      closing = false;
      current = null;
      const target = opener && document.contains(opener) ? opener : null;
      target?.focus({ preventScroll: true });
    };
    gsap.to(page, { scale: 1, duration: app.reduce ? 0 : 0.6, ease: EASE.big, clearProps: 'transform,transformOrigin' });
    if (app.reduce) { gsap.to(sheet, { opacity: 0, duration: 0.2, onComplete: done }); return; }
    const card = opener?.closest('.jcard') as HTMLElement | null;
    const r = card?.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    if (r && r.bottom > 0 && r.top < vh) {
      gsap.to(scroller.firstElementChild, { opacity: 0, duration: 0.2 });
      gsap.to(sheet, { clipPath: `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 14px)`, duration: 0.55, ease: EASE.big, onComplete: done });
    } else {
      gsap.to(sheet, { opacity: 0, yPercent: 3, duration: 0.35, ease: EASE.in, onComplete: done });
    }
  }

  function step(delta: number) {
    if (!current) return;
    const next = ORDER[ORDER.indexOf(current) + delta];
    if (!next) return;
    history.replaceState(history.state?.ccvReader ? { ccvReader: next } : null, '', urlFor(hashFor(next)));
    const art = scroller.firstElementChild;
    gsap.to(art, {
      opacity: 0, x: -24 * delta, duration: app.reduce ? 0 : 0.18, ease: EASE.in,
      onComplete: () => {
        fill(next);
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
    history.replaceState(history.state, '', urlFor(hashFor(current, a.dataset.sec)));
    jumpTo(a.dataset.sec!);
  });
  dialog.addEventListener('click', (e) => {
    if (!tocList.hidden && !(e.target as Element).closest('[data-toc]')) setToc(false);
  });

  // ---------- copy link ----------
  let copiedTimer = 0;
  $('[data-copy]', dialog)!.addEventListener('click', async () => {
    if (!current) return;
    const url = `${location.origin}${app.base}/${hashFor(current)}`;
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
    open(a.dataset.open!, { from: a, push: true });
  });

  window.addEventListener('popstate', () => {
    const r = parseHash();
    if (r) open(r.slug, { sec: r.sec });
    else finishClose();
  });

  return {
    /** Fresh load on #opinion/<slug>: set the landing page underneath, then open instantly. */
    openFromLoad() {
      const r = parseHash();
      if (!r) return;
      const side = ORDER.indexOf(r.slug) < 3 ? '#majority' : '#dissent';
      const sec = $(side);
      if (sec) scrollToEl(sec, { immediate: true, offset: -40 });
      open(r.slug, { sec: r.sec, from: cardLink(r.slug) });
    },
  };
}
