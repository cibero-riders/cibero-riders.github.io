/* GitHub Pages serves static files from main; no Next.js server runs in production. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const {pages: allPages,indexable} = require('./seo.cjs');
const pages = allPages().filter(indexable);
const origin = 'https://cibero.delivery';
const urls = pages.map(page => {
  const html = fs.readFileSync(path.join(root, page.file), 'utf8');
  if (/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) throw Error(`Not indexable: ${page.file}`);
  if (!html.includes(`rel="canonical" href="${origin}${page.path}"`)) throw Error(`Noncanonical: ${page.file}`);
  return `  <url><loc>${origin}${page.path}</loc></url>`;
});
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`Generated ${urls.length} canonical, indexable URLs. No speculative lastmod values.`);
