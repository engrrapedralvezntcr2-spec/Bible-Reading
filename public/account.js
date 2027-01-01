// Accounts: log in, keep notes, highlights and check marks the same on every phone, and the Owner page.
const AC={on:/\.web\.app$|\.firebaseapp\.com$|^localhost$/.test(location.hostname)&&self==top,u:null,owner:false,msg:'',off:[],got:{},ann:null};
const SY=()=>({n:{},...ls.get('bty-sy')});
const fbReady=()=>window.FB?Promise.resolve():script('fb');
const YR=()=>today.getFullYear();
const say=t=>{AC.msg=t;const e=$('acs');if(e)e.textContent=t};
const same=(a,b)=>{const k=Object.keys(a),m=Object.keys(b);return k.length==m.length&&k.every(i=>JSON.stringify(a[i])==JSON.stringify(b[i]))};
const unsaved=()=>{const s=SY();return Object.values(ST.notes).some(n=>s.n[n.id]!==n.up)||!same(ST.hl,AC.got.hl||{})||!same(load(YR()),AC.got.pr||{})};
const WHY={'auth/email-already-in-use':'That email already has an account. Tap Log in instead.','auth/invalid-email':'Check the email address.','auth/weak-password':'Use a longer password, at least 8 characters.','auth/password-does-not-meet-requirements':'Use a stronger password, at least 8 characters with a number.','auth/invalid-credential':'The email or password is not right.','auth/wrong-password':'The password is not right.','auth/user-not-found':'The email or password is not right.','auth/too-many-requests':'Too many tries. Wait a few minutes, or reset your password.','auth/network-request-failed':'No internet. Connect, then try again.','auth/user-disabled':'This account is blocked. Ask the person who runs the app.','auth/operation-not-allowed':'Email login is not turned on in Firebase yet.','auth/configuration-not-found':'Login is not turned on in Firebase yet.','permission-denied':'This was refused. Close the app, open it again, and try once more. If it still fails, tell the app owner.'};
const why=e=>WHY[e?.code]||(navigator.onLine?'Something went wrong. Try again.':'No internet. Connect, then try again.');

// Sending. Each item is marked as sent only after the server says so, so nothing is lost if the phone goes offline.
let pt=0,pushing=false;
const later=()=>{if(!AC.u)return;if(unsaved())say(navigator.onLine?'Saving to your account…':'Waiting for internet. Your work is safe on this phone.');clearTimeout(pt);pt=setTimeout(push,3000)};
const push=async()=>{
 const u=AC.u;if(!u||pushing||!AC.got.n||!('hl'in AC.got)||!('pr'in AC.got))return;pushing=true;const base='users/'+u.uid+'/',y=YR();
 try{const s=SY(),L=Object.values(ST.notes).filter(n=>s.n[n.id]!==n.up);
  for(const n of L){const up=n.up;await FB.put(base+'notes/'+n.id,n,['s']);if(AC.u!=u)return;const t=SY();t.n[n.id]=up;ls.set('bty-sy',t)}
  if(!same(ST.hl,AC.got.hl||{})){const h={...ST.hl};await FB.put(base+'study/hl',{m:h});if(AC.u!=u)return;AC.got.hl=h}
  const d=load(y);if(!same(d,AC.got.pr||{})){const c={...d};await FB.put(base+'progress/'+y,{done:c});if(AC.u!=u)return;AC.got.pr=c}
  if(AC.u==u)say('Saved to your account.')}catch(e){console.warn(e);say(why(e))}finally{pushing=false}
 if(AC.u==u&&navigator.onLine&&unsaved()&&!/refused/.test(AC.msg))later()};
