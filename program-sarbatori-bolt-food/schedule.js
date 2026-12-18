(() => {
 const {cities}=JSON.parse(document.getElementById('holiday-data').textContent);
 const city=document.getElementById('city'), search=document.getElementById('city-search');
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let selected=cities.find(c=>c.id===new URLSearchParams(location.search).get('oras'))||cities.find(c=>c.id==='bucuresti');
 function render(){
  const en=document.documentElement.lang==='en';
  const url=new URL(location.href);url.searchParams.set('oras',selected.id);history.replaceState(null,'',url);
  const labels={normal:en?'Normal schedule':'Program normal',limited:'10:00–20:00',from12:en?'Opens at 12:00':'Deschis de la 12:00'};
  document.getElementById('selected-city').textContent=selected.name;
  document.getElementById('city-source').href=selected.source;
  document.querySelectorAll('[data-day]').forEach((node,i)=>{node.textContent=labels[selected.schedule[i]];node.dataset.kind=selected.schedule[i];});
  const title=en?'Bolt Food holiday schedule 2026–2027, by city | CibeRO':'Program Bolt Food de sărbători 2026–2027, pe orașe | CibeRO';
  const description=en?'Working with Bolt Food over the holidays? Select a city and check the schedule for 25, 26, 31 December 2026 and 1 January 2027.':'Se lucrează la Bolt Food de sărbători? Alege orașul și consultă programul pentru 25, 26, 31 decembrie 2026 și 1 ianuarie 2027.';
  document.title=title;
  document.querySelectorAll('meta[property="og:title"]').forEach(n=>n.content=title);
  document.querySelectorAll('meta[name="description"],meta[property="og:description"]').forEach(n=>n.content=description);
  const ld=document.querySelector('script[type="application/ld+json"]');const data=JSON.parse(ld.textContent);Object.assign(data,{name:title,description,inLanguage:en?'en':'ro'});ld.textContent=JSON.stringify(data);
 }
 function options(){const filtered=cities.filter(c=>norm(c.name).includes(norm(search.value)));city.replaceChildren(...filtered.map(c=>{const o=new Option(c.name,c.id);o.selected=c.id===selected.id;return o;}));city.disabled=!filtered.length;document.getElementById('search-empty').hidden=!!filtered.length;if(filtered.length&&!filtered.some(c=>c.id===selected.id)){selected=filtered[0];render();}}
 city.addEventListener('change',()=>{selected=cities.find(c=>c.id===city.value);const url=new URL(location.href);url.searchParams.set('oras',selected.id);history.replaceState(null,'',url);render();});
 search.addEventListener('input',options);
 document.addEventListener('cibero:language-change',render);
 city.value=selected.id;render();
})();
