(() => {
  'use strict';
  const model = typeof document === 'undefined' ? require('./payment-model.js') : window.CiberoPaymentModel;
  if (typeof document === 'undefined') { module.exports = model; return; }
  const { date, add, parts, same, lastDay, period, payment, time, todayBucharest, dayEvents } = model;
  const translations = {
    ro: { back:'← Înapoi la Hub', eyebrow:'CALENDAR DINAMIC', title:'Calendarul tău de plată.', intro:'Selectează o zi. Vezi perioada, resetul și plata aferentă.', range:'PRIVIRE PE TREI LUNI', calendar:'Calendar de plăți', select:'Selectează luna', legend:'▶ început perioadă   ■ sfârșit perioadă   ⟳ reset   ◆ plată', selected:'ZI SELECTATĂ', current:'Luna curentă', previous:'Luna anterioară', next:'Luna următoare', period:'Perioada fiscală', pay:'Plată programată', reset:'Depunere integrală până la', noEvents:'Fără reset sau plată programată în această zi.', possible:'Posibilă decalare a plății pentru procesarea rapoartelor.', days:['Lu','Ma','Mi','Jo','Vi','Sâ','Du'] },
    en: { back:'← Back to Hub', eyebrow:'DYNAMIC CALENDAR', title:'Your payment calendar.', intro:'Select a day to explore its reporting period, reset and payment.', range:'THREE-MONTH VIEW', calendar:'Payment calendar', select:'Select month', legend:'▶ period start   ■ period end   ⟳ reset   ◆ payment', selected:'SELECTED DAY', current:'Current month', previous:'Previous month', next:'Next month', period:'Fiscal period', pay:'Scheduled payment', reset:'Deposit full balance by', noEvents:'No reset or scheduled payment on this day.', possible:'Payment may be delayed while reports are processed.', days:['Mo','Tu','We','Th','Fr','Sa','Su'] }
  };
  const elements = Object.fromEntries(['back-link','eyebrow','page-title','intro','range-label','calendar-title','months','legend','legend-note','weekdays','day-grid','selected-heading','selected-caption','day-details'].map(id => [id, document.getElementById(id)]));
  const toolbar = document.querySelector('.calendar-toolbar');
  const detailHeader = document.querySelector('.day-panel-header');
  const controls = [...document.querySelectorAll('[data-language]')];
  const filters = Object.fromEntries([...document.querySelectorAll('[data-filter]')].map(input => [input.dataset.filter,input]));
  const enabled = event => filters[event.platform].checked && filters[event.kind.startsWith('reset') ? 'reset' : ['start','end'].includes(event.kind) ? 'period' : event.kind].checked;
  let language = 'ro';
  let density = 'brief';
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
  const eventKind = event => event.kind.startsWith('reset') ? 'reset' : event.kind;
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
      const small = document.createElement('small'); small.textContent = year;
      const caption = document.createElement('span'); caption.className = 'month-caption';
      caption.textContent = ` · ${t[offset === 0 ? 'current' : offset < 0 ? 'previous' : 'next']}`;
      small.append(caption);
      button.append(strong, small);
      button.addEventListener('click', () => {
        view = { year, month };
        selected = year === anchor.year && month === anchor.month ? current : date(year, month, 1);
        for (const tab of elements.months.children) {
          tab.classList.toggle('active', tab === button);
          tab.setAttribute('aria-pressed', String(tab === button));
        }
        renderGrid();
        renderDetail();
      });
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
      const dayItems = dayEvents(value).filter(enabled);
      const button = document.createElement('button'); button.type = 'button'; button.className = 'day'; button.setAttribute('role', 'gridcell');
      if (dayItems.length) button.classList.add('has-events');
      if (same(value, selected)) button.classList.add('selected');
      const isToday = same(value, current);
      if (isToday) {
        button.classList.add('today');
        button.setAttribute('aria-current', 'date');
      }
      const number = document.createElement('span'); number.className = 'day-number'; number.textContent = day;
      const top = toolbar ? document.createElement('span') : number;
      if (toolbar) {
        top.className = 'day-top';
        top.append(number);
        if (isToday) {
          const badge = document.createElement('span');
          badge.className = 'today-badge';
          badge.textContent = language === 'en' ? 'NOW' : 'AZI';
          badge.setAttribute('aria-hidden', 'true');
          top.append(badge);
        }
      }
      const marks = document.createElement('span'); marks.className = 'marks'; marks.setAttribute('aria-hidden', 'true');
      for (const platform of ['bolt', 'glovo', 'wolt']) {
        const relevant = dayItems.filter(e => e.platform === platform);
        if (!relevant.length) continue;
        const mark = document.createElement('span');
        const kinds = relevant.map(eventKind);
        const kind = ['payment', 'reset', 'start', 'end'].find(item => kinds.includes(item));
        mark.className = `day-mark ${platform} ${kind}`;
        if (toolbar) mark.innerHTML = icon(kind);
        marks.append(mark);
      }
      const labels = language === 'en' ? {start:'period starts',end:'period ends',reset:'cash reset',payment:'payment'} : {start:'început perioadă',end:'încheiere perioadă',reset:'reset cash',payment:'plată'};
      const fullLabel = longDate(value) + '. ' + dayItems.map(e => platformName(e.platform)+' '+labels[eventKind(e)]).join('; ');
      button.setAttribute('aria-label', fullLabel); button.title = fullLabel;
      button.setAttribute('aria-selected', String(same(value, selected)));
      button.append(top, marks);
      button.addEventListener('click', () => {
        selected = value;
        const previousButton = elements['day-grid'].querySelector('.selected');
        previousButton?.classList.remove('selected');
        previousButton?.setAttribute('aria-selected', 'false');
        button.classList.add('selected');
        button.setAttribute('aria-selected', 'true');
        renderDetail();
        openDayPrompt();
      });
      elements['day-grid'].append(button);
    }
  }
  const platformName = p => ({bolt:'Bolt Food',glovo:'Glovo',wolt:'Wolt'})[p];
  const kindName = kind => (language === 'en' ? {start:'Period starts',end:'Period closes',reset:'Cash reset',payment:'Payment day'} : {start:'Început perioadă',end:'Încheiere perioadă',reset:'Reset cash',payment:'Zi de plată'})[kind];
  function cycle(platform, window, items) {
    const payDate = payment(platform, window);
    const day = document.createElement('div'); day.className = 'payment-cycle';
    const stages = [['start',window.start],['end',window.end],['payment',payDate]];
    const timeline = document.createElement('ol'); timeline.className = 'cycle-timeline';
    for (const [kind,value] of stages) {
      const li = document.createElement('li');
      li.className = same(value,selected) ? 'is-selected' : '';
      li.innerHTML = icon(kind)+'<small>'+kindName(kind)+'</small><b>'+shortDate(value)+'</b>';
      timeline.append(li);
    }
    day.append(timeline);
    const duration = Math.round((window.end-window.start)/86400000)+1;
    const elapsed = Math.max(0, Math.min(duration,Math.round((selected-window.start)/86400000)+1));
    if (selected>=window.start && selected<=window.end) {
      const progress = document.createElement('div'); progress.className='cycle-progress';
      progress.setAttribute('role','progressbar'); progress.setAttribute('aria-label',language==='en'?'Reporting period':'Perioada de raportare');
      progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(duration));progress.setAttribute('aria-valuenow',String(elapsed));
      progress.innerHTML='<span style="width:'+elapsed/duration*100+'%"></span>';
      day.append(progress);
    }
    for (const event of items) {
      if (event.kind.startsWith('reset')) {
        const note=document.createElement('p');note.className='reset-note';note.textContent=resetCopy(platform,event);day.append(note);
      }
      if (platform==='wolt' && event.kind==='payment' && [4,5].includes(window.end.getUTCDay())) {
        const note=document.createElement('p');note.className='delay-note';note.textContent=translations[language].possible;day.append(note);
      }
    }
    return day;
  }
  function renderDetail() {
    const t = translations[language];
    elements['selected-heading'].textContent = fmt(selected, { weekday:'long',day:'numeric',month:'long' });
    const selectedEvents=dayEvents(selected).filter(enabled);
    elements['selected-caption'].textContent=selectedEvents.length ? (language==='en'?'Events & reporting cycles':'Evenimente și cicluri de raportare') : (language==='en'?'Reporting periods in progress':'Perioade de raportare în curs');
    elements['day-details'].replaceChildren();
    for(const platform of ['bolt','glovo','wolt']) {
      if(!filters[platform].checked)continue;
      const items=selectedEvents.filter(e=>e.platform===platform);
      if(!items.length&&!filters.period.checked)continue;
      const card=document.createElement('section');card.className='detail-card '+platform+' density-'+density;
      const heading=document.createElement('header');const brand=document.createElement('strong');brand.textContent=platformName(platform);heading.append(brand);
      const badges=document.createElement('span');badges.className='event-badges';
      for(const kind of [...new Set(items.map(eventKind))]){const badge=document.createElement('span');badge.className='event-badge';badge.innerHTML=icon(kind)+kindName(kind);badges.append(badge);}
      if(!items.length){const badge=document.createElement('span');badge.className='event-badge';badge.textContent=language==='en'?'In progress':'În curs';badges.append(badge);}
      heading.append(badges);card.append(heading);
      const groups=new Map();for(const e of items){const key=e.window.start.getTime();if(!groups.has(key))groups.set(key,{window:e.window,items:[]});groups.get(key).items.push(e);}
      if(!groups.size)groups.set(0,{window:period(platform,selected),items:[]});
      const summary = document.createElement('div'); summary.className = 'day-infographic';
      const kinds = [...new Set(items.map(eventKind).filter(kind=>kind!=='end'||!items.some(e=>eventKind(e)==='reset')))];
      if (!kinds.length) {
        summary.innerHTML = icon('start')+'<span><b>'+shortDate(period(platform,selected).start)+' — '+shortDate(period(platform,selected).end)+'</b><small>'+(language==='en'?'Reporting in progress':'Raportare în curs')+'</small></span>';
      } else for (const kind of kinds) {
        const row = document.createElement('div'); row.className='day-event-summary';
        const title = kind === 'reset' ? (language==='en'?'Deposit your full cash balance on this day':'Depune integral balanța cash în această zi') : kindName(kind);
        row.innerHTML = icon(kind)+'<span><b>'+shortDate(selected)+'</b><small>'+title+'</small></span>';
        summary.append(row);
      }
      card.append(summary);
      const details = document.createElement('div');details.className='cycle-details';
      for(const group of groups.values())details.append(cycle(platform,group.window,group.items));
      card.append(details);
      elements['day-details'].append(card);
    }
    if(!elements['day-details'].childElementCount){const note=document.createElement('p');note.textContent=language==='en'?'No events match these filters.':'Niciun eveniment pentru filtrele selectate.';elements['day-details'].append(note);}
  }
  function render() {
    const t = translations[language]; document.documentElement.lang = language;
    elements['back-link'].textContent = t.back; elements.eyebrow.textContent = t.eyebrow; elements['page-title'].textContent = t.title; elements.intro.textContent = t.intro; elements['range-label'].textContent = t.range; elements['calendar-title'].textContent = t.calendar; elements['legend-note'].innerHTML = [
      ['start',language === 'en' ? 'New fiscal period' : 'Început de perioadă fiscală'],
      ['end',language === 'en' ? 'Fiscal period closes' : 'Încheiere de perioadă fiscală'],
      ['reset',language === 'en' ? 'Reset - deposit the full cash balance' : 'Reset - depunere integrală a balanței cash'],
      ['payment',language === 'en' ? 'Payment day' : 'Zi de plată']
    ].map(([kind,label])=>'<span class="legend-event">'+icon(kind)+'<span>'+label+'</span></span>').join(''); document.querySelector('[data-filter=payment]').parentElement.lastChild.textContent = language === 'en' ? ' Payments' : ' Plăți'; document.querySelector('[data-filter=period]').parentElement.lastChild.textContent = language === 'en' ? ' Periods' : ' Perioade'; document.querySelector('.filters legend').textContent = language === 'en' ? 'Show in calendar' : 'Afișează în calendar'; elements.legend.setAttribute('aria-label', language === 'en' ? 'Calendar legend' : 'Legendă calendar'); document.querySelector('.calendar-video-link span').textContent = language === 'en' ? 'Payment Calendar Explained' : 'Calendarul de Plată Explicat';
    document.querySelectorAll('[data-density]').forEach(button=>{button.textContent=button.dataset.density==='brief'?(language==='en'?'In brief':'Pe scurt'):(language==='en'?'In detail':'În detaliu');button.setAttribute('aria-pressed',String(button.dataset.density===density));});
    densityControl.setAttribute('aria-label', language === 'en' ? 'Level of detail' : 'Nivel de detaliu');
    renderMonths(); renderGrid(); renderDetail();
    controls.forEach(button => { const active = button.dataset.language === language; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  }
  const densityControl = document.createElement('div'); densityControl.className='calendar-density';densityControl.setAttribute('role','group');densityControl.setAttribute('aria-label','Information density');
  densityControl.innerHTML='<button type="button" data-density="brief">Pe scurt</button><button type="button" data-density="detailed">În detaliu</button>';
  if (detailHeader) detailHeader.append(densityControl);
  else document.querySelector('.day-panel').prepend(densityControl);
  densityControl.querySelectorAll('button').forEach(button=>button.onclick=()=>{density=button.dataset.density;render();});
  const board=document.querySelector('.calendar-board');
  const videoLink=document.createElement('a');videoLink.className='calendar-video-link';videoLink.href='https://youtu.be/iBThwch_Tn0';videoLink.target='_blank';videoLink.rel='noopener noreferrer';
  videoLink.innerHTML='<img src="/assets/social-youtube.svg" width="24" height="24" alt=""><span>Calendarul de Plată Explicat</span><b aria-hidden="true">↗</b>';
  (toolbar || board).append(document.querySelector('.filters'),videoLink,elements.legend);
  elements['day-grid'].addEventListener('keydown',event=>{
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];
    if(!delta)return;event.preventDefault();
    const currentDay=Number(event.target.querySelector('.day-number')?.textContent);
    if(!currentDay)return;const next=Math.max(1,Math.min(lastDay(view.year,view.month),currentDay+delta));
    selected=date(view.year,view.month,next);renderGrid();renderDetail();
    elements['day-grid'].querySelectorAll('button')[next-1].focus();
  });
  Object.values(filters).forEach(input => input.addEventListener('change',render));
  controls.forEach(button => button.addEventListener('click', () => { language = button.dataset.language; try { localStorage.setItem('cibero-language', language); } catch {} render(); }));
  try { language = localStorage.getItem('cibero-language') === 'en' ? 'en' : 'ro'; } catch {}
  window.addEventListener('storage',event=>{if(event.key==='cibero-language'){language=event.newValue==='en'?'en':'ro';render();}});
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== parent || event.data?.type !== 'calendar-settings') return;
    if (['light', 'midday', 'night'].includes(event.data.theme)) {
      document.documentElement.dataset.theme = event.data.theme;
    }
    const nextLanguage = event.data.language === 'en' ? 'en' : 'ro';
    if (language === nextLanguage) return;
    language = nextLanguage;
    render();
  });
  const refresh = () => { const next = todayBucharest(); if (same(next, current)) return; const priorAnchor = anchor; current = next; anchor = parts(current); if (view.year === priorAnchor.year && view.month === priorAnchor.month) view = { ...anchor }; if (same(selected, add(next, -1))) selected = next; render(); };
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  render();
})();
