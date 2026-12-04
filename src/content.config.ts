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

// Full text of each policy recommendation (summary fields live in policy-recommendations.md).
const policy = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/policy' }),
  schema: z.object({}).passthrough(),
});

// The majority's response to each dissent.
const responses = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/responses' }),
  schema: z.object({}).passthrough(),
});

export const collections = { pages, opinions, policy, responses };
