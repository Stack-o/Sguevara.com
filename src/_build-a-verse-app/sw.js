/* Organizar(nos): guarda la app completa para leer sin conexión. VERSION la pone gen_instalable.py según el contenido. */
const PRE='organizarnos-app-',CAJA=PRE+'4ed5adb583',ARCHIVOS=["./", "manifest.webmanifest", "icono-180.png", "icono-192.png", "icono-512.png", "icono-512-recorte.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CAJA).then(c=>c.addAll(ARCHIVOS.map(a=>new Request(a,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==CAJA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(CAJA).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})).then(x=>x||fetch(r)))});
