// Themes: ready-made colours, a mix-your-own theme, the person's own photos on Today, and reading layout.
// Each theme is four numbers: hue of buttons, morning sky and night sky (0 to 360), and colour strength (0 to 100).
const THEMES={sunrise:['Sunrise'],sea:['Sea',192,178,203,85],forest:['Forest',146,88,158,70],lavender:['Lavender',266,302,262,75],rose:['Rose',338,344,322,80],harvest:['Harvest',26,40,18,85],sky:['Blue sky',216,205,224,85],stone:['Stone',220,220,220,8],clear:['High contrast',220,220,220,0]};
for(const k in SC)THEMES[k]=[SC[k][0],...SC[k][1]];
let th=ls.get('bty-th')||{k:'sunrise'},opt={font:'',gap:'',para:false,nums:true,...ls.get('bty-opt')};
const hex=(h,s,l)=>{s/=100;l/=100;const f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
const lum=x=>{const v=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
// Moves a colour darker or lighter until it can be read on every ground given
const safe=(h,s,l,d,on,min=4.6)=>{let c=hex(h,s,l);while(l>0&&l<100&&on.some(b=>ratio(c,b)<min)){l+=d;c=hex(h,s,Math.max(0,Math.min(100,l)))}return c};
const vars=(k,a,m,e,s)=>{const q=x=>x*s/100,hc=k=='clear',L={},D={};
 L.bg='#ffffff';L.tint=hc?'#eeeeee':hex(a,q(55),96);L.ink=hc?'#000000':hex(e,q(42),15);L.soft=hc?'#222222':safe(e,q(18),42,-1,[L.bg,L.tint]);L.line=hc?'#000000':hex(e,q(28),88);L.hot=hc?'#000000':safe(a,q(80),44,-1,[L.bg,L.tint],5);L.onhot='#ffffff';
 D.bg=hc?'#000000':hex(e,q(38),10);D.tint=hc?'#1c1c1c':hex(e,q(34),16);D.ink=hc?'#ffffff':hex(e,q(25),95);D.soft=hc?'#eeeeee':safe(e,q(20),72,1,[D.bg,D.tint]);D.line=hc?'#ffffff':hex(e,q(25),25);D.hot=hc?'#ffffff':safe(a,q(85),68,1,[D.bg,D.tint],5);D.onhot=D.bg;
 const S={m1:hex(m,q(100),hc?100:82),m2:hex((m+28)%360,q(100),hc?100:83),m3:hex(m,q(100),hc?55:88),m4:hc?'#ffffff':hex(m,q(60),97),m5:hex(m,q(75),hc?85:73),m6:hex(m,q(58),hc?70:63),m7:hex(m,q(45),hc?50:50),e1:hex(e,q(52),hc?0:14),e2:hex(e,q(36),hc?0:42),e4:hex(e,q(32),hc?22:31),e5:hex(e,q(38),hc?15:23),e6:hex(e,q(50),hc?8:15),eck:hex(e,q(32),hc?25:36),note:hex((m+28)%360,q(95),hc?100:85)};
 S.mi=hc?'#000000':safe(m,q(55),20,-1,[S.m1,S.m2,S.m5],6);S.ni=safe(m,q(55),18,-1,[S.note],7);S.don=L.hot;return{L,D,S}};
const parts=t=>t.k=='mine'?['mine',...t.v]:[t.k,...THEMES[t.k].slice(1)];
const cssOf=t=>{if(t.k=='sunrise')return'';const{L,D,S}=vars(...parts(t)),j=o=>Object.entries(o).map(([k,v])=>`--${k}:${v}`).join(';'),sep=`--bg:#f4e8d0;--ink:#43301c;--soft:#6b5338;--line:#dfcda9;--tint:#eadabb;--hot:${safe(t.k=='mine'?t.v[0]:THEMES[t.k][1],(t.k=='mine'?t.v[3]:THEMES[t.k][4])*.8,40,-1,['#f4e8d0','#eadabb'],5)};--onhot:#ffffff`;
 return`:root{${j(L)};${j(S)}}@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${j(D)}}}:root[data-theme=dark],:root[data-paper=dark]{${j(D)}}:root[data-theme=light],:root[data-paper=light]{${j(L)}}:root[data-paper=sepia]{${sep}}:root[data-paper=dark]{${j(D)}}`};
const applyTheme=()=>{if(th.k!='mine'&&!THEMES[th.k])th={k:'sunrise'};const c=cssOf(th);scenery();$('thcss').textContent=c;try{localStorage.setItem('bty-css',c)}catch{}const r=document.documentElement;
 r.style.setProperty('--rf',{sans:"'Alegreya Sans',system-ui,sans-serif",phone:'system-ui,sans-serif'}[opt.font]||"Alegreya,Georgia,serif");r.style.setProperty('--rg',{wide:'1.85',wider:'2.15'}[opt.gap]||'1.6');r.classList.toggle('para',!!opt.para);r.classList.toggle('nonum',!opt.nums);
 const b=getComputedStyle(r);document.querySelector('meta[name=theme-color]')?.setAttribute('content',th.k=='sunrise'?'#24153f':b.getPropertyValue('--e1').trim()||'#24153f')};
// Puts the chosen scene behind the two readings
const scenery=()=>{for(const t of'me'){const h=document.querySelector('.half.'+t);h.querySelector('.sc')?.remove();h.classList.toggle('scn',!!SC[th.k]);if(SC[th.k])h.insertAdjacentHTML('afterbegin',scene(th.k,t))}};
const pickTheme=t=>{th=t;ls.set('bty-th',t);applyTheme()};

// The person's own pictures behind the two readings. They stay on the phone.
const PH={};const photos=async()=>{for(const t of'me'){let b=null;try{b=await FILES.run('get','photo-'+t)}catch{}if(PH[t])URL.revokeObjectURL(PH[t]);PH[t]=b?URL.createObjectURL(b):null;const h=document.querySelector('.half.'+t);h.classList.toggle('pic',!!b);h.style.backgroundImage=b?`linear-gradient(#0005,#0009),url("${PH[t]}")`:''}};
const shrink=async f=>{const im=await createImageBitmap(f),k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return new Promise(y=>c.toBlob(y,'image/jpeg',.82))};

const swatch=t=>{if(SC[t.k])return`<div class="two2">${scene(t.k,'m','190 0 210 250','s')}${scene(t.k,'e','190 0 210 250','s')}</div>`;const d=t.k=='sunrise'?{L:{hot:'#c42350'},S:{m1:'#ffb3a0',m2:'#ffe39a',m6:'#e0737d',e1:'#24153f',e2:'#6a4a95',e5:'#372359'}}:vars(...parts(t));const{L,S}=d;return`<svg viewBox="0 0 120 70" preserveAspectRatio="none" aria-hidden="true"><path fill="${S.m1}" d="M0 0h60v70H0z"/><path fill="${S.m2}" d="M0 32h60v38H0z"/><circle cx="38" cy="24" r="10" fill="#fff" opacity=".85"/><path fill="${S.m6}" d="M0 52c20-12 40-12 60-3v21H0z"/><path fill="${S.e1}" d="M60 0h60v70H60z"/><path fill="${S.e2}" d="M60 32h60v38H60z"/><path fill="#fff" opacity=".9" d="M98 12a10 10 0 1 0 8 15 9 9 0 0 1-8-15z"/><path fill="${S.e5}" d="M60 49c20 9 40 7 60-3v24H60z"/><path fill="${L.hot}" d="M0 64h120v6H0z"/></svg>`};
const mix=()=>th.k=='mine'?th.v:parts(th).length>1?parts(th).slice(1):[344,12,262,80];
const SL=[['Buttons and links',360],['Morning sky',360],['Night sky',360],['Colour strength',100]];
const themeSheet=at=>{const tog=(k,cur,o)=>`<div class="chips" role="group">${o.map(([v,t])=>`<button data-to="${k}" data-v2="${v}" class="${String(cur)==String(v)?'on':''}" aria-pressed="${String(cur)==String(v)}">${t}</button>`).join('')}</div>`,y=at?$('sin').scrollTop:0;
 sheet(`<h2>Themes</h2><h3>Creation</h3><div class="ths">${Object.keys(SC).map(k=>`<button data-th="${k}" class="${th.k==k?'on':''}" aria-pressed="${th.k==k}">${swatch({k})}<span>${SC[k][0]}</span></button>`).join('')}</div><div id="thv"></div><h3>Colours</h3><div class="ths">${Object.entries(THEMES).filter(([k])=>!SC[k]).map(([k,[n]])=>`<button data-th="${k}" class="${th.k==k?'on':''}" aria-pressed="${th.k==k}">${swatch({k})}<span>${n}</span></button>`).join('')}<button data-th="mine" class="${th.k=='mine'?'on':''}" aria-pressed="${th.k=='mine'}">${swatch({k:'mine',v:ls.get('bty-mine')||[344,205,262,80]})}<span>Make my own</span></button></div>
 ${th.k=='mine'?`<div id="mix">${SL.map(([l,m],i)=>`<label>${l}<input type="range" id="mx${i}" data-mx="${i}" min="0" max="${m}" value="${th.v[i]}" class="${i<3?'hue':''}"></label>`).join('')}<p class="dim">Text colours adjust by themselves so they stay easy to read.</p><button class="quiet" data-to="dice">Surprise me</button></div>`:''}
 <h3>Light or dark</h3>${tog('paper',paper,[['','Automatic'],['light','Light'],['sepia','Sepia'],['dark','Dark']])}
 <h3>My photos on Today</h3><p class="dim">Use your own picture behind a reading, such as your family or your church. It stays on this phone.</p><div class="acts">${[['m','Morning'],['e','Evening']].map(([t,n])=>PH[t]?`<button class="quiet" data-to="nopic" data-v2="${t}">Remove ${n.toLowerCase()} photo</button>`:`<label class="quiet pick">${n} photo<input type="file" id="ph-${t}" data-ph="${t}" accept="image/*"></label>`).join('')}</div>
 <h3>Bible letters</h3>${tog('font',opt.font,[['','Classic'],['sans','Modern'],['phone','Phone font']])}<h3>Space between lines</h3>${tog('gap',opt.gap,[['','Normal'],['wide','Roomy'],['wider','Very roomy']])}<h3>Verses</h3>${tog('para',opt.para,[['false','One per line'],['true','In paragraphs']])}${tog('nums',opt.nums,[['true','Show verse numbers'],['false','Hide numbers']])}
 <div class="acts"><button class="main" data-un>Done</button><button class="quiet" data-to="reset">Back to the original look</button></div>`);$('sin').scrollTop=y;
 const s=SC[th.k];if(s){const r=findRefs(s[2])[0],show=t=>{const e=$('thv');if(e)e.innerHTML=`<p class="vt">${t}</p><p><button class="ref" data-ref="${r.b}.${r.c}.${r.a}.${r.z}">${vref(r.b,r.c,r.a,r.z)}</button></p>`};verses(r.b,r.c,r.a,r.z).then(t=>show(esc(t.join(' ')))).catch(()=>{})}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-th],[data-to]');if(!b)return;const q=b.dataset;
 if(q.th){pickTheme(q.th=='mine'?{k:'mine',v:ls.get('bty-mine')||[344,205,262,80]}:{k:q.th});themeSheet(1)}
 else if(q.to=='open')themeSheet();
 else if(q.to=='dice'){const r=()=>Math.floor(Math.random()*360),v=[r(),r(),r(),60+Math.floor(Math.random()*40)];ls.set('bty-mine',v);pickTheme({k:'mine',v});themeSheet(1)}
 else if(q.to=='paper'){paper=q.v2;ls.set('bty-paper',paper);setPaper();applyTheme();themeSheet(1)}
 else if(q.to=='nopic'){await FILES.run('delete','photo-'+q.v2).catch(()=>{});await photos();themeSheet(1)}
 else if(q.to=='reset'){opt={font:'',gap:'',para:false,nums:true};ls.set('bty-opt',opt);paper='';ls.set('bty-paper','');setPaper();pickTheme({k:'sunrise'});for(const t of'me')await FILES.run('delete','photo-'+t).catch(()=>{});await photos();themeSheet(1);toast('Back to the original look.')}
 else{opt[q.to]=q.v2=='true'?true:q.v2=='false'?false:q.v2;ls.set('bty-opt',opt);applyTheme();themeSheet(1)}});
$('sin').addEventListener('input',e=>{const i=e.target.dataset.mx;if(i==null)return;const v=[...th.v];v[i]=+e.target.value;ls.set('bty-mine',v);pickTheme({k:'mine',v});document.querySelector('[data-th=mine] svg').outerHTML=swatch(th)});
$('sin').addEventListener('change',async e=>{const t=e.target.dataset.ph,f=e.target.files?.[0];if(!t||!f)return;try{await FILES.run('put',await shrink(f),'photo-'+t);await photos();themeSheet(1);toast('Photo added.')}catch{toast('That photo could not be added.')}});
applyTheme();photos();
