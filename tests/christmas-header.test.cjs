const fs=require('node:fs'),assert=require('node:assert/strict');
for(const page of require('../scripts/seo-pages.json')){
 const html=fs.readFileSync(page.file,'utf8');
 const header=html.match(/<header\b[^>]*>[\s\S]*?<\/header>/)[0];
 const img=header.match(/<img\b[^>]*src="\/assets\/cibero-christmas-emblem.png"[^>]*>/)?.[0];
 assert.ok(img,page.path+': mobile Christmas logo required');
 assert.ok(!/\bsrcset=/.test(img),page.path+': stale responsive candidates must not override mobile source');
 assert.match(header,/<source[^>]*media="\(min-width: 761px\)"[^>]*srcset="\/assets\/cibero-christmas-wordmark.png"/);
}
console.log('PASS 12 public headers: mobile source cannot be overridden by old srcset; desktop Christmas wordmark preserved.');
