import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = new URL('./', import.meta.url);
const root = new URL('../', dir);
const official = new URL('assets/cibero-social-preview-og-quality-001-20261213.png', root);
const source = await fs.readFile(official);
const variants = [
  { id: 'a', title: 'A · OG anterior', size: '1200 × 630', description: 'Control: imaginea oficială folosită înainte de aprobarea variantei D.', width: 1200, height: 630, buffer: source },
  { id: 'b', title: 'B · Compoziție centrală', size: '600 × 600', description: 'Decupaj central de 600 × 600 px, fără mărire, filtre sau redesenare.', width: 600, height: 600, buffer: await sharp(source).extract({ left: 300, top: 15, width: 600, height: 600 }).png({ compressionLevel: 9 }).toBuffer() },
];
const mark = await sharp(fileURLToPath(new URL('assets/cibero-ci-badge.png', root))).trim({ threshold: 16 }).resize(540, 540, { fit: 'inside', kernel: 'mks2021', withoutEnlargement: true }).toBuffer();
variants.push({ id: 'c', title: 'C · Emblemă pentru thumbnail', size: '600 × 600', description: 'Emblema oficială Ci, mai mare, pe mov CibeRO. Fără text mic sau logo-uri secundare. Logo-ul nu este redesenat.', width: 600, height: 600, buffer: await sharp({ create: { width: 600, height: 600, channels: 3, background: '#1c1028' } }).composite([{ input: mark, gravity: 'centre' }]).png({ compressionLevel: 9 }).toBuffer() });
const title = 'CibeRO | Curieri și sub-flote partenere';
const emblem = await sharp(fileURLToPath(new URL('assets/cibero-ci-badge.png', root)))
  .trim({ threshold: 16 }).resize({ width: 420, kernel: 'mks2021' }).png().toBuffer();
const { height: emblemHeight } = await sharp(emblem).metadata();
const platformMarks = await Promise.all(['ticket-bolt-round', 'glovo-round', 'wolt-round'].map(name =>
  sharp(fileURLToPath(new URL(`assets/${name}.png`, root))).trim({ threshold: 16 })
    .resize(112, 112, { fit: 'contain', background: '#0000' }).png().toBuffer()
));
const combined = await sharp({ create: { width: 600, height: 600, channels: 3, background: '#1c1028' } })
  .composite([
    { input: emblem, top: 60 + Math.round((350 - emblemHeight) / 2), left: 90 },
    ...platformMarks.map((input, index) => ({ input, top: 428, left: 104 + index * 140 })),
  ]).png({ compressionLevel: 9 }).toBuffer();
