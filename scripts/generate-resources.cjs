const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../resurse/editorial.json');
const {pages,applyMetadata} = require('./seo.cjs');
const registry = pages();
const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'resurse/index.html');
let listing = fs.readFileSync(indexPath, 'utf8');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const bilingual = value => ['ro', 'en'].map(lang => '<span lang="' + lang + '">' + escape(value[lang]) + '</span>').join('');
const articleText = block => ['ro', 'en'].map(lang => {
  let text = escape(block[lang]).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  for (const link of block.inlineLinks || []) {
    if (!/^\/(?!\/)/.test(link.url)) throw new Error('Article links must be internal');
    text = text.replace(escape(link.text[lang]), '<a href="' + escape(link.url) + '">' + escape(link.text[lang]) + '</a>');
  }
  return '<span lang="' + lang + '">' + text + '</span>';
}).join('');
const urlFor = article => '/resurse/' + article.slug + '/';
const readingMinutes = (article, lang) => {
  const words = article.content.flatMap(block => {
    if (block.type === 'list') return block.items.map(item => item[lang]);
    if (block.type === 'table') return [...block.columns, ...block.rows.flat()].map(cell => cell[lang]);
    return block[lang] ?? block.caption?.[lang] ?? '';
  }).join(' ').match(/[\p{L}\p{N}]+/gu);
  return Math.max(1, Math.ceil((words?.length ?? 0) / 200));
};
const readingLabel = article => bilingual({ro: readingMinutes(article, 'ro') + ' min de lectură', en: readingMinutes(article, 'en') + ' min read'});
const shellHeader = listing.match(/  <header class="resources-header">[\s\S]*?<\/header>/)[0];
const head = listing.slice(0, listing.indexOf('</head>'));

function fillRegion(name, content) {
  const start = '<!-- editorial:' + name + ' -->';
  const end = '<!-- /editorial:' + name + ' -->';
  const from = listing.indexOf(start);
  const to = listing.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error('Missing editorial region: ' + name);
  listing = listing.slice(0, from + start.length) + '\n' + content + '\n        ' + listing.slice(to);
}

const icons = {
  all:'M4 5h16M4 12h16M4 19h16',
  ghiduri:'M12 6v14m0-14c-3-3-6-3-9-2v14c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2Z',
  oportunitati:'M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m-13 5h18m-11 0v2h4v-2 M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
  'activitate-independenta':'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4 6-2 6-6 2 2-6 6-2Z',
  antreprenoriat:'M12 22V12m0 3c-1-5-4-7-9-7 0 5 4 8 9 8m0-3c1-5 4-8 9-8 0 5-4 9-9 9',
  noutati:'M5 3h10l4 4v14H5zM14 3v5h5m-11 4h8m-8 4h8',
  analize:'M4 3v17h17M8 16v-4m5 4V8m5 8v-6',
  instrumente:'m14 7 3 3 4-4a6 6 0 0 1-7 8l-6 6a2 2 0 0 1-3-3l6-6a6 6 0 0 1 8-7Z'
};
const categoryById = new Map(catalog.categories.map(category => [category.id, category]));
const articleBySlug = new Map(catalog.articles.map(article => [article.slug, article]));
for (const article of catalog.articles) {
  if (!categoryById.has(article.category) || !/^[a-z0-9-]+$/.test(article.slug)) throw new Error('Invalid article category or slug');
}
const featured = articleBySlug.get(catalog.featured);
if (catalog.featured && !featured) throw new Error('Unknown featured article');

function categoryButton(category, count) {
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + escape(icons[category.id] ?? icons.all) + '"/></svg>';
  return '<button class="category-button" type="button" aria-controls="library-results" aria-pressed="' +
    (category.id === 'all') + '" data-category="' + escape(category.id) + '" disabled>' +
    icon + '<span class="category-name">' + bilingual(category.name) + '</span><span class="category-count">' + count + '</span></button>';
}
const all = {id:'all',name:{ro:'Toate articolele',en:'All articles'}};
fillRegion('categories', [
  categoryButton(all, catalog.articles.length),
  ...catalog.categories.map(category => categoryButton(category, catalog.articles.filter(article => article.category === category.id).length))
].join('\n        '));

