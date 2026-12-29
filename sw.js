const LOG='kstudio-log',CFG='kstudio-cfg',PIC='kstudio-pic',SHELL='kstudio-shell',OWN=['./','icon-192.png','icon-512.png','apple-touch-icon.png','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(SHELL).then(c=>c.addAll(OWN)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data==='ver')e.ports[0]?.postMessage('3')});
const tellAll=async m=>{for(const w of await self.clients.matchAll({type:'window',includeUncontrolled:true}))w.postMessage(m)};
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){}
  if(/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(d.api||'')&&/^[0-9a-f]{64}$/.test(d.tok||'')){try{await(await caches.open(CFG)).put('addr',new Response(JSON.stringify({api:d.api,tok:d.tok,at:Date.now()})))}catch(x){}await tellAll('addr')}
  const m={title:String(d.title||'K Studio').slice(0,80),body:String(d.body||'มีเรื่องใหม่ในสตูดิโอ').slice(0,240),at:Date.now()};
  if(!d.quiet){try{const c=await caches.open(LOG),r=await c.match('log'),l=r?await r.json():[];await c.put('log',new Response(JSON.stringify([m,...l].slice(0,20))))}catch(x){}}
  await self.registration.showNotification(m.title,{body:m.body,icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,silent:d.quiet?true:undefined});
  if(!d.quiet)try{await self.navigator.setAppBadge?.()}catch(x){}
  await tellAll('new');
})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
  const l=await self.clients.matchAll({type:'window',includeUncontrolled:true});if(l[0]){await l[0].focus();return}
  await self.clients.openWindow('./');})())});
/* รูปและคลิปในห้องคุมงาน ดึงจากคอมคอนโดพร้อมกุญแจของเครื่องนี้ แล้วเก็บไว้ดูซ้ำ */
const pic=async(id,range)=>{const box=await caches.open(PIC);let r=await box.match('/p/'+id);
  if(!r){const a=await(await caches.open(CFG)).match('addr');if(!a)return new Response('',{status:503});const c=await a.json(),n=await fetch(c.api+'/k/blob/'+id,{headers:{Authorization:'Bearer '+c.tok}});if(!n.ok)return new Response('',{status:n.status});
    const b=await n.blob();r=new Response(b,{headers:{'Content-Type':n.headers.get('Content-Type')||b.type,'Content-Length':b.size,'Accept-Ranges':'bytes'}});try{await box.put('/p/'+id,r.clone());const k=await box.keys();for(const x of k.slice(0,Math.max(0,k.length-60)))await box.delete(x)}catch(x){}}
  const m=/^bytes=(\d*)-(\d*)$/.exec(range||'');if(!m||!m[1]&&!m[2])return r;
  const b=await r.blob(),n=b.size,s=m[1]?+m[1]:Math.max(0,n-+m[2]),z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;if(s>=n)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(b.slice(s,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type'),'Content-Range':`bytes ${s}-${z}/${n}`,'Content-Length':z-s+1,'Accept-Ranges':'bytes'}})};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin||e.request.method!=='GET')return;
  const m=/^\/_blob\/([\w-]{1,100})$/.exec(u.pathname);if(m){e.respondWith(pic(m[1],e.request.headers.get('range')).catch(()=>new Response('',{status:503})));return}
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(async r=>{if(r.ok)(await caches.open(SHELL)).put('./',r.clone());return r}).catch(async()=>await(await caches.open(SHELL)).match('./')||Response.error()))});
