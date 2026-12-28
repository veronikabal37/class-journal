const cacheName='class-journal-shell-1',page=new URL('./index.html',self.location).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.add(new Request(page,{cache:'reload'}));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.mode!=='navigate'||u.origin!==self.location.origin||![new URL(page).pathname,new URL('./',page).pathname].includes(u.pathname))return;
 const fresh=(async()=>{
 const response=await fetch(page,{cache:'no-store'});
 if(!response.ok||response.redirected||!(response.headers.get('content-type')||'').includes('text/html'))throw Error();
 const cache=await caches.open(cacheName);
 await cache.put(page,response.clone());
 return response
 })();
 e.waitUntil(fresh.then(()=>{},()=>{}));
 e.respondWith((async()=>{
 const cached=await (await caches.open(cacheName)).match(page);
 if(!cached)return fresh;
 return Promise.race([fresh.catch(()=>cached),new Promise(resolve=>setTimeout(()=>resolve(cached),1800))])
 })())
});