// Receiving. The newest change to each item wins.
const newest=(a,o)=>{let ch=false;for(const k in o||{})if(!a[k]||(+o[k].up||0)>(+a[k].up||0)){a[k]=o[k];ch=true}return ch};
const shown=()=>{if(!ed&&!(rd&&sel.size))draw()};
const bad=e=>{console.warn(e);say(why(e))};
const listen=u=>{const base='users/'+u.uid+'/',y=YR();
 AC.off.push(FB.watchNew(base+'notes',SY().seen,(L,max)=>{const s=SY();let ch=false;for(const x of L){if(!x?.id)continue;if(newest(ST.notes,{[x.id]:x}))ch=true;if(ST.notes[x.id].up===x.up)s.n[x.id]=x.up}s.seen=max;ls.set('bty-sy',s);AC.got.n=true;if(ch){keep();shown()}later()},bad),
 FB.watch(base+'study/hl',d=>{AC.got.hl=d?.m||{};if(newest(ST.hl,AC.got.hl)){keep();shown()}later()},bad),
 FB.watch(base+'progress/'+y,d=>{AC.got.pr=d?.done||{};if(merge(y,AC.got.pr))shown();later()},bad),
 FB.watch('app/notice',d=>{AC.ann=d?.t?{t:d.t,k:d.at?.toMillis?.()||0}:null;drawAnn()},()=>{}));gBegin(u)};
const wipe=()=>{ST.notes={};ST.hl={};D[YR()]={};keep();ls.set('bty-'+YR(),{});ls.set('bty-sy',{n:{}})};
const stash=id=>{const k='bty-stash-'+id;if(unsaved())ls.set(k,{notes:ST.notes,hl:ST.hl,y:YR(),done:load(YR()),sy:SY()});wipe()};
const begin=async u=>{
 const own=ls.get('bty-own');if(own&&own!=u.uid)stash(own); // another person used this phone
 if(own!=u.uid){const k='bty-stash-'+u.uid,o=ls.get(k);if(o){newest(ST.notes,o.notes);newest(ST.hl,o.hl);merge(o.y,o.done);ls.set('bty-sy',{n:o.sy?.n||{}});try{localStorage.removeItem(k)}catch{}}else ls.set('bty-sy',{n:{}});ls.set('bty-own',u.uid);keep()}
 AC.u=u;AC.got={};AC.owner=false;say('Checking your account…');draw();
 setTimeout(()=>{if(AC.u==u)listen(u)});const p='users/'+u.uid;try{const d=await FB.get(p),n=(u.name||u.email.split('@')[0]).slice(0,60);if(AC.u!=u)return;if(!d)await FB.put(p,{name:n},['joined','seen']);else if(!d.seen||Date.now()-d.seen.toMillis()>864e5||d.name!=n)await FB.put(p,{name:n},['seen'],true);AC.owner=!!await FB.get('owners/'+u.uid)}catch(e){bad(e)}if(AC.u==u)shown()};
const end=()=>{gEnd();if(AP){tg='';AP.groups('')}AC.off.forEach(f=>f());AC.off=[];AC.u=null;AC.owner=false;AC.ann=null;AC.got={};pushing=false;clearTimeout(pt);drawAnn()};
let started=null;
const start=()=>started??=fbReady().then(()=>{FB.onUser(u=>{if(u&&AC.u?.uid==u.uid){AC.u.ok=u.ok;return}if(AC.u)end();if(u&&!AC.hold)begin(u);else draw()})}).catch(e=>{started=null;throw e});
changed=later;cloud??=()=>{later();shareDay()};
addEventListener('online',later);addEventListener('offline',later);document.addEventListener('visibilitychange',()=>{if(document.hidden&&AC.u){clearTimeout(pt);push()}});

