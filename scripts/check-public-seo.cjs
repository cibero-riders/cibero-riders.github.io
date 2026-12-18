/* Read-only production checks. No crawler submissions or external configuration changes. */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {pages: allPages,indexable}=require('./seo.cjs');
const pages=allPages().filter(indexable);
const origin='https://cibero.delivery';
const results=[];
async function get(url,options={}) {
  const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(25000),...options});
  return response;
}
async function main(){
  for(let i=0;i<pages.length;i+=4)await Promise.all(pages.slice(i,i+4).map(async page=>{
    const r=await get(origin+page.path+'?seo-check=001');assert.equal(r.status,200,page.path);
    const html=await r.text();assert.ok(html.includes(`rel="canonical" href="${origin}${page.path}"`),page.path+' canonical');
    assert.ok(!/name="robots" content="noindex/.test(html),page.path+' indexability');
    assert.ok(html.includes('application/ld+json'),page.path+' JSON-LD');
    assert.ok(html.includes('cibero-social-preview-d-v1.png'),page.path+' approved OG');
    results.push({url:origin+page.path,status:r.status,canonical:true,indexable:true});
  }));
  for(const name of ['robots.txt','sitemap.xml']){const r=await get(origin+'/'+name);assert.equal(r.status,200,name);const content=await r.text();assert.ok(content.includes(name==='robots.txt'?'Sitemap: '+origin+'/sitemap.xml':'<loc>'+origin+'/</loc>'));results.push({file:name,status:r.status,type:r.headers.get('content-type')});}
  for(const ua of ['Googlebot','bingbot','OAI-SearchBot','PerplexityBot']){const r=await get(origin+'/',{headers:{'User-Agent':ua}});assert.equal(r.status,200,ua);const html=await r.text();assert.ok(html.includes('CibeRO – Rețea de curieri și flote'));assert.ok(html.includes('data-prerendered="true"'));results.push({crawler:ua,status:r.status,initialHTML:true});}
  for(const [url,target] of [['http://cibero.delivery/',origin+'/'],['https://www.cibero.delivery/',origin+'/'],['https://cibero-riders.github.io/',origin+'/'],[origin+'/subflote',origin+'/subflote/']]){const r=await get(url);assert.ok([301,308].includes(r.status),url);assert.equal(r.headers.get('location'),target);results.push({url,status:r.status,redirect:target});}
  const duplicate=await get(origin+'/index.html');assert.equal(duplicate.status,200);assert.ok((await duplicate.text()).includes(`rel="canonical" href="${origin}/"`));results.push({url:'/index.html',status:200,canonical:'/',limitation:'GitHub Pages does not expose per-path HTTP redirect configuration.'});
  const missing=await get(origin+'/seo-001-definitely-missing/');assert.equal(missing.status,404);results.push({url:'missing-page',status:404});
  for(const route of ['hub','subfleethub','onboarding','hub-calendar-preview']){const r=await get(origin+'/'+route+'/');assert.equal(r.status,200);assert.match(await r.text(),/name="robots" content="noindex/);results.push({route,noindex:true});}
  for(const [file,size] of [['cibero-favicon-96.png',96],['cibero-social-preview-d-v1.png',600]]){const r=await get(origin+'/assets/'+file);assert.equal(r.status,200);assert.ok(r.headers.get('content-type').includes('image/png'));const buffer=Buffer.from(await r.arrayBuffer());assert.equal(buffer.readUInt32BE(16),size);assert.equal(buffer.readUInt32BE(20),size);const local=fs.readFileSync(path.join(__dirname,'..','assets',file));assert.equal(crypto.createHash('sha256').update(buffer).digest('hex'),crypto.createHash('sha256').update(local).digest('hex'));results.push({image:file,width:size,height:size,bytes:buffer.length,identicalToRepository:true});}
  for(const suffix of ['/','/inscriere']){const r=await get('https://ciberomanager.com'+suffix);assert.equal(r.status,200);results.push({manager:suffix,status:200});}
  const out=process.env.SEO_REPORT_PATH||path.join(__dirname,'..','.codex-tmp','seo-public-after.json');
  fs.writeFileSync(out,JSON.stringify({checkedAt:new Date().toISOString(),results},null,2));
  console.log(`PASS ${results.length} production checks; report: ${out}`);
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
