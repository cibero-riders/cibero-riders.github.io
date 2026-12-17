const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../resurse/editorial.json');
const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'resurse/index.html');
let listing = fs.readFileSync(indexPath, 'utf8');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const bilingual = value => ['ro', 'en'].map(lang => '<span lang="' + lang + '">' + escape(value[lang]) + '</span>').join('');
const urlFor = article => '/resurse/' + article.slug + '/';
const readingMinutes = (article, lang) => Math.max(1, Math.ceil(article.content.map(block => block[lang]).join(' ').split(/\s+/u).length / 200));
const readingLabel = article => bilingual({ro: readingMinutes(article, 'ro') + ' min de lectură', en: readingMinutes(article, 'en') + ' min read'});
const shellHeader = listing.match(/  <header class="resources-header">[\s\S]*?<\/header>/)[0];
const head = listing.slice(0, listing.indexOf('</head>'));

for (const category of catalog.categories) {
  const cards = catalog.articles.filter(article => article.category === category.id).map(article =>
    '<article class="editorial-card"><p class="article-meta">' + bilingual(category.name) + '</p><h3><a href="' + urlFor(article) + '">' +
    bilingual(article.title) + '</a></h3><p>' + bilingual(article.description) + '</p><p class="article-meta">' + readingLabel(article) + '</p></article>'
  ).join('\n');
  const marker = '<!-- articles:' + category.id + ' -->';
  const end = '<!-- /articles:' + category.id + ' -->';
  if (!listing.includes(marker)) {
    const section = new RegExp('(<section class="resources-card" id="' + category.id + '">[\\s\\S]*?)(</section>)');
    listing = listing.replace(section, '$1' + marker + end + '$2');
  }
  const start = listing.indexOf(marker);
  const finish = listing.indexOf(end, start);
  listing = listing.slice(0, start) + marker + cards + listing.slice(finish);
}
fs.writeFileSync(indexPath, listing);

