/* EXT40: install as an app (PWA) + offline cache. Needs https or localhost; does nothing from file:// */
(function(){
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
    addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});}
  const row=$('#instRow'),btn=$('#instBtn'),note=$('#instNote');if(!row)return;
  const standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone;
  if(standalone)return;
  let dp=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;row.style.display='block';note.textContent='';});
  addEventListener('appinstalled',()=>{dp=null;row.style.display='none';});
  btn.onclick=async()=>{if(!dp)return;dp.prompt();try{await dp.userChoice;}catch(e){}dp=null;row.style.display='none';};
  // iPhone / iPad Safari has no install prompt: show the manual steps
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios&&/^https:$/.test(location.protocol)){row.style.display='block';btn.style.display='none';note.textContent='To install: tap the Share button in Safari, then "Add to Home Screen".';}
})();
