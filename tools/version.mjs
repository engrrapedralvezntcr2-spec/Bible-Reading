// Writes public/version.json, which tells phones what is new. Run: node tools/version.mjs [Drive link of the APK]
import fs from 'node:fs';import crypto from 'node:crypto';
const P=new URL('../public/',import.meta.url),F=['index.html','plan.js','core.js','reader.js','notes.js','account.js','fb.js','community.js','native.js','about.js','scenes.js','photos.js','theme.js','licenses.txt','qr.js','study.css','fonts.css','icon.png','xref.js',...fs.readdirSync(P).filter(f=>/^ph-.*\.webp$/.test(f)).sort(),...['en','tl','kj'].flatMap(l=>[0,1,2,3,4,5].map(i=>l+i+'.js'))];
const ver=/VER='([\d.]+)'/.exec(fs.readFileSync(new URL('index.html',P),'utf8'))[1];
let old={};try{old=JSON.parse(fs.readFileSync(new URL('version.json',P)))}catch{}
const m=fs.readFileSync(new URL('../android/AndroidManifest.xml',import.meta.url),'utf8');
const out={ver,apk:{code:+/versionCode="(\d+)"/.exec(m)[1],name:/versionName="([^"]+)"/.exec(m)[1],link:process.argv[2]??old.apk?.link??''},files:Object.fromEntries(F.map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(new URL(f,P))).digest('hex')]))};
fs.writeFileSync(new URL('version.json',P),JSON.stringify(out,null,1)+'\n');console.log(ver,out.apk);
