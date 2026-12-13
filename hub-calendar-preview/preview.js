window.addEventListener('message', event => {
  const frame = document.querySelector('.preview-calendar');
  if (event.origin !== location.origin || event.source !== frame?.contentWindow || event.data?.type !== 'calendar-preview-height') return;
  frame.style.height = `${Math.max(500,Math.min(4000,Number(event.data.height) || 0))}px`;
});
const dayDialog = document.createElement('dialog');
dayDialog.className = 'calendar-day-dialog';
document.body.append(dayDialog);
window.addEventListener('message', event => {
  const frame = document.querySelector('.preview-calendar');
  if(event.origin !== location.origin || event.source !== frame?.contentWindow || event.data?.type !== 'calendar-day-open') return;
  dayDialog.innerHTML = event.data.markup;
  dayDialog.setAttribute('aria-labelledby','mobile-day-title');
  dayDialog.querySelector('button').addEventListener('click',()=>dayDialog.close());
  if(!dayDialog.open) dayDialog.showModal();
});
dayDialog.addEventListener('click',event=>{if(event.target===dayDialog){const r=dayDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dayDialog.close();}});

const syncCalendarLanguage=()=>{const frame=document.querySelector('.preview-calendar');frame?.contentWindow?.postMessage({type:'calendar-settings',language:document.documentElement.lang},location.origin);frame?.contentWindow?.postMessage({type:'calendar-preview-measure'},location.origin);};
document.querySelector('.preview-calendar')?.addEventListener('load',syncCalendarLanguage);
new MutationObserver(syncCalendarLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

syncCalendarLanguage();
