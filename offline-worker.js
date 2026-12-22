// The build supplies a revision and a static asset allowlist. Never cache
// requests dynamically. In particular, user documents and API responses
// cannot enter this cache through normal app operation.
const prefix='meditalk-static-'
const cacheId=prefix+revision
const paths=new Set(assets)
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheId)
  const files=assets.map(path=>new Request(path,{cache:'reload',credentials:'omit',redirect:'error'}))
  await cache.addAll(files)
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==cacheId)
  await Promise.all(old.map(key=>caches.delete(key)))
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const request=event.request
 const url=new URL(request.url)
 if(request.method!=='GET'||url.origin!==self.location.origin||url.search||
    !paths.has(url.pathname)||request.headers.has('Authorization')||request.headers.has('Range'))return
 event.respondWith((async()=>{
  // Prefer a fresh deployment when online. Fall back only to assets saved
  // at installation. Do not replace files piecemeal across builds.
  try{
   const response=await fetch(request)
   if(response.ok||response.status<500)return response
  }catch{}
  const cached=await caches.match(url.pathname,{cacheName:cacheId,ignoreVary:true})
  return cached||Response.error()
 })())
})
