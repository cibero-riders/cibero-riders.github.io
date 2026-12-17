(() => {
  const demo = document.querySelector('[data-manager-demo]');
  if (!demo) return;
  const words = {
    ro: {
      eyebrow:'CONTROL ÎNTR-UN SINGUR LOC', title:'Încearcă perspectiva de administrator.',
      intro:'CibeRO Manager este sistemul nostru de administrare pentru flote partenere și curieri, cu automatizări, autofacturare, rapoarte financiare și tichete de suport. Explorează panoul în demonstrația interactivă.',
      workspace:'Flota ta', demo:'Demo interactiv', navigation:'SPAȚIUL TĂU DE LUCRU',
      couriers:'Curieri', recruitment:'Recrutare', support:'Solicitări', finance:'Rapoarte',
      scope:'Vezi doar datele echipei tale, în limita permisiunilor acordate.',
      note:'Demonstrație de prezentare, cu date fictive. Funcțiile disponibile în cont depind de permisiunile și condițiile parteneriatului.',
      all:'Toate platformele', search:'Caută în exemple…', searchLabel:'Caută în panoul demonstrativ', filter:'Filtrează după platformă',
      total:'Curieri în echipă', active:'Conturi active', leads:'Candidați în lucru', tickets:'Solicitări deschise',
      platform:'Platformă', status:'Status', record:'Înregistrare', details:'Vezi detalii', empty:'Niciun rezultat. Încearcă altă căutare.',
      couriersTitle:'Echipa, la o privire', couriersIntro:'Statusuri, platforme și acces rapid la fișa curierului.',
      recruitmentTitle:'De la candidat la curier', recruitmentIntro:'Urmărește fiecare etapă, de la primul contact până la activare.',
      supportTitle:'Fiecare solicitare are un traseu', supportIntro:'Păstrezi contextul și urmărești progresul cererilor echipei.',
      financeTitle:'Rapoarte ușor de urmărit', financeIntro:'Activitate, balanțe și situații de plată, într-un singur loc.',
      tipTitle:'Descoperă panoul', tip:'Schimbă secțiunea, filtrează după platformă sau apasă săgeata unei înregistrări pentru detalii.',
      compactTip:'Apasă săgeata unei înregistrări pentru detalii.',
      courier:'Curier', candidate:'Candidat', activeStatus:'Activ', pending:'În activare', contact:'De contactat', documents:'Verificare acte', ready:'Pregătit de activare',
      vehicle:'Schimbare vehicul', account:'Actualizare cont', processing:'În procesare', received:'Preluată',
      report:'Raport de activitate', balance:'Situație balanțe', available:'Disponibil', updated:'Actualizat',
      courierDetail:'În fișa curierului poți consulta statusul, vehiculul, balanța și istoricul operațiunilor disponibile. Modificările urmează regulile platformei și permisiunile contului.',
      recruitmentDetail:'Organizezi contactarea candidatului, verificarea documentelor și pașii de onboarding. Activarea depinde de disponibilitatea platformei.',
      supportDetail:'Soliciți o actualizare, urmărești stadiul și păstrezi istoricul comunicării. Echipa CIBERO preia operațiunile care necesită procesare centralizată.',
      financeDetail:'Consulți activitatea și situațiile financiare disponibile pentru echipa ta. Condițiile de plată și decontare se stabilesc în cadrul parteneriatului.'
    },
    en: {
      eyebrow:'CONTROL IN ONE PLACE', title:'Try the administrator’s perspective.',
      intro:'CibeRO Manager is our management system for partner fleets and couriers, with automation, self-billing, financial reports and support tickets. Explore the dashboard in the interactive demo.',
      workspace:'Your fleet', demo:'Interactive demo', navigation:'YOUR WORKSPACE',
      couriers:'Couriers', recruitment:'Recruitment', support:'Requests', finance:'Reports',
      scope:'Access is limited to your team’s data and the permissions granted.',
      note:'Presentation demo with fictional data. Features available in your account depend on permissions and partnership terms.',
      all:'All platforms', search:'Search examples…', searchLabel:'Search the demo dashboard', filter:'Filter by platform',
      total:'Team couriers', active:'Active accounts', leads:'Candidates in progress', tickets:'Open requests',
      platform:'Platform', status:'Status', record:'Record', details:'View details', empty:'No results. Try another search.',
      couriersTitle:'Your team at a glance', couriersIntro:'Statuses, platforms and quick access to courier profiles.',
      recruitmentTitle:'From candidate to courier', recruitmentIntro:'Follow every stage, from first contact to activation.',
      supportTitle:'Every request has a clear path', supportIntro:'Keep the context and track your team’s requests.',
      financeTitle:'Easy-to-follow reports', financeIntro:'Activity, balances and payment statements in one place.',
      tipTitle:'Explore the dashboard', tip:'Switch sections, filter by platform or select a record’s arrow to see details.',
      compactTip:'Select a record’s arrow to see details.',
      courier:'Courier', candidate:'Candidate', activeStatus:'Active', pending:'Activating', contact:'To contact', documents:'Document review', ready:'Ready to activate',
      vehicle:'Vehicle change', account:'Account update', processing:'Processing', received:'Received',
      report:'Activity report', balance:'Balance statement', available:'Available', updated:'Updated',
      courierDetail:'A courier profile brings together status, vehicle, balance and available operation history. Changes follow platform rules and account permissions.',
      recruitmentDetail:'Organise candidate contact, document checks and onboarding steps. Activation depends on platform availability.',
      supportDetail:'Request an update, follow its status and keep communication history. CIBERO handles operations requiring centralised processing.',
      financeDetail:'View available activity and financial statements for your team. Payment and settlement terms are agreed as part of the partnership.'
    }
  };
  const colours = { 'Bolt Food':'#3bd49a', Glovo:'#edc54a', Wolt:'#42cce7' };
  const couriers = [
    ['01','Bolt Food','București','activeStatus'], ['02','Glovo','Cluj-Napoca','activeStatus'],
    ['03','Wolt','Iași','activeStatus'], ['04','Bolt Food','Brașov','pending'],
    ['05','Glovo','Constanța','activeStatus'], ['06','Wolt','Timișoara','pending']
  ];
  const records = {
    couriers: couriers.map(([id,platform,city,status])=>({id,platform,city,status,name:'courier',tone:status==='activeStatus'?'green':''})),
    recruitment:[['01','Bolt Food','București','contact'],['02','Glovo','Cluj-Napoca','documents'],['03','Wolt','Iași','ready']].map(([id,platform,city,status])=>({id,platform,city,status,name:'candidate',tone:''})),
    support:[{id:'104',platform:'Bolt Food',city:'București',name:'vehicle',status:'processing'},{id:'105',platform:'Wolt',city:'Iași',name:'account',status:'received'}],
    finance:[{id:'01',platform:'Bolt Food',city:'',name:'report',status:'available',tone:'green'},{id:'02',platform:'Glovo',city:'',name:'report',status:'available',tone:'green'},{id:'03',platform:'Wolt',city:'',name:'report',status:'available',tone:'green'},{id:'04',platform:'Glovo',city:'',name:'balance',status:'updated',tone:'green'}]
  };
  const panel = demo.querySelector('[data-demo-panel]');
  const tabs = [...demo.querySelectorAll('[data-demo-view]')];
  const search = demo.querySelector('input');
  const filter = demo.querySelector('select');
  const compact = demo.hasAttribute('data-manager-compact');
  const normalise = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  let view = 'couriers';
  let selected = null;
  const copy = () => words[document.documentElement.lang === 'en' ? 'en' : 'ro'];
  function render(animate = false) {
    const t = copy();
    demo.querySelectorAll('[data-demo-copy]').forEach(node => { node.textContent=t[node.dataset.demoCopy]; });
    document.querySelectorAll('[data-manager-copy]').forEach(node => { node.textContent=t[node.dataset.managerCopy]; });
    if (search) {
      search.placeholder=t.search;
      search.setAttribute('aria-label',t.searchLabel);
    }
    if (filter) {
      filter.setAttribute('aria-label',t.filter);
      filter.options[0].textContent=t.all;
    }
    demo.querySelector('[data-demo-title]').textContent=t[view+'Title'];
    demo.querySelector('[data-demo-intro]').textContent=t[view+'Intro'];
    tabs.forEach(tab=>{const active=tab.dataset.demoView===view;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;});
    panel.setAttribute('aria-labelledby',`md-tab-${view}`);
    const platform = filter?.value || 'all';
    const query = normalise(search?.value || '');
    const rows = compact ? records[view].slice(0, 3) : records[view].filter(row =>
      (platform==='all'||platform===row.platform) &&
      normalise(`${t[row.name]} ${row.id} ${row.city} ${row.platform} ${t[row.status]}`).includes(query));
    panel.innerHTML=`<div class="md-panel-content${animate === true ? ' md-enter' : ''}"><table class="md-table"><thead><tr><th scope="col">${t.record}</th><th scope="col">${t.platform}</th><th scope="col">${t.status}</th><th scope="col"><span class="md-sr-only">${t.details}</span></th></tr></thead><tbody>${rows.length ? rows.map(row=>`<tr><td><div class="md-person"><span class="md-avatar" aria-hidden="true">${row.id}</span><div><strong>${t[row.name]} ${view==='couriers'||view==='recruitment'?row.id:''}</strong><small>${row.city||row.platform}${row.city?'<span class="md-mobile-platform"> · '+row.platform+'</span>':''}</small></div></div></td><td><span class="md-platform" style="--platform-color:${colours[row.platform]}">${row.platform}</span></td><td><span class="md-status" data-tone="${row.tone||''}">${t[row.status]}</span></td><td><button class="md-details-button" type="button" data-demo-record="${row.id}" aria-expanded="${selected===row.id}" aria-controls="md-detail" aria-label="${t.details}: ${t[row.name]} ${row.id}">↗</button></td></tr>`).join(''):`<tr><td colspan="4">${t.empty}</td></tr>`}</tbody></table></div>`;
    const row=rows.find(item=>item.id===selected);
    demo.querySelector('[data-demo-detail-title]').textContent=row?`${t[row.name]} ${row.id} · ${row.platform}`:t.tipTitle;
    demo.querySelector('[data-demo-detail-body]').textContent=row?t[view==='couriers'?'courierDetail':view+'Detail']:
      compact ? t.compactTip : t.tip;
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>{
      view=tab.dataset.demoView;
      selected=null;
      if (search) search.value='';
      if (filter) filter.value='all';
      render(true);
    });
    tab.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(['ArrowRight','ArrowDown'].includes(event.key)?1:-1)+tabs.length)%tabs.length;
      tabs[next].click();tabs[next].focus({preventScroll:true});
    });
  });
  panel.addEventListener('click',event=>{
    const button=event.target.closest('[data-demo-record]');if(!button)return;
    const id=button.dataset.demoRecord;selected=selected===id?null:id;render();
    panel.querySelector(`[data-demo-record="${id}"]`)?.focus({preventScroll:true});
  });
  search?.addEventListener('input',()=>{selected=null;render();});
  filter?.addEventListener('change',()=>{selected=null;render();});
  document.addEventListener('cibero:language-change',render);
  render();
})();
