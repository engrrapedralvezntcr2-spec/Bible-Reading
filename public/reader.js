// The Bible tab and the reader: three translations, parallel view, highlights, search, cross-references, audio and verse pictures.
const COLORS={y:'Yellow',g:'Green',b:'Blue',p:'Pink'};
let rd=null,sel=new Set(),fs=ls.get('bty-fs')||20,par=ls.get('bty-par')||'',paper=ls.get('bty-paper')||'',rate=ls.get('bty-rate')||1;
const setPaper=()=>{if(paper)document.documentElement.dataset.paper=paper;else delete document.documentElement.dataset.paper};setPaper();
const passages=()=>rd.ks?rd.ks.map(R):[[rd.b,rd.c,rd.c]];
const foot=()=>{if(rd.ks){const y=rd.d.getFullYear(),on=all(y,rd.ks);$('rk').textContent=on?'✓ Done':'Mark as read';$('rk').className=on?'quiet':'main';$('rn').textContent=rd.t=='m'?'Evening reading':'Next morning'}else{$('rk').textContent='‹ Previous';$('rk').className='quiet';$('rn').textContent='Next chapter ›'}};
const noted=()=>{const o={};for(const i in ST.notes){const v=ST.notes[i].v;if(v&&!ST.notes[i].del)for(let x=v.a;x<=v.z;x++)o[v.b+'.'+v.c+'.'+x]=i}return o};
const show=async jump=>{
 const me=rd,l=lang,p=par&&par!=l?par:'';$('rh').textContent=rd.ks?refs(rd.ks):vref(rd.b,rd.c);$('tr').textContent=TR[l][0];$('tx').style.setProperty('--fs',fs+'px');foot();
 const rs=passages();$('tt').textContent='Opening…';
 try{await Promise.all(rs.flatMap(r=>[need(l,r[0]),p&&need(p,r[0])]))}catch{if(me==rd)$('tt').textContent='The text could not load. Check your internet, then open it again.';return}
 if(me!=rd||l!=lang)return;const nt=noted();
 $('tt').className=p?'two':'';$('tt').innerHTML=rs.map(([b,c,d,v,w])=>{let h='';for(let x=c;x<=d;x++){h+=`<h3>${single(b)?N[b]:bn(b,1)+' '+x}</h3>`;TX[l][b][x-1].forEach((s,i)=>{const k=b+'.'+x+'.'+(i+1);if(v&&(i+1<v||i+1>w))return;
  const one=(t,g,a)=>`<p lang="${g=='tl'?'tl':'en'}" ${a}><sup>${i+1}</sup>${t?esc(t):'<em>This verse is left out in this translation.</em>'}</p>`;
  const a=`data-k="${k}" tabindex="0" class="${ST.hl[k]?.c?'hl-'+ST.hl[k].c:''}${nt[k]?' nt':''}"`;
  h+=p?`<div class="vp">${one(s,l,a)}${one(TX[p][b][x-1][i],p,'class="b2"')}</div>`:one(s,l,a)})}return h}).join('');
 sel.clear();bar();
 if(jump){const e=$('tt').querySelector(`[data-k="${jump}"]`);if(e){e.classList.add('flash');e.scrollIntoView({block:'center'})}}
 if(!rd.ks)ls.set('bty-last',{b:rd.b,c:rd.c})};
const openRd=(r,jump)=>{hush();rd=r;$('rd').hidden=false;$('tx').scrollTop=0;show(jump);$('tx').focus({preventScroll:true})};
const openPlan=(d,t)=>openRd({d,t,ks:keys(d,t)}),openCh=(b,c,v)=>openRd({b,c},v&&b+'.'+c+'.'+v);
const closeRd=()=>{hush();sel.clear();bar();rd=null;$('rd').hidden=true;draw()};
const step=n=>{let{b,c}=rd;c+=n;if(c<1){if(!b)return false;b--;c=PLAN.len[b].length}else if(c>PLAN.len[b].length){if(b==65)return false;b++;c=1}openCh(b,c);return true};

