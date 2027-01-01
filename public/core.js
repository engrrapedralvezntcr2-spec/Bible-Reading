// Shared helpers: saved data, Bible text, Scripture references, pop-up sheets and sharing.
const $=i=>document.getElementById(i),N=PLAN.names;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const bn=(b,one)=>b==18&&one?'Psalm':N[b],single=b=>PLAN.len[b].length==1;
const vref=(b,c,a,z)=>bn(b,1)+' '+(single(b)?'':c+(a?':':''))+(a?a+(z>a?'–'+z:''):'');

// Bible text, loaded in parts of 11 books.
const TR={en:['BSB','Berean Standard Bible'],kj:['KJV','King James Version'],tl:['Biblia','Ang Biblia 1905, Tagalog']};
const TX={en:[],kj:[],tl:[]},wait={};
window.BT=(l,i,c)=>TX[l][i]=c;
const script=f=>wait[f]??=new Promise((y,n)=>{const s=document.createElement('script');s.src=f+'.js';s.onload=y;s.onerror=()=>{delete wait[f];s.remove();n(new Error('Could not load '+f))};document.head.append(s)});
const need=(l,b)=>script(l+Math.floor(b/11));
let lang=TR[ls.get('bty-lang')]?ls.get('bty-lang'):'en';
const verses=async(b,c,a,z,l=lang)=>{await need(l,b);const t=TX[l][b][c-1];return t.slice((a||1)-1,z||a||t.length)};

// Finds references such as John 3:16, 1 Cor 13:4-7 or Juan 3:16 in any text.
const ALIAS={};
'Gen,Genesis|Ex,Exod,Exodo|Lev,Levitico|Num,Mga Bilang,Bilang|Deut,Deuteronomio|Josh,Josue|Judg,Mga Hukom,Hukom|Rut|1 Sam|2 Sam|1 Kgs,1 Kin,1 Mga Hari,1 Hari|2 Kgs,2 Kin,2 Mga Hari,2 Hari|1 Chr,1 Chron,1 Cronica|2 Chr,2 Chron,2 Cronica|Ezr|Neh,Nehemias|Esth,Ester||Psalm,Ps,Psa,Awit,Mga Awit|Prov,Kawikaan,Mga Kawikaan|Eccl,Ecc,Eclesiastes,Ecclesiastes|Song,Song of Songs,Awit ng mga Awit|Isa,Isaias|Jer,Jeremias|Lam,Panaghoy,Mga Panaghoy|Ezek,Ezekiel|Dan|Hos,Oseas||Am|Obad,Abdias|Jon,Jonas|Mic,Mikas|Nah,Nahum|Hab,Habakuk|Zeph,Sofonias|Hag,Hagai|Zech,Zacarias|Mal,Malakias|Matt,Mt,Mateo|Mk,Marcos|Lk,Lucas|Jn,Juan|Gawa,Mga Gawa|Rom,Roma,Mga Taga-Roma|1 Cor,1 Corinto|2 Cor,2 Corinto|Gal,Galacia|Eph,Efeso|Phil,Filipos|Col,Colosas|1 Thess,1 Tesalonica|2 Thess,2 Tesalonica|1 Tim,1 Timoteo|2 Tim,2 Timoteo|Tit,Tito|Phlm,Filemon|Heb,Hebreo,Mga Hebreo|Jas,Santiago|1 Pet,1 Pedro|2 Pet,2 Pedro|1 Jn,1 Juan|2 Jn,2 Juan|3 Jn,3 Juan|Judas|Rev,Apocalipsis,Pahayag'.split('|').forEach((s,i)=>[N[i],...s.split(',')].forEach(a=>{if(a)ALIAS[a.toLowerCase()]=i}));
const NAMES=Object.keys(ALIAS).sort((a,b)=>b.length-a.length).map(a=>a.replace(/ /g,'\\s?')).join('|');
const REF=()=>new RegExp('(^|[^\\p{L}\\d])('+NAMES+')\\.?\\s*(\\d{1,3})(?:\\s?[:.]\\s?(\\d{1,3})(?:\\s?[-–]\\s?(\\d{1,3}))?)?(?![\\d\\p{L}:])','giu');
const findRefs=(t,loose)=>{const o=[],re=REF();let m;while(m=re.exec(t)){
 const nm=m[2].toLowerCase().replace(/\s+/g,' ').replace(/^([123])(?=\S)/,'$1 ').replace(/^([123])  /,'$1 ');const b=ALIAS[nm];if(b==null)continue;
 let c=+m[3],a=+m[4]||0,z=+m[5]||a;
 if(single(b)&&!a){a=z=c;c=1}
 if(!a&&b!=18&&!loose)continue; // "Mark 3" alone can be an ordinary phrase; psalms are not
 const n=PLAN.len[b][c-1];if(!n||a>n)continue;if(z>n)z=n;if(z<a)z=a;
 o.push({i:m.index+m[1].length,t:m[0].slice(m[1].length),b,c,a,z})}return o};

