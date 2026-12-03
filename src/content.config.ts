import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every Markdown file in src/content is site copy. Frontmatter is kept loose on purpose:
// the team edits these files directly and the page reads fields defensively.
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content' }),
  schema: z.object({}).passthrough(),
});

const opinions = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/opinions' }),
  schema: z.object({
    slug: z.string(),
    justice: z.string(),
    author: z.string().nullable().optional(),
    framework: z.string(),
    side: z.enum(['majority', 'dissent']),
    byline: z.string(),
    holding: z.string().optional(),
  }).passthrough(),
});

export const collections = { pages, opinions };
