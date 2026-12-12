(() => {
  const guide = document.getElementById('support-guide');
  const form = guide.querySelector('form');
  const checkbox = form.elements.understood;
  const enter = form.querySelector('button');

  function syncLanguage() {
    const language = document.documentElement.lang === 'en' ? 'en' : 'ro';
    guide.querySelectorAll('[data-guide-language]').forEach(element => {
      element.hidden = element.dataset.guideLanguage !== language;
    });
  }

  checkbox.addEventListener('change', () => { enter.disabled = !checkbox.checked; });
  guide.addEventListener('cancel', event => event.preventDefault());
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!checkbox.checked) return;
    guide.close();
    const destination = [...document.querySelectorAll('dialog[open]')].at(-1);
    (destination?.querySelector('button') || document.querySelector('.hub-action'))?.focus({ preventScroll: true });
  });

  syncLanguage();
  new MutationObserver(syncLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  form.reset();
  enter.disabled = true;
  guide.showModal();
})();
