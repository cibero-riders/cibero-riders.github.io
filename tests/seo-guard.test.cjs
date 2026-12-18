const assert=require('node:assert/strict');
const {validate,parse}=require('../scripts/seo-guard.cjs');
const policy=require('../scripts/seo.cjs');
const root=policy.root;
const baseline=validate();assert.deepEqual(baseline.errors,[]);
const page=policy.pages().find(p=>p.path==='/platforme/');
function broken(code,change,file=page.file){
 const result=validate({read:f=>change&&f===file?change(policy.read(f)):policy.read(f)});
 assert.ok(result.errors.some(e=>e.code===code),code+' should block publication');
}
broken('title',s=>s.replace(/<title>[\s\S]*?<\/title>/,''));
broken('h1',s=>s.replace('</main>','<h1>Another heading</h1></main>'));
broken('robots-state',s=>s.replace('index, follow, max-image-preview:large','noindex, follow'));
broken('canonical',s=>s.replace('rel="canonical" href="https://cibero.delivery/platforme/"','rel="canonical" href="https://cibero.delivery/platforme/?city=test"'));
broken('duplicate-title',s=>s.replace(/<title>.*?<\/title>/,'<title>'+policy.pages()[0].title+'</title>'));
broken('og-consistency',s=>s.replace(/(<meta property="og:title" content=")[^"]*/, '$1Wrong'));
broken('og-image',s=>s.replace(/(<meta property="og:image" content=")[^"]*/, '$1https://cibero.delivery/absent-image.png'));
broken('og-image-size',s=>s.replace(/(<meta property="og:image:width" content=")[^"]*/, '$1100'));
broken('json-ld',s=>s.replace(/(<script type="application\/ld\+json"[^>]*>)/,'$1INVALID'));
broken('identity',s=>s.replace('"name":"CibeRO"','"name":"Another organization"'));
broken('alt',s=>s.replace(/ alt="[^"]*"/,''));
broken('broken-link',s=>s.replace('</main>','<a href="/does-not-exist/">Missing</a></main>'));
broken('broken-fragment',s=>s.replace('</main>','<a href="/platforme/#does-not-exist">Missing</a></main>'));
broken('crawl-content',s=>s.replace(/<main\b[\s\S]*?<\/main>/,'<main><h1>Only JS</h1></main>'));
broken('sitemap',s=>s.replace(/<url><loc>https:\/\/cibero.delivery\/platforme\/<\/loc><\/url>/,''),'sitemap.xml');
broken('robots-state',s=>s.replace('noindex, nofollow','index, follow'),'hub/index.html');
broken('prelaunch-follow',s=>s.replace('noindex, follow','noindex, nofollow'),'resurse/index.html');
assert.ok(validate({files:['unknown-new-page.html']}).errors.some(e=>e.code==='unregistered'));
assert.equal(parse('<script>"<h1>fake</h1>"</script><h1 data-x="a>b">Real</h1>').filter(n=>n.tag==='h1').length,1);
const warnings=validate({read:f=>f===page.file?policy.read(f).replace('</h1>','</h1><h4>Skip</h4>'):policy.read(f)});
assert.deepEqual(warnings.errors,[]);assert.ok(warnings.warnings.some(w=>w.code==='heading-order'));
// Generator metadata inherits actual state, identity and stable canonical; no invented dates.
for(const state of ['PRE-LAUNCH','PUBLISHED','PRIVATE / UTILITY']){
 const html=policy.metadata({...page,state});assert.ok(html.includes('href="'+policy.origin+page.path+'"'));
 assert.equal(/content="noindex/.test(html),state!=='PUBLISHED');
 assert.ok(!html.includes('datePublished'));
}
const prelaunch=policy.pages().find(p=>p.path==='/resurse/');
const output=policy.applyMetadata(policy.read(prelaunch.file),prelaunch);
assert.equal(output.split('</head>')[1],policy.read(prelaunch.file).split('</head>')[1]);
assert.ok(output.includes('content="noindex, follow"'));
assert.equal((output.match(/<title>/g)||[]).length,1);
console.log('PASS SEO guard: 18 critical mutations detected; warnings remain nonblocking; publication states, parser, generator identity and body preservation checked.');
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),vm=require('node:vm');
// Exercise the real shared language controller with generated locale metadata.
const localized={...page,translation:{title:'Approved English title',description:'Approved English description'}};
const head=policy.metadata(localized);
const graph=head.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1];
const locales=head.match(/<script type="application\/json" data-seo-locales>(.*?)<\/script>/s)[1];
const handlers={},meta={content:page.description,getAttribute(){return this.content;},setAttribute(_,v){this.content=v;}},ld={textContent:graph},socialTitle={},socialDescription={};
const controls=['ro','en'].map(language=>({dataset:{language},classList:{toggle(){}},setAttribute(){},addEventListener(_,fn){handlers[language]=fn;}}));
const document={title:page.title,documentElement:{hasAttribute:()=>false},querySelector:s=>s==='meta[name="description"]'?meta:s==='script[data-localized-webpage]'?ld:s==='script[data-seo-locales]'?{textContent:locales}:null,querySelectorAll:s=>s==='.public-language-switch [data-language]'?controls:s==='meta[property="og:title"], meta[name="twitter:title"]'?[socialTitle]:s==='meta[property="og:description"], meta[name="twitter:description"]'?[socialDescription]:[],dispatchEvent(){}};
vm.runInNewContext(policy.read('site-language.js'),{document,location:{pathname:'/new-approved-page/'},localStorage:{getItem:()=>null,setItem(){}},CustomEvent:class{},Node:{TEXT_NODE:3}});
handlers.en();assert.equal(document.title,localized.translation.title);assert.equal(meta.content,localized.translation.description);assert.equal(socialTitle.content,localized.translation.title);assert.equal(JSON.parse(ld.textContent)['@graph'].find(n=>n['@type']==='WebPage').inLanguage,'en');
handlers.ro();assert.equal(document.title,page.title);assert.equal(meta.content,page.description);
// Run the existing editorial generator in isolation; PRE-LAUNCH cannot become published.
fs.mkdirSync(path.join(root,'.codex-tmp'),{recursive:true});
const temp=fs.mkdtempSync(path.join(root,'.codex-tmp/seo-editorial-'));
for(const file of ['scripts/seo.cjs','scripts/seo-pages.json','scripts/generate-resources.cjs','index.html','resurse/editorial.json','resurse/index.html']){const target=path.join(temp,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,file),target);}
cp.execFileSync(process.execPath,['scripts/generate-resources.cjs'],{cwd:temp});
for(const p of policy.pages(temp).filter(p=>p.state==='PRE-LAUNCH')){
 const html=fs.readFileSync(path.join(temp,p.file),'utf8');assert.ok(html.includes('content="noindex, follow"'));
 assert.equal((html.match(/<title>/g)||[]).length,1);assert.ok(html.includes('property="og:site_name" content="CibeRO"'));
 if(p.kind==='editorial')assert.ok(html.includes('data-seo-locales'));
}
assert.equal(require('../scripts/seo-guard.cjs').crawlAllowed('User-agent: *\nDisallow: /\nAllow: /public/', '/public/','Googlebot'),true);
assert.equal(require('../scripts/seo-guard.cjs').crawlAllowed('User-agent: *\nDisallow: /', '/','Googlebot'),false);
const crawl=validate({read:f=>f==='robots.txt'?'User-agent: *\nDisallow: /':policy.read(f)});assert.ok(crawl.errors.some(e=>e.code==='robots-crawl'));
const workflow=policy.read('.github/workflows/ci.yml');assert.match(workflow,/needs: \[seo, quality\]/);assert.ok(workflow.includes("github.event_name != 'pull_request' && github.ref == 'refs/heads/main'"));
console.log('PASS real RO/EN controller, isolated existing editorial generator, crawler rules and gated deployment dependencies.');

const seasonal=policy.pages().find(p=>p.kind==='seasonal');
const original=JSON.parse(policy.read(seasonal.file).match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])['@graph'].find(n=>n['@type']==='WebPage');
const refreshed=policy.applyMetadata(policy.read(seasonal.file),seasonal);
const updated=JSON.parse(refreshed.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])['@graph'].find(n=>n['@type']==='WebPage');
assert.deepEqual(updated.citation,original.citation);assert.equal(updated.dateModified,original.dateModified);
console.log('PASS metadata refresh preserves existing factual schema fields and source citations.');