// Tapped verses and the bar of things to do with them.
const picks=()=>[...sel].map(k=>k.split('.').map(Number)).sort((x,y)=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);
const pickRef=()=>{const o=[];let g=null;for(const[b,c,v]of picks()){if(g&&g.b==b&&g.c==c){const l=g.r[g.r.length-1];if(v==l[1]+1)l[1]=v;else g.r.push([v,v])}else o.push(g={b,c,r:[[v,v]]})}return o.map(g=>vref(g.b,g.c)+(single(g.b)?'':':')+g.r.map(r=>r[0]+(r[1]>r[0]?'–'+r[1]:'')).join(', ')).join('; ')};
const pickText=()=>picks().map(([b,c,v])=>TX[lang][b][c-1][v-1]).join(' ');
const quote=()=>'“'+pickText()+'”\n'+pickRef()+' ('+TR[lang][0]+')';
const bar=()=>{document.querySelectorAll('#tt .sel').forEach(e=>e.classList.remove('sel'));sel.forEach(k=>$('tt').querySelector(`[data-k="${k}"]`)?.classList.add('sel'));$('vb').hidden=!sel.size;if(sel.size)$('vr').textContent=pickRef()};
const paint=c=>{const t=Date.now();for(const k of sel){ST.hl[k]=c?{c,up:t}:{c:'',up:t};const e=$('tt').querySelector(`[data-k="${k}"]`);if(e){e.classList.remove('hl-y','hl-g','hl-b','hl-p');if(c)e.classList.add('hl-'+c)}}keep();sel.clear();bar()};
$('tt').addEventListener('click',e=>{const p=e.target.closest('[data-k]');if(!p||String(getSelection()))return;const k=p.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);bar()});
$('tt').addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.dataset.k)e.target.click()});
$('vb').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset;
 if('hl'in q)paint(q.hl);
 else if(q.va=='x'){sel.clear();bar()}
 else if(q.va=='copy')toast(await copyText(quote())?'Copied':'Could not copy');
 else if(q.va=='share')shareText(quote());
 else if(q.va=='art')art(pickText(),pickRef()+' ('+TR[lang][0]+')');
 else if(q.va=='note'){const P=picks(),[x,c,a]=P[0],same=P.filter(v=>v[0]==x&&v[1]==c);const old=noted()[x+'.'+c+'.'+a];old?openNote(old):newNote('v',{b:x,c,a,z:same[same.length-1][2]})}
 else if(q.va=='grp')toGroup(quote()+'\n\n');
 else if(q.va=='xr')crossRefs(...picks()[0])});

const refSheet=async(b,c,a,z)=>{sheet(`<h2>${vref(b,c,a,z)}</h2><div id="rs">Opening…</div><div class="acts"><button class="main" data-go="${b}.${c}.${a||''}">Open in Bible</button><button class="quiet" data-un>Close</button></div>`);
 try{const t=await verses(b,c,a,z);const e=$('rs');if(e)e.innerHTML=t.map((s,i)=>`<p class="vt"><sup>${(a||1)+i}</sup>${esc(s)}</p>`).join('')+`<p class="dim">${TR[lang][1]}</p>`}catch{const e=$('rs');if(e)e.textContent='The text could not load.'}};
const BASE=[];{let n=0;PLAN.len.forEach(b=>{const r=[];b.forEach(c=>{r.push(n);n+=c});BASE.push(r)})}
const place=n=>{let b=65;while(BASE[b][0]>n)b--;let c=BASE[b].length-1;while(BASE[b][c]>n)c--;return[b,c+1,n-BASE[b][c]+1]};
const crossRefs=async(b,c,v)=>{sheet(`<h2>Related verses</h2><p class="dim">For ${vref(b,c,v,v)}</p><div id="rs">Finding…</div><p class="dim">Cross-references from openbible.info (CC BY)</p><div class="acts"><button class="quiet" data-un>Close</button></div>`);
 try{await script('xref');const L=XR[BASE[b][c-1]+v-1].split(' ').filter(Boolean).map(x=>{const[s,w]=x.split('+'),[B,C,V]=place(parseInt(s,36));return[B,C,V,Math.min(V+(+w||0),PLAN.len[B][C-1])]});
  const T=await Promise.all(L.map(r=>verses(...r)));const e=$('rs');if(e)e.innerHTML=L.length?L.map((r,i)=>`<button class="hit" data-go="${r.slice(0,3).join('.')}"><b>${vref(...r)}</b>${esc(T[i].join(' ')).slice(0,400)}</button>`).join(''):'No related verses are listed for this one.'}catch{const e=$('rs');if(e)e.textContent='This could not load. Check your internet.'}};

