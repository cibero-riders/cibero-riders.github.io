(() => {
  const dropdown = document.querySelector('.courier-nav');
  if (!dropdown) return;

  const summary = dropdown.querySelector('summary');

  document.addEventListener('click', event => {
    if (!dropdown.contains(event.target) || event.target.closest('.courier-nav-panel a')) {
      dropdown.open = false;
    }
  });

  dropdown.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !dropdown.open) return;
    event.preventDefault();
    dropdown.open = false;
    summary.focus();
  });
})();
