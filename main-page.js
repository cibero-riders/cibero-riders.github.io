const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");
const touchQuery = window.matchMedia("(hover: none), (pointer: coarse), (max-width: 760px)");
const benefitEntries = document.querySelectorAll(".benefit-entry");

menuToggle?.addEventListener("click", event => {
  const isOpen = navigation.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});

navigation?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

function configureBenefitInteraction() {
  benefitEntries.forEach(entry => {
    entry.classList.remove("is-open");
    if (touchQuery.matches) {
      entry.setAttribute("role", "button");
      entry.setAttribute("tabindex", "0");
      entry.setAttribute("aria-expanded", "false");
    } else {
      entry.removeAttribute("role");
      entry.removeAttribute("tabindex");
      entry.removeAttribute("aria-expanded");
    }
  });
}

function toggleBenefit(entry) {
  if (!touchQuery.matches) return;
  const shouldOpen = !entry.classList.contains("is-open");
  benefitEntries.forEach(item => {
    item.classList.remove("is-open");
    item.setAttribute("aria-expanded", "false");
  });
  entry.classList.toggle("is-open", shouldOpen);
  entry.setAttribute("aria-expanded", String(shouldOpen));
}

benefitEntries.forEach(entry => {
  entry.addEventListener("click", () => toggleBenefit(entry));
  entry.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleBenefit(entry);
    }
  });
});

touchQuery.addEventListener?.("change", configureBenefitInteraction);
configureBenefitInteraction();

const offerTabs = [...document.querySelectorAll("[data-offer-tab]")];
const offerPanels = [...document.querySelectorAll("[data-offer-panel]")];

function selectOffer(tab, moveFocus = false) {
  if (!tab) return;
  const selectedOffer = tab.dataset.offerTab;
  offerTabs.forEach(item => {
    const active = item === tab;
    item.classList.toggle("active", active);
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
  });
  offerPanels.forEach(panel => {
    const active = panel.dataset.offerPanel === selectedOffer;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  const tabsScroller = tab.closest(".offer-tabs");
  if (tabsScroller && tabsScroller.scrollWidth > tabsScroller.clientWidth + 1) {
    const scrollerRect = tabsScroller.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const tabCenter = tabRect.left - scrollerRect.left + tabsScroller.scrollLeft + tabRect.width / 2;
    tabsScroller.scrollTo({ left: tabCenter - tabsScroller.clientWidth / 2, behavior: "auto" });
  }
  if (moveFocus) tab.focus({ preventScroll: true });
}

offerTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectOffer(tab));
  tab.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + offerTabs.length) % offerTabs.length;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % offerTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = offerTabs.length - 1;
    selectOffer(offerTabs[nextIndex], true);
  });
});

