// 체형분석 1.1
'use strict';
/* 파일마다 내용 지문을 붙여 보관한다: 새 판이 나와도 바뀐 파일만 받고, 지문이 다르면(덜 받음·바뀜) 쓰지 않는다 */
const FILES={"manifest.webmanifest": ["e308eb01d8444983", 337], "icon180.png": ["da28d66de3fb7603", 9321], "icon512.png": ["822f03463dbb26ac", 17626], "test.jpg": ["7b5ab701501b06e9", 34504], "index.html": ["c000879d30438eba", 121560], "ai/0.10.14/vision_bundle.mjs": ["e77f281f9619150d", 136870], "ai/0.10.14/wasm/vision_wasm_nosimd_internal.js": ["abe9b6fbeaf86fcb", 209735], "ai/0.10.14/wasm/vision_wasm_internal.js": ["9440cf0cc0cea218", 209826], "pdf/hip.pdf": ["f6c185f9cb1ccb0c", 614814], "pdf/neck.pdf": ["2514d3c4703884e5", 649659], "pdf/shoulder.pdf": ["65dd764c096bf4f3", 651569], "pdf/knee.pdf": ["8aaa2b4dc977bb31", 654346], "pdf/ankle.pdf": ["969fcf95f07a6fb3", 663244], "pdf/back.pdf": ["f6d62d25be659508", 665151], "ai/0.10.14/wasm/vision_wasm_nosimd_internal.wasm": ["38b61feab2fd7934", 9294247], "ai/0.10.14/wasm/vision_wasm_internal.wasm": ["f82a8e6c05e08a44", 9423986], "ai/0.10.14/pose_landmarker_heavy.task": ["64437af838a65d18", 30664242]},TOTAL=Object.values(FILES).reduce((a,f)=>a+f[1],0),CACHE='posture';
const MIME={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',task:'application/octet-stream',pdf:'application/pdf',jpg:'image/jpeg',png:'image/png',webmanifest:'application/manifest+json'};
const url=p=>new URL(p,registration.scope).href,key=p=>url(p)+'?h='+FILES[p][0];
const tell=async m=>{for(const c of await clients.matchAll({includeUncontrolled:true,type:'window'}))c.postMessage(m)};
async function get(p){const r=await fetch(p==='index.html'?url('./'):url(p),{cache:'no-cache'});if(!r.ok)throw new Error(p+' '+r.status);
  const b=await r.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(h.slice(0,16)!==FILES[p][0])throw new Error(p+' 지문 다름');return new Response(b,{headers:{'Content-Type':MIME[p.split('.').pop()],'Content-Length':b.byteLength}})}
self.addEventListener('install',e=>e.waitUntil((async()=>{try{const c=await caches.open(CACHE);let n=0;
  for(const p in FILES){if(!await c.match(key(p)))await c.put(key(p),await get(p));n+=FILES[p][1];await tell({t:'p',n,of:TOTAL})}}catch(x){await tell({t:'fail'});throw x}})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE),keep=new Set(Object.keys(FILES).map(key));
  for(const r of await c.keys())if(!keep.has(r.url))await c.delete(r);await clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),base=new URL(registration.scope);if(e.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  let p=decodeURIComponent(u.pathname.slice(base.pathname.length));if(e.request.mode==='navigate')p='index.html';if(!Object.hasOwn(FILES,p))return;
  e.respondWith((async()=>(await (await caches.open(CACHE)).match(key(p)))||get(p))())});
