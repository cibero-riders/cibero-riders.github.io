/* Publish the tracked static site, as legacy .nojekyll Pages did, not Next.js output. */
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {validate}=require('./seo-guard.cjs');
const {root}=require('./seo.cjs');
const result=validate();if(result.errors.length)throw Error('SEO guard failed: artifact upload is forbidden');
const output=path.join(root,'_site');
if(fs.existsSync(output))throw Error('_site already exists; use a clean checkout for artifact preparation');
const files=cp.execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
for(const file of files){
 if(file.startsWith('.github/')||file.startsWith('.git/')||file.startsWith('.codex')||file.startsWith('.env'))continue;
 const source=path.join(root,file),target=path.join(output,file);
 if(fs.lstatSync(source).isSymbolicLink())throw Error('Symlinks require explicit Pages compatibility review: '+file);
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);
}
for(const file of ['index.html','CNAME','.nojekyll','sitemap.xml','robots.txt','hub/index.html','subfleethub/index.html','resurse/index.html']){
 if(!fs.existsSync(path.join(output,file)))throw Error('Missing required existing Pages file: '+file);
}
console.log('Prepared tracked static site after SEO guard; original URLs, Hub and PRE-LAUNCH files preserved.');
