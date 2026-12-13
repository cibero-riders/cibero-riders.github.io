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
  if (header.matches('.standard-public-header, [data-compact-coverage]')) {
    status.innerHTML = `
      <svg class="coverage-signal" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M3.3 12.7a6.65 6.65 0 0 1 0-9.4m9.4 0a6.65 6.65 0 0 1 0 9.4M5.2 10.8a3.95 3.95 0 0 1 0-5.6m5.6 0a3.95 3.95 0 0 1 0 5.6" />
        <circle cx="8" cy="8" r="1.7" />
      </svg>
      <span lang="ro">Național</span><span lang="en">Nationwide</span>`;
  } else {
    status.innerHTML = '<i aria-hidden="true"></i><span lang="ro">Activ în toată țara</span><span lang="en">Active nationwide</span>';
  }
  if (location.pathname === status.pathname) status.setAttribute('aria-current', 'page');
  const navigation = header.querySelector('nav');
  const brand = header.querySelector('.brand-wordmark');
  const socials = header.querySelector('.header-socials');
  const wideHeader = window.matchMedia('(min-width: 1200px)');
  let cluster = null;
  if (brand && socials && navigation) {
    cluster = document.createElement('div');
    cluster.className = 'header-brand-cluster';
    header.prepend(cluster);
    cluster.append(socials, brand);
  }
  function placeStatus() {
    if (cluster && wideHeader.matches) cluster.append(status);
    else if (navigation) navigation.prepend(status);
    else header.append(status);
  }
  wideHeader.addEventListener('change', placeStatus);
  placeStatus();
})();
