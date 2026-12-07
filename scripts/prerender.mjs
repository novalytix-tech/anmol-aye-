// Build step after `vite build` and the SSR build of src/entry-server.tsx:
// writes one full HTML file per public page (content, title, meta tags, JSON-LD), so search engines and
// AI crawlers get the page without running JavaScript. In the browser the app then renders as before.
// Also writes 404.html, the reception dashboard shell (noindex), sitemap.xml and llms.txt.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const template = readFileSync(join(dist, 'index.html'), 'utf8');
const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
const ROOT_DIV = '<div id="root"></div>';
if (!SEO_BLOCK.test(template) || !template.includes(ROOT_DIV)) {
  throw new Error('dist/index.html is missing the <!--seo:start-->/<!--seo:end--> markers or the empty root div');
}

const ssr = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
await ssr.setup();

const write = (file, content) => {
  const out = join(dist, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, content);
  console.log(`  prerendered ${file}`);
};

const HTML_TAG = /<html lang="[^"]*"/;
if (!HTML_TAG.test(template)) throw new Error('dist/index.html has no <html lang="..."> tag');

// <html lang> = the page's main language (en for the English pages, hi for the Hindi ones)
const pageHtml = async page => {
  const { html, head, lang } = await ssr.render(page);
  return template
    .replace(HTML_TAG, `<html lang="${lang}"`)
    .replace(SEO_BLOCK, head)
    .replace(ROOT_DIV, `<div id="root">${html}</div>`);
};

for (const page of ssr.PUBLIC_PAGES) {
  const path = ssr.PAGE_PATHS[page];
  write(path === '/' ? 'index.html' : `${path.slice(1)}/index.html`, await pageHtml(page));
}
// Vercel serves this with a 404 status for any path that has no file
write('404.html', await pageHtml('notFound'));

// Reception dashboard: the same app shell, never indexed, nothing prerendered (it needs a login)
write(
  'dashboard/index.html',
  template.replace(HTML_TAG, '<html lang="en"').replace(
    SEO_BLOCK,
    '<title>Reception dashboard</title>\n    <meta name="robots" content="noindex, nofollow" />'
  )
);

// Sitemap: public pages only (no dashboard, no 404), lastmod = build date
const today = new Date().toISOString().slice(0, 10);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...ssr.PUBLIC_PAGES.map(p => `  <url>\n    <loc>${ssr.urlFor(p)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`),
  '</urlset>',
  '',
].join('\n');
write('sitemap.xml', sitemap);
write('llms.txt', ssr.llmsTxt());

rmSync(ssrDir, { recursive: true, force: true });
