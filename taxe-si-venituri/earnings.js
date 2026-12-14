(() => {
  'use strict';
  const text = {
    ro: { direct:'Colaborare directă cu CibeRO', lowerRate:'Comisionul poate scădea când câștigi mai mult', transparent:'Fără rețineri ascunse', directFormula:'Brut × 0,90', other:'Alte forme contractuale', partners:'Prin partenerii noștri', otherCopy:'Nu ai PFA/SRL? Completează formularul și unul din partenerii noștri te va contacta cât mai curând să-ți ofere mai multe detalii.', requestContact:'Vreau să fiu contactat', recommended:'Recomandat', copyright:'© Powered by CibeRO – 2026 | Toate drepturile rezervate', general:'Pe scurt', detailed:'În detaliu', understood:'Am înțeles', 'official-fees':'Acestea sunt formele de colaborare disponibile în prezent la CibeRO. Nu promitem un comision de 7% însoțit de taxe sau rețineri descoperite abia ulterior. Cifrele afișate corespund analizelor reale ale veniturilor și comisioanelor generale.', title:'Simulare Venituri', rate:'LEI / oră · interval estimativ', hours:'Ore lucrate / săptămână', 'hour-unit':'ore',gross:'BRUT ESTIMAT',week:'Săptămână',month:'Lună',year:'An',periodLabel:'Perioada estimării',low:'Scenariul minim · 30 LEI/h',high:'Scenariul maxim · 80 LEI/h',compare:'Compară ce rămâne.', transparency:'Colaborare cu cifrele la vedere.',proof1:'Comisioane explicite',proof2:'Rapoarte de venituri',proof3:'Calendar de plată',proof4:'Suport în CibeRO Manager',cta:'Alege colaborarea', remaining:'Rămas după deducerile afișate',deduction:'Deduceri', fleet:'comision flotă', negotiable:'Comision negociabil la venituri constante', formula:'Formula' },
    en: { direct:'Work directly with CibeRO', lowerRate:'Your commission may decrease as you earn more', transparent:'No hidden deductions', directFormula:'Gross × 0.90', other:'Other contract options', partners:'Through our partners', otherCopy:'Don’t have a PFA or an SRL? Complete the form and one of our partners will contact you as soon as possible with more details.', requestContact:'I’d like to be contacted', recommended:'Recommended', copyright:'© Powered by CibeRO – 2026 | All rights reserved', general:'In brief', detailed:'Detailed Info', understood:'I understand', 'official-fees':'These are the collaboration options currently available at CibeRO. We do not advertise a 7% commission with fees or deductions disclosed later. The figures shown reflect actual analyses of earnings and standard commissions.', title:'Earnings Simulator',rate:'LEI / hour · estimated range',hours:'Hours worked / week','hour-unit':'hours',gross:'ESTIMATED GROSS',week:'Week',month:'Month',year:'Year',periodLabel:'Estimate period',low:'Low scenario · 30 LEI/h',high:'High scenario · 80 LEI/h',compare:'Compare what remains.', transparency:'Collaboration with the figures in view.',proof1:'Explicit commissions',proof2:'Earnings reports',proof3:'Payment calendar',proof4:'CibeRO Manager support',cta:'Choose your arrangement', remaining:'Remaining after displayed deductions',deduction:'Deductions', fleet:'fleet commission', negotiable:'Negotiable commission with consistent earnings', formula:'Formula' },
  };
  const range = document.getElementById('hours');
  const number = document.getElementById('hours-number');
  let language = 'ro';
  try { language = localStorage.getItem('cibero-language') === 'en' ? 'en' : 'ro'; } catch {}
  const periodControl = document.getElementById('earnings-period-control');
  const periodButtons = [...periodControl.querySelectorAll('[data-period]')];
  const grossTitle = document.getElementById('earnings-gross-title');
  let hours = 40;
  let period = 'week';
  const fmt = n => new Intl.NumberFormat(language === 'en' ? 'en-GB' : 'ro-RO', { maximumFractionDigits: 2 }).format(n);
  const remainingLabel = document.getElementById('direct-remaining-label');
  const remaining = document.getElementById('direct-remaining');
  const deductionLabel = document.getElementById('direct-deduction-label');
  const deductions = document.getElementById('direct-deductions');
  function render(syncNumber = true) {
    const t = text[language];
    const data = window.CiberoEarnings.calculate(hours, period);
    const unit = t[period].toLocaleLowerCase(language);
    periodButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.period === period)));
    grossTitle.textContent = unit.toLocaleUpperCase(language);
    hours = data.hours; range.value = hours; if(syncNumber) number.value = hours;
    range.style.setProperty('--progress', `${hours/168*100}%`);
    range.setAttribute('aria-valuetext',`${hours} ${t['hour-unit']}`);
    number.setAttribute('aria-label',t.hours);
    document.getElementById('gross-min').textContent=fmt(data.min.gross);
    document.getElementById('gross-max').textContent=fmt(data.max.gross);
    document.querySelectorAll('[data-hours]').forEach(b=>{b.classList.toggle('active',Number(b.dataset.hours)===hours);b.setAttribute('aria-pressed',String(Number(b.dataset.hours)===hours));});
    const low = data.min.pfa;
    const high = data.max.pfa;
    remainingLabel.textContent = t.remaining + ' / ' + unit;
    remaining.innerHTML = `<span class="amount-end">${fmt(low.remaining)}<small>LEI</small></span><span class="dash">—</span><span class="amount-end">${fmt(high.remaining)}<small>LEI</small></span>`;
    deductionLabel.textContent = t.deduction + ' / ' + unit;
    deductions.textContent = fmt(low.deduction) + ' — ' + fmt(high.deduction) + ' LEI';
    document.getElementById('announced-results').textContent =
      `PFA / SRL · ${unit} · ${fmt(low.remaining)} — ${fmt(high.remaining)} LEI`;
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
    periodControl.setAttribute('aria-label', text[language].periodLabel);
    document.querySelector('[data-view-label]').setAttribute('aria-label', language === 'en' ? 'Level of detail' : 'Nivel de detaliu');
    render();
  }
  periodButtons.forEach(button => button.addEventListener('click', () => {
    if (period === button.dataset.period) return;
    period = button.dataset.period;
    render();
  }));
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
