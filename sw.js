// Keeps a copy of the app on the device so it opens without internet
const CACHE='quest-v1';
const LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.js';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',LIB];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
const keep=(req,res)=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res};
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET')return;
 if(url.origin===location.origin){
  // newest version when online; saved copy if offline or very slow
  const net=fetch(req).then(r=>keep(req,r));
  const saved=()=>caches.match(req,{ignoreSearch:true});
  e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>saved().then(r=>r||net)));
 }else if(['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname))
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>keep(req,x))));
 // Supabase requests are never cached
});
