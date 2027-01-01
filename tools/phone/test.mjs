// Runs the real Android app on an emulator and checks what only a phone can show.
import {_android} from 'playwright';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
const P='ph.pedralvez.biblethroughtheyear',sh=(c,q)=>{try{return execSync('adb shell '+JSON.stringify(c),{encoding:'utf8',timeout:60000})}catch(e){if(!q)console.log('ADB',c,String(e.stderr||e).slice(0,300));return''}},zz=ms=>new Promise(r=>setTimeout(r,ms));
let bad=0;const ok=(n,v,x='')=>{console.log(v?'PASS':'FAIL',n,x);if(!v)bad++};
const shot=n=>{execSync(`adb exec-out screencap -p > ${n}.png && convert ${n}.png -resize 360x -quality 55 ${n}.jpg`,{shell:'/bin/bash'});console.log(`SHOT ${n} ${fs.readFileSync(n+'.jpg').toString('base64')}`)};
const [d]=await _android.devices();d.setDefaultTimeout(60000);
console.log('Android',sh('getprop ro.build.version.sdk').trim(),sh('dumpsys package com.google.android.webview | grep versionName',1).trim().split('\n')[0],sh('dumpsys package com.android.webview | grep versionName',1).trim().split('\n')[0]);
sh(`pm grant ${P} android.permission.RECORD_AUDIO`);sh(`pm grant ${P} android.permission.POST_NOTIFICATIONS`,1);sh('logcat -c');
if(+sh('getprop ro.build.version.sdk')<30){ // a phone whose browser was never updated
 sh(`am start -n ${P}/.Main`);await zz(20000);sh('uiautomator dump /sdcard/u.xml');ok('old browser gets a clear message',/update your phone/i.test(sh('cat /sdcard/u.xml')));shot('0-old');ok('no crash',!sh('logcat -d -b crash').includes(P));console.log(bad?bad+' FAILED':'ALL PASSED');await d.close();process.exit(bad?1:0)}
