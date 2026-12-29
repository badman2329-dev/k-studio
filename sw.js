const LOG='kstudio-log';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){}
  const m={title:String(d.title||'K Studio').slice(0,80),body:String(d.body||'มีเรื่องใหม่ในสตูดิโอ').slice(0,240),at:Date.now()};
  try{const c=await caches.open(LOG),r=await c.match('log'),l=r?await r.json():[];await c.put('log',new Response(JSON.stringify([m,...l].slice(0,20))))}catch(x){}
  await self.registration.showNotification(m.title,{body:m.body,icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined});
  try{await self.navigator.setAppBadge?.()}catch(x){}
  for(const w of await self.clients.matchAll({type:'window'}))w.postMessage('new');
})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
  const l=await self.clients.matchAll({type:'window',includeUncontrolled:true});if(l[0]){await l[0].focus();return}
  await self.clients.openWindow('./');})())});
