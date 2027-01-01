// Notes: Sunday sermon notes, notes on verses, a journal, highlights, #tags, search, photos and audio.
const KIND={s:'Sermon',v:'Verse note',j:'Journal'};
const FILES={db:null,open(){return this.db??=new Promise((y,n)=>{const r=indexedDB.open('bty',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>y(r.result);r.onerror=()=>{this.db=null;n(r.error)}})},
 async run(m,...a){const d=await this.open();return new Promise((y,n)=>{const t=d.transaction('f',m=='get'?'readonly':'readwrite'),r=t.objectStore('f')[m](...a);t.oncomplete=()=>y(r.result);t.onerror=t.onabort=()=>n(t.error)})}};
let ed=null,nf='all',nq='',ntag='',urls=[];
const live=()=>Object.values(ST.notes).filter(n=>!n.del);
const words=n=>[n.t,n.b,n.date,n.church,n.who,n.series,n.pass,n.take,n.act,n.pray,n.v?vref(n.v.b,n.v.c,n.v.a,n.v.z):''].filter(Boolean).join('\n');
const tags=n=>[...new Set([...words(n).matchAll(/(?:^|\s)#(\p{L}[\p{L}\d_-]*)/gu)].map(m=>m[1]))];
const title=n=>n.t||(n.v?vref(n.v.b,n.v.c,n.v.a,n.v.z):'')||(n.k=='s'?'Sermon notes':(n.b||'').split('\n')[0].slice(0,60)||'Untitled');
const day=s=>{const[y,m,d]=(s||'').split('-').map(Number);return y?new Date(y,m-1,d).toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'}):''};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const drawNotes=()=>{
 const A=live().sort((a,b)=>(b.date||iso(new Date(b.at))).localeCompare(a.date||iso(new Date(a.at)))||b.up-a.up),T={};A.forEach(n=>tags(n).forEach(t=>{const k=t.toLowerCase();(T[k]??=[t,0])[1]++}));
 if(ntag&&!T[ntag])ntag='';
 $('nfl').innerHTML=[['all','All'],['s','Sermons'],['v','Verses'],['j','Journal'],['hl','Highlights']].map(([k,t])=>`<button data-nf="${k}" class="${nf==k?'on':''}" aria-pressed="${nf==k}">${t}</button>`).join('');
 $('ntg').innerHTML=nf=='hl'?'':Object.entries(T).sort((a,b)=>b[1][1]-a[1][1]).map(([k,[t,c]])=>`<button data-nt="${esc(k)}" class="${ntag==k?'on':''}" aria-pressed="${ntag==k}">#${esc(t)} ${c}</button>`).join('');
 if(nf=='hl'){drawHl();return}
 const q=nq.toLowerCase(),L=A.filter(n=>(nf=='all'||n.k==nf)&&(!ntag||tags(n).some(t=>t.toLowerCase()==ntag))&&(!q||words(n).toLowerCase().includes(q)));
 $('nls').innerHTML=L.length?L.map(n=>`<button class="card" data-note="${esc(n.id)}"><small>${KIND[n.k]} · ${day(n.date)||day(iso(new Date(n.at)))}${n.att?.length?' · '+n.att.length+' file'+(n.att.length>1?'s':''):''}</small><b>${esc(title(n))}</b><span>${esc([n.who,n.church].filter(Boolean).join(', ')||(n.b||n.take||'').replace(/[*_]/g,'').slice(0,140))}</span></button>`).join(''):A.length?'<p class="dim">No notes match.</p>':'<p class="dim">Your sermon notes, verse notes and journal will show here. Tap Sermon notes this Sunday to start, or tap any verse in the Bible and choose Note.</p>'};
const drawHl=async()=>{const q=nq.toLowerCase(),K=Object.entries(ST.hl).filter(([,h])=>h.c).sort((a,b)=>b[1].up-a[1].up);$('nls').innerHTML=K.length?'<p class="dim">Opening…</p>':'<p class="dim">Tap a verse in the Bible, then choose a colour.</p>';if(!K.length)return;
 try{const T=await Promise.all(K.map(([k])=>{const[b,c,v]=k.split('.').map(Number);return verses(b,c,v,v)}));if(nf!='hl')return;$('nls').innerHTML=K.map(([k,h],i)=>{const[b,c,v]=k.split('.').map(Number),r=vref(b,c,v,v);return q&&!(r+T[i][0]).toLowerCase().includes(q)?'':`<button class="hit" data-go="${k}"><b>${r}</b><span class="hl-${h.c}">${esc(T[i][0])}</span></button>`}).join('')||'<p class="dim">No highlights match.</p>'}catch{$('nls').innerHTML='<p>The verses could not load.</p>'}};

const newNote=(k,v)=>{const t=Date.now(),old=live().filter(n=>n.k=='s').sort((a,b)=>b.at-a.at)[0],n={id:t.toString(36)+Math.random().toString(36).slice(2,6),k,at:t,up:t,t:'',b:''};if(v)n.v=v;
 if(k=='s')Object.assign(n,{date:iso(new Date()),church:old?.church||'',who:old?.who||'',series:old?.series||'',pass:'',take:'',act:'',done:[],pray:''});ed={n,edit:true,fresh:true};drawEd()};
const openNote=id=>{const n=ST.notes[id];if(!n||n.del)return;ed={n:structuredClone(n),edit:false};drawEd()};
const empty=n=>{const{id,k,at,up,v,date,church,who,series,done,att,...r}=n;return!Object.values(r).some(Boolean)&&!att?.length};
const saveEd=()=>{if(!ed||ed.fresh&&empty(ed.n))return;ed.fresh=false;ed.n.up=Date.now();ST.notes[ed.n.id]=structuredClone(ed.n);$('es').textContent=keep()?'Saved':'Not saved'};
let st0;const typed=()=>{$('es').textContent='Saving…';clearTimeout(st0);st0=setTimeout(()=>{saveEd();chipsEd()},350)};
const field=(k,l,ph,rows)=>`<label>${l}${rows?`<textarea id="f-${k}" data-f="${k}" rows="${rows}" placeholder="${ph}">${esc(ed.n[k]||'')}</textarea>`:`<input id="f-${k}" data-f="${k}" ${k=='date'?'type="date"':`list="dl-${k}" autocomplete="off"`} placeholder="${ph}" value="${esc(ed.n[k]||'')}">`}</label>`;
const chipsEd=()=>{const e=$('erf');if(!e||!ed)return;const R=findRefs(words(ed.n)),s=new Set();e.innerHTML=R.filter(r=>{const k=[r.b,r.c,r.a,r.z]+'';return!s.has(k)&&s.add(k)}).map(r=>`<button class="ref" data-ref="${r.b}.${r.c}.${r.a}.${r.z}">${vref(r.b,r.c,r.a,r.z)}</button>`).join('')};
const files=async()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[];const e=$('eat');if(!e||!ed)return;const me=ed;const H=await Promise.all((ed.n.att||[]).map(async a=>{let b;try{b=await FILES.run('get',a.id)}catch{}const x=ed?.edit?`<button class="quiet" data-rmf="${a.id}">Remove</button>`:'';if(!b)return`<div class="att"><span class="dim">${esc(a.n)} is on another phone.</span>${x}</div>`;const u=URL.createObjectURL(b);urls.push(u);return`<div class="att">${a.y=='a'?`<audio controls src="${u}"></audio>`:`<img src="${u}" alt="${esc(a.n)}">`}${x}</div>`}));if(me==ed)e.innerHTML=H.join('')};
const drawEd=()=>{const n=ed.n,s=n.k=='s';$('ed').hidden=false;$('eh').textContent=KIND[n.k];$('es').textContent='';$('ee').textContent=ed.edit?'Done':'Edit';
 const dl=k=>`<datalist id="dl-${k}">${[...new Set(live().map(x=>x[k]).filter(Boolean))].slice(0,20).map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`;
 const vq=n.v?`<blockquote id="evq"></blockquote>`:'';
 if(ed.edit){const tb='<div class="tb"><button data-md="**">Bold</button><button data-md="_">Italic</button><button data-md="- ">Bullet</button><button data-md="#">Tag</button></div>';
  $('eb').innerHTML=vq+(s?`<div class="g2">${field('date','Date','')}${field('church','Church','Name of church')}${field('who','Speaker or pastor','Name')}${field('series','Series','Optional')}</div>`+field('t','Sermon title','Title')+field('pass','Scripture','For example, John 3:16-21')+tb+field('b','Notes','Type freely. A reference like John 3:16 becomes a link, and #Grace becomes a tag.',8)+field('take','Main takeaways','One on each line',3)+field('act','Action steps','One on each line. You can tick them off later.',3)+field('pray','Prayer points','One on each line',3)+['church','who','series'].map(dl).join('')
   :field('t','Title','Optional')+tb+field('b','Note','Type freely. Add a tag such as #Faith, or a reference such as Rom 8:28.',12))
   +`<div id="erf" class="refs"></div><div id="eat"></div><div class="acts"><label class="quiet pick">Add photo<input type="file" id="ef" accept="image/*" multiple></label><label class="quiet pick">Add audio<input type="file" id="ea" accept="audio/*"></label></div><div id="rcb"></div><p class="dim">Photos and audio stay on this phone. Ask before recording other people.</p>${ed.fresh?'':'<button class="quiet del" id="edl">Delete note</button>'}`}
 else{const li=(t,f)=>{const L=(t||'').split('\n').map(x=>x.replace(/^\s*[-•*]\s+/,'').trim()).filter(Boolean);return L.length?f?L.map(x=>`<label class="todo"><input type="checkbox" data-act="${esc(x)}" ${n.done?.includes(x)?'checked':''}><span>${inline(x)}</span></label>`).join(''):'<ul>'+L.map(x=>`<li>${inline(x)}</li>`).join('')+'</ul>':''},sec=(h,b)=>b?`<h3>${h}</h3>${b}`:'';
  $('eb').innerHTML=`<h1>${esc(title(n))}</h1>${s?`<p class="dim">${[day(n.date),n.who,n.church,n.series].filter(Boolean).map(esc).join(' · ')}</p>`:`<p class="dim">${day(iso(new Date(n.at)))}</p>`}${vq}${s?sec('Scripture',n.pass?fmt(n.pass):'')+sec('Notes',fmt(n.b))+sec('Main takeaways',li(n.take))+sec('Action steps',li(n.act,1))+sec('Prayer points',li(n.pray)):fmt(n.b)}<div id="eat"></div><div class="acts"><button class="main" id="esh">Share</button><button class="quiet" data-gk="share">Share to group</button><button class="quiet" id="ecp">Copy</button></div>`}
 chipsEd();files();drawRec();$('ebx').scrollTop=0;
 if(n.v)verses(n.v.b,n.v.c,n.v.a,n.v.z).then(t=>{const e=$('evq');if(e)e.innerHTML=esc(t.join(' '))+` <button class="ref" data-ref="${n.v.b}.${n.v.c}.${n.v.a}.${n.v.z}">${vref(n.v.b,n.v.c,n.v.a,n.v.z)}</button>`}).catch(()=>{})};
const plain=n=>{const l=(h,t)=>{const L=(t||'').split('\n').map(x=>x.replace(/^\s*[-•*]\s+/,'').trim()).filter(Boolean);return L.length?h+'\n'+L.map(x=>'• '+x).join('\n'):''},c=t=>(t||'').replace(/\*\*(.+?)\*\*/g,'$1').trim();
 // A sermon is shared as a summary; the full notes are left out when there is a takeaway, step or prayer point.
 const S=n.k=='s'?[l('Main takeaways',n.take),l('Action steps',n.act),l('Prayer points',n.pray)].filter(Boolean):[];
 return[title(n),n.k=='s'?[n.who,n.church,day(n.date)].filter(Boolean).join(' · '):'',n.pass,...(S.length?S:[c(n.b)])].filter(Boolean).join('\n\n')};
const closeEd=()=>{stopRec();clearTimeout(st0);saveEd();const e=ed;ed=null;$('ed').hidden=true;$('eb').innerHTML='';if(rd)show();draw();return e};
$('ex').onclick=closeEd;$('ee').onclick=()=>{clearTimeout(st0);saveEd();if(ed.edit&&ed.fresh){closeEd();return}ed.edit=!ed.edit;drawEd()};
$('eb').addEventListener('input',e=>{const k=e.target.dataset.f;if(k){ed.n[k]=e.target.value;typed()}});
$('eb').addEventListener('change',async e=>{const t=e.target;
 if(t.dataset.act!=null){const d=new Set(ed.n.done||[]);t.checked?d.add(t.dataset.act):d.delete(t.dataset.act);ed.n.done=[...d];saveEd();return}
 if(t.type!='file')return;const me=ed;for(const f of[...t.files]){try{let b=f;if(t.id=='ef'){const im=await createImageBitmap(f),k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);b=await new Promise(y=>c.toBlob(y,'image/jpeg',.82))}else if(f.size>3e7){toast('That audio is larger than 30 MB. Use a shorter clip.');continue}
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);await FILES.run('put',b,id);(me.n.att??=[]).push({id,n:f.name||'File',y:t.id=='ef'?'p':'a'})}catch{toast('That file could not be added.')}}
 t.value='';if(me==ed){saveEd();files()}});
$('eb').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.md){const a=ed.last&&$(ed.last)||$('f-b'),m=b.dataset.md,s=a.selectionStart,z=a.selectionEnd,x=a.value.slice(s,z);let r=m=='- '?(x||'').split('\n').map(l=>'- '+l).join('\n'):m=='#'?'#'+x:m+x+m;if(m=='- '&&s&&a.value[s-1]!='\n')r='\n'+r;if(m=='#'&&s&&!/\s/.test(a.value[s-1]))r=' '+r;a.setRangeText(r,s,z,'end');if(!x&&(m=='**'||m=='_'))a.selectionStart=a.selectionEnd=a.selectionEnd-m.length;a.focus();a.dispatchEvent(new Event('input',{bubbles:true}))}
 else if(b.dataset.rmf){ed.n.att=ed.n.att.filter(a=>a.id!=b.dataset.rmf);FILES.run('delete',b.dataset.rmf).catch(()=>{});saveEd();files()}
 else if(b.id=='edl'){if(b.dataset.sure){const n=ed.n;(n.att||[]).forEach(a=>FILES.run('delete',a.id).catch(()=>{}));ST.notes[n.id]={id:n.id,del:1,up:Date.now()};keep();clearTimeout(st0);ed=null;$('ed').hidden=true;$('eb').innerHTML='';if(rd)show();draw();toast('Note deleted.')}else{b.dataset.sure=1;b.textContent='Tap again to delete this note'}}
 else if(b.id=='esh')shareText(plain(ed.n));
 else if(b.id=='ecp')toast(await copyText(plain(ed.n))?'Copied':'Could not copy')});
$('eb').addEventListener('focusin',e=>{if(e.target.tagName=='TEXTAREA')ed.last=e.target.id});
$('nq').oninput=e=>{nq=e.target.value.trim();drawNotes()};
addEventListener('pagehide',()=>{if(ed)saveEd()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&ed)saveEd()});
