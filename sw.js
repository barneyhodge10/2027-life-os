/* network first, so a new upload shows straight away; cached copy when offline */
const CACHE='lifeos-v3';
const FILES=['./','index.html','styles.css','app.js','gym.js','rugby.js','ski.js','calendar.js','wardrobe.js','year.js','boot.js','bg-home.jpg','bg-rugby.jpg','bg-ski.jpg','bg-gym.jpg','bg-wardrobe.jpg','bg-calendar.jpg','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lifeos-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
