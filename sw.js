const C='ae-natalina-v28';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    e.respondWith((async()=>{
      const c=await caches.open(C);
      try{
        const res=await Promise.race([fetch(r.url,{cache:'no-cache',credentials:'same-origin'}),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),4000))]);
        if(res&&res.ok){c.put('./index.html',res.clone()).catch(()=>{});return res}
        throw new Error('bad');
      }catch(err){
        return (await c.match('./index.html'))||(await c.match('./'))||fetch(r);
      }
    })());
    return;
  }
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone()).catch(()=>{});return res});
    if(hit){net.catch(()=>{});return hit}
    try{return await net}catch(err){return Response.error()}
  })());
});
