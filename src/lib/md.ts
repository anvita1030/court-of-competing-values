// A deliberately tiny Markdown renderer for this site's copy.
// The content only uses paragraphs, `## ` headings, *emphasis* and **strong** — rendering it
// ourselves keeps the output verbatim and lets us split paragraphs/sections for the layout.

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Inline Markdown → HTML (strong, em). */
export function inline(src: string): string {
  return escapeHtml(src)
    .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');
}

/** Remove HTML comments (team notes never render). */
export const stripComments = (src: string) => src.replace(/<!--[\s\S]*?-->/g, '');

/** Split a Markdown body into paragraph source strings. */
export function paragraphs(body: string): string[] {
  return stripComments(body)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** `- item` lines of a Markdown list, verbatim. */
export function listItems(body: string): string[] {
  return stripComments(body)
    .split('\n')
    .filter((l) => /^\s*[-*]\s+/.test(l))
    .map((l) => l.replace(/^\s*[-*]\s+/, '').trim());
}

/** Inline Markdown plus `<https://…>` autolinks, which open in a new tab. */
export function inlineLinks(src: string): string {
  return inline(src).replace(/&lt;(https?:\/\/[^\s&]+(?:&amp;[^\s&]+)*)&gt;/g,
    (_m, url) => `<a href="${url}" target="_blank" rel="noopener">${url}</a>`);
}

export interface Section {
  /** "i", "ii", … used for deep links (#opinion/anaja/ii) */
  key: string;
  roman: string;
  title: string;
  /** verbatim heading text, e.g. "I. Progressive Dimension" */
  heading: string;
  paragraphs: string[];
}

/** Split an opinion body into an untitled preamble and `## ` sections. */
export function opinionSections(body: string): { preamble: string[]; sections: Section[] } {
  const chunks = stripComments(body).split(/^##\s+/m);
  const preamble = paragraphs(chunks.shift() ?? '');
  const sections = chunks.map((chunk) => {
    const nl = chunk.indexOf('\n');
    const heading = (nl === -1 ? chunk : chunk.slice(0, nl)).trim();
    const m = heading.match(/^([IVXLC]+)\.\s*(.*)$/);
    const roman = m ? m[1] : '';
    return {
      key: (roman || heading).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      roman,
      title: m ? m[2] : heading,
      heading,
      paragraphs: paragraphs(nl === -1 ? '' : chunk.slice(nl + 1)),
    };
  });
  return { preamble, sections };
}
