(() => {
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  const key = 'cibero-welcome-v1';
  const repeatAfter = 15 * 60 * 1000;
  function showWelcome() {
  try {
    const lastShown = Number(localStorage.getItem(key));
    if (lastShown && Date.now() - lastShown < repeatAfter) return;
  } catch {}
  // A direct audience link already expresses the visitor's intent.
  if (['#curieri', '#sub-flote'].includes(location.hash)) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'welcome-guide';
  dialog.setAttribute('aria-labelledby', 'welcome-title');
  let english = document.documentElement.lang === 'en';
  dialog.innerHTML = `<button type="button" class="welcome-close" aria-label="${english ? 'Close' : 'Închide'}">×</button><h2 id="welcome-title">${english ? 'Where would you like to go?' : 'În ce direcție pornim?'}</h2><div class="welcome-options"><button data-welcome="courier"><span aria-hidden="true">↗</span>${english ? 'I want to deliver independently' : 'M-ar interesa să livrez independent'}</button><button data-welcome="subfleet"><span aria-hidden="true">⌘</span>${english ? 'I want to partner as a fleet' : 'M-ar interesa să colaborez ca flotă'}</button><button data-welcome="explore"><span aria-hidden="true">◎</span>${english ? 'Just passing by…' : 'Eram prin trecere...'}</button></div>`;
  document.body.append(dialog);
  const remember = () => { try { localStorage.setItem(key, String(Date.now())); } catch {} };
  dialog.addEventListener('close', remember);
  dialog.querySelector('.welcome-close').onclick = () => dialog.close();
  dialog.querySelectorAll('[data-welcome]').forEach(button => button.onclick = () => {
    remember(); dialog.close();
    if (button.dataset.welcome !== 'explore') {
      document.dispatchEvent(new CustomEvent('cibero:welcome-choice', { detail: button.dataset.welcome }));
    } else {
      const toast = document.createElement('p'); toast.className = 'welcome-toast'; toast.setAttribute('role','status');
      toast.textContent = english ? 'Feel free to explore.' : 'Simte-te liber/ă să explorezi.';
      document.body.append(toast); setTimeout(() => toast.remove(), 4000);
    }
  });
  const syncLanguage = () => {
    english = document.documentElement.lang === 'en';
    dialog.querySelector('h2').textContent = english ? 'Where would you like to go?' : 'În ce direcție pornim?';
    dialog.querySelector('.welcome-close').setAttribute('aria-label', english ? 'Close' : 'Închide');
    const labels = english ? ['I want to deliver independently','I want to partner as a fleet','Just passing by…'] : ['M-ar interesa să livrez independent','M-ar interesa să colaborez ca flotă','Eram prin trecere...'];
    dialog.querySelectorAll('[data-welcome]').forEach((button,index)=>{button.lastChild.textContent=labels[index];});
  };
  new MutationObserver(syncLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('cibero:language-change',syncLanguage);
  remember();
  dialog.showModal();
  }
  if (document.documentElement.dataset.languageReady === 'true') showWelcome();
  else document.addEventListener('cibero:language-ready', showWelcome, { once: true });
})();
