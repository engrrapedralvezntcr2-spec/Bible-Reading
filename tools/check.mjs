// Stops a deploy that would touch the BOW website or publish an incomplete Bible or plan.
import fs from 'node:fs';
const root=new URL('../',import.meta.url),rd=f=>fs.readFileSync(new URL(f,root),'utf8'),die=m=>{console.error(m);process.exit(1)};
const c=JSON.parse(rd('firebase.json'));
if(Object.keys(c).join()!='hosting'||c.hosting.site!='bible-year-7e8f1')die('firebase.json must deploy only the bible-year site');
const P=new Function(rd('public/plan.js')+';return PLAN')();
for(const t of['m','e']){if(P[t].length!=366)die('The plan needs 366 rows');let b=t=='m'?39:0,ch=1,v=1;
 for(const[B,C,D,V,W]of P[t])for(let x=C;x<=D;x++){const n=P.len[B][x-1],a=V||1,z=W||n;if(B!=b||x!=ch||a!=v||z>n)die(`Gap in the plan at ${P.names[B]} ${x}`);v=z+1;if(v>n){v=1;if(++ch>P.len[b].length){ch=1;b++}}}
 if(b!=(t=='m'?66:39))die('The plan ends early')}
const ids=[...rd('public/index.html').matchAll(/ id="([^"$]+)"/g)].map(m=>m[1]);if(new Set(ids).size!=ids.length)die('Two parts of the page have the same id');
for(const l of['en','tl','kj']){let n=0;const BT=(k,i,t)=>{n++;if(k!=l||t.length!=P.len[i].length||t.some((x,j)=>x.length!=P.len[i][j]))die(`${l} ${P.names[i]} is incomplete`)};for(let g=0;g<6;g++)new Function('BT',rd(`public/${l}${g}.js`))(BT);if(n!=66)die(l+' needs 66 books')}
import('node:crypto').then(({createHash:h})=>{const v=JSON.parse(rd('public/version.json'));
if(!rd('public/sw.js').includes(`'bible-year-${v.ver}'`)||!rd('public/index.html').includes(`VER='${v.ver}'`))die('The version numbers do not match');
for(const f in v.files)if(h('sha256').update(fs.readFileSync(new URL('public/'+f,root))).digest('hex')!=v.files[f])die(f+' changed: run node tools/version.mjs')});
console.log('Plan and all three Bibles are complete');
