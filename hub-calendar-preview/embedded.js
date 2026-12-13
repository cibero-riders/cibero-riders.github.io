(() => {
  const main=document.querySelector('main');let previous=0;
  const sendHeight=()=>{const height=Math.ceil(main.getBoundingClientRect().height + 2);if(height===previous)return;previous=height;parent.postMessage({type:'calendar-preview-height',height},location.origin);};
  new ResizeObserver(sendHeight).observe(main);window.addEventListener('load',sendHeight);
})();
