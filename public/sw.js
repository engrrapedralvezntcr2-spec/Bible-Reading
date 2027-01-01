// Saves the app and two Bibles at once, so it opens without internet. The KJV, cross-references and theme photos are saved when first used. Raise V with every release.
const V='bible-year-2.7.0';
const F=['./','plan.js','core.js','reader.js','notes.js','account.js','fb.js','community.js','native.js','about.js','scenes.js','photos.js','ph-thumbs.webp','theme.js','licenses.txt','qr.js','study.css','fonts.css','manifest.webmanifest','icon.png','icon-512.png',...['en','tl'].flatMap(l=>[0,1,2,3,4,5].map(i=>l+i+'.js'))];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bible-year-')&&x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method=='GET'&&new URL(e.request.url).origin==location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}))
 .then(r=>r||fetch(e.request).then(r=>{if(r.ok&&/\/((kj\d|xref)\.js|ph-[a-z-]+\.webp)$/.test(new URL(e.request.url).pathname)){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(e.request,k)))}return r})))});
