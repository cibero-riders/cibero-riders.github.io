(() => {
  const svg = document.querySelector('[data-national-coverage]');
  const viewport = document.querySelector('.map-viewport');
  const picker = document.querySelector('#map-city-picker');
  const selection = document.querySelector('#map-selection');
  if (!svg || !viewport || !picker || !selection) return;
  const cities = [...citiesForMap].sort((a,b) => a.name.localeCompare(b.name,'ro'));
  const markers = new Map([...svg.querySelectorAll('.city-marker')].map(marker => [marker.dataset.cityKey, marker]));
  const search = document.querySelector('#city-search-input');
  const english = () => document.documentElement.lang === 'en';
  let selected = null;
  let zoom = 1;
  const mobile = matchMedia('(max-width:760px)');
  const frame = viewport.closest('.map-frame');
  function placeSelection() {
    if (mobile.matches) frame.append(selection);
    else frame.after(selection);
  }
  mobile.addEventListener('change',placeSelection);
  placeSelection();
  const count = document.createElement('p');
  count.className = 'map-city-count';
  count.setAttribute('aria-live','polite');
  document.querySelector('.map-explorer-tools').before(count);
  function showSelection(city) {
    selected = city;
    selection.classList.add('has-city');
    picker.value = normalizeCity(city.name);
    markers.forEach((marker,key) => marker.classList.toggle('is-selected',key === picker.value));
    selection.innerHTML = `<strong>${city.name}</strong><div class="map-platforms">${city.platforms.map(platform => `<b class="platform-${platform === 'Bolt Food' ? 'bolt' : platform.toLowerCase()}">${platform}</b>`).join('')}</div><button class="map-selection-close" type="button" aria-label="${english() ? 'Close city details' : 'Închide detaliile orașului'}">×</button>`;
    selection.querySelector('button').addEventListener('click',() => {
      selected = null;
      selection.classList.remove('has-city');
      markers.forEach(marker => marker.classList.remove('is-selected'));
      updateOptions();
    });
  }
  function centerCity(city) {
    const marker = markers.get(normalizeCity(city.name));
    if (!marker) return;
    const rect = marker.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();
    viewport.scrollTo({left:viewport.scrollLeft + rect.left + rect.width/2 - bounds.left - bounds.width/2, top:viewport.scrollTop + rect.top + rect.height/2 - bounds.top - bounds.height/2, behavior:'auto'});
  }
  function updateOptions() {
    const query = normalizeCity(search.value);
    const matches = cities.filter(city => normalizeCity(city.name).includes(query));
    count.textContent = english()
      ? `${matches.length} of ${cities.length} locations shown · ${cities.filter(city => city.platforms.length === 3).length} with all 3 platforms`
      : `${matches.length} din ${cities.length} de localități afișate · ${cities.filter(city => city.platforms.length === 3).length} cu toate cele 3 platforme`;
    picker.replaceChildren(new Option(english() ? 'Choose a city…' : 'Alege un oraș…',''));
    matches.forEach(city => picker.add(new Option(city.name,normalizeCity(city.name))));
    if (selected) picker.value = normalizeCity(selected.name);
    if (query && matches.length === 1) { showSelection(matches[0]); centerCity(matches[0]); }
    if (!selected) selection.innerHTML = `<p>${english() ? 'Choose a city or tap a green pin to see the platforms.' : 'Alege un oraș sau apasă un pin verde pentru a vedea platformele.'}</p>`;
    const status = document.querySelector('#city-search-status');
    if (query) status.textContent = english() ? `${matches.length} cities found` : `${matches.length} ${matches.length === 1 ? 'oraș găsit' : 'orașe găsite'}`;
  }
  function applyZoom() {
    viewport.style.setProperty('--map-width',`${zoom*100}%`);
    document.querySelector('#map-zoom-out').disabled = zoom === 1;
    document.querySelector('#map-zoom-in').disabled = zoom === 3;
    mapTooltip?.classList.remove('visible');
    requestAnimationFrame(() => {
      if (selected) centerCity(selected);
      else viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth)/2;
    });
  }
  cities.forEach(city => {
    const marker = markers.get(normalizeCity(city.name));
    if (!marker) return;
    marker.setAttribute('role','button');
    marker.setAttribute('aria-label',`${city.name}: ${city.platforms.join(', ')}`);
    marker.addEventListener('click',() => showSelection(city));
    marker.addEventListener('focus',() => showSelection(city));
    marker.addEventListener('keydown',event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showSelection(city); }
    });
  });
  picker.addEventListener('change',() => {
    const city = cities.find(city => normalizeCity(city.name) === picker.value);
    if (!city) return;
    showSelection(city); centerCity(city);
  });
  search.addEventListener('input',updateOptions);
  search.addEventListener('keydown',event => {
    if (event.key === 'Escape') updateOptions();
    if (event.key === 'Enter' && picker.options.length === 2) { picker.selectedIndex = 1; picker.dispatchEvent(new Event('change')); }
  });
  document.querySelector('#city-search-clear').addEventListener('click',updateOptions);
  document.querySelector('#map-zoom-in').addEventListener('click',() => { zoom = Math.min(3,zoom+.5); applyZoom(); });
  document.querySelector('#map-zoom-out').addEventListener('click',() => { zoom = Math.max(1,zoom-.5); applyZoom(); });
  document.querySelector('#map-zoom-reset').addEventListener('click',() => {
    search.value = '';
    selected = null;
    selection.classList.remove('has-city');
    markers.forEach(marker => marker.classList.remove('is-selected'));
    search.dispatchEvent(new Event('input',{bubbles:true}));
    zoom = 1;
    applyZoom();
    viewport.scrollTop = 0;
  });
  viewport.addEventListener('scroll',() => mapTooltip?.classList.remove('visible'),{passive:true});
  new MutationObserver(() => { updateOptions(); if (selected) showSelection(selected); }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  updateOptions(); applyZoom();
})();
