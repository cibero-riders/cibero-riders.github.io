(() => {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const layer = document.createElement('div');
  layer.className = 'mouse-snow';
  layer.setAttribute('aria-hidden', 'true');
  const flakes = Array.from({ length: 18 }, () => {
    const flake = document.createElement('i');
    layer.append(flake);
    return flake;
  });
  document.body.append(layer);
  let last = 0;
  let next = 0;
  document.addEventListener('pointermove', (event) => {
    if (!enabled.matches || event.pointerType !== 'mouse' || document.hidden) return;
    const header = document.querySelector('.global-header');
    if (header && event.clientY <= header.getBoundingClientRect().bottom) return;
    const now = performance.now();
    if (now - last < 65) return;
    last = now;
    const index = next++ % flakes.length;
    const flake = flakes[index];
    flake.getAnimations().forEach(animation => animation.cancel());
    const x = event.clientX + (index % 3 - 1) * 10;
    const y = event.clientY + 10;
    const drift = (index % 2 ? 1 : -1) * (12 + index % 4 * 5);
    flake.animate([
      { transform: `translate3d(${x}px,${y}px,0) scale(.5)`, opacity: 0 },
      { opacity: .7, offset: .18 },
      { transform: `translate3d(${x + drift}px,${y + 65}px,0) scale(.85) rotate(65deg)`, opacity: 0 }
    ], { duration: 1100 + index % 3 * 150, easing: 'ease-out' });
  }, { passive: true });
  const clear = () => flakes.forEach(flake => flake.getAnimations().forEach(animation => animation.cancel()));
  enabled.addEventListener('change', clear);
  document.addEventListener('visibilitychange', clear);
})();
