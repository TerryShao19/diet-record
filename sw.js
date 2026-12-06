"use strict";
const VERSION="diet-record-v12";
const CORE=["./","index.html","style.css?v=12","model.js?v=12","storage.js?v=12","app.js?v=12","import.js?v=12","manifest.json","assets/app-icon-180.png","assets/app-icon-192.png","assets/app-icon-512.png"];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(key=>key!==VERSION).map(key=>caches.delete(key))))
    .then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||url.pathname.startsWith("/api/"))return;
  const navigation=request.mode==="navigate";
  event.respondWith(caches.open(VERSION).then(cache=>{
    const lookup=navigation?cache.match("index.html"):cache.match(request);
    return lookup.then(hit=>{
      if(hit)return hit;
      return fetch(request).then(response=>{
        if(response.ok){
          const copy=response.clone();
          const key=navigation?"index.html":request;
          event.waitUntil(cache.put(key,copy).catch(()=>{}));
        }
        return response;
      });
    });
  }));
});
