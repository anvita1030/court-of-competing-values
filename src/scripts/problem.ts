import { app, gsap, $, $$, EASE } from './app';

export async function initProblem() {
  const sec = $('#problem');
  if (!sec) return;

  // Thesis: masked line-by-line rise.
  const thesis = $('[data-split]', sec);
  if (thesis && !app.reduce) {
    const { SplitText } = await import('gsap/SplitText');
    gsap.registerPlugin(SplitText);
    SplitText.create(thesis, {
      type: 'lines',
      aria: 'hidden',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        gsap.set(thesis, { visibility: 'visible' });
        return gsap.from(self.lines, {
          yPercent: 110, duration: 0.9, stagger: 0.12, ease: EASE.out,
          scrollTrigger: { trigger: thesis, start: 'top 80%', toggleActions: 'play none none none' },
        });
      },
    });
  }

  // Highlighter sweep on the bold phrases as each reaches the reading line.
  $$('.problem__body strong', sec).forEach((s) => {
    gsap.to(s, {
      '--hl': '100%', duration: 0.9, ease: 'power2.inOut',
      scrollTrigger: { trigger: s, start: 'top 72%', toggleActions: 'play none none reverse' },
    });
  });

  // The phone's screen fills with redacted messages as you read.
  const feed = $('[data-phone-feed]', sec);
  const body = $('.problem__body', sec);
  if (feed && body && getComputedStyle($('.problem__phone', sec)!).display !== 'none') {
    const msgs = $$<SVGGElement>('[data-msg]', feed);
    gsap.set(msgs, { opacity: 0, y: 10, scale: 0.85, transformOrigin: '50% 100%', transformBox: 'fill-box' as any });
    const last = msgs[msgs.length - 1].getBBox();
    const overflow = Math.max(0, last.y + last.height - 326);
    const tl = gsap.timeline({ scrollTrigger: { trigger: body, start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } });
    msgs.forEach((m, i) => tl.to(m, { opacity: 1, y: 0, scale: 1, duration: 1, ease: EASE.pop }, i * 1.1));
    tl.to(feed, { y: -overflow, duration: msgs.length * 0.55, ease: 'none' }, msgs.length * 0.55);
  }
}
