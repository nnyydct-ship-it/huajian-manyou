const CACHE='huajian-xq-fuxuan-e19739e590ac'
const STATIC=['index.html','yae.html','studio.html','tsaritsa.html','fuxuan.html','yuebai.html','shorekeeper.html','yexi.html','xiaoxi.html','xuegao.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png']
const BASE=self.registration.scope
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{
  const c=await caches.open(CACHE)
  await c.addAll(STATIC.map(name=>new Request(new URL(name,BASE),{cache:'reload'})))
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('huajian-xq-')&&k!==CACHE)await caches.delete(k)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(BASE))return
 const rel=req.url.slice(BASE.length).split(/[?#]/)[0]||'index.html'
 if(!STATIC.includes(rel))return
 const key=new URL(rel,BASE).href
 if(rel.endsWith('.html')){
  e.respondWith((async()=>{
   const c=await caches.open(CACHE)
   try{
    // Revalidate the HTML even when a browser still has a fresh copy of an earlier release.
    const response=await fetch(req,{cache:'no-cache'})
    if(response.ok){try{await c.put(key,response.clone())}catch{}}
    if(response.ok||response.status<500)return response
    return (await c.match(key))||response
   }catch{
    return (await c.match(key))||Response.error()
   }
  })())
 }else e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(r=>r||fetch(req)))
})
