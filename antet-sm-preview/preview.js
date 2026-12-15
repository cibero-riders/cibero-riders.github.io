(() => {
  const button=document.querySelector('.menu-toggle'),navigation=document.querySelector('#main-nav');
  button.addEventListener('click',()=>{const open=navigation.classList.toggle('open');button.setAttribute('aria-expanded',String(open));});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&navigation.classList.contains('open')){navigation.classList.remove('open');button.setAttribute('aria-expanded','false');button.focus();}});
})();
