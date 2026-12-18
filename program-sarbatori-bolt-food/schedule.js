(() => {
 const {cities}=JSON.parse(document.getElementById('holiday-data').textContent);
 const city=document.getElementById('city'), search=document.getElementById('city-search');
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let selected=cities.find(c=>c.id===new URLSearchParams(location.search).get('oras'))||cities.find(c=>c.id==='bucuresti');
 function render(updateURL=false){
  const en=document.documentElement.lang==='en';
  if(updateURL===true){const url=new URL(location.href);url.searchParams.set('oras',selected.id);history.replaceState(null,'',url);}
  const labels={normal:en?'Normal schedule':'Program normal',limited:'10:00–20:00',from12:en?'Opens at 12:00':'Deschis de la 12:00'};
  document.getElementById('selected-city').textContent=selected.name;
  document.querySelectorAll('[data-day]').forEach((node,i)=>{node.textContent=labels[selected.schedule[i]];node.dataset.kind=selected.schedule[i];});
  const title=en?'Bolt Food Christmas and New Year schedule 2026–2027 | CibeRO':'Program Bolt Food Crăciun și Revelion 2026–2027 | CibeRO';
  const description=en?'Bolt Food Christmas and New Year schedule 2026–2027 for 45 cities. Check 25, 26, 31 December and 1 January, with the source notices.':'Program Bolt Food de Crăciun, Revelion și Anul Nou 2026–2027 în 45 de orașe. Consultă datele de 25, 26, 31 decembrie și 1 ianuarie, cu sursele informărilor.';
  document.title=title;
  document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(n=>n.content=title);
  document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(n=>n.content=description);
  const ld=document.querySelector('script[type="application/ld+json"]');const data=JSON.parse(ld.textContent);Object.assign(data['@graph'].find(n=>n['@type']==='WebPage'),{name:title,description,inLanguage:en?'en':'ro'});ld.textContent=JSON.stringify(data);
 }
 function options(){const filtered=cities.filter(c=>norm(c.name).includes(norm(search.value)));city.replaceChildren(...filtered.map(c=>{const o=new Option(c.name,c.id);o.selected=c.id===selected.id;return o;}));city.disabled=!filtered.length;document.getElementById('search-empty').hidden=!!filtered.length;if(filtered.length&&!filtered.some(c=>c.id===selected.id)){selected=filtered[0];render(true);}}
 city.addEventListener('change',()=>{selected=cities.find(c=>c.id===city.value);render(true);});
 search.addEventListener('input',options);
 document.addEventListener('cibero:language-change',render);
 city.value=selected.id;render();
})();
