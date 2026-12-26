const C='lawaeh-v2',F=['./','index.html','style.css','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','lib/pdf.min.js','lib/pdf.worker.min.js','lib/mammoth.browser.min.js','fonts/arabic-400.woff2','fonts/arabic-700.woff2','fonts/latin-400.woff2','fonts/latin-700.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F).then(()=>self.skipWaiting()))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok&&e.request.url.includes('/ocr/')){const x=n.clone();caches.open(C).then(c=>c.put(e.request,x))}return n}))));