function imageTag(image, lazy = false) {
  return '<img src="' + escape(image.src) + '" width="' + escape(image.width) + '" height="' + escape(image.height) +
    '" alt="' + escape(image.alt.ro) + '" data-alt-ro="' + escape(image.alt.ro) + '" data-alt-en="' + escape(image.alt.en) +
    '" decoding="async"' + (lazy ? ' loading="lazy"' : '') + '>';
}
function card(article, isFeatured = false) {
  const category = categoryById.get(article.category);
  const date = article.status === 'published' && article.datePublished
    ? ' · <time datetime="' + escape(article.datePublished) + '">' + escape(article.datePublished) + '</time>' : '';
  const image = article.image ? '<div class="editorial-media">' + imageTag(article.image, !isFeatured) + '</div>' : '';
  const link = '<a href="' + urlFor(article) + '">' + bilingual(article.title) + '</a>';
  const attributes = isFeatured ? '' : ' data-article-category="' + escape(category.id) + '" data-tags-ro="' +
    escape(article.tags?.ro?.join(' ') ?? '') + '" data-tags-en="' + escape(article.tags?.en?.join(' ') ?? '') + '"';
  const title = isFeatured ? '<h2>' + link + '</h2>' : '<h3>' + link + '</h3>';
  const lead = isFeatured ? '<p class="editorial-label" id="featured-title">' + bilingual({ro:'Articol recomandat',en:'Featured article'}) + '</p>' : '';
  const action = isFeatured ? '<a class="resources-action" href="' + urlFor(article) + '">' +
    bilingual({ro:'Citește articolul',en:'Read the article'}) + '<span aria-hidden="true"> →</span></a>' : '';
  return '<article class="' + (isFeatured ? 'featured-story' : 'library-card') + (image ? ' has-image' : '') + '"' + attributes +
    (isFeatured ? ' aria-labelledby="featured-title"' : '') + '>' + image + '<div class="editorial-card-copy">' + lead +
    '<p class="editorial-category">' + bilingual(category.name) + '</p>' + title +
    '<p class="editorial-description">' + bilingual(article.description) +
    '</p><p class="article-meta">' + readingLabel(article) + date + '</p>' + action + '</div></article>';
}
fillRegion('featured', featured ? card(featured, true) : '');
fillRegion('library', catalog.articles.map(article => card(article)).join('\n        '));
listing=applyMetadata(listing,registry.find(p=>p.path==='/resurse/'));
fs.writeFileSync(indexPath, listing);

