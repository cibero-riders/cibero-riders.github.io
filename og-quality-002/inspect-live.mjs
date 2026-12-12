import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import sharp from 'sharp';

const dir = new URL('./', import.meta.url);
const manifest = JSON.parse(await fs.readFile(new URL('manifest.json', dir)));
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const headers = response => Object.fromEntries(['content-type', 'content-length', 'content-encoding', 'cache-control', 'etag', 'vary', 'server', 'via', 'x-cache'].map(key => [key, response.headers.get(key)]));
const agents = {
  browser: 'Mozilla/5.0',
  whatsappAndroid: 'WhatsApp/2.22.20.72 A',
  whatsappIOS: 'WhatsApp/2.22.19.78 I',
  whatsappWeb: 'WhatsApp/2.2236.3 N',
  facebook: 'facebookexternalhit/1.1',
  x: 'Twitterbot/1.0',
};
async function request(url, ua, accept = '*/*') {
  const chain = [];
  for (let count = 0; count < 6; count++) {
    const r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': ua, Accept: accept }, signal: AbortSignal.timeout(20000) });
    chain.push({ url, status: r.status, location: r.headers.get('location') });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
      url = new URL(r.headers.get('location'), url).href;
      await r.arrayBuffer();
      continue;
    }
    return { response: r, chain, url };
  }
  throw new Error('Redirect limit');
}
function parseHead(html) {
  const head = html.slice(0, html.indexOf('</head>') + 7);
  const meta = {};
  for (const tag of head.match(/<meta\b[^>]*>/gi) || []) {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map(m => [m[1], m[2]]));
    const key = attrs.property || attrs.name;
    if (key) (meta[key] ||= []).push(attrs.content);
  }
  const canonical = [...head.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]).find(t => /rel=["']canonical["']/.test(t));
  return { bytes: Buffer.byteLength(head), meta, canonical };
}
const evidence = { capturedAt: new Date().toISOString(), note: 'HTTP requests with crawler User-Agent values; not actual platform scrape sessions or chat screenshots.', official: [], variants: [], controls: [] };
for (const [name, ua] of Object.entries(agents)) {
  const page = await request('https://cibero.delivery/', ua);
  const parsed = parseHead(await page.response.text());
  const url = parsed.meta['og:image']?.[0];
  if (parsed.meta['og:image']?.length !== 1) throw new Error('Official image ambiguous');
  const image = await request(url, ua, 'image/avif,image/webp,image/png,image/*;q=0.8,*/*;q=0.5');
  const bytes = Buffer.from(await image.response.arrayBuffer());
  const m = await sharp(bytes).metadata();
  const expected = await fs.readFile(new URL('../assets/cibero-social-preview-og-quality-001-20261213.png', dir));
  if (!bytes.equals(expected)) throw new Error('Official image bytes changed by delivery');
  evidence.official.push({ agent: name, userAgent: ua, pageChain: page.chain, pageHeaders: headers(page.response), head: parsed, imageChain: image.chain, imageHeaders: headers(image.response), bytes: bytes.length, width: m.width, height: m.height, sha256: sha256(bytes), matchesLocal: true });
}
for (const v of manifest.variants) {
  for (const name of ['whatsappWeb', 'facebook', 'x']) {
    const page = await request(v.page, agents[name]);
    const html = await page.response.text();
    const head = parseHead(html);
    const required = { 'og:image': v.image, 'og:image:secure_url': v.image, 'og:image:type': 'image/png', 'og:image:width': String(v.width), 'og:image:height': String(v.height), 'og:url': v.page, 'twitter:image': v.image };
    if (page.response.status !== 200 || page.chain.length !== 1) throw new Error('Test page redirect/status');
    for (const [k, value] of Object.entries(required)) if (head.meta[k]?.length !== 1 || head.meta[k][0] !== value) throw new Error(`${v.id}: ${k} mismatch`);
    if (!head.canonical?.includes(v.page) || head.bytes > 300000) throw new Error('Test canonical/head size');
    const img = await request(v.image, agents[name]);
    const bytes = Buffer.from(await img.response.arrayBuffer());
    const m = await sharp(bytes).metadata();
    if (img.response.status !== 200 || img.chain.length !== 1 || img.response.headers.get('content-type') !== 'image/png' || sha256(bytes) !== v.sha256 || m.width !== v.width || m.height !== v.height) throw new Error('Test image delivery mismatch');
    evidence.variants.push({ variant: v.id, agent: name, pageChain: page.chain, head, imageChain: img.chain, imageHeaders: headers(img.response), bytes: bytes.length, width: m.width, height: m.height, sha256: sha256(bytes), passed: true });
  }
}
try {
  const page = await request('https://www.tiktok.com/', agents.whatsappWeb);
  const head = parseHead(await page.response.text());
  const control = { site: 'TikTok homepage (not a user-supplied video URL)', chain: page.chain, head, headers: headers(page.response) };
  if (head.meta['og:image']?.[0]) {
    const img = await request(head.meta['og:image'][0], agents.whatsappWeb);
    const bytes = Buffer.from(await img.response.arrayBuffer());
    const m = await sharp(bytes).metadata();
    control.image = { chain: img.chain, headers: headers(img.response), bytes: bytes.length, width: m.width, height: m.height, format: m.format };
  }
  evidence.controls.push(control);
} catch (e) { evidence.controls.push({ site: 'TikTok', error: e.message }); }
const http = await request('http://cibero.delivery/', agents.whatsappWeb);
await http.response.arrayBuffer();
evidence.controls.push({ site: 'CibeRO HTTP to HTTPS', chain: http.chain });
await fs.writeFile(new URL('live-evidence.json', dir), JSON.stringify(evidence, null, 2) + '\n');
console.log(JSON.stringify({ officialChecks: evidence.official.length, variantChecks: evidence.variants.length, controls: evidence.controls, allPassed: true }, null, 2));