variants.push({
  id: 'd', title: 'D · CibeRO și platformele', size: '600 × 600',
  description: 'Emblema Ci ocupă aproximativ trei sferturi din înălțimea compoziției. Bolt Food, Glovo și Wolt au un rând propriu, cu margini de siguranță.',
  width: 600, height: 600, buffer: combined,
});
const description = 'CibeRO — livrări prin Bolt Food, Glovo și Wolt pentru curieri și infrastructură pentru sub-flote.';
const assets = [];
for (const v of variants) {
  const file = `${v.id}-20261213-v1.png`;
  await fs.writeFile(new URL(file, dir), v.buffer);
  for (const n of [90, 180]) {
    await sharp(v.buffer).resize(n, n, { fit: 'cover', position: 'centre', kernel: 'lanczos3' }).png().toFile(fileURLToPath(new URL(`${v.id}-${n}.png`, dir)));
  }
  // A second resampler is a robustness check, not an emulation of WhatsApp.
  await sharp(v.buffer).resize(90, 90, { fit: 'cover', position: 'centre', kernel: 'cubic' }).png().toFile(fileURLToPath(new URL(`${v.id}-90-cubic.png`, dir)));
  const url = `https://cibero.delivery/og-quality-002/${v.id}/`;
  const image = `https://cibero.delivery/og-quality-002/${file}`;
  await fs.mkdir(new URL(`${v.id}/`, dir), { recursive: true });
  await fs.writeFile(new URL(`${v.id}/index.html`, dir), `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${v.title} · OG-QUALITY-002</title>
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${title}">
<meta property="og:description" content="${description}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${image}"><meta property="og:image:secure_url" content="${image}">
<meta property="og:image:width" content="${v.width}"><meta property="og:image:height" content="${v.height}">
<meta property="og:image:type" content="image/png"><meta property="og:image:alt" content="CibeRO — curieri și sub-flote partenere">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${image}">
<link rel="image_src" href="${image}"><link rel="stylesheet" href="../test.css">
</head><body><main><p class="eyebrow">TEST IZOLAT · OG-QUALITY-002</p><h1>${v.title}</h1><p>${v.description}</p><p>${v.size} px · PNG fără pierderi · ${(v.buffer.length / 1000).toFixed(1)} KB</p><img class="original" src="../${file}" alt="${v.title}"><p><a href="../">Înapoi la comparația A/B/C/D</a></p><p>Variantă păstrată pentru comparație.</p></main></body></html>`);
  assets.push({ id: v.id, image, page: url, width: v.width, height: v.height, bytes: v.buffer.length, sha256: crypto.createHash('sha256').update(v.buffer).digest('hex') });
}
await fs.writeFile(new URL('manifest.json', dir), JSON.stringify({ officialImageUnchanged: true, variants: assets }, null, 2) + '\n');
await fs.writeFile(new URL('index.html', dir), `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>OG-QUALITY-002 · Comparație A/B/C/D</title><meta property="og:title" content="OG-QUALITY-002 · Comparație A/B/C/D"><meta property="og:type" content="website"><meta property="og:url" content="https://cibero.delivery/og-quality-002/"><meta property="og:image" content="https://cibero.delivery/assets/cibero-social-preview-d-v1.png"><meta property="og:image:secure_url" content="https://cibero.delivery/assets/cibero-social-preview-d-v1.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="600"><meta property="og:image:height" content="600"><meta property="og:image:alt" content="Emblema CibeRO și siglele Bolt Food, Glovo și Wolt"><meta name="twitter:card" content="summary"><meta name="twitter:image" content="https://cibero.delivery/assets/cibero-social-preview-d-v1.png"><link rel="stylesheet" href="test.css"></head><body><main><p class="eyebrow">OG-QUALITY-002 · LABORATOR DE PREVIEW</p><h1>Comparație Open Graph</h1><p>Varianta D este imaginea oficială aprobată după testul în WhatsApp. Mostrele de mai jos sunt redimensionări locale.</p><div class="grid">${variants.map(v => `<article><h2>${v.title}</h2><p>${v.description}</p><figure><img class="source" src="${v.id}-20261213-v1.png" alt="Sursa ${v.id.toUpperCase()}"><figcaption>Sursă · ${v.size} px</figcaption></figure><div class="samples"><figure><img width="90" height="90" src="${v.id}-90.png" alt="${v.id.toUpperCase()} la 90 px"><figcaption>90 × 90 · Lanczos</figcaption></figure><figure><img width="90" height="90" src="${v.id}-90-cubic.png" alt="${v.id.toUpperCase()} la 90 px cubic"><figcaption>90 × 90 · Cubic</figcaption></figure><figure><img width="90" height="90" src="${v.id}-180.png" alt="${v.id.toUpperCase()} la densitate dublă"><figcaption>180 px → 90 CSS px</figcaption></figure></div><p><a class="button" href="${v.id}/">Deschide testul ${v.id.toUpperCase()}</a></p><p class="url">https://cibero.delivery/og-quality-002/${v.id}/</p></article>`).join('')}</div><section><h2>Cum comparăm în WhatsApp</h2><ol><li>Lipește separat fiecare link A, B, C și D în același client, aceeași conversație și la același zoom.</li><li>Așteaptă generarea preview-ului înainte de a trece la următorul link. Nu trebuie să trimiți mesajul pentru generarea preview-ului.</li><li>Compară conturul exterior, recunoașterea emblemei și detaliile lizibile. Notează și dacă apare preview pătrat mic sau card mare.</li><li>Pentru Facebook/X, repetă separat. Aceste pagini au propriile canonical, og:url și fișiere PNG, fără referințe la imaginea oficială ca alternativă.</li></ol><p>OG:title și descrierea sunt identice între variante. A izolează livrarea; B testează raportul pătrat și decupajul; C testează ocuparea cadrului și eliminarea detaliilor secundare. D reintroduce cele trei platforme, mai mari, cu spațiu de siguranță în jurul imaginii. </p><p><a href="report.md">Raport tehnic</a> · <a href="manifest.json">Dimensiuni și hash-uri</a></p></section></main></body></html>`);
console.log(JSON.stringify(assets, null, 2));
