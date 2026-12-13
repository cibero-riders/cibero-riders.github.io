(() => {
  'use strict';
  const text = {
    ro: { recommended:'Recomandat', potential:'Cel mai mare potențial de câștig', copyright:'© Powered by CibeRO – 2026 | Toate drepturile rezervate', general:'Pe scurt', detailed:'În detaliu', understood:'Am înțeles', 'official-fees':'Acestea sunt formele de colaborare disponibile în prezent la CibeRO. Nu promitem un comision de 7% însoțit de taxe sau rețineri descoperite abia ulterior. Cifrele afișate corespund analizelor reale ale veniturilor și comisioanelor generale.', back:'Înapoi la site ↗', preview:'PREVIEW · EXPLORATOR DE VENITURI', title:'Taxe și Venituri', rate:'LEI / oră · interval estimativ', hours:'Ore lucrate / săptămână', 'hour-unit':'ore',limit:'168 h este limita matematică, nu o recomandare de program.',gross:'BRUT ESTIMAT / SĂPTĂMÂNĂ',low:'Scenariul minim · 30 LEI/h',high:'Scenariul maxim · 80 LEI/h',compare:'Compară ce rămâne.',weekly:'Aceleași ore · trei modalități · pe săptămână',negative:'Valoarea negativă rezultă din costul fix de 450 LEI din formulă; nu reprezintă o datorie contractuală certă.',disclaimer:'Estimări orientative, după deducerile afișate, înaintea altor taxe și cheltuieli aplicabile.',transparency:'Colaborare cu cifrele la vedere.',proof1:'Comisioane explicite',proof2:'Rapoarte de venituri',proof3:'Calendar de plată',proof4:'Suport în CibeRO Manager',cta:'Alege colaborarea',terms:'Termeni și Condiții',privacy:'Confidențialitate',partnership:'Parteneriat',pfa:'PFA',employment:'Carte de muncă',remaining:'Rămas după deducerile afișate',deduction:'Deduceri / săptămână',commission:'comision din venituri',fleet:'comision flotă',fixed:'LEI / săptămână + 10%',scale:'Scară comună · LEI',negotiable:'PFA: comision negociabil la venituri constante peste 2.500 LEI/săptămână.',partial:'Pragul este depășit doar în partea superioară a intervalului.',minimum:'Minim',maximum:'Maxim',commissionLabel:'Comision',fixedLabel:'Cost fix', formula:'Formula', period:'săptămână' },
    en: { recommended:'Recommended', potential:'Greatest earning potential', copyright:'© Powered by CibeRO – 2026 | All rights reserved', general:'In brief', detailed:'Detailed Info', understood:'I understand', 'official-fees':'These are the collaboration options currently available at CibeRO. We do not advertise a 7% commission with fees or deductions disclosed later. The figures shown reflect actual analyses of earnings and standard commissions.', back:'Back to website ↗', preview:'PREVIEW · EARNINGS EXPLORER',title:'Fees & Earnings',rate:'LEI / hour · estimated range',hours:'Hours worked / week','hour-unit':'hours',limit:'168 h is the mathematical limit, not a recommended schedule.',gross:'ESTIMATED GROSS / WEEK',low:'Low scenario · 30 LEI/h',high:'High scenario · 80 LEI/h',compare:'Compare what remains.',weekly:'Same hours · three arrangements · per week',negative:'The negative amount follows from the fixed 450 LEI cost in this formula; it is not a confirmed contractual debt.',disclaimer:'Indicative estimates after the displayed deductions, before other applicable taxes and expenses.',transparency:'Collaboration with the figures in view.',proof1:'Explicit commissions',proof2:'Earnings reports',proof3:'Payment calendar',proof4:'CibeRO Manager support',cta:'Choose your arrangement',terms:'Terms & Conditions',privacy:'Privacy',partnership:'Partnership',pfa:'Sole trader · PFA',employment:'Employment contract',remaining:'Remaining after displayed deductions',deduction:'Deductions / week',commission:'commission on earnings',fleet:'fleet commission',fixed:'LEI / week + 10%',scale:'Shared scale · LEI',negotiable:'PFA: commission negotiable for consistent earnings above 2,500 LEI/week.',partial:'Only the upper part of this estimated range exceeds the threshold.',minimum:'Minimum',maximum:'Maximum',commissionLabel:'Commission',fixedLabel:'Fixed cost',formula:'Formula',period:'week' },
  };
  const range = document.getElementById('hours');
  const number = document.getElementById('hours-number');
  const results = document.getElementById('results');
  let language = 'ro';
  try { language = localStorage.getItem('cibero-language') === 'en' ? 'en' : 'ro'; } catch {}
  let hours = 40;
  const fmt = n => new Intl.NumberFormat(language === 'en' ? 'en-GB' : 'ro-RO', { maximumFractionDigits:2 }).format(n);
  const span = (low,high) => `<span class="range-end">${fmt(low)}</span> <span class="dash">—</span> <span class="range-end">${fmt(high)}</span>`;
  const symbol = id => ({ partnership:'<path d="m4 12 4-5 5 1 4-1 3 5-6 7-4-1-6-6Zm4-5 4 5 3-3M7 15l4 4m0-4 3 3"/>', pfa:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>', employment:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12h18m-11 0v3h4v-3"/>' })[id];
  function render(syncNumber = true) {
    const t = text[language];
    const data = window.CiberoEarnings.calculate(hours);
    hours = data.hours; range.value = hours; if(syncNumber) number.value = hours;
    range.style.setProperty('--progress', `${hours/168*100}%`);
    range.setAttribute('aria-valuetext',`${hours} ${t['hour-unit']}`);
    number.setAttribute('aria-label',t.hours);
    document.getElementById('gross-min').textContent=fmt(data.min.gross);
    document.getElementById('gross-max').textContent=fmt(data.max.gross);
    document.querySelectorAll('[data-hours]').forEach(b=>{b.classList.toggle('active',Number(b.dataset.hours)===hours);b.setAttribute('aria-pressed',String(Number(b.dataset.hours)===hours));});
    const maxAxis=Math.max(450,data.max.gross), domain=maxAxis+450;
    const pos=n=>(n+450)/domain*100;
    results.innerHTML=['pfa','partnership','employment'].map(id=>{
      const lo=data.min[id],hi=data.max[id];
      const rate=id==='partnership'?'18,5%':id==='pfa'?'10%':'450';
      const rateLabel=id==='partnership'?t.commission:id==='pfa'?t.fleet:t.fixed;
      const formula=id==='partnership'?'× 0,815':id==='pfa'?'× 0,90':'× 0,90 − 450';
      const negative=lo.remaining<0;
      return `<article class="result-card ${id}${negative?' has-negative':''}">${id==='pfa'?`<span class="recommended-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2-4.6-4.5 6.3-.9Z"/></svg>${t.recommended}</span>`:''}<header><span class="mode-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${symbol(id)}</svg></span><h3>${t[id]}</h3></header>${id==='pfa'?`<p class="recommendation-note">${t.potential}</p>`:''}<div class="fee"><strong>${language==='en'?rate.replace(',','.'):rate}</strong><span>${id==='employment'?rateLabel.replace('10%','<b class="fee-rate">10%</b>'):rateLabel}</span></div><div class="result-total"><span>${t.remaining}</span><p><output>${span(lo.remaining,hi.remaining)}</output><small>LEI</small></p></div><div class="interval-chart" role="img" aria-label="${t.minimum} ${fmt(lo.remaining)} LEI; ${t.maximum} ${fmt(hi.remaining)} LEI"><div class="axis"><span class="zero" style="left:${pos(0)}%"></span><span class="interval" style="left:${pos(lo.remaining)}%;width:${Math.max(0,pos(hi.remaining)-pos(lo.remaining))}%"></span><i class="point low" style="left:${pos(lo.remaining)}%"></i><i class="point high" style="left:${pos(hi.remaining)}%"></i></div><div class="axis-labels"><span>−450</span><span style="left:${pos(0)}%">0</span><span>${fmt(maxAxis)}</span></div><small>${t.scale}</small></div><dl class="deductions"><div><dt>${t.deduction}</dt><dd>${span(lo.deduction,hi.deduction)} <small>LEI</small></dd></div>${id==='employment'?`<div><dt>${t.commissionLabel}</dt><dd>10%</dd></div><div><dt>${t.fixedLabel}</dt><dd>450 LEI / ${t.period}</dd></div>`:''}</dl><details class="formula"><summary>${t.formula}</summary><p>${language==='en'?'Gross':'Brut'} ${language==='en'?formula.replaceAll(',','.'):formula}</p></details>${id==='pfa'&&data.max.negotiable?`<p class="negotiation">${t.negotiable}${!data.min.negotiable?'<br><small>'+t.partial+'</small>':''}</p>`:''}</article>`;
    }).join('');
    document.getElementById('announced-results').textContent = hours+' '+t['hour-unit']+'. '+['pfa','partnership','employment'].map(id=>t[id]+': '+fmt(data.min[id].remaining)+' — '+fmt(data.max[id].remaining)+' LEI').join('. ');
    document.getElementById('negative-note').hidden=data.min.employment.remaining>=0;
  }
  function translate() {
    document.documentElement.lang=language;
    document.title=`${text[language].title} · CibeRO`;
    document.querySelectorAll('[data-copy]').forEach(e=>{e.textContent=text[language][e.dataset.copy];});
    const notice = document.querySelector('[data-copy="official-fees"]');
    const sentence = language === 'en'
      ? 'We do not advertise a 7% commission with fees or deductions disclosed later.'
      : 'Nu promitem un comision de 7% însoțit de taxe sau rețineri descoperite abia ulterior.';
    const [before, after] = text[language]['official-fees'].split(sentence);
    const emphasis = document.createElement('span'); emphasis.className = 'notice-emphasis'; emphasis.textContent = sentence;
    notice.replaceChildren(document.createTextNode(before), emphasis, document.createTextNode(after));
    document.querySelector('[data-view-label]').setAttribute('aria-label', language === 'en' ? 'Level of detail' : 'Nivel de detaliu');
    render();
  }
  range.addEventListener('input',()=>{hours=range.value;render();});
  number.addEventListener('input',()=>{hours=number.value;render(false);});
  number.addEventListener('change',()=>render());
  document.querySelectorAll('[data-hours]').forEach(b=>b.addEventListener('click',()=>{hours=b.dataset.hours;render();}));
  document.addEventListener('cibero:language-change', event => {
    language = event.detail.language === 'en' ? 'en' : 'ro';
    translate();
  });
  const viewButtons = [...document.querySelectorAll('[data-view-choice]')];
  const content = document.getElementById('earnings-content');
  viewButtons.forEach(button => button.addEventListener('click', () => {
    content.dataset.view = button.dataset.viewChoice;
    viewButtons.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  }));

  const menuToggle = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('main-nav');
  menuToggle.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', String(navigation.classList.toggle('open')));
  });
  navigation.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !navigation.classList.contains('open')) return;
    navigation.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.focus();
  });
  window.addEventListener('storage',e=>{if(e.key==='cibero-language'){language=e.newValue==='en'?'en':'ro';translate();}});
  translate();

  const intro = document.getElementById('earnings-intro');
  intro.addEventListener('cancel', event => event.preventDefault());
  intro.addEventListener('keydown', event => {
    if (event.key === 'Escape') event.preventDefault();
  });
  intro.querySelector('button').addEventListener('click', () => {
    intro.close();
    content.inert = false;
    document.getElementById('earnings-title').focus({ preventScroll: true });
  });
  content.inert = true;
  intro.showModal();
})();
