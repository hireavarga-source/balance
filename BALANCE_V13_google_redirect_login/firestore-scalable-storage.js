/* BALANCE Firestore scalable history storage.
   Stores a versioned snapshot as small documents under users/{uid}/snapshots.
   Existing users/{uid}.appData documents remain readable for migration.
*/
(function(){
 'use strict';
 const statusEl=()=>document.getElementById('cloudStatus');
 const status=t=>{if(statusEl())statusEl().textContent=t};
 const MAX_DOC_BYTES=700*1024;
 const CHUNK_DOCS=450;
 let auth,db,currentUser=null,lastUploadAt=0,lastPayloadHash='',autoTimer=null,ready=false;
 const jsonBytes=v=>new TextEncoder().encode(JSON.stringify(v)).length;
 const safeId=s=>encodeURIComponent(String(s)).replace(/%/g,'_').slice(0,120);
 function splitRootValue(rootKey,value){
  const kind=Array.isArray(value)?'array':(value&&typeof value==='object'?'object':'scalar');
  if(kind==='scalar')return [{id:'r_'+safeId(rootKey)+'_0',rootKey,kind,value}];
  const pairs=kind==='array'?value.map((v,i)=>[String(i),v]):Object.entries(value);
  const chunks=[];let current=kind==='array'?[]:{},index=0;
  const makeDoc=entries=>({id:'r_'+safeId(rootKey)+'_'+index++,rootKey,kind,entries});
  for(const [key,val] of pairs){
   const candidate=kind==='array'?[...current,[key,val]]:{...current,[key]:val};
   const test=makeDoc(candidate);
   if(jsonBytes(test)>MAX_DOC_BYTES){
    const count=kind==='array'?current.length:Object.keys(current).length;
    if(!count)throw new Error('Ein einzelner Datensatz unter „'+rootKey+'“ ist zu groß für Firestore.');
    chunks.push(makeDoc(current));current=kind==='array'?[[key,val]]:{[key]:val};
    if(jsonBytes(makeDoc(current))>MAX_DOC_BYTES)throw new Error('Ein einzelner Datensatz unter „'+rootKey+'“ überschreitet das sichere Dokumentlimit.');
   }else current=candidate;
  }
  if((kind==='array'?current.length:Object.keys(current).length)>0)chunks.push(makeDoc(current));
  return chunks;
 }
 function makeSnapshot(payload){
  const docs=[];
  for(const [key,value] of Object.entries(payload||{}))docs.push(...splitRootValue(key,value));
  return docs;
 }
 async function commitInBatches(ref,docs){
  for(let i=0;i<docs.length;i+=CHUNK_DOCS){
   const batch=db.batch();
   docs.slice(i,i+CHUNK_DOCS).forEach(d=>batch.set(ref.doc(d.id),d));
   await batch.commit();
  }
 }
 async function removeSnapshot(uid,snapshotId){
  if(!snapshotId)return;
  const ref=db.collection('users').doc(uid).collection('snapshots').doc(snapshotId).collection('records');
  const snap=await ref.get();let batch=db.batch(),count=0;
  for(const d of snap.docs){batch.delete(d.ref);count++;if(count%CHUNK_DOCS===0){await batch.commit();batch=db.batch();}}
  if(count%CHUNK_DOCS)await batch.commit();
  await db.collection('users').doc(uid).collection('snapshots').doc(snapshotId).delete().catch(()=>{});
 }
 function hashPayload(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)+'_'+s.length}
 async function upload(force){
  if(!currentUser||!ready)return;
  if(!force&&localStorage.getItem('balanceCloudEnabled')!=='1')return;
  const now=Date.now();
  if(!force&&now-lastUploadAt<30000)return;
  const payload=JSON.parse(JSON.stringify(window.data||data||{}));
  const meaningful=Object.keys(payload.progressHistory||{}).length|| (payload.history||[]).length || (payload.checkinHistory||[]).length || Object.keys(payload.mealLog||{}).length || (payload.experiments||[]).length;
  if(!meaningful){status('Upload blockiert: keine Verlaufsdaten vorhanden.');return;}
  if(force&&!confirm('Lokale Daten als neue Cloud-Sicherung speichern? Vorherige Sicherungen bleiben erhalten.'))return;
  const serialized=JSON.stringify(payload),hash=hashPayload(serialized);
  if(!force&&hash===lastPayloadHash)return;
  status('Daten werden in mehrere kleine Cloud-Dokumente gespeichert …');
  try{
   const uid=currentUser.uid,userRef=db.collection('users').doc(uid);
   const pointerRef=userRef.collection('meta').doc('current');
   const previous=await pointerRef.get();
   const oldId=previous.exists?previous.data().snapshotId:null;
   const snapshotId='s_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
   const snapshotRef=userRef.collection('snapshots').doc(snapshotId);
   const records=makeSnapshot(payload);
   await commitInBatches(snapshotRef.collection('records'),records);
   await snapshotRef.set({schemaVersion:13,recordCount:records.length,createdAt:firebase.firestore.FieldValue.serverTimestamp(),format:'root-key-chunks'});
   await pointerRef.set({snapshotId,schemaVersion:13,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
   lastUploadAt=Date.now();lastPayloadHash=hash;localStorage.setItem('balanceCloudEnabled','1');
   status('Cloud-Sicherung aktualisiert · '+records.length+' Datensätze · '+new Date().toLocaleString('de-DE'));
   // Retain previous snapshots for recovery; never delete automatically.
  }catch(e){status('Cloud-Sicherung fehlgeschlagen: '+(e.message||e)+' · Prüfe die Firestore-Sicherheitsregeln.');}
 }
 async function download(){
  if(!currentUser)return;
  if(!confirm('Cloud-Daten laden und die aktuell geöffneten BALANCE-Daten auf diesem Gerät ersetzen? Erstelle vorher bei Bedarf einen Export.'))return;
  try{
   status('Cloud-Daten werden geladen …');
   const uid=currentUser.uid,userRef=db.collection('users').doc(uid),pointer=await userRef.collection('meta').doc('current').get();
   let restored=null;
   if(pointer.exists&&pointer.data().snapshotId){
    const sid=pointer.data().snapshotId,snap=await userRef.collection('snapshots').doc(sid).collection('records').get();
    restored={};
    snap.docs.forEach(doc=>{
     const d=doc.data();
     if(d.kind==='scalar')restored[d.rootKey]=d.value;
     else if(d.kind==='array'){
      restored[d.rootKey]=restored[d.rootKey]||[];
      
      d.entries.forEach(([key,v])=>restored[d.rootKey][Number(key)]=v);
     }else restored[d.rootKey]={...(restored[d.rootKey]||{}),...(d.entries||{})};
    });
    Object.keys(restored).forEach(k=>{if(Array.isArray(restored[k]))restored[k]=restored[k].filter((v)=>v!==undefined)});
   }else{
    const legacy=await userRef.get();
    if(legacy.exists&&legacy.data().appData)restored=legacy.data().appData;
   }
   if(!restored){status('Für dieses Konto wurde noch keine Cloud-Sicherung gefunden.');return;}
   data=restored;localStorage.setItem('balanceApp',JSON.stringify(data));localStorage.setItem('balanceApp_v10',JSON.stringify(data));
   if(typeof writeDurableSnapshot==='function')await writeDurableSnapshot(data);
   if(typeof loadProfile==='function')loadProfile();
   ['renderAll','renderAdaptive','generateInsights','renderExperiments','renderShopping','renderProgressCharts','renderScaleImportHistory'].forEach(fn=>{if(typeof window[fn]==='function')window[fn]()});
   localStorage.setItem('balanceCloudEnabled','1');lastPayloadHash=hashPayload(JSON.stringify(data));
   status('Cloud-Daten wurden geladen. Die neue Datenstruktur ist aktiv; die alte Sicherung bleibt vorerst als Rückfallebene erhalten.');
  }catch(e){status('Cloud-Daten konnten nicht geladen werden: '+(e.message||e));}
 }
 try{
  if(!window.firebase)throw new Error('Firebase SDK nicht verfügbar');
  if(!firebase.apps.length)throw new Error('Firebase wurde noch nicht initialisiert');
  auth=firebase.auth();db=firebase.firestore();ready=true;
  auth.onAuthStateChanged(u=>{
   currentUser=u;
   const signedOut=document.getElementById('signedOutActions'),signedIn=document.getElementById('signedInActions');
   if(signedOut)signedOut.hidden=!!u;if(signedIn)signedIn.hidden=!u;
   if(u){
    status(localStorage.getItem('balanceCloudEnabled')==='1'?'Angemeldet · skalierbare Cloud-Sicherung aktiv.':'Angemeldet · Wähle einmal „Lokale Daten in die Cloud speichern“ oder lade deine vorhandene Sicherung.');
   }else status('Nicht angemeldet. Deine Daten bleiben lokal auf diesem Gerät.');
  });
  window.balanceUploadCloud=()=>upload(false);
  window.balanceDownloadCloud=download;
  const uploadBtn=document.getElementById('cloudUploadBtn');
  if(uploadBtn)uploadBtn.onclick=()=>upload(true);
  const oldSave=window.save;
  if(typeof oldSave==='function'){
   window.save=function(){oldSave.apply(this,arguments);if(currentUser&&localStorage.getItem('balanceCloudEnabled')==='1'){
    clearTimeout(autoTimer);autoTimer=setTimeout(()=>upload(false),5000);
   }};
  }
 }catch(e){status('Skalierbare Cloud-Sicherung konnte nicht gestartet werden: '+e.message);}
})();