"use strict";
const VERSION="diet-record-v11";
const CORE=["./","index.html","style.css?v=11","model.js?v=11","storage.js?v=11","app.js?v=11","import.js?v=11","manifest.json","assets/app-icon-180.png","assets/app-icon-192.png","assets/app-icon-512.png"];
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
  const network=fetch(request).then(response=>{
    if(response.ok){
      const copy=response.clone();
      const key=navigation?"index.html":request;
      event.waitUntil(caches.open(VERSION).then(cache=>cache.put(key,copy)).catch(()=>{}));
    }
    return response;
  });
  event.waitUntil(network.catch(()=>{}));
  if(navigation){
    event.respondWith(caches.match("index.html").then(hit=>hit||network.catch(()=>caches.match("./"))));
    return;
  }
  event.respondWith(caches.match(request).then(hit=>hit||network.catch(()=>caches.match(request,{ignoreSearch:true}))));
});
