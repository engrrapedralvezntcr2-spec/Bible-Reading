// Saves the whole app, both Bibles included, so it opens without internet. Raise V with every release.
const V='bible-year-1.2.0';
const F=['./','plan.js','fonts.css','manifest.webmanifest','icon.png','icon-512.png',...['en','tl'].flatMap(l=>[0,1,2,3,4,5].map(i=>l+i+'.js'))];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bible-year-')&&x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method=='GET'&&new URL(e.request.url).origin==location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