// Reading settings.
const chips=(name,cur,o)=>`<div class="chips" role="group" aria-label="${name}">${o.map(([v,t])=>`<button data-set="${name}" data-v2="${v}" class="${String(cur)==String(v)?'on':''}" aria-pressed="${String(cur)==String(v)}">${t}</button>`).join('')}</div>`;
const look=()=>sheet(`<h2>Reading settings</h2><h3>Translation</h3>${chips('lang',lang,Object.entries(TR).map(([k,v])=>[k,v[1]]))}<h3>Side by side with</h3>${chips('par',par==lang?'':par,[['','Off'],...Object.entries(TR).filter(([k])=>k!=lang).map(([k,v])=>[k,v[0]])])}<h3>Text size</h3>${chips('fs',fs,[[17,'Small'],[20,'Medium'],[24,'Large'],[30,'Very large']])}<h3>Page colour</h3>${chips('paper',paper,[['','Automatic'],['light','White'],['sepia','Sepia'],['dark','Dark']])}<div class="acts"><button class="main" data-un>Done</button><button class="quiet" data-to="open">Themes and more</button></div>`);
const setOne=(k,v)=>{if(k=='lang'){lang=v;ls.set('bty-lang',v)}else if(k=='par'){par=v;ls.set('bty-par',v)}else if(k=='fs'){fs=+v;ls.set('bty-fs',fs)}else if(k=='paper'){paper=v;ls.set('bty-paper',v);setPaper();applyTheme()}else if(k=='rate'){rate=+v;ls.set('bty-rate',rate);if(vo)playFrom(vo.i);return audio()}else if(k=='sleep'){sleepAt=+v?Date.now()+v*6e4:0;sleepMin=+v;return audio()}
 if(rd){hush();show()}look()};

// Audio: the phone's own voice reads one verse at a time and follows along on the page.
let vo=null,sleepAt=0,sleepMin=0,sid=0;
const native=()=>window.BibleApp?.say,canTalk=()=>!!native()||!window.BibleApp&&'speechSynthesis'in window;
const hush=()=>{sid++;if(native())BibleApp.hush();else if('speechSynthesis'in window)speechSynthesis.cancel();vo=null;$('tt').querySelectorAll('.say').forEach(e=>e.classList.remove('say'));$('pl').hidden=true};
const playFrom=i=>{const L=[...$('tt').querySelectorAll('[data-k]')];if(!L.length)return;sid++;if(native())BibleApp.hush();else speechSynthesis.cancel();vo={i,L,on:true};speak()};
const speak=()=>{
 if(!vo?.on)return;if(sleepAt&&Date.now()>sleepAt){sleepAt=sleepMin=0;hush();toast('Sleep timer: audio stopped.');return}
 const{L,i}=vo;if(i>=L.length){if(rd.ks||rd.b==65&&rd.c==22){hush();return}const s=sleepAt;step(1);sleepAt=s;const w=setInterval(()=>{if($('tt').querySelector('[data-k]')){clearInterval(w);playFrom(0)}},300);setTimeout(()=>clearInterval(w),2e4);return}
 const e=L[i],[b,c,v]=e.dataset.k.split('.').map(Number),t=(v==1?vref(b,c)+'. ':'')+TX[lang][b][c-1][v-1],id=++sid,next=()=>{if(id==sid&&vo?.on){vo.i++;speak()}},tl=lang=='tl';
 $('tt').querySelectorAll('.say').forEach(x=>x.classList.remove('say'));e.classList.add('say');e.scrollIntoView({block:'center',behavior:'smooth'});
 $('pl').hidden=false;$('pp').textContent='Pause';$('pw').textContent=vref(b,c,v,v);
 if(native()){onSaid=x=>{if(x==id)next()};const r=BibleApp.say(String(id),t,tl?'fil-PH':'en-US',rate);if(r=='no'){hush();toast(tl?'This phone has no Filipino voice. Add one in Settings, Text-to-speech.':'This phone has no voice installed.')}return}
 const vs=speechSynthesis.getVoices(),mine=vs.find(x=>tl?/^(fil|tl)/i.test(x.lang):/^en/i.test(x.lang));if(tl&&vs.length&&!mine){hush();toast('This browser has no Filipino voice. Choose an English translation to listen.');return}
 const u=new SpeechSynthesisUtterance(t);u.lang=tl?'fil-PH':'en-US';if(mine)u.voice=mine;u.rate=rate;u.onend=next;u.onerror=x=>{if(id==sid&&!/cancel|interrupt/.test(x.error)){hush();toast('The voice stopped. Tap Listen to try again.')}};vo.u=u;speechSynthesis.speak(u)};