// Screens.
const drawAnn=()=>{const a=AC.ann,e=$('ann'),on=a&&ls.get('bty-ann')!=a.k;e.hidden=!on;if(on){$('ant').innerHTML=fmt(a.t)}};
$('anx').onclick=()=>{ls.set('bty-ann',AC.ann?.k);drawAnn()};
const drawAcc=()=>{const e=$('acc'),u=AC.u;e.hidden=!AC.on;if(!AC.on)return;
 e.innerHTML=u?`<h2>${esc(u.name||'Your account')}</h2><p class="dim">${esc(u.email)}</p><p id="acs" role="status">${esc(AC.msg)}</p>${u.ok?'':'<p class="dim">Please confirm your email. Open the message we sent you, and check Spam too.</p>'}<div class="acts">${AC.owner?'<button class="main" data-ac="owner">Owner page</button>':''}${u.ok?'':'<button class="quiet" data-ac="verify">Send the email again</button>'}<button class="quiet" data-ac="more">Account settings</button><button class="quiet" data-ac="out">Log out</button></div>`
 :`<h2>Keep your notes safe</h2><p>Create a free account, and your notes, highlights and check marks will follow you to any phone.</p><div class="acts"><button class="main" data-ac="new">Create account</button><button class="quiet" data-ac="in">Log in</button></div>`};
const F=(id,l,t,ac,x='')=>`<label>${l}<input id="${id}" type="${t}" autocomplete="${ac}" required ${x}></label>`;
const form=(k,h,f,b,more='')=>sheet(`<h2>${h}</h2><form id="af" data-k="${k}">${f}<p id="afm" role="alert"></p><div class="acts"><button class="main">${b}</button><button type="button" class="quiet" data-un>Cancel</button></div></form>${more}`);
const openIn=()=>form('in','Log in',F('a-e','Email','email','username')+F('a-p','Password','password','current-password'),'Log in','<p><button class="ref" data-ac="forgot">Forgot your password?</button></p><p><button class="ref" data-ac="new">Create an account</button></p>');
const openNew=()=>form('new','Create account',F('a-n','Your name','text','name','maxlength="60"')+F('a-e','Email','email','username')+F('a-p','Password, at least 8 characters','password','new-password','minlength="8"')+'<p class="dim">By creating an account you agree to the <button type="button" class="ref" data-ac="privacy">privacy note</button>.</p>','Create account','<p><button class="ref" data-ac="in">I already have an account</button></p>');
const privacy=()=>sheet('<h2>Privacy note</h2><p>Your account holds your name, email, notes, highlights and check marks. They are kept in Google Firebase, in Singapore.</p><p>Other people using the app cannot see them. In a group, members see your name, whether you have read today, and what you post there. If a member reports a post, the app owner sees that post. The app has no page that shows your private notes to the Owner. The person who runs the Firebase project could technically open stored data, so please do not write passwords or other secrets in your notes.</p><p>Photos and audio stay on your phone and are not sent.</p><p>Children should use the app with a parent, on the parent\'s account.</p><p>You can delete your account and everything in it at any time, in Account settings.</p><div class="acts"><button class="main" data-un>Close</button></div>');
const ownerPage=async()=>{sheet(`<h2>Owner page</h2><div class="big" id="ow"><span>Counting…</span></div><form id="af" data-k="ann"><label>Announcement to everyone with an account<textarea id="a-t" maxlength="500" rows="4" placeholder="For example: Prayer meeting this Friday, 7 PM.">${esc(AC.ann?.t||'')}</textarea></label><p id="afm" role="alert"></p><div class="acts"><button class="main">Post</button><button type="button" class="quiet" data-ac="annx">Remove announcement</button></div></form><div id="owr"></div><p class="dim">This page never shows private notes. It shows something from a group only when a member reports it.</p><div class="acts"><button class="quiet" data-un>Close</button></div>`);ownerMore();
 try{const[a,b,c]=await Promise.all([FB.count('users'),FB.count('users','joined',7),FB.count('users','seen',7)]);const e=$('ow');if(e)e.innerHTML=`<span><b>${a}</b>account${a==1?'':'s'}</span><span><b>${b}</b>new this week</span><span><b>${c}</b>active this week</span>`}catch(e){const o=$('ow');if(o)o.textContent=why(e)}};
