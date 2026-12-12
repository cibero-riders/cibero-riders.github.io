(() => {
  const guide = document.getElementById('support-guide');
  const form = guide.querySelector('form');
  const checkbox = form.elements.understood;
  const enter = form.querySelector('button');
  let acknowledged = false;

  function syncLanguage() {
    const language = document.documentElement.lang === 'en' ? 'en' : 'ro';
    guide.querySelectorAll('[data-guide-language]').forEach(element => {
      element.hidden = element.dataset.guideLanguage !== language;
    });
  }

  checkbox.addEventListener('change', () => { enter.disabled = !checkbox.checked; });
  guide.addEventListener('cancel', event => event.preventDefault());
  document.addEventListener('keydown', event => {
    if (guide.open && event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  guide.addEventListener('close', () => {
    if (!acknowledged && !guide.open) guide.showModal();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!checkbox.checked) return;
    acknowledged = true;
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
