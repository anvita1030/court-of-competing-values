// @ts-check
import { defineConfig } from 'astro/config';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const contentDir = join(root, 'src/content');

/** Walk src/content and list every remaining placeholder so nobody ships one by accident. */
function findPlaceholders() {
  const found = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith('.md')) {
        // Strip HTML comments: notes for the team are not site copy.
        const text = readFileSync(p, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
        text.split('\n').forEach((line, i) => {
          if (/\[PLACEHOLDER|status:\s*"?PLACEHOLDER|^\s*\w+:\s*"\[/.test(line)) {
            found.push(`${relative(root, p)}:${i + 1}  ${line.trim().slice(0, 90)}`);
          }
        });
      }
    }
  };
  walk(contentDir);
  return found;
}

/** @returns {import('astro').AstroIntegration} */
function placeholderWarnings() {
  const report = (logger) => {
    const list = findPlaceholders();
    if (!list.length) return logger.info('No placeholders left in src/content. 🎉');
    logger.warn(`${list.length} placeholder line(s) still in src/content:\n  ${list.join('\n  ')}`);
  };
  return {
    name: 'placeholder-warnings',
    hooks: {
      'astro:build:start': ({ logger }) => report(logger),
      'astro:server:start': ({ logger }) => report(logger),
    },
  };
}

export default defineConfig({
  site: 'https://anvita1030.github.io',
  base: '/court-of-competing-values',
  trailingSlash: 'ignore',
  output: 'static',
  integrations: [placeholderWarnings()],
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  // NOMIN=1 npm run build → unminified output for debugging
  vite: process.env.NOMIN ? { build: { minify: false } } : {},
});
