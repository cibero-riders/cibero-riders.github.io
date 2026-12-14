(() => {
  const buttons = [...document.querySelectorAll('.design-preview-bar button[data-design]')];
  function select(button) {
    document.body.dataset.homeDesign = button.dataset.design;
    buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    const url = new URL(location.href);
    url.searchParams.set('stil', button.dataset.design);
    history.replaceState(null, '', url);
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button)));
  const requested = new URL(location.href).searchParams.get('stil');
  const match = buttons.find(button => button.dataset.design === requested);
  if (match) select(match);
})();
