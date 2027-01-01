// The small part of Firebase the app uses. Built into public/fb.js with tools/fb.sh. These settings are public, not secret.
import {initializeApp} from 'firebase/app';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,connectAuthEmulator,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,updateProfile,sendEmailVerification,sendPasswordResetEmail,reauthenticateWithCredential,EmailAuthProvider,deleteUser} from 'firebase/auth';
import {initializeFirestore,doc,collection,setDoc,updateDoc,deleteField,limit,getDoc,getDocs,deleteDoc,onSnapshot,query,where,orderBy,serverTimestamp,Timestamp,getCountFromServer,terminate} from 'firebase/firestore';
const app=initializeApp({apiKey:'AIzaSyByEudgedKwpueC6ttTN26FK01itXq9cqQ',authDomain:'bible-through-the-year.firebaseapp.com',projectId:'bible-through-the-year',appId:'1:36604907795:web:89e62659a119de1dd00ae6'});
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]}),db=initializeFirestore(app,{ignoreUndefinedProperties:true});
if(window.BTY_AUTH_TEST)connectAuthEmulator(auth,window.BTY_AUTH_TEST,{disableWarnings:true});
const D=p=>doc(db,p),C=p=>collection(db,p),user=u=>u&&{uid:u.uid,name:u.displayName||'',email:u.email,ok:u.emailVerified};
window.FB={
 onUser:cb=>onAuthStateChanged(auth,u=>cb(user(u))),
 me:()=>user(auth.currentUser),
 // For the Android app's own check of groups in the background
 token:()=>auth.currentUser?.refreshToken,
 async signUp(name,email,pw){const r=await createUserWithEmailAndPassword(auth,email,pw);await updateProfile(r.user,{displayName:name});sendEmailVerification(r.user).catch(()=>{});return user(r.user)},
 logIn:async(email,pw)=>user((await signInWithEmailAndPassword(auth,email,pw)).user),
 logOut:()=>signOut(auth),
 reset:email=>sendPasswordResetEmail(auth,email),
 verify:()=>sendEmailVerification(auth.currentUser),
 refresh:async()=>{await auth.currentUser.reload();return user(auth.currentUser)},
 confirm:pw=>reauthenticateWithCredential(auth.currentUser,EmailAuthProvider.credential(auth.currentUser.email,pw)),
 removeUser:()=>deleteUser(auth.currentUser),
 // "times" lists the fields that get the server's own clock
 put:(p,d,times=[],merge=false)=>setDoc(D(p),{...d,...Object.fromEntries(times.map(k=>[k,serverTimestamp()]))},{merge}),
 get:async p=>{const s=await getDoc(D(p));return s.exists()?s.data():null},
 del:p=>deleteDoc(D(p)),
 all:async p=>(await getDocs(C(p))).docs.map(d=>({...d.data(),id:d.id})),
 ids:async p=>(await getDocs(C(p))).docs.map(d=>d.id),
 watch:(p,cb,bad)=>onSnapshot(D(p),s=>{if(!s.metadata.fromCache)cb(s.exists()?s.data():null)},bad),
 // Only documents changed since the last visit, so opening the app costs few reads
 watchNew:(p,since,cb,bad)=>onSnapshot(query(C(p),where('s','>',Timestamp.fromMillis(since||0)),orderBy('s')),s=>{if(s.metadata.fromCache)return;let max=since||0;const o=[];s.docs.forEach(d=>{const{s:t,...x}=d.data();if(t&&!d.metadata.hasPendingWrites)max=Math.max(max,t.toMillis());o.push(x)});cb(o,max)},bad),
 // Newest first, kept live. "id" is added to each item
 watchList:(p,by,n,cb,bad)=>onSnapshot(by?query(C(p),orderBy(by,'desc'),limit(n)):query(C(p),limit(n)),s=>cb(s.docs.map(d=>({...d.data({serverTimestamps:'estimate'}),id:d.id}))),bad),
 idsBy:async(p,uid)=>(await getDocs(query(C(p),where('by','==',uid)))).docs.map(d=>d.id),
 // Changes named fields only; null removes one. Dots reach inside a map
 set:(p,d)=>updateDoc(D(p),Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v===null?deleteField():v==='now'?serverTimestamp():v]))),
 date:ms=>Timestamp.fromMillis(ms),
 newId:()=>doc(C('x')).id,
 count:async(p,f,days)=>(await getCountFromServer(f?query(C(p),where(f,'>',Timestamp.fromMillis(Date.now()-days*864e5))):C(p))).data().count
};