document.querySelectorAll(".video-frame[data-youtube-id]").forEach(frame => {
  const poster = frame.querySelector(".video-poster");
  const thumbnail = poster?.querySelector("img[data-thumbnail-fallback]");
  if (thumbnail) {
    const useFallback = () => {
      const fallback = thumbnail.dataset.thumbnailFallback;
      if (!fallback) return;
      delete thumbnail.dataset.thumbnailFallback;
      thumbnail.src = fallback;
    };
    thumbnail.addEventListener("error", useFallback, { once: true });
    thumbnail.addEventListener("load", () => {
      if (thumbnail.naturalWidth < 300) useFallback();
    }, { once: true });
    if (thumbnail.complete && thumbnail.naturalWidth < 300) useFallback();
  }
  poster?.addEventListener("click", () => {
    const videoId = frame.dataset.youtubeId;
    if (!videoId) return;

    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&playsinline=1&rel=0`;
    iframe.title = frame.dataset.videoTitle || "Videoclip de prezentare CibeRO";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
    iframe.focus();
  }, { once: true });
});

const activeCities = [
  ["Alba Iulia", "AI"], ["Arad", "AR"], ["Bacău", "BC"], ["Baia Mare", "BM"],
  ["Bârlad", "BL"], ["Bistrița", "BN"], ["Botoșani", "BT"], ["Brăila", "BR"],
  ["Brașov", "BV"], ["București", "B"], ["Buzău", "BZ"], ["Călărași", "CL"],
  ["Cluj-Napoca", "CJ"], ["Constanța", "CT"], ["Craiova", "CV"], ["Deva", "DV"],
  ["Drobeta-Turnu Severin", "DT"], ["Focșani", "FC"], ["Galați", "GL"], ["Giurgiu", "GR"],
  ["Hunedoara", "HD"], ["Iași", "IS"], ["Lugoj", "LG"], ["Mediaș", "MD"],
  ["Miercurea-Ciuc", "MC"], ["Onești", "ON"], ["Oradea", "OR"], ["Piatra Neamț", "PN"],
  ["Pitești", "PT"], ["Ploiești", "PL"], ["Râmnicu Vâlcea", "RV"], ["Reșița", "RS"],
  ["Roman", "RM"], ["Satu Mare", "SM"], ["Sfântu Gheorghe", "SG"], ["Sibiu", "SB"],
  ["Sighișoara", "SH"], ["Slatina", "SL"], ["Slobozia", "SZ"], ["Suceava", "SV"],
  ["Târgoviște", "TG"], ["Târgu Jiu", "TJ"], ["Târgu Mureș", "MS"], ["Tecuci", "TC"],
  ["Timișoara", "TM"], ["Tulcea", "TL"], ["Turda", "TD"], ["Valea Prahovei", "VP"],
  ["Vaslui", "VS"], ["Zalău", "ZL"]
];

const normalizeCity = value => value
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]/g, "")
  .replace(/^municipiul/, "");

const activeCityByKey = new Map(activeCities.map(([name, code]) => [normalizeCity(name), { name, code }]));
const coverage = window.CIBERO_PLATFORM_COVERAGE;
const platformCities = new Map();
Object.entries(coverage?.cities || {}).forEach(([platform, names]) => {
  names.forEach(name => {
    const key = normalizeCity(name);
    if (!platformCities.has(key)) platformCities.set(key, { name, platforms: [] });
    platformCities.get(key).platforms.push(platform);
  });
});
const mapData = window.CIBERO_MAP_DATA || { boundary: [], cities: [] };
const mapCityOverrides = [
  { name: "Valea Prahovei", code: "VP", county: "PH", lng: 25.56, lat: 45.29 },
  ...(coverage ? [
    { name: "Mamaia", code: "CT", county: "CT", lng: 28.622, lat: 44.245 },
    { name: "Corbeanca", code: "IF", county: "IF", lng: 26.045, lat: 44.602 }
  ] : [])
];
const counties = window.CIBERO_COUNTIES || [];
const mapSvg = document.querySelector("#romania-map");
const nationalCoverage = mapSvg?.hasAttribute("data-national-coverage");
const mapFrame = document.querySelector(".map-frame");
const mapTooltip = document.querySelector("#map-tooltip");
const mapActiveCount = document.querySelector("#map-active-count");
const citySearchInput = document.querySelector("#city-search-input");
const citySearchClear = document.querySelector("#city-search-clear");
const citySearchStatus = document.querySelector("#city-search-status");
const svgNs = "http://www.w3.org/2000/svg";

const citiesForMap = mapData.cities
  .map(([rawName, county, lng, lat]) => {
    const active = activeCityByKey.get(normalizeCity(rawName));
    const listed = platformCities.get(normalizeCity(rawName));
    if (coverage) return listed ? { ...listed, code: active?.code || county, county, lng, lat } : null;
    return active ? { ...active, county, lng, lat } : null;
  })
  .filter(Boolean)
  .concat(mapCityOverrides.filter(city => !coverage || platformCities.has(normalizeCity(city.name))).map(city => ({ ...city, ...(platformCities.get(normalizeCity(city.name)) || {}) })));

if (mapActiveCount) mapActiveCount.textContent = nationalCoverage ? "România" : String(citiesForMap.length);

function svgElement(tag, attributes = {}) {
  const element = document.createElementNS(svgNs, tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function flattenCoordinatePairs(value, output = []) {
  if (!Array.isArray(value)) return output;
  if (typeof value[0] === "number" && typeof value[1] === "number") {
    output.push(value);
    return output;
  }
  value.forEach(item => flattenCoordinatePairs(item, output));
  return output;
}

function geometryPath(county, project) {
  const polygons = county.type === "MultiPolygon" ? county.coordinates : [county.coordinates];
  return polygons.map(polygon => polygon.map(ring => ring.map((point, index) => {
    const [x, y] = project(point);
    return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z").join(" ")).join(" ");
}

function allocateMarkerPositions(cities, project) {
  const placed = [];
  const candidates = [
    [0, 0], [0, -27], [28, 0], [-28, 0], [0, 27], [25, -24], [-25, -24],
    [25, 24], [-25, 24], [0, -54], [52, 0], [-52, 0], [0, 54], [48, -42],
    [-48, -42], [48, 42], [-48, 42], [75, 0], [-75, 0]
  ];

  return cities.map(city => {
    const [anchorX, anchorY] = project([city.lng, city.lat]);
    const [dx, dy] = candidates.find(([candidateX, candidateY]) => placed.every(item => (
      Math.abs(anchorX + candidateX - item.x) > 52 || Math.abs(anchorY + candidateY - item.y) > 31
    ))) || [0, 0];
    const marker = { city, anchorX, anchorY, dx, dy, x: anchorX + dx, y: anchorY + dy };
    placed.push({ x: marker.x, y: marker.y });
    return marker;
  });
}

function showMapTooltip(city, x, y) {
  if (!mapTooltip || !mapSvg || !mapFrame) return;
  const svgRect = mapSvg.getBoundingClientRect();
  const frameRect = mapFrame.getBoundingClientRect();
  const english = document.documentElement.lang === 'en';
  mapTooltip.innerHTML = `<strong>${city.name}</strong><span>${english ? 'Listed platforms' : 'Platforme disponibile'}</span><div class="map-platforms">${(city.platforms || []).map(platform => `<b class="platform-${platform === 'Bolt Food' ? 'bolt' : platform.toLowerCase()}">${platform}</b>`).join('')}</div>`;
  mapTooltip.classList.add("visible");
  const rawLeft = svgRect.left - frameRect.left + (x / 1000) * svgRect.width;
  const halfTooltip = mapTooltip.offsetWidth / 2;
  const safeLeft = Math.min(frameRect.width - halfTooltip - 10, Math.max(halfTooltip + 10, rawLeft));
  mapTooltip.style.left = `${safeLeft}px`;
  mapTooltip.style.top = `${svgRect.top - frameRect.top + (y / 620) * svgRect.height}px`;
}

function renderActiveCitiesMap() {
  if (!mapSvg || !mapData.boundary.length || !counties.length) return;

  const width = 1000;
  const height = 620;
  const padX = 62;
  const padY = 55;
  const coordinates = counties.flatMap(county => flattenCoordinatePairs(county.coordinates));
  const longitudes = coordinates.map(point => point[0]);
  const latitudes = coordinates.map(point => point[1]);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const project = ([lng, lat]) => [
    padX + ((lng - minLng) / (maxLng - minLng)) * (width - padX * 2),
    padY + ((maxLat - lat) / (maxLat - minLat)) * (height - padY * 2)
  ];

  const defs = svgElement("defs");
  defs.innerHTML = `<filter id="map-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#050208" flood-opacity=".72" /></filter>`;
  mapSvg.append(defs);

  const outlinePath = mapData.boundary.map((point, index) => {
    const [x, y] = project(point);
    return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z";

  mapSvg.append(svgElement("path", { d: outlinePath, class: "country-shadow", filter: "url(#map-shadow)" }));
  mapSvg.append(svgElement("path", { d: outlinePath, class: "country-base" }));

  const countyLayer = svgElement("g", { class: "county-layer" });
  counties.forEach((county, index) => {
    const region = svgElement("path", { d: geometryPath(county, project), class: `county-shape county-tone-${index % 5}` });
    const title = svgElement("title");
    title.textContent = `Județul ${county.name}`;
    region.append(title);
    countyLayer.append(region);
  });
  mapSvg.append(countyLayer);
  mapSvg.append(svgElement("path", { d: outlinePath, class: "country-outline" }));

  const markerLayer = svgElement("g", { class: "city-layer" });
  allocateMarkerPositions(citiesForMap, project).forEach(({ city, anchorX, anchorY, dx, dy, x, y }) => {
    const marker = svgElement("g", {
      class: "city-marker",
      transform: `translate(${anchorX.toFixed(2)} ${anchorY.toFixed(2)})`,
      "data-city-key": normalizeCity(city.name),
      tabindex: "0",
      role: "img",
      "aria-label": `${city.code}, ${city.name}: flota CibeRO este activă`
    });

    const badge = svgElement("g", { class: "marker-badge", transform: nationalCoverage ? "translate(0 0)" : `translate(${dx} ${dy})` });
    badge.append(svgElement("circle", { class: "marker-mobile-hit", cx: "0", cy: "0", r: "34" }));
    badge.append(svgElement("circle", { class: "marker-mobile-dot", cx: "0", cy: "0", r: "17" }));
    if (nationalCoverage) badge.append(svgElement("path", { class: "marker-snowcap", d: "M-4 -1 Q-3 -6 0 -5 Q4 -5 5 -1 Q2 -2 0 -1 Q-2 -2 -4 -1Z" }));
    const visual = svgElement("g", { class: "marker-visual" });
    visual.append(svgElement("rect", { x: "-27", y: "-15", width: "54", height: "30", rx: "11" }));
    visual.append(svgElement("circle", { class: "marker-status", cx: "-14", cy: "0", r: "7" }));
    const check = svgElement("text", { class: "marker-check", x: "-14", y: ".5", "text-anchor": "middle", "dominant-baseline": "middle" });
    check.textContent = "✓";
    visual.append(check);
    const code = svgElement("text", { class: "marker-code", x: "7", y: ".5", "text-anchor": "middle", "dominant-baseline": "middle" });
    code.textContent = city.code;
    visual.append(code);
    badge.append(visual);
    marker.append(badge);

    const tooltipX = nationalCoverage ? anchorX : x;
    const tooltipY = nationalCoverage ? anchorY : y;
    marker.addEventListener("mouseenter", () => showMapTooltip(city, tooltipX, tooltipY));
    marker.addEventListener("focus", () => showMapTooltip(city, tooltipX, tooltipY));
    marker.addEventListener("click", () => showMapTooltip(city, tooltipX, tooltipY));
    markerLayer.append(marker);
  });
  mapSvg.append(markerLayer);
}

renderActiveCitiesMap();

mapSvg?.addEventListener("mouseleave", () => mapTooltip?.classList.remove("visible"));
window.addEventListener("resize", () => mapTooltip?.classList.remove("visible"), { passive: true });

function filterCitiesOnMap() {
  const query = normalizeCity(citySearchInput?.value.trim() || "");
  let visibleCount = 0;
  let soleMatch = null;

  document.querySelectorAll(".city-marker").forEach(marker => {
    const matches = !query || marker.dataset.cityKey.includes(query);
    marker.style.display = matches ? "" : "none";
    marker.classList.remove("is-filtered-match");
    if (matches) {
      visibleCount += 1;
      soleMatch = marker;
    }
  });

  if (query && visibleCount === 1 && soleMatch) soleMatch.classList.add("is-filtered-match");

  if (citySearchClear) citySearchClear.hidden = !query;
  if (citySearchStatus) {
    citySearchStatus.hidden = !query;
    citySearchStatus.textContent = query
      ? `${visibleCount} ${visibleCount === 1 ? "oraș găsit" : "orașe găsite"}`
      : "";
  }
  mapTooltip?.classList.remove("visible");

  if (!query) {
    mapFrame?.scrollTo({ left: 0, behavior: "smooth" });
  } else if (visibleCount === 1 && soleMatch && mapFrame) {
    requestAnimationFrame(() => {
      const markerRect = soleMatch.getBoundingClientRect();
      const frameRect = mapFrame.getBoundingClientRect();
      const markerCenterInFrame = mapFrame.scrollLeft + markerRect.left - frameRect.left + markerRect.width / 2;
      mapFrame.scrollTo({ left: Math.max(0, markerCenterInFrame - frameRect.width / 2), behavior: "smooth" });
    });
  }
}

citySearchInput?.addEventListener("input", filterCitiesOnMap);
citySearchInput?.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    citySearchInput.value = "";
    filterCitiesOnMap();
  }
});

citySearchClear?.addEventListener("click", () => {
  citySearchInput.value = "";
  filterCitiesOnMap();
  citySearchInput.focus();
});
// Hover reveals the second face; touch and keyboard users toggle it explicitly.
document.querySelectorAll("[data-showcase-benefit]").forEach(card => {
  const button = card.querySelector(".showcase-benefit-toggle");
  const detail = card.querySelector(".showcase-benefit-detail");
  const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const setOpen = open => {
    if (open) {
      document.querySelectorAll("[data-showcase-benefit].is-open").forEach(openCard => {
        if (openCard === card) return;
        openCard.classList.remove("is-open");
        openCard.querySelector(".showcase-benefit-toggle")?.setAttribute("aria-expanded", "false");
        const openDetail = openCard.querySelector(".showcase-benefit-detail");
        openDetail?.setAttribute("aria-hidden", "true");
        if (openDetail) openDetail.inert = true;
      });
    }
    card.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    detail.setAttribute("aria-hidden", String(!open));
    detail.inert = !open;
  };
  card.addEventListener("pointerenter", () => { if (hover.matches) setOpen(true); });
  card.addEventListener("pointerleave", () => {
    if (hover.matches && !detail.contains(document.activeElement)) setOpen(false);
  });
  card.addEventListener("click", event => {
    if (event.target.closest("a")) return;
    if (!hover.matches || event.detail === 0) setOpen(!card.classList.contains("is-open"));
    else setOpen(true);
  });
  card.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      setOpen(false);
      button.focus({ preventScroll: true });
    }
  });
  card.addEventListener("focusout", event => {
    if (event.relatedTarget && !card.contains(event.relatedTarget) && (!hover.matches || !card.matches(":hover"))) setOpen(false);
  });
  hover.addEventListener("change", () => setOpen(false));
});