let onSaid=()=>{};addEventListener('bible-said',e=>onSaid(+e.detail));
const audio=()=>sheet(`<h2>Audio</h2><h3>Speed</h3>${chips('rate',rate,[[.75,'0.75×'],[1,'1×'],[1.25,'1.25×'],[1.5,'1.5×']])}<h3>Sleep timer</h3>${chips('sleep',sleepMin,[[0,'Off'],[10,'10 min'],[20,'20 min'],[30,'30 min'],[60,'1 hour']])}<p class="dim">Keep the screen on while listening. Some phones stop the voice when the screen locks.</p><div class="acts"><button class="main" data-un>Done</button></div>`);
$('ls').hidden=!canTalk();
$('ls').onclick=()=>{if(vo)return hush();const L=[...$('tt').querySelectorAll('[data-k]')],top=$('tx').getBoundingClientRect().top;playFrom(Math.max(0,L.findIndex(e=>e.getBoundingClientRect().bottom>top+20)))};
$('pp').onclick=()=>{if(!vo)return;if(vo.on){vo.on=false;sid++;if(native())BibleApp.hush();else speechSynthesis.cancel();$('pp').textContent='Play'}else playFrom(vo.i)};
$('pb').onclick=()=>vo&&playFrom(Math.max(0,vo.i-1));$('pf').onclick=()=>vo&&playFrom(vo.i+1);$('po').onclick=audio;$('px').onclick=hush;

