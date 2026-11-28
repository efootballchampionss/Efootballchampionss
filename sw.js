const C="efc-v3";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html"]).catch(()=>{})))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
if(u.hostname.endsWith("supabase.co"))return;
if(/\.(mp3|mp4)$/.test(u.pathname))return;
if(r.mode==="navigate"){e.respondWith(fetch(r,{cache:"no-cache"}).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put("index.html",y));return x}).catch(()=>caches.match("index.html").then(m=>m||caches.match("./"))));return}
if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>m);return m||f}))}});

self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(z){d={title:"أبطال إيفوتبول",body:e.data?e.data.text():""}}e.waitUntil(self.registration.showNotification(d.title||"أبطال إيفوتبول",{body:d.body||"",icon:d.icon||undefined,badge:d.badge||undefined,dir:"rtl",lang:"ar",data:{url:d.url||"./#notifs"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||"./#notifs";e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if("focus" in c){c.navigate(u).catch(()=>{});return c.focus()}}return clients.openWindow(u)}))});
