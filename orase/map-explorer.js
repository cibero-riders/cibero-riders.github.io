(() => {
  const svg = document.querySelector('[data-national-coverage]');
  const viewport = document.querySelector('.map-viewport');
  const picker = document.querySelector('#map-city-picker');
  const selection = document.querySelector('#map-selection');
  if (!svg || !viewport || !picker || !selection) return;
  const cities = [...citiesForMap].sort((a,b) => a.name.localeCompare(b.name,'ro'));
  const markers = new Map([...svg.querySelectorAll('.city-marker')].map(marker => [marker.dataset.cityKey, marker]));
  // Connect nearby cities into one decorative network beneath the pins.
  const nodes = [...markers].map(([key, marker]) => {
    const position = marker.transform.baseVal.consolidate().matrix;
    return {key, x:position.e, y:position.f};
  });
  const network = document.createElementNS('http://www.w3.org/2000/svg','g');
  network.setAttribute('class','city-network');
  network.setAttribute('aria-hidden','true');
  const edges = new Set();
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  function connect(a,b) {
    const key = [a.key,b.key].sort().join('|');
    if (edges.has(key)) return;
    edges.add(key);
    const line = document.createElementNS('http://www.w3.org/2000/svg','line');
    Object.entries({x1:a.x,y1:a.y,x2:b.x,y2:b.y}).forEach(([name,value]) => line.setAttribute(name,value));
    line.dataset.from = a.key;
    line.dataset.to = b.key;
    network.append(line);
  }
  const connected = nodes.slice(0,1);
  const remaining = nodes.slice(1);
  while (remaining.length) {
    let best = {distance:Infinity};
    connected.forEach(a => remaining.forEach((b,index) => {
      const length = distance(a,b);
      if (length < best.distance) best = {a,b,index,distance:length};
    }));
    connect(best.a,best.b);
    connected.push(remaining.splice(best.index,1)[0]);
  }
  nodes.forEach(a => nodes.filter(b => b !== a).sort((b,c) => distance(a,b)-distance(a,c)).slice(0,2).forEach(b => connect(a,b)));
  svg.insertBefore(network,svg.querySelector('.city-layer'));
  const search = document.querySelector('#city-search-input');
  picker.closest('.map-city-picker').hidden = true;
  const searchBox = search.closest('.city-search');
  const results = document.createElement('div');
  results.id = 'city-search-results';
  results.className = 'city-search-results';
  results.setAttribute('role','listbox');
  results.hidden = true;
  searchBox.append(results);
  search.setAttribute('role','combobox');
  search.setAttribute('aria-autocomplete','list');
  search.setAttribute('aria-controls',results.id);
  search.setAttribute('aria-expanded','false');
  let highlighted = -1;
  let matchingCities = [];
  const closeResults = () => { results.hidden = true; search.setAttribute('aria-expanded','false'); search.removeAttribute('aria-activedescendant'); highlighted = -1; };
  const chooseCity = city => {
    search.value = city.name;
    search.dispatchEvent(new Event('input',{bubbles:true}));
    showSelection(city);
    centerCity(city);
    closeResults();
    search.blur();
  };
  function renderResults(matches) {
    matchingCities = matches;
    highlighted = -1;
    search.removeAttribute('aria-activedescendant');
    results.replaceChildren();
    matches.forEach((city,index) => {
      const option = document.createElement('div');
      option.id = `city-result-${index}`;
      option.setAttribute('role','option');
      option.setAttribute('aria-selected','false');
      option.textContent = city.name;
      option.addEventListener('pointerdown',event=>event.preventDefault());
      option.addEventListener('click',()=>chooseCity(city));
      results.append(option);
    });
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.textContent = english() ? 'No cities found' : 'Niciun oraș găsit';
      results.append(empty);
    }
    const open = document.activeElement === search;
    results.hidden = !open;
    search.setAttribute('aria-expanded',String(open));
  }
  const english = () => document.documentElement.lang === 'en';
  let selected = null;
  let zoom = 1;
  const mobile = matchMedia('(max-width:760px)');
  const frame = viewport.closest('.map-frame');
  function placeSelection() {
    if (mobile.matches) frame.append(selection);
    else frame.after(selection);
  }
  mobile.addEventListener('change',() => {
    placeSelection();
    if (!mobile.matches) {
      zoom = 1;
      viewport.scrollTo(0,0);
      applyZoom();
    }
  });
  placeSelection();
  function showSelection(city) {
    selected = city;
    selection.classList.add('has-city');
    picker.value = normalizeCity(city.name);
    markers.forEach((marker,key) => marker.classList.toggle('is-selected',key === picker.value));
    selection.innerHTML = `<strong>${city.name}</strong><p class="map-active-status">${english() ? "✅ Active" : "✅ Activ"}</p><button class="map-selection-close" type="button" aria-label="${english() ? 'Close city details' : 'Închide detaliile orașului'}">×</button>`;
    selection.querySelector('button').addEventListener('click',() => {
      selected = null;
      selection.classList.remove('has-city');
      markers.forEach(marker => marker.classList.remove('is-selected'));
      updateOptions();
    });
  }
  function centerCity(city) {
    if (!mobile.matches) return;
    const marker = markers.get(normalizeCity(city.name));
    if (!marker) return;
    const rect = marker.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();
    viewport.scrollTo({left:viewport.scrollLeft + rect.left + rect.width/2 - bounds.left - bounds.width/2, top:viewport.scrollTop + rect.top + rect.height/2 - bounds.top - bounds.height/2, behavior:'auto'});
  }
  function updateOptions() {
    const query = normalizeCity(search.value);
    network.querySelectorAll('line').forEach(line => {
      line.style.display = !query || (line.dataset.from.includes(query) && line.dataset.to.includes(query)) ? '' : 'none';
    });
    const matches = cities.filter(city => normalizeCity(city.name).includes(query));
    renderResults(matches);
    picker.replaceChildren(new Option(english() ? 'Choose a city…' : 'Alege un oraș…',''));
    matches.forEach(city => picker.add(new Option(city.name,normalizeCity(city.name))));
    if (selected) picker.value = normalizeCity(selected.name);
    if (query && matches.length === 1) { showSelection(matches[0]); centerCity(matches[0]); }
    if (!selected) selection.replaceChildren();
    const status = document.querySelector('#city-search-status');
    if (query) status.textContent = english() ? `${matches.length} cities found` : `${matches.length} ${matches.length === 1 ? 'oraș găsit' : 'orașe găsite'}`;
  }
  function applyZoom() {
    if (!mobile.matches) zoom = 1;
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
    marker.setAttribute('aria-label',`${city.name}: ${english() ? 'Active' : 'Activ'}`);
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
  search.addEventListener('focus',updateOptions);
  document.addEventListener('pointerdown',event=>{ if(!searchBox.contains(event.target)) closeResults(); });
  searchBox.addEventListener('focusout',event=>{ if(!searchBox.contains(event.relatedTarget)) closeResults(); });
  search.addEventListener('keydown',event => {
    if (event.key === 'Escape') { closeResults(); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if(results.hidden) updateOptions();
      if(!matchingCities.length) return;
      highlighted = (highlighted + (event.key === 'ArrowDown' ? 1 : -1) + matchingCities.length) % matchingCities.length;
      [...results.children].forEach((option,index)=>option.setAttribute('aria-selected',String(index === highlighted)));
      search.setAttribute('aria-activedescendant',`city-result-${highlighted}`);
      results.children[highlighted].scrollIntoView({block:'nearest'});
    }
    if (event.key === 'Enter' && matchingCities.length) { event.preventDefault(); chooseCity(matchingCities[Math.max(0,highlighted)]); }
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
  new MutationObserver(() => {
    cities.forEach(city => markers.get(normalizeCity(city.name))?.setAttribute('aria-label', `${city.name}: ${english() ? 'Active' : 'Activ'}`));
    updateOptions();
    if (selected) showSelection(selected);
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  updateOptions(); applyZoom();
})();
