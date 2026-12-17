(() => {
  'use strict';
  const text = {
    ro: { direct:'Colaborare directă cu CibeRO', lowerRate:'10% reprezintă comisionul integral perceput de flotă', transparent:'Fără alte comisioane suplimentare sau taxe administrative ascunse ori necomunicate', directFormula:'Brut × 0,90', other:'Alte forme contractuale', partnerTerms:"Flotele partenere pot oferi alte forme de colaborare, cu condiții comerciale, comisioane și taxe personalizate pentru fiecare flotă parteneră. Condițiile specifice sunt comunicate înaintea începerii colaborării.", partners:'Prin partenerii noștri', otherCopy:'Nu ai PFA/SRL? Completează formularul și unul din partenerii noștri te va contacta cât mai curând să-ți ofere mai multe detalii.', requestContact:'Vreau să fiu contactat', recommended:'Recomandat', copyright:'© Powered by CibeRO – 2026 | Toate drepturile rezervate', general:'Pe scurt', detailed:'În detaliu', title:'Cât poți câștiga ca și curier', subtitle:'Estimează venitul brut și suma rămasă după comisionul flotei, în funcție de orele lucrate săptămânal și perioada aleasă.', rate:'LEI / oră · interval estimativ', hours:'Ore lucrate / săptămână', 'hour-unit':'ore',gross:'BRUT ESTIMAT',week:'Săptămână',month:'Lună',year:'An',periodLabel:'Perioada estimării',low:'Scenariul minim · 30 LEI/h',high:'Scenariul maxim · 80 LEI/h',compare:'Compară ce rămâne.',cta:'Alege colaborarea', remaining:'Rămas după deducerile afișate',deduction:'Deduceri', fleet:'comision flotă', negotiable:'Obligațiile fiscale legale sunt distincte de comisionul flotei', formula:'Formula' },
    en: { direct:'Work directly with CibeRO', lowerRate:'10% is the full commission charged by the fleet', transparent:'No additional fleet commissions or hidden or undisclosed administrative fees', directFormula:'Gross × 0.90', other:'Other contract options', partnerTerms:"Partner fleets may offer other collaboration options, with commercial terms, commissions and fees specific to each partner fleet. Specific terms are communicated before collaboration starts.", partners:'Through our partners', otherCopy:'Don’t have a PFA or an SRL? Complete the form and one of our partners will contact you as soon as possible with more details.', requestContact:'I’d like to be contacted', recommended:'Recommended', copyright:'© Powered by CibeRO – 2026 | All rights reserved', general:'In brief', detailed:'Detailed Info', title:'How much can you earn as a courier', subtitle:'Estimate gross earnings and the amount remaining after the fleet commission, based on weekly working hours and the selected period.',rate:'LEI / hour · estimated range',hours:'Hours worked / week','hour-unit':'hours',gross:'ESTIMATED GROSS',week:'Week',month:'Month',year:'Year',periodLabel:'Estimate period',low:'Low scenario · 30 LEI/h',high:'High scenario · 80 LEI/h',compare:'Compare what remains.',cta:'Choose your arrangement', remaining:'Remaining after displayed deductions',deduction:'Deductions', fleet:'fleet commission', negotiable:'Statutory tax obligations are separate from the fleet commission', formula:'Formula' },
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
    document.querySelectorAll('[data-copy]').forEach(e=>{e.textContent=text[language][e.dataset.copy];});
    periodControl.setAttribute('aria-label', text[language].periodLabel);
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

})();