const view=async()=>{const w=await d.webView({pkg:P});const p=await w.page();await p.waitForFunction(()=>window.goTo&&document.getElementById('dt').textContent,null,{timeout:60000});return p};
sh(`am start -n ${P}/.Main`);let p=await view();await zz(4000);
ok('opens at its own address',p.url().startsWith('https://bible-year-7e8f1.web.app/'),p.url());
ok('build number',await p.evaluate(()=>BibleApp.version())==4);
const cols=await p.evaluate(()=>[getComputedStyle(document.body).backgroundColor,getComputedStyle(document.body).color]);ok('has colours',cols[0]!='rgba(0, 0, 0, 0)'&&cols[0]!=cols[1],cols.join());shot('1-today');
// Bible text from inside the app
await p.evaluate(()=>openCh(42,3));await p.waitForSelector('[data-k="42.3.16"]');ok('reads the Bible offline files',(await p.textContent('[data-k="42.3.16"]')).includes('loved the world'));
ok('voice answers',/^(ok|no)$/.test(await p.evaluate(()=>BibleApp.say('1','Hello','en-US',1))));await p.evaluate(()=>{BibleApp.hush();closeRd()});
// Reminders
const two=await p.evaluate(()=>{const t=new Date(Date.now()+125e3),f=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');BibleApp.remind(JSON.stringify({m:f,e:'20:00',g:true}));return f});
ok('settings are kept',(await p.evaluate(()=>BibleApp.settings())).includes(two),await p.evaluate(()=>BibleApp.settings()));
ok('alarms are set',(sh('dumpsys alarm').match(/remind\.[me]/g)||[]).length>=2);
// Widget
const wid=await p.evaluate(()=>BibleApp.addWidget());await zz(3000);shot('2-widget-ask');
sh('uiautomator dump /sdcard/u.xml');const x=sh('cat /sdcard/u.xml'),b=/text="(?:Add to home screen|Add automatically|ADD AUTOMATICALLY|Add)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/i.exec(x);if(b)sh(`input tap ${(+b[1]+ +b[3])/2} ${(+b[2]+ +b[4])/2}`);console.log('widget ask',wid,!!b);await zz(4000);
sh('input keyevent KEYCODE_HOME');await zz(3000);shot('3-home');const wd=sh('dumpsys appwidget');ok('widget is on the home screen',new RegExp('provider=.*'+P.replaceAll('.','\\.')).test(wd.split('Hosts:')[0].split('Widgets:')[1]||''));
// The reminder itself
let n='';for(let i=0;i<50&&!n.includes('Morning reading');i++){await zz(6000);n=sh('dumpsys notification --noredact',1)}ok('morning reminder shows',n.includes('Morning reading'),(/android\.text=String \((.*?)\)/.exec(n.split('Morning reading')[1]||'')||[])[1]);
sh('cmd statusbar expand-notifications');await zz(2500);shot('4-reminder');
sh('uiautomator dump /sdcard/u.xml');const t=/text="Morning reading"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(sh('cat /sdcard/u.xml'));if(t)sh(`input tap ${(+t[1]+ +t[3])/2} ${(+t[2]+ +t[4])/2}`);else sh('cmd statusbar collapse');await zz(4000);
p=await view();ok('tapping it opens the reading',await p.evaluate(()=>!!rd&&rd.t=='m'),await p.evaluate(()=>document.getElementById('rh').textContent));await p.evaluate(()=>rd&&closeRd());
// Ticked readings reach the widget and stop the reminder
await p.evaluate(()=>{mark(today.getFullYear(),keys(today,'m'),true)});await zz(1500);sh('cmd notification cancel_all',1);
// Invite link
sh(`am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d 'https://bible-year-7e8f1.web.app/#join-ABCDEFGH' ${P}`);await zz(3000);ok('invite link opens in the app',(await p.textContent('#sin')).includes('invited'),(await p.textContent('#sin')).slice(0,60));shot('5-invite');await p.evaluate(()=>unsheet());
// Recording
await p.evaluate(()=>{newNote('j');startRec()});await zz(5000);const r=await p.evaluate(()=>!!RC);ok('microphone starts',r);shot('6-record');await p.evaluate(()=>stopRec());await zz(2500);ok('recording is saved',r&&await p.evaluate(async()=>{const a=ed?.n.att?.[0];return!!a&&(await FILES.run('get',a.id)).size>500}));await p.evaluate(()=>closeEd());
// Group check runs without a valid key and fails politely
await p.evaluate(()=>BibleApp.groups(JSON.stringify({token:'not-real',list:[{id:'x',name:'Test',seen:0}]})));await zz(500);sh('logcat -c');ok('group check is scheduled',sh(`dumpsys jobscheduler ${P}`).includes('/7'));console.log(sh(`cmd jobscheduler run -f ${P} 7`).trim());await zz(9000);ok('group check ran',/groups .*status 400/.test(sh('logcat -d -s Bible')),sh('logcat -d -s Bible').split('\n').slice(-3).join(' '));
await p.evaluate(()=>BibleApp.groups(''));await zz(500);ok('logging out stops it',!new RegExp('JOB #u0a\\d+/7').test(sh(`dumpsys jobscheduler ${P}`).split('Registered')[1]?.split('\n\n')[0]||''));
// Restart
sh(`am force-stop ${P}`);sh(`am start -n ${P}/.Main`);await zz(4000);p=await view();ok('ticks are kept after restart',await p.evaluate(()=>all(today.getFullYear(),keys(today,'m'))));sh('input keyevent KEYCODE_HOME');await zz(2500);shot('7-home-done');
const crash=sh('logcat -d -b crash');ok('no crash',!crash.includes(P),crash.slice(0,1500));
console.log(bad?bad+' FAILED':'ALL PASSED');await d.close();process.exit(bad?1:0);
