const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const {pages: allPages,indexable} = require('../scripts/seo.cjs');
const pages = allPages().filter(indexable);
const origin = 'https://cibero.delivery';
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const decode = s => s.replace(/&amp;/g,'&').replace(/&quot;/g,'"');
const titles=new Set(), descriptions=new Set(), errors=[];
const organizations = [];
const managerDefinitions = [];
const managerReferences = [];
for(const page of pages) {
  const html=read(page.file), head=html.split('</head>')[0];
  for(const image of html.matchAll(/<img\b[^>]*>/gi)) {
    assert.match(image[0], /\salt\s*=\s*(?:"[^"]*"|'[^']*')/i, page.file + ': ' + image[0]);
  }
  const get=(attribute,key)=>{
    const matches=[...head.matchAll(new RegExp(`<meta\\b(?=[^>]*${attribute}="${key}")[^>]*content="([^"]*)"[^>]*>`, 'g'))];
    assert.equal(matches.length,1,`${page.file}: ${key} count`);
    return decode(matches[0][1]);
  };
  const pageTitles = [...head.matchAll(/<title>(.*?)<\/title>/gs)];
  assert.equal(pageTitles.length, 1, page.file);
  assert.equal(decode(pageTitles[0][1]),page.title);
  assert.equal(get('name','description'),page.description);
  assert.ok(!get('name','robots').includes('noindex'));
  assert.equal(get('property','og:url'),origin+page.path);
  assert.equal(get('property','og:site_name'),'CibeRO');
  assert.equal(get('property','og:title'),page.title);
  assert.equal(get('property','og:description'), page.description);
  assert.equal(get('name','twitter:title'), page.title);
  assert.equal(get('name','twitter:description'), page.description);
  assert.equal(get('property','og:image'),origin+'/assets/cibero-social-preview-d-v1.png');
  assert.equal(get('property','og:image:width'),'600');
  assert.equal(get('property','og:image:height'),'600');
  assert.equal((head.match(/rel="canonical"/g)||[]).length,1);
  assert.ok(head.includes(`rel="canonical" href="${origin}${page.path}"`));
  assert.ok(!head.includes('cibero-riders.github.io'));
  assert.ok(!head.includes('hreflang='),'Do not fabricate separate language URLs');
  assert.equal((html.match(/<h1\b/gi)||[]).length,1,`${page.file}: exactly one primary heading`);
  assert.ok(!titles.has(page.title));titles.add(page.title);
  assert.ok(!descriptions.has(page.description));descriptions.add(page.description);
  const ld=[...head.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(ld.length,1);const graph=JSON.parse(ld[0][1])['@graph'];
  const organization = graph.find(node => node['@type'] === 'Organization');
  assert.equal(organization.name, 'CibeRO');
  assert.match(organization.description, /Rețea națională.*CibeRO Manager/);
  organizations.push(organization);
  const webpage = graph.find(node => node['@type'] === 'WebPage');
  assert.equal(webpage.name, page.title);
  assert.equal(webpage.description, page.description);
  if (webpage.mentions) managerReferences.push(webpage.mentions);
  managerDefinitions.push(...graph.filter(node => node['@type'] === 'WebApplication'));
  assert.equal(graph.find(n=>n['@type']==='WebSite').url,origin+'/');
  assert.equal(graph.find(n=>n['@type']==='WebPage').url,origin+page.path);
  if(page.path!=='/')assert.equal(graph.find(n=>n['@type']==='BreadcrumbList').itemListElement.at(-1).item,origin+page.path);
  for(const match of html.matchAll(/\b(?:href|src|srcset)="([^"\s]+)"/g)) {
    const value=decode(match[1]);if(/^(?:https?:|data:|mailto:|tel:|javascript:)/.test(value))continue;
    const u=new URL(value,origin+page.path);if(u.origin!==origin)continue;
    let file=decodeURIComponent(u.pathname).slice(1);if(!file||file.endsWith('/'))file+='index.html';
    if(!fs.existsSync(path.join(root,file)))errors.push(`${page.file}: missing ${value}`);
    if(u.hash && fs.existsSync(path.join(root,file)) && file.endsWith('.html')) {
      const target=read(file);const id=decodeURIComponent(u.hash.slice(1));
      if(!new RegExp(`\\bid=["']${id}["']`).test(target)) errors.push(`${page.file}: missing fragment ${value}`);
    }
  }
}
assert.deepEqual(errors,[]);
assert.ok(organizations.every(organization => organization.description === organizations[0].description));
assert.ok(managerDefinitions.length >= 1);
const manager = managerDefinitions.find(n=>n.url==='https://ciberomanager.com/');
assert.equal(manager.url, 'https://ciberomanager.com/');
assert.deepEqual(manager.publisher, { '@id': organizations[0]['@id'] });
assert.ok(managerReferences.filter(ref=>ref['@id']===manager['@id']).length >= 3);

const sitemap=read('sitemap.xml');assert.equal((sitemap.match(/<loc>/g)||[]).length,pages.length);
for(const p of pages)assert.ok(sitemap.includes(`<loc>${origin}${p.path}</loc>`));
assert.ok(!sitemap.includes('<lastmod>'));
for(const route of ['hub','subfleethub','onboarding','statistici','hub-calendar-preview','homepage-test','tiktok-video-preview','design-preview','calendar-concept','calendar-sample','og-quality-002'])assert.match(read(route+'/index.html'),/name="robots" content="noindex/);
for(const route of ['admin','ticket','tickete','inregistrare','locuri'])assert.match(read(route+'/index.html'),/name="robots" content="noindex/);
const robots=read('robots.txt');assert.ok(robots.includes('User-agent: *\nAllow: /'));assert.match(robots,/User-agent: GPTBot\nDisallow: \//);assert.match(robots,/Sitemap: https:\/\/cibero.delivery\/sitemap.xml/);
const courierSource=read('homepage-test/courier-content.html');
assert.ok(!/<h1\b/i.test(courierSource),'Injected courier source must not introduce another H1');
const home=read('index.html');
assert.match(home, /<h1 class="test-heading" data-home-tab-heading>/);
for(const html of [home,courierSource]) {
  assert.ok(!/<h2><button class="showcase-benefit-toggle"/.test(html),'Benefit headings belong below H2');
  assert.match(html, /<h3><button class="showcase-benefit-toggle"/);
}
assert.ok(home.includes('data-prerendered="true"'));assert.ok(home.includes('CibeRO — Rețea națională pentru curieri independenți'));assert.ok(home.includes('Întrebări frecvente'));assert.ok(home.includes('href="/taxe-si-venituri/"'));assert.ok(!home.includes('footer-site-links'));
const ctx={window:{}};vm.runInNewContext(read('assets/platform-coverage.js'),ctx);const cities=[...new Set(Object.values(ctx.window.CIBERO_PLATFORM_COVERAGE.cities).flat())];const cityHTML=read('orase/index.html');for(const c of cities)assert.ok(cityHTML.includes(`<li>${c}</li>`));
const tax=read('taxe-si-venituri/index.html');assert.ok(tax.includes('id="colaborare-pfa-srl"'));assert.ok(tax.includes('id="taxe-si-venituri"'));
console.log(`PASS SEO: ${pages.length} unique canonical pages, valid JSON-LD/OG, internal links and fragments, sitemap, robots, protected routes, prerendered homepage and ${cities.length} confirmed cities.`);
