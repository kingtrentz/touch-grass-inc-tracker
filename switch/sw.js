const C='switch-v1',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('switch-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'./':e.request;
  const saved=()=>caches.open(C).then(c=>c.match(key));
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=await caches.open(C);await c.put(key,r.clone())}return r});
  e.waitUntil(net.catch(()=>{}));
  const slow=new Promise(r=>setTimeout(r,3000)).then(saved).then(r=>r||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>saved().then(r=>r||Response.error())));
});
