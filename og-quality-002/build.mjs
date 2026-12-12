import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = new URL('./', import.meta.url);
const root = new URL('../', dir);
const official = new URL('assets/cibero-social-preview-og-quality-001-20261213.png', root);
const source = await fs.readFile(official);
const variants = [
  { id: 'a', title: 'A · OG actual', size: '1200 × 630', description: 'Control: fișier identic cu imaginea OG oficială.', width: 1200, height: 630, buffer: source },
  { id: 'b', title: 'B · Compoziție centrală', size: '600 × 600', description: 'Decupaj central de 600 × 600 px, fără mărire, filtre sau redesenare.', width: 600, height: 600, buffer: await sharp(source).extract({ left: 300, top: 15, width: 600, height: 600 }).png({ compressionLevel: 9 }).toBuffer() },
];
const mark = await sharp(fileURLToPath(new URL('assets/cibero-ci-badge.png', root))).trim({ threshold: 16 }).resize(540, 540, { fit: 'inside', kernel: 'mks2021', withoutEnlargement: true }).toBuffer();
variants.push({ id: 'c', title: 'C · Emblemă pentru thumbnail', size: '600 × 600', description: 'Emblema oficială Ci, mai mare, pe mov CibeRO. Fără text mic sau logo-uri secundare. Logo-ul nu este redesenat.', width: 600, height: 600, buffer: await sharp({ create: { width: 600, height: 600, channels: 3, background: '#1c1028' } }).composite([{ input: mark, gravity: 'centre' }]).png({ compressionLevel: 9 }).toBuffer() });
const title = 'CibeRO | Curieri și sub-flote partenere';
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
</head><body><main><p class="eyebrow">TEST IZOLAT · OG-QUALITY-002</p><h1>${v.title}</h1><p>${v.description}</p><p>${v.size} px · PNG fără pierderi · ${(v.buffer.length / 1000).toFixed(1)} KB</p><img class="original" src="../${file}" alt="${v.title}"><p><a href="../">Înapoi la comparația A/B/C</a></p><p>Imaginea OG oficială a site-ului nu este modificată.</p></main></body></html>`);
  assets.push({ id: v.id, image, page: url, width: v.width, height: v.height, bytes: v.buffer.length, sha256: crypto.createHash('sha256').update(v.buffer).digest('hex') });
}
await fs.writeFile(new URL('manifest.json', dir), JSON.stringify({ officialImageUnchanged: true, variants: assets }, null, 2) + '\n');
await fs.writeFile(new URL('index.html', dir), `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>OG-QUALITY-002 · Comparație A/B/C</title><link rel="stylesheet" href="test.css"></head><body><main><p class="eyebrow">OG-QUALITY-002 · LABORATOR DE PREVIEW</p><h1>Aceeași identitate. Trei teste distincte.</h1><p>OG-ul oficial rămâne neschimbat. Comparațiile de mai jos sunt redimensionări locale controlate, nu capturi din WhatsApp.</p><div class="grid">${variants.map(v => `<article><h2>${v.title}</h2><p>${v.description}</p><figure><img class="source" src="${v.id}-20261213-v1.png" alt="Sursa ${v.id.toUpperCase()}"><figcaption>Sursă · ${v.size} px</figcaption></figure><div class="samples"><figure><img width="90" height="90" src="${v.id}-90.png" alt="${v.id.toUpperCase()} la 90 px"><figcaption>90 × 90 · Lanczos</figcaption></figure><figure><img width="90" height="90" src="${v.id}-90-cubic.png" alt="${v.id.toUpperCase()} la 90 px cubic"><figcaption>90 × 90 · Cubic</figcaption></figure><figure><img width="90" height="90" src="${v.id}-180.png" alt="${v.id.toUpperCase()} la densitate dublă"><figcaption>180 px → 90 CSS px</figcaption></figure></div><p><a class="button" href="${v.id}/">Deschide testul ${v.id.toUpperCase()}</a></p><p class="url">https://cibero.delivery/og-quality-002/${v.id}/</p></article>`).join('')}</div><section><h2>Cum comparăm în WhatsApp</h2><ol><li>Lipește separat fiecare link A, B și C în același client, aceeași conversație și la același zoom.</li><li>Așteaptă generarea preview-ului înainte de a trece la următorul link. Nu trebuie să trimiți mesajul pentru generarea preview-ului.</li><li>Compară conturul exterior, recunoașterea emblemei și detaliile lizibile. Notează și dacă apare preview pătrat mic sau card mare.</li><li>Pentru Facebook/X, repetă separat. Aceste pagini au propriile canonical, og:url și fișiere PNG, fără referințe la imaginea oficială ca alternativă.</li></ol><p>OG:title și descrierea sunt identice între variante. A izolează livrarea; B testează raportul pătrat și decupajul; C testează ocuparea cadrului și eliminarea detaliilor secundare. Nicio variantă nu este publicată ca OG oficial fără aprobare.</p><p><a href="report.md">Raport tehnic</a> · <a href="manifest.json">Dimensiuni și hash-uri</a></p></section></main></body></html>`);
console.log(JSON.stringify(assets, null, 2));
