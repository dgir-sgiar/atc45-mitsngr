// Solo cachear el shell estático; excluir datos, API, imágenes capturadas y credenciales.
const CACHE='atc45-mitsngr-dev-006';
const SHELL=['./index.html','./app-v006.css','./app-v006.js','./app-v005.css','./app-v005.js','./app.css','./app.js','./modelo.js','./instrumento.js','./vault.js','./transport.js','./config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('atc45-mitsngr-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),root=new URL('./',self.location.href);
 if(e.request.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 const allowed=SHELL.some(p=>new URL(p,root).pathname===u.pathname);
 if(e.request.mode==='navigate') {e.respondWith(fetch(e.request).catch(()=>caches.match(new URL('./index.html',root))));return}
 if(allowed)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});

self.addEventListener('message',e=>{if(e.data?.type==='ATC45_SKIP_WAITING')self.skipWaiting();if(e.data?.type==='ATC45_BUILD'&&e.ports?.[0])e.ports[0].postMessage({build:6})});
