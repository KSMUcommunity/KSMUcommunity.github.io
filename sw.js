const CACHE='kgmu-v201';
/* расписание групп (data/g/*.js) — отдельный кэш: при выходе новой версии сайта не стирается, иначе офлайн пропадали бы пары */
const DATA='kgmu-data';
const ASSETS=['./group-loader.js','./boot.js','./design.js','./group-link.js','./schedule.js','./schedule-language.js','./','./index.html','./schedule-data.js','./img/kgmu-logo.webp','./img/ksmu-mark.webp','./img/ksmu-logo.webp','./cloud-sync.js','./community-extras.js','./kg-base.css','./kg-app.css','./kg-e.css','./fonts/inter-latin.woff2','./fonts/inter-cyrillic.woff2','./fonts/inter-cyrillic-ext.woff2','./kg-app.js','./kg-language.js','./rating.js','./rating-guide.js','./rating-ui.js','./rating.css','./rating-guide.css','./manifest.webmanifest','./img/favicon-32.png','./img/favicon-64.png','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kgmu-')&&k!==CACHE&&k!==DATA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch', e => {
 const request = e.request, u = new URL(request.url);
 if (request.method !== 'GET' || u.origin !== self.location.origin) return;
 const page = request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname);
 const group = /\/data\/g\//.test(u.pathname);
 const key = page ? './index.html' : group ? u.href : u.origin + u.pathname;
 e.respondWith((async () => {
   let response;
   try {
     response = await fetch(request, page ? {cache:'no-cache'} : {});
   } catch {}
   if (response && response.status < 500) {
     if (response.status === 200) {
       const copy = response.clone();
       e.waitUntil(caches.open(group ? DATA : CACHE).then(c => c.put(key, copy)).catch(()=>{}));
     }
     return response;
   }
   const saved = await caches.match(key);
   if (saved && u.pathname.endsWith('/schedule-data.js')) {
     return new Response('window.KGMU_SAVED_INDEX=true;'+await saved.text(),{headers:{'Content-Type':'application/javascript; charset=utf-8'}});
   }
   if (saved && (group || u.pathname.endsWith('/schedule-data.js'))) {
     const client = e.clientId && await self.clients.get(e.clientId);
     if (client) client.postMessage('schedule-cache');
   }
   return saved || response || Response.error();
 })());
});
