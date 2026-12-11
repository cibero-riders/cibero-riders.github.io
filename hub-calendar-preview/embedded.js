(() => {
  const sendHeight = () => parent.postMessage({type:'calendar-preview-height',height:document.documentElement.scrollHeight},location.origin);
  new ResizeObserver(sendHeight).observe(document.querySelector('main'));
  window.addEventListener('load',sendHeight);
})();
