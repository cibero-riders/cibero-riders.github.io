/* Shared policy and metadata for the existing static GitHub Pages site. */
const fs = require('node:fs');
const path = require('node:path');
const origin = 'https://cibero.delivery';
const root = path.resolve(__dirname, '..');
const read = (file, base = root) => fs.readFileSync(path.join(base, file), 'utf8');
const indexable = page => page.state === 'PUBLISHED' && page.search !== false;
function pages(base = root) {
  const entries = JSON.parse(read('scripts/seo-pages.json', base));
  const section = entries.find(p => p.path === '/resurse/');
  const catalog = JSON.parse(read('resurse/editorial.json', base));
  // Editorial status does not authorize launching the section.
  for (const article of catalog.articles) {
    const url = '/resurse/' + article.slug + '/';
    if (entries.some(p => p.path === url)) throw Error('Editorial route duplicates registry: ' + url);
    entries.push({path:url,file:url.slice(1)+'index.html',state:section.state,search:section.search,
      kind:'editorial',languages:['ro','en'],title:article.metaTitle?.ro ?? article.title.ro+' | CibeRO',
      description:article.description.ro,translation: {title:article.metaTitle?.en ?? article.title.en+' | CibeRO',description:article.description.en}});
  }
  return entries;
}
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function identity(base = root) {
  const source = read('index.html', base).match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  return JSON.parse(source[1])['@graph'].filter(n => ['Organization','WebSite'].includes(n['@type']));
}
function metadata(page, extraGraph = [], base = root) {
  if (!['PUBLISHED','PRE-LAUNCH','PRIVATE / UTILITY'].includes(page.state)) throw Error('Explicit publication state required');
  if (!page.title || !page.description || !/^\/(?:[a-z0-9-]+\/)*$/.test(page.path)) throw Error('Title, description and canonical path required');
  if(page.translation&&(!page.translation.title?.trim()||!page.translation.description?.trim()))throw Error('Approved nonempty EN title and description required');
  const url = origin + page.path;
  const robots = indexable(page) ? 'index, follow, max-image-preview:large' : page.state === 'PRE-LAUNCH' ? 'noindex, follow' : 'noindex, nofollow';
  const img = page.image ?? '/assets/cibero-social-preview-d-v1.png';
  const graph = [...extraGraph, ...identity(base)];
  if (!graph.some(n => n['@type'] === 'WebPage')) graph.push({'@type':'WebPage','@id':url+'#webpage',url,name:page.title,description:page.description,inLanguage:page.languages ?? ['ro'],publisher:{'@id':origin+'/#organization'}});
  const image = origin+img;
  const tags = [ ['name','robots',robots],['name','description',page.description],['property','og:title',page.title],['property','og:description',page.description],['property','og:url',url],['property','og:type',page.kind==='editorial'?'article':'website'],['property','og:site_name','CibeRO'],['property','og:image',image],['property','og:image:width',page.imageWidth ?? '600'],['property','og:image:height',page.imageHeight ?? '600'],['property','og:image:alt',page.imageAlt ?? 'Emblema CibeRO și siglele Bolt Food, Glovo și Wolt'],['name','twitter:card','summary_large_image'],['name','twitter:title',page.title],['name','twitter:description',page.description],['name','twitter:image',image] ];
  return '<title>'+escape(page.title)+'</title>\n<link rel="canonical" href="'+url+'">\n'+tags.map(([a,k,v])=>'<meta '+a+'="'+k+'" content="'+escape(v)+'">').join('\n')+'\n<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>\n'+(page.translation?'<script type="application/json" data-seo-locales>'+JSON.stringify({ro:{title:page.title,description:page.description},en:page.translation}).replaceAll('<','\\u003c')+'</script>\n':'');
}
function applyMetadata(html,page,base=root) {
  return html.replace(/<head>([\s\S]*?)<\/head>/i,(_,head)=>{
    const graph=[];
    for(const m of head.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)){
      const data=JSON.parse(m[1]);graph.push(...(data['@graph']??[data]));
    }
    const clean=head.replace(/<title>[\s\S]*?<\/title>|<link\b[^>]*rel="canonical"[^>]*>|<meta\b(?=[^>]*(?:name="(?:robots|description|twitter:[^"]+)"|property="og:[^"]+"))[^>]*>|<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi,'');
    return '<head>'+clean+metadata(page,graph.filter(n=>!['Organization','WebSite'].includes(n['@type'])).map(n=>n['@type']==='WebPage'?{...n,url:origin+page.path,name:page.title,description:page.description,inLanguage:page.languages??['ro']}:n),base)+'</head>';
  });
}
module.exports = {root,origin,read,pages,indexable,metadata,identity,applyMetadata};
