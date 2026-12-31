// Installing, updating and going full screen. The game itself does not depend on any of this.
const $=i=>document.getElementById(i),ua=navigator.userAgent;
const inApp=/IronKnuckleApp/.test(ua),installed=inApp||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone;
const ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,social=/musical_ly|Bytedance|TikTok|Instagram|FBAN|FBAV|Threads/i.test(ua),touch=matchMedia('(pointer:coarse)').matches;
const btn=$('bI'),tip=$('ins'),pill=$('upd');let ask=null;
const steps=social?['Sentuh menu <b>⋯</b> di penjuru skrin','Pilih <b>Buka dalam pelayar</b>','Tekan <b>Pasang app</b> sekali lagi di sana']
 :ios?['Sentuh butang <b>Kongsi</b> dalam Safari','Pilih <b>Tambah ke Skrin Utama</b>','Buka Iron Knuckle dari ikon barunya']
 :['Buka menu <b>⋮</b> pelayar','Pilih <b>Pasang app</b> atau <b>Tambah ke skrin utama</b>','Buka Iron Knuckle dari ikon barunya'];
$('insL').innerHTML=steps.map(s=>`<li>${s}</li>`).join('');
if(!installed&&(touch||social))btn.hidden=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(!installed)btn.hidden=false});
addEventListener('appinstalled',()=>{btn.hidden=true;tip.hidden=true});
const and=/Android/.test(ua),apk=$('insA'),now=$('insN');let has=false;if(and&&!installed&&!social)fetch('iron-knuckle.apk',{method:'HEAD',cache:'no-store'}).then(r=>{has=r.ok}).catch(()=>{});
const put=async()=>{ask.prompt();const r=await ask.userChoice;ask=null;tip.hidden=true;if(r.outcome==='accepted')btn.hidden=true};
btn.onclick=()=>{if(ask&&!has)return put();$('insL').hidden=!!ask;now.hidden=!ask;apk.hidden=!has;tip.hidden=false;$('insX').focus()};now.onclick=put;
$('insX').onclick=()=>{tip.hidden=true};
// a phone browser gives up its bars on the first touch, where it can
if(touch&&!installed&&document.documentElement.requestFullscreen)$('w').addEventListener('click',()=>{document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})},{once:true});
// a new release: taken at once on the welcome screen, offered on the menu, never in the middle of a fight
const calm=()=>!$('w').hidden||document.getElementById('load');let ready=null;
const offer=go=>{ready=go;if(calm())go();else show()},show=()=>{pill.hidden=!ready||$('mm').hidden};
new MutationObserver(show).observe($('mm'),{attributes:true,attributeFilter:['hidden']});pill.onclick=()=>{pill.disabled=true;pill.textContent='Mengemas kini…';ready?.()};
window.__update=()=>offer(()=>location.reload());
if('serviceWorker'in navigator&&!inApp&&/^https?:/.test(location.protocol)){
  const had=!!navigator.serviceWorker.controller;let gone=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!gone){gone=true;location.reload()}});
  const start=async()=>{const reg=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}),wait=()=>{if(reg.waiting&&navigator.serviceWorker.controller)offer(()=>reg.waiting?.postMessage('go'))};
    wait();reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',wait));const look=()=>reg.update().catch(()=>{});setInterval(look,36e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)look()})};
  const t=setInterval(()=>{if(window.__ready){clearInterval(t);start().catch(()=>{})}},400)}
fetch('version.json',{cache:'no-store'}).then(r=>r.json()).then(v=>{$('ver').textContent='Versi '+v.name}).catch(()=>{});
