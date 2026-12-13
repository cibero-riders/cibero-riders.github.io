(() => {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let active, frame, point;
  const reset = () => {
    cancelAnimationFrame(frame);
    if (active) for (const name of ['--card-rx','--card-ry','--shine-x','--shine-y']) active.style.removeProperty(name);
    active = null; frame = null;
  };
  document.addEventListener('pointermove', event => {
    if (!enabled.matches) return;
    const card = event.target.closest('.detail-card, .day');
    if (card !== active) { reset(); active = card; }
    if (!active) return;
    point = {x:event.clientX,y:event.clientY};
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      if (!active?.isConnected) { reset(); return; }
      const box = active.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (point.x-box.left)/box.width));
      const y = Math.max(0, Math.min(1, (point.y-box.top)/box.height));
      active.style.setProperty('--card-rx', `${(y-.5)*-5}deg`);
      active.style.setProperty('--card-ry', `${(x-.5)*5}deg`);
      active.style.setProperty('--shine-x', `${x*100}%`);
      active.style.setProperty('--shine-y', `${y*100}%`);
    });
  }, {passive:true});
  document.addEventListener('pointerout', event => {
    if (active && !active.contains(event.relatedTarget)) reset();
  }, {passive:true});
  enabled.addEventListener('change', reset);
  window.addEventListener('blur', reset);
})();
