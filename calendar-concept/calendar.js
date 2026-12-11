(() => {
  'use strict';
  const DAY = 86400000;
  const date = (year, month, day) => new Date(Date.UTC(year, month - 1, day, 12));
  const add = (value, days) => new Date(value.getTime() + days * DAY);
  const parts = value => ({ year: value.getUTCFullYear(), month: value.getUTCMonth() + 1, day: value.getUTCDate() });
  const same = (a, b) => a.getTime() === b.getTime();
  const lastDay = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
  const fiscal = value => {
    const { year, month, day } = parts(value);
    const first = day <= 7 ? 1 : day <= 15 ? 8 : day <= 22 ? 16 : 23;
    const end = first === 1 ? 7 : first === 8 ? 15 : first === 16 ? 22 : lastDay(year, month);
    return { start: date(year, month, first), end: date(year, month, end) };
  };
  const weekly = value => {
    const start = add(value, -((value.getUTCDay() + 6) % 7));
    return { start, end: add(start, 6) };
  };
  const woltFriday = end => {
    let distance = (5 - end.getUTCDay() + 7) % 7;
    if (!distance) distance = 7;
    return add(end, distance);
  };
  const period = (platform, value) => platform === 'wolt' ? fiscal(value) : weekly(value);
  const payment = (platform, window) => platform === 'wolt' ? woltFriday(window.end) : add(window.start, 11);
  const reset = (platform, window) => platform === 'glovo' ? add(window.end, 2) : window.end;
  const time = platform => platform === 'glovo' ? '14:00' : '23:59';
  const todayBucharest = () => {
    const list = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const get = type => Number(list.find(item => item.type === type).value);
    return date(get('year'), get('month'), get('day'));
  };
  const events = value => {
    const result = [];
    for (const platform of ['bolt', 'glovo', 'wolt']) {
      // Check periods around this day: a payment can follow its earning period by up to 12 days.
      const candidates = [value, add(value, -7), add(value, -14), add(value, -21)];
      const windows = candidates.map(candidate => period(platform, candidate));
      const seen = new Set();
      for (const window of windows) {
        const key = window.start.getTime();
        if (seen.has(key)) continue;
        seen.add(key);
        if (same(reset(platform, window), value)) result.push({ platform, kind: 'reset', window });
        if (same(payment(platform, window), value)) result.push({ platform, kind: 'payment', window });
      }
    }
    if (value.getUTCDay() === 0) result.push({platform:'glovo',kind:'reset-sunday',window:weekly(value)});
    return result;
  };
  if (typeof document === 'undefined') {
    module.exports = { date, add, parts, lastDay, fiscal, weekly, woltFriday, period, payment, reset, events };
    return;
  }
  const translations = {
    ro: { back:'← Înapoi la Hub', eyebrow:'CONCEPT · CALENDAR DINAMIC', title:'Trei platforme. Un calendar clar.', intro:'Perioade fiscale, reseturi de numerar și zile de plată programate, într-o singură privire.', range:'PRIVIRE PE TREI LUNI', calendar:'Calendar de plată', select:'Selectează luna', legend:'▶ început perioadă   ■ sfârșit perioadă   ⟳ reset   ◆ plată', selected:'ZI SELECTATĂ', current:'Luna curentă', previous:'Luna anterioară', next:'Luna următoare', period:'Perioada fiscală', pay:'Plată programată', reset:'Depunere integrală până la', noEvents:'Fără reset sau plată programată în această zi.', possible:'Posibilă decalare a plății pentru procesarea rapoartelor.', disclaimer:'Concept demonstrativ: regulile și datele calculate necesită verificare înainte de publicare. Zilele de plată sunt programate, nu confirmări ale unor transferuri efectuate. Wolt poate avea decalări când perioada fiscală se încheie joi sau vineri.', days:['Lu','Ma','Mi','Jo','Vi','Sâ','Du'] },
    en: { back:'← Back to Hub', eyebrow:'CONCEPT · DYNAMIC CALENDAR', title:'Three platforms. One clear calendar.', intro:'Fiscal periods, cash resets and scheduled payment days at a glance.', range:'THREE-MONTH VIEW', calendar:'Payment calendar', select:'Select month', legend:'▶ period start   ■ period end   ⟳ reset   ◆ payment', selected:'SELECTED DAY', current:'Current month', previous:'Previous month', next:'Next month', period:'Fiscal period', pay:'Scheduled payment', reset:'Deposit full balance by', noEvents:'No reset or scheduled payment on this day.', possible:'Payment may be delayed while reports are processed.', disclaimer:'Demonstration only: calculated dates and rules must be verified before publication. Payment days are scheduled dates, not confirmation of completed transfers. Wolt payments may be delayed when a fiscal period ends on Thursday or Friday.', days:['Mo','Tu','We','Th','Fr','Sa','Su'] }
  };
  const elements = Object.fromEntries(['back-link','eyebrow','page-title','intro','range-label','calendar-title','months','legend','legend-note','weekdays','day-grid','day-kicker','selected-heading','selected-caption','day-details','disclaimer'].map(id => [id, document.getElementById(id)]));
  const controls = [...document.querySelectorAll('[data-language]')];
  const filters = Object.fromEntries([...document.querySelectorAll('[data-filter]')].map(input => [input.dataset.filter,input]));
  const enabled = event => filters[event.platform].checked && filters[event.kind.startsWith('reset') ? 'reset' : event.kind].checked;
  let language = 'ro';
  let current = todayBucharest();
  let anchor = parts(current);
  let view = { ...anchor };
  let selected = current;
  const fmt = (value, options) => new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'ro-RO', { timeZone: 'UTC', ...options }).format(value);
  const longDate = value => fmt(value, { day: 'numeric', month: 'long', year: 'numeric' });
  const shortDate = value => fmt(value, { day: 'numeric', month: 'short' });
  const name = value => fmt(value, { month: 'long' });
  const label = value => `${name(value)} ${value.getUTCFullYear()}`;
  const windowFor = platform => period(platform, selected);
  const icon = kind => {
    const paths = {
      start:'<path d="M5 4v16M5 5h13l-4 4 4 4H5"/>',
      end:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4"/>',
      reset:'<path d="M20 7v5h-5M4 17v-5h5M6 8a7 7 0 0 1 12-2l2 6M18 16a7 7 0 0 1-12 2l-2-6"/>',
      payment:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-6 5h3"/>'
    };
    return '<svg class="event-icon" viewBox="0 0 24 24" aria-hidden="true">'+paths[kind]+'</svg>';
  };
  const eventKind = event => event.kind.startsWith('reset') ? 'reset' : 'payment';
  const resetCopy = (platform,event) => {
    const day = fmt(selected,{day:'numeric',month:'long'});
    if(platform === 'glovo' && event.kind === 'reset') return language === 'en'
      ? 'Glovo has a second reset on Tuesday. Keep your balance at zero where possible until 14:00 and deposit frequently.'
      : 'Glovo efectuează un al doilea reset marți. Menține balanța la 0 pe cât posibil până la ora 14:00 și depune frecvent.';
    return language === 'en'
      ? 'Make sure your balance is 0 when '+day+' ends, at 23:59. Any amount not deposited is considered overdue.'
      : 'Asigură-te că balanța este 0 când se încheie ziua de '+day+', la ora 23:59. Orice sumă nedepusă se consideră restantă.';
  };
  const mobileDayDialog = document.createElement('dialog');
  mobileDayDialog.className = 'calendar-day-dialog';
  document.body.append(mobileDayDialog);
  function openDayPrompt() {
    if (!matchMedia('(max-width:860px)').matches) return;
    const title = elements['selected-heading'].textContent;
    const close = language === 'en' ? 'Back to calendar' : 'Înapoi la calendar';
    const markup = '<header><h2 id="mobile-day-title">'+title+'</h2><button type="button" class="calendar-day-close">'+close+' ×</button></header>'+elements['day-details'].innerHTML;
    if (parent !== window) {
      parent.postMessage({type:'calendar-day-open',markup},location.origin);
      return;
    }
    mobileDayDialog.innerHTML = markup;
    mobileDayDialog.setAttribute('aria-labelledby','mobile-day-title');
    mobileDayDialog.querySelector('button').addEventListener('click',()=>mobileDayDialog.close());
    mobileDayDialog.showModal();
  }
  mobileDayDialog.addEventListener('click',event=>{if(event.target === mobileDayDialog) { const r=mobileDayDialog.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) mobileDayDialog.close(); }});
  function renderMonths() {
    const t = translations[language];
    elements.months.replaceChildren();
    elements.months.setAttribute('aria-label', t.select);
    for (const offset of [-1, 0, 1]) {
      const monthDate = date(anchor.year, anchor.month + offset, 1);
      const { year, month } = parts(monthDate);
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'month-tab';
      if (view.year === year && view.month === month) button.classList.add('active');
      button.setAttribute('aria-pressed', String(button.classList.contains('active')));
      const strong = document.createElement('strong'); strong.textContent = name(monthDate);
      const small = document.createElement('small'); small.textContent = `${year} · ${t[offset === 0 ? 'current' : offset < 0 ? 'previous' : 'next']}`;
      button.append(strong, small);
      button.addEventListener('click', () => { view = { year, month }; selected = year === anchor.year && month === anchor.month ? current : date(year, month, 1); render(); });
      elements.months.append(button);
    }
  }
  function renderGrid() {
    const t = translations[language];
    elements.weekdays.replaceChildren(...t.days.map(day => { const span = document.createElement('span'); span.textContent = day; return span; }));
    elements['day-grid'].replaceChildren();
    const first = date(view.year, view.month, 1);
    const leading = (first.getUTCDay() + 6) % 7;
    for (let index = 0; index < leading; index++) { const blank = document.createElement('div'); blank.className = 'day-spacer'; blank.setAttribute('aria-hidden', 'true'); elements['day-grid'].append(blank); }
    for (let day = 1; day <= lastDay(view.year, view.month); day++) {
      const value = date(view.year, view.month, day);
      const dayEvents = events(value).filter(enabled);
      const button = document.createElement('button'); button.type = 'button'; button.className = 'day'; button.setAttribute('role', 'gridcell');
      if (same(value, selected)) button.classList.add('selected');
      if (same(value, current)) button.classList.add('today');
      const number = document.createElement('span'); number.className = 'day-number'; number.textContent = day;
      const tracks = document.createElement('span'); tracks.className = 'tracks'; tracks.setAttribute('aria-hidden', 'true');
      for (const platform of ['bolt', 'glovo', 'wolt']) {
        if (!filters[platform].checked || !filters.period.checked) continue;
        const window = period(platform, value);
        const track = document.createElement('span'); track.className = `track ${platform}${same(value, window.start) ? ' start' : ''}${same(value, window.end) ? ' end' : ''}`; if (same(value, window.start)) { track.classList.add('boundary'); track.innerHTML = icon('start'); } if (same(value, window.end)) { track.classList.add('boundary'); track.innerHTML = icon('end'); } tracks.append(track);
      }
      const marks = document.createElement('span'); marks.className = 'marks'; marks.setAttribute('aria-hidden', 'true');
      for (const event of dayEvents) { const mark = document.createElement('span'); mark.className = `mark ${event.platform}`; mark.innerHTML = `${icon(eventKind(event))}<span class="mark-label">${event.platform === 'bolt' ? 'B' : event.platform === 'glovo' ? 'G' : 'W'}</span>`; marks.append(mark); }
      button.setAttribute('aria-label', `${longDate(value)}. ${dayEvents.map(event => `${event.platform === 'bolt' ? 'Bolt Food' : event.platform === 'glovo' ? 'Glovo' : 'Wolt'} ${event.kind.startsWith('reset') ? t.reset.toLowerCase() + ' ' + (event.kind === 'reset-sunday' ? '23:59' : time(event.platform)) : t.pay.toLowerCase()}`).join('; ')}`);
      button.setAttribute('aria-selected', String(same(value, selected)));
      button.append(number, tracks, marks);
      button.addEventListener('click', () => { selected = value; renderGrid(); renderDetail(); openDayPrompt(); });
      elements['day-grid'].append(button);
    }
  }
  function renderDetail() {
    const t = translations[language];
    elements['selected-heading'].textContent = fmt(selected, { weekday: 'long', day: 'numeric', month: 'long' });
    const dayEvents = events(selected).filter(enabled);
    elements['selected-caption'].textContent = dayEvents.length ? (language === 'en' ? 'Events for the selected day' : 'Evenimentele zilei selectate') : t.noEvents;
    elements['day-details'].replaceChildren();
    for (const platform of ['bolt', 'glovo', 'wolt']) {
      if (!filters[platform].checked) continue;
      const window = windowFor(platform);
      const card = document.createElement('section'); card.className = `detail-card ${platform}`;
      const heading = document.createElement('strong'); heading.textContent = platform === 'bolt' ? 'Bolt Food' : platform === 'glovo' ? 'Glovo' : 'Wolt'; card.append(heading);
      const range = document.createElement('p'); range.textContent = `${t.period} (${language === 'en' ? 'selected day' : 'ziua selectată'}): ${shortDate(window.start)} – ${shortDate(window.end)}`; const special = dayEvents.filter(event => event.platform === platform);
      if (filters.period.checked && !special.some(event => event.kind === 'payment')) card.append(range);
      for (const event of special) {
        const line = document.createElement('p'); const bold = document.createElement('b'); bold.innerHTML = icon(eventKind(event)); bold.append(document.createTextNode(event.kind.startsWith('reset') ? ' '+t.reset+' '+(event.kind === 'reset-sunday' ? '23:59' : time(platform)) : ' '+t.pay+': '+longDate(selected))); line.append(bold); card.append(line); if (event.kind === 'payment') { const payable=document.createElement('p'); payable.textContent = `${language === 'en' ? 'Payment for period' : 'Plată pentru perioada'}: ${shortDate(event.window.start)} – ${shortDate(event.window.end)}`; card.append(payable); } if(event.kind.startsWith('reset')) { const info=document.createElement('p'); info.textContent = resetCopy(platform,event); card.append(info); }
        if (platform === 'wolt' && event.kind === 'payment' && [4, 5].includes(event.window.end.getUTCDay())) { const note = document.createElement('p'); note.textContent = t.possible; card.append(note); }
      }
      elements['day-details'].append(card);
    }
  }
  function render() {
    const t = translations[language]; document.documentElement.lang = language;
    elements['back-link'].textContent = t.back; elements.eyebrow.textContent = t.eyebrow; elements['page-title'].textContent = t.title; elements.intro.textContent = t.intro; elements['range-label'].textContent = t.range; elements['calendar-title'].textContent = t.calendar; elements['legend-note'].innerHTML = [
      ['start',language === 'en' ? 'New fiscal period' : 'Început de perioadă fiscală'],
      ['end',language === 'en' ? 'Fiscal period closes' : 'Încheiere de perioadă fiscală'],
      ['reset',language === 'en' ? 'Cash balance reset' : 'Reset al balanței cash'],
      ['payment',language === 'en' ? 'Payment day' : 'Zi de plată']
    ].map(([kind,label])=>'<span class="legend-event">'+icon(kind)+'<span>'+label+'</span></span>').join(''); elements.legend.setAttribute('aria-label', language === 'en' ? 'Calendar legend' : 'Legendă calendar'); elements['day-kicker'].textContent = t.selected; elements.disclaimer.textContent = t.disclaimer;
    renderMonths(); renderGrid(); renderDetail();
    controls.forEach(button => { const active = button.dataset.language === language; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  }
  Object.values(filters).forEach(input => input.addEventListener('change',render));
  controls.forEach(button => button.addEventListener('click', () => { language = button.dataset.language; try { localStorage.setItem('cibero-language', language); } catch {} render(); }));
  try { language = localStorage.getItem('cibero-language') === 'en' ? 'en' : 'ro'; } catch {}
  const refresh = () => { const next = todayBucharest(); if (same(next, current)) return; const priorAnchor = anchor; current = next; anchor = parts(current); if (view.year === priorAnchor.year && view.month === priorAnchor.month) view = { ...anchor }; if (same(selected, add(next, -1))) selected = next; render(); };
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  render();
})();
