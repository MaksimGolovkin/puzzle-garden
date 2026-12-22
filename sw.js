const prefix='puzzle-garden:'
const cacheName=prefix+'1'
const files=['./','./index.html','./garden.css','./garden.js','./rules.js','./art.js','./garden.webmanifest','./icon.png','./small.png']
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return
  event.respondWith(caches.open(cacheName).then(async cache=>
    await cache.match(event.request,{ignoreSearch:true})||fetch(event.request)))
})
