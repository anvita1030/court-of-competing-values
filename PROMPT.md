# Build: "The Court of Competing Values" — single-scroll illustrated case site

You are building a static website for a university public-policy final project (Duke PubPol 302). Three students — Anvita Anaja, Prerana Kodakandla and Yasmin Sudarsanam — simulate a Supreme Court case on warrantless forensic searches of phones at the U.S. border. Each wrote a judicial opinion from her own justice-and-fairness framework; two constructed dissenting justices argue the other side.

The site must feel like a **premium, award-quality scrollytelling piece**: fluid animation, clear transitions between topics, one cohesive design language. It is static content only, deployed to **GitHub Pages**. Treat polish as a hard requirement, not a stretch goal — "attention to detail" is graded.

Everything you need is in this folder:

```
PROMPT.md                 ← this file
content/                  ← ALL site copy, verbatim. Do not rewrite it.
  site.md                 title, authors, case caption, central & ethical questions, ruling
  problem-statement.md    thesis (frontmatter) + 2 paragraphs; **bold** spans are intentional emphasis
  case-background.md      4 paragraphs of facts + list of comic panels
  case-footnote.md        moot-court provenance note
  opinions/*.md           5 opinions: frontmatter (justice, framework, side, byline, holding, image paths) + body with "## I." section headings
  comparative-analysis.md PLACEHOLDER copy + real spectrum data + matrix row labels
  policy-recommendations.md PLACEHOLDER copy + card structure
assets/
  comic/panel-1..8.png    the students' original comic panels (margins trimmed), ~1900×1300
  comic/original/1..8.png untouched originals (2000×1600 on cream) — keep in repo, not shipped
  justices/<slug>.png         full transparent cut-out (justice + bench)
  justices/<slug>-figure.png  justice only (head/robe/hands), transparent
  justices/<slug>-bench.png   the bench only, transparent — same width as -figure, stacks directly beneath it
```

Slugs: `anaja`, `kodakandla`, `sudarsanam` (majority), `bentham-mill`, `macintyre-hobbes` (dissent; this one is two figures behind one bench).

---

## 1. Non-negotiables

