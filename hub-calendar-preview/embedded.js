(() => {
  const main=document.querySelector('main');let previous=0;
  let settingsReceived=false;
  const sendHeight=(force=false)=>{if(!settingsReceived||!main.querySelector('.day'))return;const height=Math.ceil(main.getBoundingClientRect().height + 2);if(!force&&height===previous)return;previous=height;parent.postMessage({type:'calendar-preview-height',height},location.origin);};
  new ResizeObserver(()=>sendHeight()).observe(main);
  window.addEventListener('load',()=>sendHeight(true));
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==parent||event.data?.type!=='calendar-preview-measure')return;
    settingsReceived=true;
    sendHeight(true);
  });
})();