// Verse pictures, drawn on the phone.
const SKY=[['Sunrise','#ffb3a0','#ffe39a','#3a1328'],['Night','#24153f','#6a4a95','#ffffff'],['Sea','#0b4f6c','#7fd1c7','#ffffff'],['Rose','#c42350','#ff9f93','#ffffff']];
// The person's own theme comes first when they have chosen one
const skies=()=>{if(th.k=='sunrise')return SKY;const{S}=vars(...parts(th));const a=[['My theme',S.m1,S.m2,S.mi,S.m5]],p=ptk();if(p)return[[PT[p][0]+', morning',S.e1,S.e2,'#ffffff',S.e6,'m'],[PT[p][0]+', evening',S.e1,S.e2,'#ffffff',S.e6,'e'],...SKY];return SC[th.k]?[[SC[th.k][0]+', day',S.m1,S.m2,S.mi,S.m5,'m'],[SC[th.k][0]+', night',S.e1,S.e2,'#ffffff',S.e6,'e'],...SKY]:[...a,...SKY]};
// Draws a scene into an image once, then the picture is drawn again with it
const SI={};const sceneImg=t=>{const k=th.k+t;if(SI[k])return SI[k].ok?SI[k].i:null;const i=new Image(),o=SI[k]={i,ok:false};i.onload=()=>{o.ok=true;if($('cv'))drawPic()};i.src=ptk()?ptUrl(ptk(),t):'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(scene(th.k,t,'140 0 260 260','p').replace('<svg ','<svg width="1080" height="1080" '));return null};
let pic=null;
const drawPic=()=>{const cv=$('cv');if(!cv)return;const x=cv.getContext('2d'),S=1080,[,a,b,ink]=skies()[pic.s];cv.width=cv.height=S;let g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,S,S);
 const bgi=skies()[pic.s][5]&&sceneImg(skies()[pic.s][5]);if(bgi){const h=bgi.naturalHeight||S,w0=bgi.naturalWidth||S,q=ptk()?Math.min(h,w0):0,pp=ptk()?parseFloat(ptPos(ptk(),skies()[pic.s][5]))/100:0;if(q)x.drawImage(bgi,(w0-q)*pp,0,q,q,0,0,S,S);else x.drawImage(bgi,0,0,S,S);const v=x.createLinearGradient(0,0,0,S),w=ptk()?'0,0,0':skies()[pic.s][5]=='m'?'255,255,255':'4,8,26';v.addColorStop(0,`rgba(${w},.5)`);v.addColorStop(.6,`rgba(${w},.5)`);v.addColorStop(1,`rgba(${w},.25)`);x.fillStyle=v;x.fillRect(0,0,S,S)}
 if(!bgi){x.globalAlpha=.22;x.fillStyle='#fff';x.beginPath();x.arc(840,250,170,0,7);x.fill();x.globalAlpha=.2;const sk=skies()[pic.s];if(sk[4])x.globalAlpha=.55;x.fillStyle=sk[4]||(sk[0]=='Sunrise'?'#c42350':'#0d0620');
 for(const[h,d]of[[820,70],[910,-50]]){x.beginPath();x.moveTo(0,h);x.bezierCurveTo(300,h-120-d,520,h+90,S,h-60+d);x.lineTo(S,S);x.lineTo(0,S);x.fill()}}x.globalAlpha=1;
 x.fillStyle=ink;x.textBaseline='top';let z=78,L;const words=('“'+pic.t+'”').split(' ');
 for(;z>24;z-=2){x.font=`700 ${z}px Alegreya, Georgia, serif`;L=[''];for(const w of words){const t=L[L.length-1]+(L[L.length-1]?' ':'')+w;if(x.measureText(t).width>S-200)L.push(w);else L[L.length-1]=t}if(L.length*z*1.25<620)break}
 const y=Math.max(120,(S-140-L.length*z*1.25)/2);L.forEach((l,i)=>x.fillText(l,100,y+i*z*1.25));x.font="700 40px 'Alegreya Sans', sans-serif";x.fillText(pic.r,100,S-130);
 $('cp').src=cv.toDataURL('image/png')};
