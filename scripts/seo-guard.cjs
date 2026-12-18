const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),vm=require('node:vm');
const policy=require('./seo.cjs');
const decode=s=>s.replace(/&(?:amp|quot|apos|nbsp|lt|gt|#\d+|#x[\da-f]+);/gi,x=>({'&amp;':'&','&quot;':'"','&apos;':"'",'&nbsp;':' ','&lt;':'<','&gt;':'>'}[x] ?? String.fromCodePoint(parseInt(x.slice(x[2]==='x'?3:2,-1),x[2]==='x'?16:10))));
// Small static HTML tokenizer, not a browser: raw scripts/styles never become headings or links.
function parse(html) {
 const nodes=[],stack=[];
 for(const m of html.matchAll(/<!--[\s\S]*?-->|<(script|style|template)\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<\/?[a-z][\w:-]*\b(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/gi)) {
  const raw=m[0];if(raw.startsWith('<!--'))continue;
  if(raw[0]!=='<'){for(const n of stack)n.text+=raw;continue;}
  const tag=raw.match(/^<\/?([\w:-]+)/)?.[1].toLowerCase();if(!tag)continue;
  if(raw.startsWith('</')){const i=stack.map(n=>n.tag).lastIndexOf(tag);if(i>=0)stack.length=i;continue;}
  const a={};const opening=raw.match(/^<(?:[^>"']|"[^"]*"|'[^']*')*>/)[0];
  for(const [,key,x,y,z] of opening.matchAll(/([^\s=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))a[key.toLowerCase()]=decode(x??y??z??'');
  const node={tag,a,text:'',parents:[...stack]};nodes.push(node);
  if(['script','style','template'].includes(tag)){node.raw=raw.slice(opening.length,raw.lastIndexOf('</'));continue;}
  if(!['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'].includes(tag)&&!raw.endsWith('/>'))stack.push(node);
 }
 return nodes;
}
const text=n=>decode(n.text).replace(/\s+/g,' ').trim();
function crawlAllowed(source,route,agent) {
 const groups=[];let group={agents:[],rules:[]};
 for(const line of source.split(/\r?\n/)){const [key,...rest]=line.replace(/#.*$/,'').split(':');const value=rest.join(':').trim();if(key.trim().toLowerCase()==='user-agent'){if(group.rules.length){groups.push(group);group={agents:[],rules:[]};}group.agents.push(value.toLowerCase());}else if(['allow','disallow'].includes(key.trim().toLowerCase())&&value)group.rules.push({allow:key.trim().toLowerCase()==='allow',value});}groups.push(group);
 const specific=groups.filter(g=>g.agents.some(a=>a!=='*'&&agent.toLowerCase().includes(a)));
 const chosen=specific.length?specific:groups.filter(g=>g.agents.includes('*'));
 const rules=chosen.flatMap(g=>g.rules).filter(r=>{const pattern=r.value.replace(/[.+?^{}()|[\]\\]/g,'\\function validate(').replace(/\*/g,'.*');return new RegExp('^'+pattern).test(route);}).sort((a,b)=>b.value.length-a.value.length||Number(b.allow)-Number(a.allow));
 return !rules.length||rules[0].allow;
}
function validate({base=policy.root,files,pages=policy.pages(base),read=f=>policy.read(f,base)}={}) {
 const errors=[],warnings=[],emit=(severity,page,code,message)=>(severity==='error'?errors:warnings).push({page,code,message});
 const report=(p,code,message,critical=true)=>emit(critical&&policy.indexable(p)?'error':'warning',p.path,code,message);
 const registered=new Map(pages.map(p=>[p.file,p]));
 files ??= cp.execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z','--','*.html'],{cwd:base,encoding:'utf8'}).split('\0').filter(f=>f&&!f.startsWith('.')&&!f.startsWith('_site/'));
 const documents=new Map(),titles=new Map(),descriptions=new Map(),links=new Map(),canonicals=new Set();
 const exists=f=>fs.existsSync(path.join(base,f));
 const referenceOrg=policy.identity(base).find(n=>n['@type']==='Organization');
 const sitemap=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>decode(m[1]));
 for(const file of files)if(!registered.has(file))emit('error',file,'unregistered','Declare publication state in seo-pages.json (editorial routes derive from the existing catalog).');
 for(const p of pages){
  if(!['PUBLISHED','PRE-LAUNCH','PRIVATE / UTILITY'].includes(p.state)){emit('error',p.path,'state','Unknown publication state');continue;}
  if(!exists(p.file)){emit('error',p.path,'missing-file',p.file);continue;}
  if(policy.indexable(p)&&['Googlebot','bingbot'].some(agent=>!crawlAllowed(read('robots.txt'),p.path,agent)))emit('error',p.path,'robots-crawl','Robots.txt blocks a search crawler');
  const html=read(p.file),nodes=parse(html);documents.set(p.file,{html,nodes});
  const get=(key,attr='name')=>nodes.filter(n=>n.tag==='meta'&&n.a[attr]===key);
  const one=(key,attr='name')=>{const values=get(key,attr);if(values.length!==1||!values[0].a.content?.trim())report(p,'metadata',key+': expected one nonempty value');return values[0]?.a.content??'';};
  if(get('robots').length!==1)report(p,'robots-count','Expected exactly one robots directive');
  const robots=get('robots').map(n=>n.a.content.toLowerCase()).join(',');
  const noindex=/(?:^|[\s,])(noindex|none)(?:$|[\s,])/.test(robots);
  if(policy.indexable(p)&&['googlebot','bingbot'].some(bot=>get(bot).some(n=>/noindex|none/.test(n.a.content))))emit('error',p.path,'crawler-noindex','Crawler-specific directive blocks indexing');
  if(policy.indexable(p)&&!/^\/(?:[a-z0-9-]+\/)*$/.test(p.path))emit('error',p.path,'route-format','Indexable routes require a clean canonical directory path');
  if(policy.indexable(p)?noindex||!robots:!noindex)emit('error',p.path,'robots-state','Robots directives conflict with declared state');
  if(p.state==='PRE-LAUNCH'&&(/nofollow|none/.test(robots)||!/(?:^|[\s,])follow(?:$|[\s,])/.test(robots)))emit('error',p.path,'prelaunch-follow','PRE-LAUNCH requires noindex, follow');
  if(sitemap.includes(policy.origin+p.path)!==policy.indexable(p))emit('error',p.path,'sitemap-state','Indexability and sitemap eligibility differ');
  if(p.state==='PRIVATE / UTILITY')continue; // Preserve legacy/auth/fragment behavior; never infer security from noindex.
  const titleNodes=nodes.filter(n=>n.tag==='title'&&n.parents.some(p=>p.tag==='head')&&!n.parents.some(p=>p.tag==='svg'));const title=titleNodes.length===1?text(titleNodes[0]):'';
  if(!title)report(p,'title','Expected exactly one nonempty title');
  const description=one('description');
  for(const [name,value,map] of [['title',title,titles],['description',description,descriptions]]){
   if(policy.indexable(p)&&value){const key=value.toLowerCase().replace(/\s+/g,' ').trim();if(map.has(key))report(p,'duplicate-'+name,'Same '+name+' as '+map.get(key));map.set(key,p.path);}
   if(p[name]&&value!==p[name])report(p,'registry-'+name,'HTML differs from registry/editorial source');
  }
  const canonical=nodes.filter(n=>n.tag==='link'&&n.a.rel?.toLowerCase().split(/\s+/).includes('canonical'));
  if(canonical.length!==1||canonical[0].a.href!==policy.origin+p.path)report(p,'canonical','Expected absolute self canonical without parameters');
  if(policy.indexable(p)&&canonicals.has(p.path))emit('error',p.path,'registry-duplicate','Duplicate canonical route');canonicals.add(p.path);
  const h1=nodes.filter(n=>n.tag==='h1');if(h1.length!==1||!text(h1[0]))report(p,'h1','Expected exactly one nonempty H1');
  let level=0;for(const n of nodes.filter(n=>/^h[1-6]$/.test(n.tag))){const next=+n.tag[1];if(!text(n))report(p,'empty-heading',n.tag+' is empty');if(next>level+1)report(p,'heading-order',n.tag+' skips a heading level',false);level=next;}
  const main=nodes.find(n=>n.tag==='main');if(!main||text(main).length<160)report(p,'crawl-content','Insufficient main content in initial HTML');
  if(main&&(Object.hasOwn(main.a,'hidden')||main.a['aria-hidden']==='true'))report(p,'hidden-content','Main content is explicitly hidden');
  const seenLanguages=new Set(nodes.filter(n=>n.a.lang).map(n=>n.a.lang));
  if((p.languages??[]).includes('en')&&!seenLanguages.has('en'))report(p,'language-content','No EN HTML spans; dictionary/dynamic translation requires review',false);
  if(nodes.find(n=>n.tag==='html')?.a.lang!=='ro')report(p,'language-default','Initial document language should match Romanian metadata');
  for(const n of nodes.filter(n=>n.tag==='img')){if(!Object.hasOwn(n.a,'alt'))report(p,'alt','Image missing ALT: '+n.a.src);else if(!n.a.alt&&!['presentation','none'].includes(n.a.role)&&n.a['aria-hidden']!=='true')report(p,'alt-review','Empty ALT: verify image is decorative ('+n.a.src+')',false);if(n.a['data-alt-ro']&&(!n.a['data-alt-en']||n.a.alt!==n.a['data-alt-ro']))report(p,'alt-language','Localized ALT attributes are incomplete/inconsistent');}
  for(const [key,value] of [['og:title',title],['og:description',description],['og:url',policy.origin+p.path],['og:site_name','CibeRO']])if(one(key,'property')!==value)report(p,'og-consistency',key+' differs from page metadata');
  one('og:type','property');const image=one('og:image','property');one('og:image:alt','property');
  for(const [key,value] of [['twitter:title',title],['twitter:description',description],['twitter:image',image]])if(one(key)!==value)report(p,'twitter-consistency',key+' differs from page metadata');
  one('twitter:card');
  try {const u=new URL(image);if(u.origin!==policy.origin)report(p,'og-image-remote','Remote OG dimensions/availability need verification',false);else {const file=decodeURIComponent(u.pathname.slice(1));if(!exists(file))report(p,'og-image','Missing '+file);else {const b=fs.readFileSync(path.join(base,file));if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))){if(String(b.readUInt32BE(16))!==one('og:image:width','property')||String(b.readUInt32BE(20))!==one('og:image:height','property'))report(p,'og-image-size','Declared dimensions differ from PNG bytes');}else if((b[0]===255&&b[1]===216)||b.toString('ascii',0,4)==='RIFF'||/<svg\b/.test(b.toString('utf8',0,1024)))report(p,'og-image-format','Non-PNG OG image requires manual dimension verification',false);else report(p,'og-image','Unrecognized or corrupt image bytes');}}}catch{report(p,'og-image','Invalid image URL');}
  let graph=[];for(const n of nodes.filter(n=>n.tag==='script'&&n.a.type==='application/ld+json')){try{const data=JSON.parse(n.raw);graph.push(...(data['@graph']??[data]));}catch{report(p,'json-ld','Invalid JSON-LD');}}
  if(!graph.length)report(p,'json-ld','Missing structured data');
  const org=graph.find(n=>n['@type']==='Organization');if(!org)report(p,'identity','Missing Organization definition');else for(const key of ['@id','name','url','legalName','taxID','sameAs'])if(JSON.stringify(org[key])!==JSON.stringify(referenceOrg[key]))report(p,'identity','Organization '+key+' differs from homepage');
  for(const node of graph)if(node['@type']==='WebPage'&&node.publisher&&node.publisher['@id']!==policy.origin+'/#organization')report(p,'schema-publisher','WebPage publisher must reference CibeRO');
  const website=graph.find(n=>n['@type']==='WebSite');if(!website||website.url!==policy.origin+'/'||website.name!=='CibeRO')report(p,'schema-website','Missing/inconsistent CibeRO WebSite');
  const web=graph.find(n=>n['@type']==='WebPage');if(!web||web.url!==policy.origin+p.path||web.name!==title||web.description!==description)report(p,'schema-page','WebPage differs from canonical/title/description');
  const localizations=nodes.find(n=>n.tag==='script'&&Object.hasOwn(n.a,'data-seo-locales'));
  if(p.translation){try{const locales=JSON.parse(localizations?.raw);if(locales.ro.title!==title||locales.ro.description!==description||locales.en.title!==p.translation.title||locales.en.description!==p.translation.description)report(p,'language-consistency','Localized metadata differs from approved registry/catalog');}catch{report(p,'language-consistency','Missing/invalid RO/EN metadata payload');}}
  if(p.kind==='editorial'&&!graph.some(n=>n['@type']==='Article'))report(p,'schema-article','Editorial page requires Article describing the real content');
  links.set(p.file,[]);
  for(const n of nodes.filter(n=>['a','img','script','link','source'].includes(n.tag))){
   const refs=n.tag==='a'?[n.a.href]:[n.a.src,n.a.href,...(n.a.srcset??'').split(',').map(s=>s.trim().split(/\s+/)[0])];
   for(const ref of refs.filter(Boolean)){let u;try{u=new URL(ref,policy.origin+p.path);}catch{report(p,'link-url','Invalid URL: '+ref);continue;}if(u.origin!==policy.origin)continue;
    let file=decodeURIComponent(u.pathname.slice(1));if(!file||file.endsWith('/'))file+='index.html';if(!exists(file)&&exists(file+'/index.html'))file+='/index.html';
    if(!exists(file)){report(p,'broken-link',ref);continue;}if(n.tag==='a')links.get(p.file).push(file);
    if(u.hash&&file.endsWith('.html')){const id=decodeURIComponent(u.hash.slice(1));const target=parse(read(file));if(!target.some(n=>n.a.id===id||n.a.name===id))report(p,'broken-fragment',ref);}
   }
  }
 }
 const eligible=pages.filter(policy.indexable), expected=eligible.map(p=>policy.origin+p.path).sort();
 if(JSON.stringify([...sitemap].sort())!==JSON.stringify(expected))emit('error','sitemap.xml','sitemap','Sitemap must contain exactly the eligible canonical URLs once');
 const reachable=new Set(['index.html']),queue=['index.html'];while(queue.length){for(const file of links.get(queue.shift())??[])if(!reachable.has(file)&&eligible.some(p=>p.file===file)){reachable.add(file);queue.push(file);}}
 for(const p of eligible)if(!reachable.has(p.file))emit('warning',p.path,'orphan','Not reachable through published HTML links from homepage');
 for(const p of eligible)for(const target of links.get(p.file)??[])if(registered.get(target)?.state==='PRE-LAUNCH')emit('warning',p.path,'prelaunch-link','Public link to PRE-LAUNCH page needs explicit editorial approval: '+target);
 // Reuse the existing language mapping rather than invent translations.
 const languageSource=read('site-language.js');const match=languageSource.match(/const pageInfo = (\{[\s\S]*?\n    \});/);
 const translations=match?vm.runInNewContext('('+match[1]+')',{}, {timeout:1000}):{};
 for(const p of eligible){if(p.path==='/program-sarbatori-bolt-food/')continue;const en=translations[p.path];if(!en?.[0]||!en?.[1])emit('warning',p.path,'language-metadata','Existing EN metadata is missing/incomplete; editorial translation review required');}
 return {errors,warnings,summary:{registered:pages.length,published:eligible.length,prelaunch:pages.filter(p=>p.state==='PRE-LAUNCH').length,utility:pages.filter(p=>p.state==='PRIVATE / UTILITY').length}};
}
function main(){const result=validate();for(const [severity,items] of [['error',result.errors],['warning',result.warnings]])for(const item of items)console.log(`${severity.toUpperCase()} ${item.page} [${item.code}] ${item.message}`);console.log(JSON.stringify({...result.summary,errors:result.errors.length,warnings:result.warnings.length}));if(process.argv.includes('--json'))fs.writeFileSync('seo-report.json',JSON.stringify(result,null,2));if(result.errors.length)process.exitCode=1;}
module.exports={validate,parse,text,crawlAllowed};if(require.main===module)main();