for (const article of catalog.articles) {
  const category = catalog.categories.find(item => item.id === article.category);
  if (!category || !/^[a-z0-9-]+$/.test(article.slug)) throw new Error('Invalid article category or slug');
  const url = 'https://cibero.delivery' + urlFor(article);
  const headings = article.content.filter(block => block.ro.startsWith('## '));
  const sectionId = index => 'section-' + index;
  const toc = headings.length >= 3 ? '<nav class="article-toc" aria-label="Cuprins / Contents"><h2>' + bilingual({ro:'În acest articol',en:'In this article'}) +
    '</h2><ol>' + headings.map((block, index) => '<li><a href="#' + sectionId(index) + '">' + bilingual({ro:block.ro.slice(3),en:block.en.slice(3)}) + '</a></li>').join('') + '</ol></nav>' : '';
  let headingIndex = 0;
  const body = article.content.map(block => {
    if (block.ro.startsWith('## ')) return '<h2 id="' + sectionId(headingIndex++) + '">' + bilingual({ro:block.ro.slice(3),en:block.en.slice(3)}) + '</h2>';
    if (block.ro.startsWith('**')) return '<p><strong>' + bilingual({ro:block.ro.slice(2,-2),en:block.en.slice(2,-2)}) + '</strong></p>';
    return '<p>' + bilingual(block) + '</p>';
  }).join('\n');
  const entity = {
    '@type':'Article', '@id':url + '#article', headline:article.title.ro, description:article.description.ro,
    mainEntityOfPage:{'@id':url}, inLanguage:'ro',
    author:{'@type':'Organization', name:article.author, '@id':'https://cibero.delivery/#organization'},
    publisher:{'@id':'https://cibero.delivery/#organization'}, articleSection:category.name.ro
  };
  let dates = '';
  if (article.status === 'published') {
    if (!article.datePublished) throw new Error('Official publication requires a real publication date');
    entity.datePublished = article.datePublished;
    dates = '<p class="article-meta">' + bilingual({ro:'Publicat',en:'Published'}) + ' <time datetime="' + escape(article.datePublished) + '">' + escape(article.datePublished) + '</time></p>';
    if (article.dateModified) {
      entity.dateModified = article.dateModified;
      dates += '<p class="article-meta">' + bilingual({ro:'Actualizat',en:'Updated'}) + ' <time datetime="' + escape(article.dateModified) + '">' + escape(article.dateModified) + '</time></p>';
    }
  }
  let image = '';
  if (article.image) {
    entity.image = new URL(article.image.src, 'https://cibero.delivery').href;
    image = '<figure><img src="' + escape(article.image.src) + '" width="' + article.image.width + '" height="' + article.image.height + '" alt="' + escape(article.image.alt.ro) + '"></figure>';
  }
  const breadcrumb = {'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:'CibeRO',item:'https://cibero.delivery/'},
    {'@type':'ListItem',position:2,name:'Resurse',item:'https://cibero.delivery/resurse/'},
    {'@type':'ListItem',position:3,name:article.title.ro,item:url}
  ]};
  const graph = {'@context':'https://schema.org','@graph':[entity,breadcrumb]};
  let articleHead = head.replace(/<title>.*?<\/title>/, '<title>' + escape(article.title.ro) + ' | CibeRO</title>')
    .replace(/(<meta name="description" content=")[^"]+/, '$1' + escape(article.description.ro))
    .replace('href="https://cibero.delivery/resurse/"', 'href="' + url + '"')
    .replace(/href="resources\.css[^"]*"/, 'href="/resurse/resources.css?v=2"');
  const metadata = {ro:{title:article.title.ro + ' | CibeRO',description:article.description.ro},en:{title:article.title.en + ' | CibeRO',description:article.description.en}};
  articleHead = articleHead.replace(/  <script>[\s\S]*?<\/script>/, '<script>\ndocument.addEventListener("cibero:language-change", event => {\n  const language = event.detail.language;\n  const metadata = ' + JSON.stringify(metadata) + ';\n  document.title = metadata[language].title;\n  document.querySelectorAll(\'meta[name="description"], meta[property="og:description"]\').forEach(tag => tag.content = metadata[language].description);\n  document.querySelector(\'meta[property="og:title"]\').content = metadata[language].title;\n  const script = document.querySelector(\'script[type="application/ld+json"]\');\n  const data = JSON.parse(script.textContent);\n  Object.assign(data["@graph"][0], {headline: ' + JSON.stringify(article.title) + '[language], description:metadata[language].description, inLanguage:language, articleSection:' + JSON.stringify(category.name) + '[language]});\n  script.textContent = JSON.stringify(data);\n});\n</script>');
  articleHead += '<meta property="og:type" content="article"><meta property="og:url" content="' + url + '"><meta property="og:title" content="' + escape(metadata.ro.title) + '"><meta property="og:description" content="' + escape(article.description.ro) + '">\n<script type="application/ld+json">' + JSON.stringify(graph) + '</script>\n';
  const related = (article.related || []).map(slug => {
    const match = catalog.articles.find(item => item.slug === slug);
    if (!match) throw new Error('Unknown related article');
    return {url:urlFor(match),label:match.title};
  });
  const links = items => items.map(item => '<li><a href="' + escape(item.url) + '">' + bilingual(item.label) + '</a></li>').join('');
  const references = (article.sources || []).length ? '<section><h2>' + bilingual({ro:'Surse și referințe',en:'Sources and references'}) + '</h2><ul>' + links(article.sources) + '</ul></section>' : '';
  const relatedHTML = related.length ? '<nav><h2>' + bilingual({ro:'Articole conexe',en:'Related articles'}) + '</h2><ul>' + links(related) + '</ul></nav>' : '';
  const articleLinks = article.links ?? [{url:'/',label:{ro:'Descoperă CibeRO',en:'Discover CibeRO'}}];
  const contextLinks = articleLinks.length ? '<nav class="article-links"><ul>' + links(articleLinks) + '</ul></nav>' : '';
  const subtitle = article.subtitle ? '<p class="article-subtitle">' + bilingual(article.subtitle) + '</p>' : '';
  const output = articleHead + '</head><body>\n' + shellHeader +
    '<main class="resources-main article-main"><a class="resources-back" href="/resurse/">' + bilingual({ro:'Înapoi la Resurse',en:'Back to Resources'}) +
    '</a><article><header class="resources-intro"><p class="article-meta">' + bilingual(category.name) + '</p><h1>' + bilingual(article.title) +
    '</h1>' + subtitle + '<p class="article-meta">' + escape(article.author) + ' · ' + readingLabel(article) + '</p>' + dates +
    '</header>' + image + toc + '<div class="article-body">' + body + references + relatedHTML + contextLinks + '</div></article></main></body></html>\n';
  const directory = path.join(root, urlFor(article));
  fs.mkdirSync(directory, {recursive:true});
  fs.writeFileSync(path.join(directory, 'index.html'), output);
}
console.log('Generated resources listing and ' + catalog.articles.length + ' article(s).');
