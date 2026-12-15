const C='spese-v2',A=['./','index.html','manifest.webmanifest','icon-192.png'];
const CDN=['cdn.jsdelivr.net','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET')return;
  const u=new URL(e.request.url);
  if(CDN.includes(u.hostname)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(C).then(x=>x.put(e.request,c));return res;})));
  }else if(u.origin==location.origin){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r;})
      .catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
  }
});

self.addEventListener('push',e=>{
  let d={}; try{d=e.data.json();}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'Spese di casa',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'spese',data:{url:d.url||'./?tab=sto'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{
    const c=L.find(w=>w.url.startsWith(self.registration.scope));
    return c?c.focus().then(()=>c.navigate(url).catch(()=>{})):clients.openWindow(url);
  }));
});
