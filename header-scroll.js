(() => {
  const root = document.documentElement;
  const scroller = document.scrollingElement || root;
  let lastOpacity;
  function update() {
    const opacity = scroller.scrollTop > 0 ? '0.05' : '1';
    if (opacity === lastOpacity) return;
    root.style.setProperty('--cibero-header-opacity', opacity);
    lastOpacity = opacity;
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('pageshow', update);
  update();
})();
