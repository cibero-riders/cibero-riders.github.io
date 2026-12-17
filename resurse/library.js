(() => {
  const input = document.querySelector('[data-library-search]');
  const filters = [...document.querySelectorAll('[data-category]')];
  const cards = [...document.querySelectorAll('.library-card')];
  const images = [...document.querySelectorAll('img[data-alt-en]')];
  const empty = document.querySelector('[data-library-empty]');
  const status = document.querySelector('[data-library-status]');
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
  const searchText = cards.map(card => ({
    card,
    category: card.dataset.articleCategory,
    ro: normalize([...card.querySelectorAll('h3 [lang="ro"], .editorial-description [lang="ro"]')].map(node => node.textContent).join(' ') + ' ' + card.dataset.tagsRo),
    en: normalize([...card.querySelectorAll('h3 [lang="en"], .editorial-description [lang="en"]')].map(node => node.textContent).join(' ') + ' ' + card.dataset.tagsEn)
  }));
  let category = 'all';

  function filterArticles() {
    const language = document.documentElement.lang === 'en' ? 'en' : 'ro';
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const article of searchText) {
      const matches = (category === 'all' || article.category === category) &&
        terms.every(term => article[language].includes(term));
      article.card.hidden = !matches;
      if (matches) visible++;
    }
    empty.hidden = visible !== 0;
    status.textContent = language === 'en'
      ? (visible === 1 ? '1 article' : visible + ' articles')
      : (visible === 1 ? '1 articol' : visible + ' articole');
    images.forEach(image => {
      image.alt = language === 'en' ? image.dataset.altEn : image.dataset.altRo;
    });
  }

  for (const button of filters) {
    button.disabled = false;
    button.addEventListener('click', () => {
      category = button.dataset.category;
      for (const filter of filters) filter.setAttribute('aria-pressed', String(filter === button));
      filterArticles();
    });
  }
  input.closest('[data-search-control]').hidden = false;
  input.addEventListener('input', filterArticles);
  document.addEventListener('cibero:language-change', filterArticles);
  filterArticles();
})();