for (const article of catalog.articles) {
  const category = categoryById.get(article.category);
  const url = 'https://cibero.delivery' + urlFor(article);
  const headings = article.content.filter(block => block.ro?.startsWith('## '));
  const sectionId = index => 'section-' + index;
  const toc = headings.length >= 3 ? '<nav class="article-toc" aria-label="Cuprins / Contents"><h2>' + bilingual({ro:'În acest articol',en:'In this article'}) +
    '</h2><ol>' + headings.map((block, index) => '<li><a href="#' + sectionId(index) + '">' + bilingual({ro:block.ro.slice(3).replace(/^\d+\.\s*/, ''),en:block.en.slice(3).replace(/^\d+\.\s*/, '')}) + '</a></li>').join('') + '</ol></nav>' : '';
  let headingIndex = 0;
  const body = article.content.map(block => {
    if (block.type === 'list') return '<ul>' + block.items.map(item => '<li>' + articleText(item) + '</li>').join('') + '</ul>';
    if (block.type === 'quote') return '<blockquote><p>' + bilingual(block) + '</p>' + (block.attribution ? '<cite>' + bilingual(block.attribution) + '</cite>' : '') + '</blockquote>';
    if (block.type === 'figure') {
      return '<figure>' + imageTag(block.image, true) +
        (block.caption ? '<figcaption>' + bilingual(block.caption) + '</figcaption>' : '') + '</figure>';
    }
    if (block.type === 'table') {
      const columns = block.columns.map(cell => '<th scope="col">' + bilingual(cell) + '</th>').join('');
      const rows = block.rows.map(row => '<tr>' + row.map((cell, index) => index === 0 ? '<th scope="row">' + bilingual(cell) + '</th>' : '<td>' + bilingual(cell) + '</td>').join('') + '</tr>').join('');
      return '<div class="article-table" role="region" aria-labelledby="' + escape(block.id) + '" tabindex="0"><table><caption id="' +
        escape(block.id) + '">' + bilingual(block.caption) + '</caption><thead><tr>' + columns + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    }
    if (block.ro.startsWith('## ')) return '<h2 id="' + sectionId(headingIndex++) + '">' + bilingual({ro:block.ro.slice(3),en:block.en.slice(3)}) + '</h2>';
    if (block.ro.startsWith('### ')) return '<h3>' + bilingual({ro:block.ro.slice(4),en:block.en.slice(4)}) + '</h3>';
    if (block.ro.startsWith('**')) return '<p><strong>' + bilingual({ro:block.ro.slice(2,-2),en:block.en.slice(2,-2)}) + '</strong></p>';
    return '<p>' + articleText(block) + '</p>';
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
    image = '<figure>' + imageTag(article.image) + '</figure>';
  }
  const breadcrumb = {'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:'CibeRO',item:'https://cibero.delivery/'},
    {'@type':'ListItem',position:2,name:'Resurse',item:'https://cibero.delivery/resurse/'},
    {'@type':'ListItem',position:3,name:article.title.ro,item:url}
  ]};
  const graph = {'@context':'https://schema.org','@graph':[entity,breadcrumb]};
  const metadata = {ro:{title:article.metaTitle?.ro ?? article.title.ro + ' | CibeRO',description:article.description.ro},en:{title:article.metaTitle?.en ?? article.title.en + ' | CibeRO',description:article.description.en}};
  let articleHead = head.replace(/<title>.*?<\/title>/, '<title>' + escape(metadata.ro.title) + '</title>')
    .replace(/(<meta name="description" content=")[^"]+/, '$1' + escape(article.description.ro))
    .replace('href="https://cibero.delivery/resurse/"', 'href="' + url + '"')
    .replace('href="resources.css', 'href="/resurse/resources.css');
  articleHead = articleHead.replace(/  <script>[\s\S]*?<\/script>/, '<script>\ndocument.addEventListener("cibero:language-change", event => {\n  const language = event.detail.language;\n  const metadata = ' + JSON.stringify(metadata) + ';\n  document.title = metadata[language].title;\n  document.querySelectorAll(\'meta[name="description"], meta[property="og:description"]\').forEach(tag => tag.content = metadata[language].description);\n  document.querySelector(\'meta[property="og:title"]\').content = metadata[language].title;\n  const script = document.querySelector(\'script[type="application/ld+json"]\');\n  const data = JSON.parse(script.textContent);\n  Object.assign(data["@graph"][0], {headline: ' + JSON.stringify(article.title) + '[language], description:metadata[language].description, inLanguage:language, articleSection:' + JSON.stringify(category.name) + '[language]});\n  script.textContent = JSON.stringify(data);\n  document.querySelectorAll(\'img[data-alt-en]\').forEach(image => {\n    image.alt = language === "en" ? image.dataset.altEn : image.dataset.altRo;\n  });\n});\n</script>');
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
    '<main class="resources-main article-main" data-i18n><a class="resources-back resources-text-link" href="/resurse/#biblioteca"><span aria-hidden="true">← </span>' +
    bilingual({ro:'Toate articolele',en:'All articles'}) +
    '</a><article><header class="resources-intro"><p class="editorial-category">' + bilingual(category.name) + '</p><h1>' + bilingual(article.title) +
    '</h1>' + subtitle + '<p class="article-meta">' + escape(article.author) + ' · ' + readingLabel(article) + '</p>' + dates +
    '</header>' + image + toc + '<div class="article-body">' + body + references + relatedHTML + contextLinks + '</div></article></main></body></html>\n';
  const directory = path.join(root, urlFor(article));
  fs.mkdirSync(directory, {recursive:true});
  fs.writeFileSync(path.join(directory, 'index.html'), applyMetadata(output,registry.find(p=>p.path===urlFor(article))));
}
console.log('Generated resources listing and ' + catalog.articles.length + ' article(s).');