1. **No tabs, no multi-page navigation.** One landing page that tells the story through a continuous scroll. The only "other view" is the opinion reader overlay (§5). A thin scroll-progress line and a small current-chapter label are allowed; a tab bar or nav menu is not.
2. **Use the comic panels as-is.** They are the students' artwork and the visual anchor of the site. Never redraw, recolor, retext or crop into the panel art. You may scale, mask the corners, and animate them as whole images.
3. **Copy is verbatim.** Render the Markdown in `content/` exactly. Don't fix typos, rephrase, summarize into new prose, or invent text that reads as the students' argument. UI microcopy (button labels, "Read full opinion", section kickers, the verdict-vote prompt) is yours to write — keep it short and plain.
4. **Placeholders stay obviously placeholders.** Anything marked `[PLACEHOLDER …]` or `status: PLACEHOLDER` renders in a clearly styled "to be written" card (dashed outline, muted, a small "Draft" tag) so it can never be mistaken for finished copy. HTML comments in content files never render. Print a build-time warning listing every remaining placeholder.
5. **Desktop first, never broken on mobile.** Primary targets 1280–1920px wide (graded on laptops). Must still be fully usable and good-looking at 375px.
6. **Accessible and respectful of motion preferences.** `prefers-reduced-motion` gets a calm, non-pinned, non-scrubbed version with identical content. Real headings hierarchy, alt text for every panel (write it from the panel's caption and scene), keyboard-operable everything, visible focus states, WCAG AA contrast.
7. **Never handle credentials.** Don't ask for, store, or type any password or token. For GitHub, run `gh auth status`; if not authenticated, stop and ask the user to run `gh auth login` themselves.

## 2. Stack

- **Astro** (static output) — Markdown content via content collections, zero client JS by default, `astro:assets` for image optimization.
- **GSAP + ScrollTrigger** (plus SplitText / DrawSVG where useful — GSAP and all its plugins are free) for scroll choreography.
- **Lenis** for smooth scrolling, wired to ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`, GSAP ticker drives Lenis). Disable Lenis under reduced motion and inside the opinion reader (the reader uses native scroll).
- Vanilla TypeScript for the few interactive bits; no UI framework needed. Plain CSS with custom properties (or CSS modules) — no Tailwind requirement.
- Self-host fonts (Fontsource or local files), `font-display: swap`, preload the display face.

## 3. Design language — "the comic, grown into a website"

The whole site extends the visual world of the students' Canva comic: flat illustration, soft pastel fills, rounded hand-lettering, tan header bands and blue-grey caption boxes. It should feel warm, legible and crafted — a well-produced illustrated explainer, not a kids' site and not a generic SaaS page.

**Palette (sampled from the panels — use as tokens):**

| Token | Hex | Source / use |
|---|---|---|
| `--paper` | `#FFFDF3` | page background (comic page cream); add a very subtle paper grain via a tiny tiled noise PNG/SVG at ~3–4% opacity |
| `--ink` | `#231F20` | text, outlines, hand-drawn strokes |
| `--sky` | `#9BC3EB` | primary panel blue; justice banner backgrounds |
| `--sky-deep` | `#759DCC` | hover/active, darker scene blue |
| `--band` | `#F4E8C4` | tan header bands (section titles, "Court of Appeals"-style labels) |
| `--caption` | `#C8D1D9` | caption boxes, cards, quote blocks |
| `--stone` | `#B4B4B4` | courtroom grey, dividers |
| `--flores` | `#38B6FF` | accent (Flores's jacket) — use sparingly: links, focus rings, the "your vote" highlight |
| `--bench` | `#674431` | wood brown — dissent accents, reader chrome details |

**Type:**
- Display / lettering: **Patrick Hand** (Google Fonts). Used for section titles, justice names, panel-style labels, buttons. Generous letter-spacing on all-caps titles like the comic's "CASE BACKGROUND".
- Body (landing page): **Nunito** (or similarly rounded, highly legible sans), 18–20px base on desktop, line length ≤ 70ch.
- Opinion reader: a **Century Schoolbook–style serif** to evoke real Supreme Court slip opinions — use `local("Century Schoolbook")` first, then self-hosted *TeX Gyre Schola*; if that's impractical, *Libre Caslon Text*.

**Recurring motifs (build these as small reusable components):**
- **Panel frame**: content blocks styled like comic panels — tan header band on top, blue-grey caption box below, flat fills, slightly rounded corners, no heavy drop shadows (at most a soft 2–4px offset "print" shadow in ink at low opacity).
- **Speech-bubble UI**: primary buttons and the vote options are hand-drawn speech bubbles (SVG with a tail), with a small squash-and-stretch on hover/press.
- **Hand-drawn strokes**: curved arrows (like panel 8's), underlines and circles drawn on with stroke-dashoffset as they enter view. Use slightly wobbly SVG paths, not perfect geometry.
- **Highlighter sweep**: `**bold**` phrases in the problem statement get a tan/sky marker highlight that sweeps left→right as the line reaches the reading position.
- **Bench**: the justices' wooden bench is the recurring set piece that ties hero → verdict → opinions together.

**Motion principles:**
- One easing family across the site (e.g., `power3.out` for entrances, `expo.inOut` for big transitions, a gentle back-ease only for "comic" pops like bubbles). Durations 0.4–0.9s for UI, longer only when scrubbed.
- Motion explains structure: things enter in reading order, section changes feel like turning to the next page of the comic. No random parallax, no motion that delays reading.
- Every scroll-scrubbed sequence must be reversible and look correct mid-scrub and on fast scroll / anchor jumps.
- Target 60fps: animate only `transform`/`opacity`/`clip-path`, use `will-change` sparingly, no layout thrash.

## 4. The scroll, section by section

The narrative arc: **the question → the facts (comic) → "What will the Supreme Court decide?" → your vote → the ruling → the opinions → how the frameworks compare → what should change.**

### 4.0 Intro (first visit only, ≤ 1.5s, skippable by scroll/click/key)
Cream screen; a gavel taps twice (simple SVG), "ALL RISE" letters in, then wipes up to reveal the hero. Remember in `sessionStorage` (wrapped in try/catch) so it doesn't replay on reload.

### 4.1 Hero
- Title "The Court of Competing Values" in large hand-lettering, authors beneath, a small docket-style chip: `United States v. Flores`.
- The empty bench (`anaja-bench.png` works as the generic bench) sits low in the frame against a sky-blue backdrop — the stage is set, but no justices yet.
- The **central question** from `site.md` types/letters in beneath the title.
- Scroll cue: a small hand-drawn arrow that bobs.
- On scroll out, the bench sinks and the backdrop transitions to paper cream.

### 4.2 Problem Statement
- Section header as a tan band ("PROBLEM STATEMENT").
- The **thesis** (from frontmatter) as a large pull statement, revealed line by line (SplitText lines, masked rise).
- The two paragraphs follow in a comfortable column; bold phrases get the highlighter sweep (§3).
- A side element: a simple illustrated phone (flat style matching panel 3) whose screen fills with redacted "message" bars as you read — it pays off in the next section. Keep it decorative and `aria-hidden`.

### 4.3 Case Background — pinned comic sequence (the showpiece)
- Pin the section. The eight panels play **one at a time**, center stage, as the user scrolls (~70–90vh of scroll per panel). The transition between panels should feel like turning to the next panel of a comic: outgoing panel slides/tilts slightly away and dims, incoming panel settles in with a soft overshoot. Vary it subtly across the sequence (e.g., 1→2 slide, 2→3 zoom from the phone, 4→5 a hard "cut" for the arrest), but stay in one family.
- A filmstrip of 8 small thumbnails along the bottom shows progress; clicking a thumbnail scrolls to that panel.
- The written facts (`case-background.md`) must remain available: show them in a side column that advances with the panels (paragraph 1 ↔ panels 1–2, paragraph 2 ↔ 3, paragraph 3 ↔ 4–6, paragraph 4 ↔ 7–8), or as a "Read the full facts" toggle beneath — pick whichever reads better at 1440×900 and justify it in your summary. The footnote (`case-footnote.md`) sits as a small asterisked note at the end of this section.
- Panel 8 ends on "What will the Supreme Court decide?" — hold on it, then that line lifts out of the panel and becomes the heading of the next section.
- Reduced motion / small screens: no pin; panels stack vertically with the text interleaved.
- Panels load progressively: first two eager, the rest lazy with low-quality placeholders; serve AVIF/WebP at 1x/2x.

### 4.4 Your Vote → The Ruling
- "What will the Supreme Court decide?" as the heading. Two speech-bubble buttons:
  - **Affirm** — "The search went too far. Keep the evidence out."
  - **Reverse** — "The border exception covers it. Let the conviction stand."
- The vote is client-side only: store in `localStorage` (try/catch), never sent anywhere. Users can skip ("Just show me the ruling").
- On vote (or skip): the backdrop shifts to sky blue, the bench rises into view, and the **justices rise one by one from behind the bench** — animate each `-figure.png` translating up from behind its `-bench.png` (bench layer in front, figure clipped at the bench top). Order: three majority justices, then the two dissents (MacIntyre-Hobbes rises as a pair).
- A tally counts up: **3 — 2**, then a stamp-style label "AFFIRMED" thunks onto the scene (scale-down + tiny screen-shake, once). Then a line reflecting the user's vote: "You sided with the majority" / "You sided with the dissent" (reminder: only shown if they voted).
- This sequence is triggered once and is replayable via a small "Replay" text button; under reduced motion, show the end state with a simple fade.

### 4.5 The Majority
- Section band "THE MAJORITY — 3 JUSTICES".
- Three justice cards in a row (stack on mobile). Each card: the justice's full cut-out on a sky panel, name in hand-lettering, framework name, and the holding (`holding` frontmatter) truncated to ~2–3 lines with a fade, plus a speech-bubble button **"Read the full opinion"** that opens the reader (§5). The card for each justice also lists her opinion's section headings (the `## I.`–`IV.` titles) as small chips — they summarize each framework's structure at a glance.
- Hover: the justice figure lifts 6–8px from behind the bench, card tilts ≤ 2°. Cards stagger in on enter.
- The full majority opinions are **not** rendered on the landing page — only via the reader.

### 4.6 The Dissent
- Visually the "other side of the bench": the section mirrors the majority layout but with wood-brown accents (`--bench`) instead of sky blue, divided from the majority by a hand-drawn vertical line that draws itself.
- Two justice cards (Bentham-Mill; MacIntyre-Hobbes as a pair). The dissents are short, so show the first paragraph of each inline under the card, and a "Read the full dissent" button that opens the same reader.
- Do not add any disclaimer about the dissenting justices being fictional.

### 4.7 Where the Justices Land (comparative analysis)
- **Spectrum**: a horizontal hand-drawn line from "Officer discretion" to "Warrant + probable cause" (labels from frontmatter). Each justice's small head-and-shoulders crop (from `-figure.png`, circular mask) slides into its `position` as the section scrolls in, majority in sky, dissent in brown. Hover/focus on a marker shows that justice's `standard` in a speech bubble. Keyboard-focusable markers.
- **Matrix**: a table with the five justices as columns and the frontmatter `matrix.rows` as rows. All cells are placeholders for now (render as dashed "to be written" cells). Hovering a column highlights that justice on the spectrum and vice versa. Must be a real `<table>` for accessibility; on mobile, collapse into per-justice cards.
- Placeholder body paragraphs render in placeholder cards (§1.4).

### 4.8 Policy Recommendations
- Numbered recommendation cards (from frontmatter) styled as comic panels: tan band = title, body = Actor / Action, caption strip = Feasibility. Cards deal in one after another as the section scrolls.
- All currently placeholders → placeholder styling.

### 4.9 Close
- "The Court is adjourned." The bench, now empty again, slides down; a final gavel tap.
- Credits: the three authors, course name, a one-line note that the fact pattern is from the NYU Moot Court Invitational (link back up to the footnote).
- A small "Back to top" speech bubble.

## 5. Opinion reader (overlay)

The reader opens over the landing page; closing returns the user exactly where they were.

- **Opening transition**: the clicked card expands (FLIP) into a full-viewport paper sheet; the landing page dims and scales back slightly behind it. Lock background scroll (and stop Lenis) while open.
- **Format — a Supreme Court slip opinion**: centered serif column (~65ch), header block in small caps: `SUPREME COURT OF THE UNITED STATES` / `UNITED STATES, PETITIONER v. MICHAEL FLORES` / `ON WRIT OF CERTIORARI` / then the `byline` (e.g., "JUSTICE ANAJA delivered an opinion of the Court."). For majority opinions, the `holding` appears first as the opening paragraph in bold, as in the source. `## I.` headings render as centered roman-numeral headings. Justified text with proper hyphenation (`hyphens: auto`, `lang="en"`), old-style figures if the font supports them, first-line indents rather than paragraph gaps — make it look like a real slip opinion.
- **Chrome**: a slim sticky header with the justice's name, a reading-progress bar, a mini table of contents built from the `##` headings (jump links), **Copy link**, previous/next opinion arrows (walk through all five in order), and Close (✕). A small cut-out of the justice sits in the header margin.
- **Deep links / sharing**:
  - Each opinion has a hash URL: `#opinion/anaja`, `#opinion/kodakandla`, `#opinion/sudarsanam`, `#opinion/bentham-mill`, `#opinion/macintyre-hobbes`. Optionally a section anchor: `#opinion/anaja/ii`.
  - Loading the site with such a hash opens the reader directly (skip the intro, but keep the landing page ready underneath at the relevant section so closing lands somewhere sensible).
  - Opening pushes a history entry; **Back** and **Esc** close the reader; Forward reopens it. Prev/next arrows use `replaceState` so Back still exits the reader in one step.
  - "Copy link" copies the absolute URL (respect the Pages base path) and shows a small "Link copied" bubble.
- **Accessibility**: `role="dialog"` + `aria-modal="true"`, labelled by the justice name; focus moves into the dialog on open, is trapped while open, and returns to the triggering button on close. Everything works without a mouse.
- Render opinion HTML at build time into the page (hidden `<template>`s or per-opinion `<article>`s) so the reader opens instantly with no fetch.

## 6. SEO, meta, polish details

- `<title>`, meta description (use the central question), Open Graph + Twitter card tags, one site-wide share image (1200×630): compose it at build time or by hand from the bench + justices + title on sky blue.
- Favicon: a tiny gavel or the bench in `--ink` on `--sky` (SVG + PNG fallbacks).
- Custom text selection color (`--band`), custom focus ring (`--flores`), smooth anchor scrolling through Lenis, no layout shift on font load (size-adjusted fallbacks).
- Subtle cursor affordance: on desktop, buttons/cards get the speech-bubble hover; don't replace the system cursor.
- 404 page in the same style ("This case has been dismissed." + link home).
- No console errors or warnings in production.

## 7. Performance budget

- Lighthouse (desktop) ≥ 95 Performance, 100 Accessibility, 100 Best Practices, 100 SEO. Mobile ≥ 85 Performance.
- Initial JS ≤ ~120 KB gzipped (GSAP core + ScrollTrigger + Lenis + your code). Load SplitText/DrawSVG only where used.
- All raster art through `astro:assets` → AVIF/WebP with `srcset`; panels max ~1600px wide at 2x on desktop. Cut-outs keep transparency (WebP/AVIF alpha).

## 8. Project structure & deployment

- Repo: `anvita1030/court-of-competing-values` (public). Site URL: `https://anvita1030.github.io/court-of-competing-values/`. Set Astro `site` and `base` accordingly; every asset/link must work under the base path.
- Put `content/` into an Astro content collection (keep the files' structure and wording). Copy `assets/` into `src/assets/` (optimized) — keep `assets/comic/original/` in the repo under `/source-art/` but don't ship it.
- Deploy with GitHub Actions using the official Astro Pages workflow (`withastro/action` + `actions/deploy-pages`), triggered on push to `main`. Enable Pages with source "GitHub Actions" (`gh api` is fine for this once the user is authenticated).
- If the repo doesn't exist: `gh repo create anvita1030/court-of-competing-values --public --source=. --push` (after confirming `gh auth status`). Never handle a password.
- Include a short `README.md`: how to run locally, how to edit copy (edit the Markdown in `src/content/`), how placeholders work, how deploy works.

## 9. How to work

1. Read every file in `content/` and look at every image in `assets/` before writing code.
2. Scaffold, then build the design tokens + motifs (panel frame, speech bubble, hand-drawn stroke, highlighter) as components first — the whole site is assembled from these.
3. Build sections in scroll order. After each major section, run the site and **check it visually** with Playwright screenshots at 1440×900 and 390×844, scrolled to several points within the section (start, middle of any pinned sequence, end). Fix what looks off before moving on.
4. Then build the reader + routing, then meta/perf, then deploy.
5. Final QA (§10). Report back with the live URL, screenshots of each section at desktop width, the Lighthouse scores, and the list of remaining placeholders.

## 10. Acceptance checklist

- [ ] Single scroll, no tabs; every section in §4 present in order.
- [ ] Comic panels are the originals, unaltered, and the pinned sequence plays cleanly forward and backward, including fast scroll and thumbnail jumps.
- [ ] Justices rise from behind the bench in the verdict sequence; tally 3–2, "AFFIRMED".
- [ ] Vote works, persists per browser only, is skippable.
- [ ] Reader: opens from every card, Supreme Court slip-opinion styling, TOC, prev/next, copy link; `#opinion/<slug>` deep links work on fresh load; Back/Esc close; focus is trapped and restored.
- [ ] All copy matches `content/` word-for-word (spot-check a paragraph from each file).
- [ ] Placeholders are visibly marked; build warns about them.
- [ ] `prefers-reduced-motion` version is complete and calm; keyboard-only run-through works; axe shows no violations.
- [ ] Looks right at 1280, 1440, 1920 and is usable at 375.
- [ ] No console errors; Lighthouse targets met; deployed and live on GitHub Pages under the base path.
