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
| `comparative-analysis.md` | Intro paragraphs, the spectrum (each justice's `position` from 0 to 100 and `standard`), and the matrix row labels |
| `policy-recommendations.md` | Intro paragraph and the recommendation cards (`title`, `actor`, `action`, `feasibility`) |

Supported formatting: paragraphs, `## ` headings (opinions), `*italics*` and `**bold**`. HTML comments (`<!-- … -->`) are notes for the team and never appear on the site.

### Filling in the comparison matrix

The matrix cells are drafts until you add them. In `comparative-analysis.md`, under `matrix:`, add a `cells:` map with one list per justice, in the same order as `rows`:

```yaml
matrix:
  rows:
    - "Core value"
    - "What the government owes the individual"
    # …
  cells:
    anaja: ["Dignity within community", "…"]
    kodakandla: ["…", "…"]
    sudarsanam: ["…"]
    bentham-mill: ["…"]
    macintyre-hobbes: ["…"]
```

## How placeholders work

Any paragraph or field that is still `[PLACEHOLDER …]` (or a bracketed value such as `"[Who acts]"`) renders as a dashed, muted card tagged **Draft — to be written**, so it can't be mistaken for finished copy. Every `npm run build` and `npm run dev` prints a warning listing each remaining placeholder line. Replace the bracketed text with real copy and the card turns into normal styling automatically.

## Art

- `src/assets/comic/panel-1…8.png`: the students' comic panels, used unaltered (scaled and served as AVIF/WebP)
- `src/assets/justices/`: the justice cut-outs (`<slug>.png`, plus `-figure` and `-bench` layers for the rising animation)
- `source-art/comic-original/`: untouched originals, kept for reference and not shipped
- `public/og.png` and the favicons are generated from the art by `npm run og` (run `npx playwright install chromium` once first)

## Deploying

Pushing to `main` deploys automatically: `.github/workflows/deploy.yml` builds with `withastro/action` and publishes with `actions/deploy-pages`. The repository's Pages source is set to **GitHub Actions**. The site lives under the `/court-of-competing-values/` base path, which is configured in `astro.config.mjs`.

## Accessibility and motion

- With `prefers-reduced-motion`, the site shows the same content without pinning, scrubbing or smooth scrolling. The comic panels stack with the facts between them.
- Everything works from the keyboard. The opinion reader is a modal dialog that traps focus, closes with Esc or Back, and returns focus to the button that opened it.
- Your vote is kept only in memory for the current visit: it is never stored or sent anywhere, and every page load starts undecided.
