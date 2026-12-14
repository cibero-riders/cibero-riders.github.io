(() => {
  const storeKey = 'cibero-hub-guide-v1';
  const sessionKey = 'cibero-hub-guide-session-v1';
  const day = new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Bucharest',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  let saved = {}; let visited = false;
  try { saved = JSON.parse(localStorage.getItem(storeKey) || '{}'); } catch {}
  try { visited = sessionStorage.getItem(sessionKey) === 'seen'; sessionStorage.setItem(sessionKey, 'seen'); } catch {}
  if (visited || saved.day === day) return;
  const confirmed = saved.confirmed === true;
  try { localStorage.setItem(storeKey, JSON.stringify({day,confirmed})); } catch {}
  document.body.insertAdjacentHTML('beforeend', "  <dialog class=\"support-guide\" id=\"support-guide\" closedby=\"none\" aria-labelledby=\"support-guide-title\">\r\n    <form method=\"dialog\">\r\n      <header class=\"support-guide-header\">\r\n        <h1 id=\"support-guide-title\" tabindex=\"-1\" autofocus>\r\n          <span data-guide-language=\"ro\">Pentru suport:</span>\r\n          <span data-guide-language=\"en\" hidden>For support:</span>\r\n        </h1>\r\n      </header>\r\n      <div class=\"support-guide-content\">\r\n        <div data-guide-language=\"ro\">\r\n          <section class=\"support-guide-section\">\r\n            <h2>deschizi un ticket către FLOTĂ când:</h2>\r\n            <ul>\r\n              <li>ai o problemă cu raportul sau plata primită</li>\r\n              <li>vrei să modifici datele contului, cum ar fi vehiculul, IBAN-ul sau numărul de telefon</li>\r\n              <li>vrei să închei colaborarea și să stabilești ce se întâmplă cu conturile active, dacă este cazul</li>\r\n              <li>vrei să anunți o pauză de cel puțin o săptămână, ca să-ți păstrezi conturile în siguranță până revii</li>\r\n            </ul>\r\n          </section>\r\n          <section class=\"support-guide-section\">\r\n            <h2>Contactezi ASISTENȚA din aplicație când:</h2>\r\n            <ul>\r\n              <li>ai o problemă cu o comandă activă (de exemplu, clientul nu răspunde sau nu găsești locația de ridicare)</li>\r\n              <li>informațiile afișate sunt incorecte sau ai o problemă tehnică în Bolt Courier, Glovo Rider ori Wolt Partner (dacă administratorul află de o defecțiune generală, va informa curierii)</li><li>asistența îți spune să iei legătura cu administratorul flotei</li>\r\n            </ul>\r\n          </section>\r\n        </div>\r\n        <div data-guide-language=\"en\" hidden>\r\n          <section class=\"support-guide-section\">\r\n            <h2>Open a ticket with your FLEET when:</h2>\r\n            <ul>\r\n              <li>you have an issue with a report or payment you received</li>\r\n              <li>you need to change account details such as your vehicle, IBAN or phone number</li>\r\n              <li>you want to end your collaboration and decide what happens to any active accounts</li>\r\n              <li>you want to report a break of at least one week to keep your accounts safe until you return</li>\r\n            </ul>\r\n          </section>\r\n          <section class=\"support-guide-section\">\r\n            <h2>Contact in-app SUPPORT when:</h2>\r\n            <ul>\r\n              <li>you have an issue with an active order (for example, the customer does not respond or you cannot find the pickup location)</li>\r\n              <li>incorrect information is shown or you encounter a technical issue in Bolt Courier, Glovo Rider or Wolt Partner (if your fleet administrator learns of a widespread issue, they will let couriers know)</li><li>in-app support asks you to contact your fleet administrator</li>\r\n            </ul>\r\n          </section>\r\n        </div>\r\n      </div>\r\n      <footer class=\"support-guide-actions\">\r\n        <label><input type=\"checkbox\" name=\"understood\" required><span data-guide-language=\"ro\">Am înțeles</span><span data-guide-language=\"en\" hidden>I understand</span></label>\r\n        <button type=\"submit\" disabled><span data-guide-language=\"ro\">Mergi la Hub →</span><span data-guide-language=\"en\" hidden>Go to Hub →</span></button>\r\n      </footer>\r\n    </form>\r\n  </dialog>");
  const guide = document.getElementById('support-guide');
  const form = guide.querySelector('form');
  const checkbox = form.elements.understood;
  const enter = form.querySelector('button');
  let acknowledged = false;

  function syncLanguage() {
    const language = document.documentElement.lang === 'en' ? 'en' : 'ro';
    guide.querySelectorAll('[data-guide-language]').forEach(element => {
      element.hidden = element.dataset.guideLanguage !== language;
    });
  }

  checkbox.addEventListener('change', () => { enter.disabled = !checkbox.checked; });
  guide.addEventListener('cancel', event => event.preventDefault());
  document.addEventListener('keydown', event => {
    if (guide.open && event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  guide.addEventListener('close', () => {
    if (!acknowledged && !guide.open) guide.showModal();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!confirmed && !checkbox.checked) return;
    try { localStorage.setItem(storeKey, JSON.stringify({day,confirmed:true})); } catch {}
    acknowledged = true;
    guide.close();
    const destination = [...document.querySelectorAll('dialog[open]')].at(-1);
    (destination?.querySelector('button') || document.querySelector('.hub-action'))?.focus({ preventScroll: true });
  });

  syncLanguage();
  new MutationObserver(syncLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  form.reset();
  checkbox.required = !confirmed;
  checkbox.closest("label").hidden = confirmed;
  enter.disabled = !confirmed;
  if (document.documentElement.dataset.languageReady === 'true' || !document.documentElement.hasAttribute('data-language-prompt')) guide.showModal();
  else document.addEventListener('cibero:language-ready', () => guide.showModal(), { once: true });
})();
