const CACHE='fms-shell-v1';
const SHELL=['/','/manifest.webmanifest','/icons/fms-192.png','/icons/fms-512.png','/icons/fms-32.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin)return;if(u.pathname==='/api/dashboard')return;if(e.request.method==='GET')e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));});
