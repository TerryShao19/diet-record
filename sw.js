"use strict";
const VERSION="diet-record-v9";
const CORE=["./","index.html","style.css?v=9","model.js?v=9","storage.js?v=9","app.js?v=9","import.js?v=9","manifest.json","assets/app-icon-180.png","assets/app-icon-192.png","assets/app-icon-512.png"];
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
  event.respondWith(fetch(request).then(response=>{
    if(response.ok){
      const copy=response.clone();
      caches.open(VERSION).then(cache=>cache.put(request,copy));
    }
    return response;
  }).catch(()=>caches.match(request,{ignoreSearch:true}).then(hit=>hit||(request.mode==="navigate"?caches.match("index.html"):undefined))));
});
