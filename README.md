# The Court of Competing Values

A single-scroll illustrated case site for Duke PubPol 302 by Anvita Anaja, Prerana Kodakandla and Yasmin Sudarsanam: a simulated Supreme Court decision in *United States v. Flores*, about warrantless forensic searches of phones at the U.S. border.

**Live:** https://anvita1030.github.io/court-of-competing-values/

Built with [Astro](https://astro.build) (static output), GSAP + ScrollTrigger and Lenis.

## Run it locally

```bash
npm install
npm run dev       # http://localhost:4321/court-of-competing-values/
npm run build     # production build into dist/ (also lists remaining placeholders)
npm run preview   # serve the production build
```

Needs Node 22.23 or newer.

## Editing the copy

All of the words on the site live in Markdown files in **`src/content/`**. Edit them there and the site updates. Nothing is duplicated in the code.

| File | What it drives |
|---|---|
| `site.md` | Title, authors, case caption, central and ethical questions, the 3–2 ruling, and the "About this project" paragraph in the footer |
| `problem-statement.md` | The thesis (frontmatter) and the two paragraphs. `**bold**` phrases get the highlighter sweep |
| `case-background.md` | The four fact paragraphs shown next to the comic |
| `case-footnote.md` | The asterisked moot-court note |
| `opinions/*.md` | The five opinions. `holding` appears on the cards and at the top of the reader. Each `## I.`-style heading becomes a section chip, a contents entry and a deep link (`#opinion/anaja/ii`) |
| `responses/*.md` | The majority's response to each dissent (`respondsTo` names the dissent). The first paragraph shows in the sky-blue bubble under the dissent card; the full text is the last section of that dissent in the reader (`#opinion/bentham-mill/response`) |
| `comparative-analysis.md` | The scale (each justice's `position` from 0 to 100) and the comparison table (`matrix.rows`, one `matrix.cells` list per justice). `verdictRow` is rendered as NO/YES stamps; `standardRow` also fills the scale's speech bubbles |
| `policy-recommendations.md` | Intro paragraph and each recommendation's summary row (`title`, `short`, `image`, `alt`, `who`, `what`, `feasible`), in display order |
| `policy/*.md` | Full text of each recommendation, opened in the reader (`#policy/tiered`, `#policy/oversight`, `#policy/data`) |
| `references.md` | The APA reference list (one `- ` line each) in the collapsed References footer (`#references`) |

Supported formatting: paragraphs, `## ` headings (opinions), `*italics*` and `**bold**`. HTML comments (`<!-- … -->`) are notes for the team and never appear on the site.

## Placeholders

All content is finished. If a `[PLACEHOLDER …]` line (or a bracketed value such as `"[Who acts]"`) is ever added back, every `npm run build` and `npm run dev` prints a warning listing it, so nothing unfinished ships by accident.

## Art

- `src/assets/comic/panel-1…8.png`: the students' comic panels, used unaltered (scaled and served as AVIF/WebP)
- `src/assets/justices/`: the justice cut-outs (`<slug>.png`, plus `-figure` and `-bench` layers for the rising animation). Bentham-Mill and MacIntyre-Hobbes are pairs of justices and use the wide pill head crop (framing in `HEADS`, `src/lib/data.ts`)
- `src/assets/policy/`: the three policy comics, trimmed to the panel edge
- `source-art/comic-original/` and `source-art/round-2/`: untouched originals, kept for reference and not shipped
- `public/og.png` and the favicons are generated from the art by `npm run og` (run `npx playwright install chromium` once first)

## Deploying

GitHub Pages serves the `gh-pages` branch, which holds the built `dist/` folder (plus an empty `.nojekyll`). To publish, run `npm run build` and push the contents of `dist/` to `gh-pages`. The site lives under the `/court-of-competing-values/` base path, configured in `astro.config.mjs`.

`.github/workflows/deploy.yml` (build with `withastro/action`, publish with `actions/deploy-pages`) is ready to take over. Pushing it needs a GitHub token with the `workflow` scope. Once it's pushed, set the repository's Pages source to **GitHub Actions**, and every push to `main` deploys automatically.

## Accessibility and motion

- With `prefers-reduced-motion`, the site shows the same content without pinning, scrubbing or smooth scrolling. The comic panels stack with the facts between them.
- Everything works from the keyboard. The opinion reader is a modal dialog that traps focus, closes with Esc or Back, and returns focus to the button that opened it.
- Your vote is kept only in memory for the current visit: it is never stored or sent anywhere, and every page load starts undecided.

## Copy fixes applied (round 2)

- **Rec 1 (Tiered), last paragraph:** "U.S. Code Court Rule 41(d)(3)" → "Federal Rule of Criminal Procedure 41(d)(3)". Rule 41 is a Federal Rule of Criminal Procedure, not part of the U.S. Code.
- **Rec 2 (Oversight), third paragraph:** "a 2024 Government Accountability Office report" → "a 2023 Government Accountability Office report". GAO-24-105383 was published December 12, 2023 (publicly released January 11, 2024), and the reference list dates it 2023.
- **Response to Bentham-Mill, last paragraph:** "is whether it can be pursued" → "is whether collective welfare can be pursued". "It" had nothing to refer to.
- **References:** added *U.S. Customs and Border Protection. (2026). Border search of electronic devices (CBP Directive No. 3340-049B)*, which Rec 3 (Data minimization) cites but the list was missing.
- **Comparison table:** added closing periods to three Sudarsanam cells that lacked them.
- **Policy order:** Tiered → Oversight → Data, matching the text's own "First" / "Finally" / "our second recommendation".
- **Oversight comic:** re-exported by the team to read "Create **an** independent oversight body…", matching the text.
