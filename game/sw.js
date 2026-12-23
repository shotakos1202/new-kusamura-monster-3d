// オフラインでも遊べるようにするためのキャッシュ（ホーム画面にインストールした時用）
// 画面・プログラム・データは「ネット優先」（更新がすぐ届く）、3Dモデルと外部ライブラリは「キャッシュ優先＋裏で更新」
const CACHE='ksm3d-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icons/icon-192.png']).catch(()=>{})));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin&&u.pathname.endsWith('/video/kusamon3d-opening-v10.mp4'))return;
 const heavy=/\/(models|audio)\//.test(u.pathname)||u.origin!==location.origin;
 if(heavy){e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}).catch(()=>hit);return hit||net;}));return;}
 // 画面・プログラムは毎回サーバーに確認（バージョンアップがすぐ届く。変わっていなければ304で軽い）
 e.respondWith(fetch(r.mode==='navigate'?r.url:r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;}).catch(()=>caches.match(r).then(h=>h||caches.match('index.html'))));});