const art=async(t,r)=>{pic={t,r,s:0};sheet(`<h2>Verse picture</h2><canvas id="cv" hidden></canvas><img id="cp" alt="${esc(r)}"><div class="chips" id="sk">${skies().map((s,i)=>`<button data-sky="${i}" class="${i?'':'on'}">${s[0]}</button>`).join('')}</div><div class="acts"><button class="main" data-pic>Share picture</button><button class="quiet" data-un>Close</button></div><p class="dim">You can also press and hold the picture to save it.</p>`);try{await document.fonts.load('700 78px Alegreya')}catch{}drawPic()};
const sharePic=()=>{if(window.BibleApp?.shareImage){BibleApp.shareImage($('cv').toDataURL('image/png').split(',')[1],pic.r);return}
 $('cv').toBlob(async b=>{const f=new File([b],'verse.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='verse.png';a.click();toast('If nothing was saved, press and hold the picture instead.')},'image/png')};

// Verse of the day.
const DAILY='John 3:16|Ps 23:1|Prov 3:5-6|Phil 4:13|Isa 41:10|Rom 8:28|Jer 29:11|Matt 11:28|Josh 1:9|Ps 46:1|2 Cor 5:17|Eph 2:8-9|Ps 119:105|Heb 11:1|Gal 5:22-23|1 John 4:19|Rom 12:2|Ps 27:1|Matt 6:33|John 14:6|Isa 40:31|Lam 3:22-23|1 Pet 5:7|Phil 4:6-7|Ps 121:1-2|Col 3:23|James 1:5|Rom 5:8|John 15:5|Ps 34:8|Mic 6:8|2 Tim 1:7|Matt 5:16|Ps 51:10|Heb 13:8|1 Cor 13:4|John 8:12|Ps 37:4|Deut 31:6|Eph 4:32|Rom 10:9|Ps 100:5|1 John 1:9|Isa 53:5|Matt 28:19-20|Ps 139:14|John 11:25|Gal 2:20|Heb 4:16|Ps 90:12|Prov 16:3|Rom 15:13|Zeph 3:17|John 14:27|1 Thess 5:16-18|Ps 103:2-3|Eph 3:20|2 Cor 12:9|Acts 1:8|Ps 118:24|John 1:12|Rev 21:4'.split('|');
const votd=async()=>{const d=cur,n=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2027,0,1))/864e5),r=findRefs(DAILY[(n%DAILY.length+DAILY.length)%DAILY.length])[0],k=+d+lang;
 if($('vd').dataset.k==k)return;try{const t=(await verses(r.b,r.c,r.a,r.z)).join(' ');if(cur!=d)return;$('vd').dataset.k=k;const s=vref(r.b,r.c,r.a,r.z);$('vd').innerHTML=`<h2>Verse of the day</h2><p class="vt">${esc(t)}</p><p><button class="ref" data-ref="${r.b}.${r.c}.${r.a}.${r.z}">${s}</button> <span class="dim">${TR[lang][0]}</span></p><div class="acts"><button class="quiet" id="vds">Share</button><button class="quiet" id="vda">Make a picture</button></div>`;
  $('vds').onclick=()=>shareText('“'+t+'”\n'+s+' ('+TR[lang][0]+')');$('vda').onclick=()=>art(t,s+' ('+TR[lang][0]+')')}catch{$('vd').innerHTML=''}};

// The Bible tab: go to a reference, search the text, or pick a book.
let bk=null,found=0;
const drawBible=()=>{const l=ls.get('bty-last');$('bl').innerHTML=l?`<button class="main" data-go="${l.b}.${l.c}.">Continue ${vref(l.b,l.c)}</button>`:'';
 const g=(a,b)=>N.slice(a,b).map((n,i)=>`<button data-bk="${a+i}" class="${bk==a+i?'on':''}" aria-expanded="${bk==a+i}">${n}</button>${bk==a+i?`<div class="chs">${PLAN.len[a+i].map((_,c)=>`<button data-go="${a+i}.${c+1}." aria-label="${vref(a+i,c+1)}">${c+1}</button>`).join('')}</div>`:''}`).join('');
 $('bks').innerHTML='<h2>Old Testament</h2><div class="bks">'+g(0,39)+'</div><h2>New Testament</h2><div class="bks">'+g(39,66)+'</div>'};
const findBible=async q=>{q=q.trim();const me=++found,box=$('bres');if(!q){box.innerHTML='';$('bks').hidden=false;return}
 const r=findRefs(q,true)[0];if(r&&r.t.length>=q.length-1){openCh(r.b,r.c,r.a);return}
 if(q.length<3){box.innerHTML='<p class="dim">Type at least 3 letters.</p>';return}
 $('bks').hidden=true;box.innerHTML='<p class="dim">Searching…</p>';const l=lang,w=q.toLowerCase(),H=[];let n=0;
 try{for(let g=0;g<6;g++){await script(l+g);if(me!=found)return;for(let b=g*11;b<g*11+11;b++)TX[l][b].forEach((c,i)=>c.forEach((t,j)=>{const at=t.toLowerCase().indexOf(w);if(at>=0){n++;if(H.length<100)H.push([b,i+1,j+1,t,at])}}))}}catch{box.innerHTML='<p>The search could not finish. Check your internet.</p>';return}
 box.innerHTML=`<p><b>${n} verse${n==1?'':'s'}</b> in ${TR[l][1]}${n>100?', first 100 shown':''} <button class="ref" data-clear>Clear search</button></p>`+H.map(([b,c,v,t,a])=>`<button class="hit" data-go="${b}.${c}.${v}"><b>${vref(b,c,v,v)}</b>${esc(t.slice(0,a))}<mark>${esc(t.slice(a,a+w.length))}</mark>${esc(t.slice(a+w.length))}</button>`).join('')};
$('bf').onsubmit=e=>{e.preventDefault();findBible($('bq').value)};
