window.addEventListener('message', event => {
  const frame = document.querySelector('.preview-calendar');
  if (event.origin !== location.origin || event.source !== frame?.contentWindow || event.data?.type !== 'calendar-preview-height') return;
  frame.style.height = `${Math.max(500,Math.min(4000,Number(event.data.height) || 0))}px`;
});
