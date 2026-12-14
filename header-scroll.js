(() => {
  const root = document.documentElement;
  const update = () => root.toggleAttribute('data-header-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('pageshow', update);
  update();
})();
