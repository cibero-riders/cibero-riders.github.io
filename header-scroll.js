(() => {
  const root = document.documentElement;
  const scroller = document.scrollingElement || root;
  let frame = 0;
  let lastOpacity;
  function update() {
    frame = 0;
    const distance = scroller.scrollHeight - scroller.clientHeight;
    const progress = distance > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / distance)) : 0;
    const opacity = (1 - 0.95 * progress).toFixed(3);
    if (opacity === lastOpacity) return;
    root.style.setProperty('--cibero-header-opacity', opacity);
    lastOpacity = opacity;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
})();
