// Service worker Supporto-Triage: pagina dalla rete per al massimo 3 secondi, poi copia salvata; file statici dalla copia salvata.
const V="triage-gft-v5",WAIT=3000;
const FILES=["./","./index.html","./manifest.webmanifest","./icons/icon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("triage-gft")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
const page=req=>new Promise(res=>{let done=false;const fc=()=>caches.match("./index.html").then(r=>r||caches.match("./"));
 const t=setTimeout(()=>fc().then(r=>{if(r&&!done){done=true;res(r)}}),WAIT);
 fetch(req,{cache:"no-cache"}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put("./index.html",c));}if(!done){done=true;clearTimeout(t);res(r)}})
 .catch(()=>fc().then(r=>{if(!done){done=true;clearTimeout(t);res(r||Response.error())}}));});
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;const u=new URL(q.url);if(u.origin!==location.origin)return;
 if(q.mode==="navigate"||q.destination==="document"){e.respondWith(page(q));return;}
 e.respondWith(caches.match(q,{ignoreSearch:true}).then(h=>h||fetch(q).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(q,c));}return r;})));});
