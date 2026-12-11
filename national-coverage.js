(() => {
  const header = document.querySelector('.global-header, .subfleet-header');
  if (!header) return;
  header.classList.add('winter-header');
  const snow = document.createElement('div');
  snow.className = 'header-snow';
  snow.setAttribute('aria-hidden', 'true');
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 24; index += 1) {
    const flake = document.createElement('i');
    flake.className = 'header-snowflake';
    flake.style.setProperty('--flake-x', `${(index * 37 + 11) % 100}%`);
    flake.style.setProperty('--flake-size', `${2 + index % 3}px`);
    flake.style.setProperty('--flake-drift', `${index % 2 ? 18 : -16}px`);
    flake.style.setProperty('--flake-duration', `${4.8 + (index % 5) * 0.6}s`);
    flake.style.setProperty('--flake-delay', `${-index * 0.63}s`);
    fragment.append(flake);
  }
  snow.append(fragment);
  document.body.append(snow);
  let scheduled = false;
  function positionSnow() {
    const bounds = header.getBoundingClientRect();
    snow.style.left = `${bounds.left}px`;
    snow.style.top = `${bounds.top}px`;
    snow.style.width = `${bounds.width}px`;
    snow.style.height = `${bounds.height + 48}px`;
    snow.style.setProperty('--snow-travel', `${bounds.height + 53}px`);
    snow.hidden = bounds.bottom <= 0;
    scheduled = false;
  }
  function schedulePosition() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(positionSnow);
  }
  new ResizeObserver(schedulePosition).observe(header);
  window.addEventListener('scroll', schedulePosition, { passive: true });
  window.addEventListener('resize', schedulePosition, { passive: true });
  positionSnow();
  const map = document.querySelector('[data-national-coverage]');
  const mapFrame = map?.closest('.map-frame');
  if (mapFrame) {
    mapFrame.classList.add('winter-map');
    const mapSnow = document.createElement('div');
    mapSnow.className = 'map-snow';
    mapSnow.setAttribute('aria-hidden', 'true');
    // Map particles keep their existing density, size, timing and brightness.
    for (let index = 0; index < 96; index += 1) {
      const seed = index % 80;
      const flake = document.createElement('i');
      flake.className = 'header-snowflake';
      flake.style.setProperty('--flake-x', ((index < 80 ? seed * 37 + 11 : index * 29 + 7) % 100) + '%');
      flake.style.setProperty('--flake-size', (2 + seed % 4) + 'px');
      flake.style.setProperty('--flake-drift', (seed % 2 ? 18 : -16) + 'px');
      flake.style.setProperty('--flake-duration', (4.8 + (seed % 5) * .6) + 's');
      flake.style.setProperty('--flake-delay', (-index * (index < 80 ? .73 : .91)) + 's');
      mapSnow.append(flake);
    }
    mapFrame.append(mapSnow);
    function sizeMapSnow() {
      mapSnow.style.setProperty('--snow-travel', `${mapFrame.clientHeight + 10}px`);
    }
    new ResizeObserver(sizeMapSnow).observe(mapFrame);
    sizeMapSnow();
  }
  const status = document.createElement('a');
  status.className = 'national-status';
  status.href = '/orase/';
  status.innerHTML = '<i aria-hidden="true"></i><span lang="ro">Activ în toată țara</span><span lang="en">Active nationwide</span>';
  const navigation = header.querySelector('nav');
  const mobileHeader = window.matchMedia('(max-width: 760px)');
  function placeStatus() {
    if (navigation && !mobileHeader.matches) navigation.prepend(status);
    else header.append(status);
  }
  mobileHeader.addEventListener('change', placeStatus);
  placeStatus();
  // Keep the Ci centered in the actual gap between YouTube and the status pill.
  const brand = header.querySelector('.brand-wordmark');
  const socials = header.querySelector('.header-socials');
  if (brand && socials && navigation) {
    let pending = false;
    const alignBrand = () => {
      pending = false;
      if (window.innerWidth < 1600 || getComputedStyle(socials).display === 'none') return;
      const headerBox = header.getBoundingClientRect();
      const socialBox = socials.getBoundingClientRect();
      const statusBox = status.getBoundingClientRect();
      if (statusBox.left > socialBox.right) {
        header.style.setProperty('--ci-header-center', `${(socialBox.right + statusBox.left) / 2 - headerBox.left}px`);
      }
    };
    const scheduleAlign = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(alignBrand);
    };
    new ResizeObserver(scheduleAlign).observe(header);
    new ResizeObserver(scheduleAlign).observe(socials);
    new ResizeObserver(scheduleAlign).observe(status);
    window.addEventListener('resize', scheduleAlign, { passive:true });
    new MutationObserver(scheduleAlign).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
    scheduleAlign();
  }
})();
