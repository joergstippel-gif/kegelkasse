const C='kegelkasse-v2';
const F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const page=req.mode==='navigate'||new URL(req.url).pathname.endsWith('.html');
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(req,{ignoreSearch:true});
    const net=fetch(req,{cache:'no-cache'}).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r});
    if(page){
      // Seite: online immer die neueste Version, offline (oder nach 3 s) die gespeicherte
      const timeout=new Promise(res=>setTimeout(()=>res(hit),3000));
      try{const r=await Promise.race([net,hit?timeout:net]);return r||hit||net}catch(err){return hit||Response.error()}
    }
    net.catch(()=>{});
    return hit||net;
  }));
});
