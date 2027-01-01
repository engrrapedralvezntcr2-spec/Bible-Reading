// Reminders, group notices, the widget and opening from links in the Android app, and the audio recorder everywhere.
const AP=window.BibleApp?.settings?window.BibleApp:null;
const apSet=()=>{try{return JSON.parse(AP.settings())}catch{return{}}};
const clock=t=>{if(!t)return'';const[h,m]=t.split(':').map(Number);return(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')};
const drawRem=()=>{const e=$('rem');e.hidden=!AP;if(!AP)return;const s=apSet(),any=s.m||s.e||s.g;
 e.innerHTML=`<h2>Reminders</h2><p>${[s.m&&'Morning at '+clock(s.m),s.e&&'Evening at '+clock(s.e),s.g&&'Group notices on'].filter(Boolean).join(', ')||'Get a gentle reminder for your morning and evening reading.'}</p>${any&&!s.ok?'<p><b>Notifications are turned off for this app, so reminders cannot show.</b></p>':''}<div class="acts"><button class="main" data-nv="rem">${any?'Change':'Set reminders'}</button><button class="quiet" data-nv="wid">Add Home Screen widget</button></div>`};
const remSheet=()=>{const s=apSet();sheet(`<h2>Reminders</h2><form id="rf"><label class="sw"><input type="checkbox" id="r-mo" ${s.m?'checked':''}><span>Morning reading</span><input type="time" id="r-m" aria-label="Morning time" value="${s.m||'06:00'}"></label><label class="sw"><input type="checkbox" id="r-eo" ${s.e?'checked':''}><span>Evening reading</span><input type="time" id="r-e" aria-label="Evening time" value="${s.e||'20:00'}"></label><label class="sw"><input type="checkbox" id="r-g" ${s.g?'checked':''}><span>New activity in my groups, and announcements</span></label><p class="dim">A reminder is skipped when that reading is already ticked. Times can be a few minutes late when the phone is asleep. Group notices are checked about every half hour, and need an account.</p><p class="dim">On some phones, such as Oppo, Vivo, Xiaomi and Huawei, also allow this app to auto-launch and run in the background, in the phone's battery settings.</p><div class="acts"><button class="main">Save</button><button type="button" class="quiet" data-un>Cancel</button></div></form>`)};
$('sin').addEventListener('submit',e=>{if(e.target.id!='rf')return;e.preventDefault();const g=$('r-g').checked;AP.remind(JSON.stringify({m:$('r-mo').checked?$('r-m').value:'',e:$('r-eo').checked?$('r-e').value:'',g}));ls.set('bty-rem',1);tellGroups();unsheet();drawRem();toast(g&&!AC.u?'Saved. Log in to get group notices.':'Reminders saved.')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-nv]');if(!b)return;if(b.dataset.nv=='rem')remSheet();else if(!AP.addWidget())sheet('<h2>Add the widget</h2><ol><li>Press and hold an empty place on your Home Screen.</li><li>Tap Widgets.</li><li>Find Bible Through the Year and drag it out.</li></ol><div class="acts"><button class="main" data-un>Close</button></div>')});
addEventListener('bible-perm',()=>{if(view=='me')drawRem()});

// Tells the Android side which readings are ticked, and which groups to watch.
const tellDone=()=>{if(!AP)return;const y=today.getFullYear(),a=load(y);AP.state(JSON.stringify({y,done:Object.keys(a).filter(k=>a[k]>0).join()}))};
let tg='';
const tellGroups=()=>{if(!AP)return;const on=apSet().g&&AC.u&&GR.mine,j=on?JSON.stringify({token:FB.token()||'',list:GR.mine.map(g=>({id:g.id,name:GR.info[g.id]?.name||g.name,seen:seenG()[uid()+g.id]||0}))}):'';if(j==tg&&j)return;if(!on&&AC.u)return;tg=j;AP.groups(j)};
if(AP){const m=mark;mark=(...a)=>{m(...a);tellDone()};tellDone()}

// A reminder, the widget, a notice or an invite link opens the right place.
window.goTo=g=>{if(!$('sheet').hidden)unsheet();if(/^join-/.test(g)){location.hash=g;return}
 if(ed)closeEd();if(rd)closeRd();if(GR.open)closeG();
 if(g=='m'||g=='e'){view='today';cur=today;draw();openPlan(today,g)}
 else if(g=='groups'||/^g-/.test(g)){view='community';draw();const i=g.slice(2);if(GR.mine?.some(x=>x.id==i))openG(i);else if(i&&g!='groups')GR.want=i}
 else{view='today';cur=today;draw()}};

// Recorder. The sound is saved every minute, so a long sermon is not lost if the phone stops.
let RC=null,lock=null;
const canRec=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder)&&(!window.BibleApp||!!AP)&&self==top;
const awake=on=>{if(AP)AP.awake(on);else if(on)navigator.wakeLock?.request('screen').then(l=>RC?lock=l:l.release()).catch(()=>{});else{lock?.release().catch(()=>{});lock=null}};
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const drawRec=()=>{const e=$('rcb');if(!e)return;e.innerHTML=!canRec()?'':RC?`<div class="rec"><i></i><b id="rct">${mmss((Date.now()-RC.t)/1000)}</b><button type="button" class="main" data-rc="stop">Stop and save</button></div>`:'<button type="button" class="quiet" data-rc="start">Record audio</button>'};
const keepRec=async r=>{if(!r.chunks.length)return;await FILES.run('put',new Blob(r.chunks,{type:r.rec.mimeType||'audio/webm'}),r.id);if(r.listed)return;r.listed=true;const a={id:r.id,n:'Recording',y:'a'};
 if(ed?.n.id==r.note){(ed.n.att??=[]).push(a);saveEd()}else{const n=ST.notes[r.note];if(n&&!n.del){(n.att??=[]).push(a);n.up=Date.now();keep()}}};
const startRec=async()=>{if(RC||!ed)return;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast(e.name=='NotAllowedError'?'Allow the microphone for this app, then try again.':'The microphone could not start.');return}
 if(!ed){st.getTracks().forEach(t=>t.stop());return}
 const type=['audio/webm;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t)),rec=new MediaRecorder(st,{...(type&&{mimeType:type}),audioBitsPerSecond:32000});
 ed.fresh=false;saveEd();const r=RC={rec,chunks:[],t:Date.now(),id:Date.now().toString(36)+'rec',note:ed.n.id,busy:Promise.resolve()};
 rec.ondataavailable=e=>{if(e.data.size)r.chunks.push(e.data);r.busy=r.busy.then(()=>keepRec(r)).catch(x=>{console.warn(x);toast('The recording could not be saved. The phone may be full.')})};
 rec.onstop=()=>{st.getTracks().forEach(t=>t.stop());clearInterval(r.tick);RC=null;awake(false);drawRec();r.busy.then(()=>{if(r.listed)toast('Recording saved.');if(ed?.n.id==r.note)files()})};
 rec.start(6e4);awake(true);r.tick=setInterval(()=>{const e=$('rct');if(e)e.textContent=mmss((Date.now()-r.t)/1000);if(Date.now()-r.t>3*36e5)stopRec()},1000);drawRec()};
const stopRec=()=>{if(RC&&RC.rec.state!='inactive')RC.rec.stop()};
document.addEventListener('click',e=>{const k=e.target.closest('[data-rc]')?.dataset.rc;if(k=='start')startRec();else if(k=='stop')stopRec()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&RC){stopRec();setTimeout(()=>toast('Recording stopped and saved, because you left the app.'),500)}});
