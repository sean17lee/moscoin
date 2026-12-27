// Keeps a copy of the app on the phone. It opens from that copy at once, then fetches a newer one for next time.
// Entries are never touched here: they live in the phone's own database.
const NAME='moscoin-1',APP=['./','index.html','app.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const FONT='https://fonts.googleapis.com/css2?family=Gloock&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400&display=swap';
async function fonts(c){ // the font list, and the plain Latin files in it
  const r=await fetch(FONT),css=await r.clone().text();await c.put(FONT,r);
  const U=css.split('/*').filter(b=>/^ latin(-ext)? \*\//.test(b)).flatMap(b=>[...b.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]));
  await Promise.all([...new Set(U)].map(async u=>c.put(u,await fetch(u))))}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(NAME);await c.addAll(APP.map(u=>new Request(u,{cache:'no-cache'})));await fonts(c).catch(()=>{});await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('moscoin-')&&k!==NAME)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!font&&u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(NAME),key=q.mode==='navigate'?'./':font?q.url:q,hit=await c.match(key,{ignoreSearch:!font});
    if(font&&hit)return hit;
    const get=fetch(font?q.url:new Request(q.mode==='navigate'?'./':q.url,{cache:'no-cache'})).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(hit){e.waitUntil(get.catch(()=>{}));return hit}return get})())});
