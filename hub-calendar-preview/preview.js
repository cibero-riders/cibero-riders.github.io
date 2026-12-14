const calendarFrame = document.querySelector('.preview-calendar');
const paymentDialog = document.getElementById('plati-dialog');
const loadingStatus = paymentDialog?.querySelector('.preview-calendar-loading');
const legacyCalendar = paymentDialog?.querySelector('.preview-old-content');
let loadTimeout;

window.addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== calendarFrame?.contentWindow || event.data?.type !== 'calendar-preview-height') return;
  calendarFrame.style.height = `${Math.max(500,Math.min(4000,Number(event.data.height) || 0))}px`;
  clearTimeout(loadTimeout);
  if (loadingStatus) loadingStatus.hidden = true;
  if (legacyCalendar) legacyCalendar.hidden = true;
  calendarFrame.hidden = false;
});
const dayDialog = document.createElement('dialog');
dayDialog.className = 'calendar-day-dialog';
document.body.append(dayDialog);
window.addEventListener('message', event => {
  if(event.origin !== location.origin || event.source !== calendarFrame?.contentWindow || event.data?.type !== 'calendar-day-open') return;
  dayDialog.innerHTML = event.data.markup;
  dayDialog.setAttribute('aria-labelledby','mobile-day-title');
  dayDialog.querySelector('button').addEventListener('click',()=>dayDialog.close());
  if(!dayDialog.open) dayDialog.showModal();
});
dayDialog.addEventListener('click',event=>{if(event.target===dayDialog){const r=dayDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dayDialog.close();}});

function syncCalendarSettings() {
  const { lang, dataset } = document.documentElement;
  if (loadingStatus) {
    const failed = loadingStatus.hasAttribute('data-load-failed');
    loadingStatus.textContent = lang === 'en'
      ? (failed ? 'The interactive calendar could not load.' : 'Loading the payment calendar…')
      : (failed ? 'Calendarul interactiv nu s-a putut încărca.' : 'Se încarcă calendarul de plăți…');
  }
  calendarFrame?.contentWindow?.postMessage({ type: 'calendar-settings', language: lang, theme: dataset.theme }, location.origin);
  calendarFrame?.contentWindow?.postMessage({ type: 'calendar-preview-measure' }, location.origin);
}

calendarFrame?.addEventListener('load', syncCalendarSettings);
new MutationObserver(syncCalendarSettings).observe(document.documentElement, { attributeFilter: ['lang', 'data-theme'] });

if (paymentDialog && calendarFrame?.dataset.src) {
  const loadCalendar = () => {
    if (!paymentDialog.open) return;
    observer.disconnect();
    calendarFrame.src = calendarFrame.dataset.src;
    loadTimeout = setTimeout(() => {
      if (calendarFrame.hidden) {
        loadingStatus?.setAttribute('data-load-failed', '');
        if (legacyCalendar) legacyCalendar.hidden = false;
        syncCalendarSettings();
      }
    }, 12000);
  };
  const observer = new MutationObserver(loadCalendar);
  observer.observe(paymentDialog, { attributeFilter: ['open'] });
  loadCalendar();
}

syncCalendarSettings();