const logOut=async b=>{b.disabled=true;b.textContent='Logging out…';const id=AC.u.uid;clearTimeout(pt);await Promise.race([push(),new Promise(y=>setTimeout(y,6000))]);try{stash(id);ls.set('bty-own',null);AC.hold=false;end();await FB.logOut()}catch(e){toast(why(e))}draw();toast('You are logged out.')};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ac]');if(!b)return;const k=b.dataset.ac;
 if(k=='in'||k=='new'){start().catch(()=>{});k=='in'?openIn():openNew()}
 else if(k=='privacy')privacy();
 else if(k=='forgot')form('forgot','Reset password',F('a-e','Email','email','username'),'Send reset email');
 else if(k=='out')logOut(b);
 else if(k=='owner')ownerPage();
 else if(k=='verify'){try{const u=await FB.refresh();if(u.ok){AC.u.ok=true;toast('Your email is confirmed.');draw()}else{await FB.verify();toast('Sent. Check your inbox and Spam.')}}catch(x){toast(why(x))}}
 else if(k=='annx'){try{await FB.del('app/notice');toast('Announcement removed.');unsheet()}catch(x){$('afm').textContent=why(x)}}
 else if(k=='more')sheet('<h2>Account settings</h2><div class="acts"><button class="quiet" data-ac="privacy">Privacy note</button><button class="quiet" data-ac="reset">Change password</button><button class="quiet" data-ac="del">Delete account</button></div><div class="acts"><button class="main" data-un>Close</button></div>');
 else if(k=='reset'){try{await FB.reset(AC.u.email);toast('We sent a link to '+AC.u.email+' to change your password.');unsheet()}catch(x){toast(why(x))}}
 else if(k=='del')form('del','Delete account','<p>This permanently deletes your account, all notes, highlights and check marks in it, and what you posted in groups. It cannot be undone. Use Copy code on the Progress screen first if you want a backup.</p>'+F('a-p','Your password','password','current-password'),'Delete everything')});
$('sin').addEventListener('submit',async e=>{const f=e.target;if(f.id!='af')return;e.preventDefault();const k=f.dataset.k,b=f.querySelector('.main'),m=$('afm'),v=i=>$(i)?.value.trim(),t=b.textContent;m.textContent='';b.disabled=true;b.textContent='Please wait…';
 try{
  if(k!='ann'&&k!='del')await start();
  if(k=='in'){await FB.logIn(v('a-e'),$('a-p').value);unsheet();toast('Welcome back.')}
  else if(k=='new'){AC.hold=true;try{const u=await FB.signUp(v('a-n'),v('a-e'),$('a-p').value);AC.hold=false;begin(u)}finally{AC.hold=false}unsheet();toast('Account created. Check your email to confirm it.')}
  else if(k=='forgot'){await FB.reset(v('a-e'));unsheet();toast('If that email has an account, a reset link is on its way.')}
  else if(k=='ann'){const x=v('a-t');if(!x)throw{msg:'Write something first.'};await FB.put('app/notice',{t:x},['at']);toast('Posted to everyone.');unsheet()}
  else if(k=='del'){await FB.confirm($('a-p').value);for(const g of GR.mine||[])if(await stuck(g.id))throw{msg:'You are the only Admin of '+g.name+'. Make someone else an Admin, or delete that group first.'};for(const g of[...GR.mine||[]])(await FB.ids('groups/'+g.id+'/members')).length<2?await killG(g.id):await leave(g.id);const p='users/'+AC.u.uid,ids=await FB.ids(p+'/notes'),yrs=await FB.ids(p+'/progress');AC.off.forEach(x=>x());AC.off=[];clearTimeout(pt);AC.u=null;for(const i of ids)await FB.del(p+'/notes/'+i);for(const i of yrs)await FB.del(p+'/progress/'+i);await FB.del(p+'/study/hl');await FB.del(p);await FB.removeUser();wipe();ls.set('bty-own',null);end();draw();unsheet();toast('Your account is deleted.')}
 }catch(x){console.warn(x);if($('afm'))$('afm').textContent=x.msg||why(x)}
 if(b.isConnected){b.disabled=false;b.textContent=t}});
if(AC.on&&ls.get('bty-own'))start().catch(()=>say('Could not reach your account. Your work is safe on this phone.'));
