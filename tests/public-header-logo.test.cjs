const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const ignored = new Set(['.git','node_modules','.next','out','.codex-attachments','.agents']);
const inactive = new Set(['admin','ticket','tickete','locuri','inregistrare','deschide-cont.html','legacy-home.html','glovo-flow-variante.html','prima-sectiune-variante.html','wolt-variante.html','wolt-card-variante.html','wolt-card-sampleuri.html']);
let checked = 0;
function audit(directory) {
  for (const entry of fs.readdirSync(directory, {withFileTypes:true})) {
    if (ignored.has(entry.name) || inactive.has(entry.name)) continue;
    const file = path.join(directory,entry.name);
    if (entry.isDirectory()) { audit(file); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const html = fs.readFileSync(file,'utf8');
    for (const header of html.matchAll(/<header\b[^>]*>[\s\S]*?<\/header>/g)) {
      for (const anchor of header[0].matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)) {
        if (!/cibero-ci-badge(?:-240)?\.png/.test(anchor[0])) continue;
        checked++;
        assert.match(anchor[0], /<picture>/, `${file}: Ci must have a responsive desktop source`);
        assert.match(anchor[0], /<source[^>]*media="\(min-width: 761px\)"[^>]*cibero-header-gold-desktop/, `${file}: full wordmark required above phone widths`);
      }
    }
  }
}
audit('.');
assert.ok(checked >= 10, 'Audit must cover the public headers, not only legal pages');
console.log(`PASS public header audit: ${checked} responsive logos, including public copies; no Ci-only public header.`);
