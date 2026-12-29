// Keeps the whole game on the device. BUILD changes with every release, which is what makes the browser fetch a new one;
// only files whose fingerprint changed are downloaded, the rest are copied across from the old set.
const BUILD='__BUILD__',NAME='iron-knuckle-'+BUILD;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const list=await(await fetch('version.json',{cache:'no-store'})).json(),box=await caches.open(NAME+'-new');
  let old=null,was={};for(const k of await caches.keys())if(k.startsWith('iron-knuckle-')&&!k.endsWith('-new')){old=await caches.open(k);const v=await old.match('version.json');was=v?(await v.json()).files:{}}
  for(const[f,sum]of Object.entries(list.files)){
    let r=old&&was[f]===sum?await old.match(f):null;
    if(!r){r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw Error(f+' '+r.status)}
    await box.put(f,r)}
  const done=await caches.open(NAME);for(const q of await box.keys())await done.put(q,await box.match(q));
  await done.put('version.json',new Response(JSON.stringify(list),{headers:{'content-type':'application/json'}}));await caches.delete(NAME+'-new')
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('iron-knuckle-')&&k!==NAME)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json'))return;
  e.respondWith((async()=>{const c=await caches.open(NAME),r=await c.match(u.pathname.endsWith('/')?'index.html':e.request,{ignoreSearch:true});return r||fetch(e.request)})())});