// Simple formatting for notes: **bold**, _italic_, lines starting with "- ", #tags and references.
const inline=t=>{let o='',p=0;for(const r of findRefs(t)){o+=esc(t.slice(p,r.i))+`<button class="ref" data-ref="${r.b}.${r.c}.${r.a}.${r.z}">${esc(r.t)}</button>`;p=r.i+r.t.length}
 o+=esc(t.slice(p));return o.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])_([^_]+)_(?=$|[\s).,!?])/g,'$1<i>$2</i>').replace(/(^|\s)#(\p{L}[\p{L}\d_-]*)/gu,'$1<button class="tag" data-tag="$2">#$2</button>')};
const fmt=t=>{let o='',li=false;for(const l of String(t||'').split('\n')){const m=/^\s*[-•*]\s+(.*)/.exec(l);if(!!m!=li){o+=m?'<ul>':'</ul>';li=!!m}o+=m?`<li>${inline(m[1])}</li>`:l.trim()?`<p>${inline(l)}</p>`:''}return o+(li?'</ul>':'')};

let tt0;const toast=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt0);tt0=setTimeout(()=>$('toast').hidden=true,3500)};
let sheetBack=null;
const sheet=h=>{if($('sheet').hidden)sheetBack=document.activeElement;$('sin').innerHTML=h;$('sheet').hidden=false;$('sin').scrollTop=0;$('sin').focus({preventScroll:true})};
const unsheet=()=>{$('sheet').hidden=true;$('sin').innerHTML='';sheetBack?.focus?.({preventScroll:true})};
const copyText=async t=>{try{if(window.AndroidClip)AndroidClip.copy(t);else await navigator.clipboard.writeText(t);return true}catch{return false}};
const shareText=async t=>{
 if(window.BibleApp?.share){BibleApp.share(t);return}
 if(navigator.share)try{await navigator.share({text:t});return}catch(e){if(e.name=='AbortError')return}
 toast(await copyText(t)?'Copied. Paste it into your group chat.':'This browser does not allow sharing.')};

// Saved study data. Deleted items stay as small markers, ready for syncing later. Restoring a backup brings deleted items back.
const ST={notes:ls.get('bty-notes')||{},hl:ls.get('bty-hl')||{}};
let changed=null; // account.js sends changes to the person's account
const keep=()=>{const ok=ls.set('bty-notes',ST.notes)&&ls.set('bty-hl',ST.hl);if(!ok)toast('Could not save. This phone or browser has no free space for the app.');changed?.();return ok};
const mergeStudy=o=>{for(const k of['notes','hl'])for(const i in o?.[k]||{}){const x=o[k][i],y=ST[k][i];if(x&&typeof x=='object'&&(!y||y.del||y.c===''||(+x.up||0)>(+y.up||0)))ST[k][i]=y&&(y.del||y.c==='')?{...x,up:Date.now()}:x}return keep()};
