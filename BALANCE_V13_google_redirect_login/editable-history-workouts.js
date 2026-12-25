(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const getDate=()=>($('checkinDate')&&$('checkinDate').value)||today();
function initCheckinEditor(){
 const panel=$('checkin');if(!panel||$('checkinDate'))return;
 const grid=panel.querySelector('.grid');if(!grid)return;
 const wrap=document.createElement('div');wrap.className='span12';
 wrap.innerHTML='<label for="checkinDate">Check-in-Datum</label><div class="row"><input id="checkinDate" type="date"><button class="btn" type="button" id="loadPastCheckin">Gespeicherten Check-in laden</button></div><p class="small">Du kannst auch vergangene Tage auswählen und deine Angaben nachträglich korrigieren.</p>';
 grid.insertBefore(wrap,grid.firstChild);$('checkinDate').value=today();
 $('loadPastCheckin').addEventListener('click',loadCheckinForDate);
}
function loadCheckinForDate(){
 const date=getDate(),history=(window.balanceData().checkinHistory||[]);
 const entry=history.find(x=>x.date===date)||(window.balanceData().checkin&&window.balanceData().checkin.date===date?window.balanceData().checkin:null);
 const defaults={energy:6,sleep:7,hunger:5,workload:'medium',health:'well',cycle:'',notes:''};
 const c=Object.assign({},defaults,entry||{});
 ['energy','sleep','hunger','workload','health','cycle','notes'].forEach(k=>{if($(k))$(k).value=c[k]??''});
 if($('checkResult'))$('checkResult').innerHTML=entry?'<div class="success">Check-in vom '+esc(date)+' geladen. Du kannst ihn jetzt bearbeiten.</div>':'<div class="notice">Für '+esc(date)+' gibt es noch keinen Check-in. Du kannst einen neuen Eintrag für diesen Tag erstellen.</div>';
}
function savePastCheckin(){
 const date=getDate();
 const c={energy:+$('energy').value,sleep:+$('sleep').value,hunger:+$('hunger').value,workload:$('workload').value,health:$('health').value,cycle:$('cycle').value,notes:$('notes').value,date,updatedAt:new Date().toISOString()};
 window.balanceData().checkinHistory=window.balanceData().checkinHistory||[];
 window.balanceData().checkinHistory=window.balanceData().checkinHistory.filter(x=>x.date!==date);
 window.balanceData().checkinHistory.push(c);window.balanceData().checkinHistory.sort((a,b)=>a.date.localeCompare(b.date));window.balanceData().checkinHistory=window.balanceData().checkinHistory.slice(-365);
 if(date===today())window.balanceData().checkin=Object.assign({},c);
 window.balanceData().progressHistory=window.balanceData().progressHistory||{};
 window.balanceData().progressHistory[date]=Object.assign({},window.balanceData().progressHistory[date]||{},{date,checkin:Object.assign({},c),updatedAt:new Date().toISOString()});
 if(typeof window.save==='function')window.save();
 const msg=c.health==='ill'||c.health==='symptoms'?'Bei Krankheit oder Beschwerden Erholung priorisieren.':c.energy<=3||c.workload==='high'?'Ein leichter Tag oder Erholung kann sinnvoll sein.':'Deine Angaben wurden im Verlauf aktualisiert.';
 if($('checkResult'))$('checkResult').innerHTML='<div class="success">Check-in für '+esc(date)+' gespeichert. '+msg+'</div>';
 if(typeof window.renderProgressCharts==='function')window.renderProgressCharts();
 if(typeof window.updateProgressTimeline==='function')window.updateProgressTimeline();
 if(typeof window.generateInsights==='function')window.generateInsights();
 if(date===today()&&typeof window.renderAll==='function')window.renderAll();
}
function parseVideo(raw){
 if(!raw)return null;
 const m=raw.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);
 if(m)return m[1];
 return /^[A-Za-z0-9_-]{6,}$/.test(raw)?raw:null;
}
function saveWorkoutOverride(date){
 const title=$('workoutEditTitle').value.trim(),detail=$('workoutEditDetail').value.trim(),raw=$('workoutEditVideo').value.trim();
 if(!title||!detail){alert('Bitte Workout und Beschreibung ausfüllen.');return;}
 const videoId=parseVideo(raw);if(raw&&!videoId){alert('Bitte einen gültigen YouTube-Link oder eine Video-ID eingeben.');return;}
 window.balanceData().workoutOverrides=window.balanceData().workoutOverrides||{};
 window.balanceData().workoutOverrides[date]={title,detail,videoId,videoTitle:title,updatedAt:new Date().toISOString()};
 window.save();window.renderToday(window.balanceEditingDayOffset||0);
}
function clearWorkoutOverride(date){
 if(window.balanceData().workoutOverrides)delete window.balanceData().workoutOverrides[date];
 window.save();window.renderToday(window.activeDayOffset||0);
}
function addWorkoutEditor(offset){
 const root=$('workout');if(!root)return;
 const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+offset);
 const date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const existing=(window.balanceData().workoutOverrides||{})[date];
 const title=existing?.title||root.querySelector('b')?.textContent||'Workout';
 const detail=existing?.detail||root.querySelector('p:nth-of-type(2)')?.textContent||'';
 const videoId=existing?.videoId||root.querySelector('iframe')?.getAttribute('src')?.match(/\/embed\/([A-Za-z0-9_-]+)/)?.[1]||'';
 const video=videoId?'<div class="video-wrap"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(videoId)+'?playsinline=1&rel=0&fs=1" title="'+esc(title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" allowfullscreen></iframe></div>':'';
 const editor=document.createElement('div');editor.innerHTML='<p><b>'+esc(title)+'</b></p><p>'+esc(detail)+'</p>'+video+'<p class="small">'+(existing?'Individuell geändert':'Automatischer Vorschlag')+' · '+esc(date)+'</p><details style="margin-top:12px"><summary class="btn" style="display:inline-block;cursor:pointer">Workout ändern</summary><div style="margin-top:10px"><label for="workoutEditTitle">Workout / Aktivität</label><input id="workoutEditTitle" value="'+esc(title)+'"><label for="workoutEditDetail">Beschreibung</label><textarea id="workoutEditDetail">'+esc(detail)+'</textarea><label for="workoutEditVideo">YouTube-Link oder Video-ID (optional)</label><input id="workoutEditVideo" value="'+esc(videoId)+'" placeholder="YouTube-Link oder Video-ID"><div class="actions"><button class="btn primary" type="button" id="saveWorkoutEdit">Workout speichern</button><button class="btn" type="button" id="resetWorkoutEdit">Automatischen Vorschlag wiederherstellen</button></div></div></details>';
 root.appendChild(editor);
 $('saveWorkoutEdit').addEventListener('click',()=>saveWorkoutOverride(date));
 $('resetWorkoutEdit').addEventListener('click',()=>clearWorkoutOverride(date));
}
function init(){
 if(!window.balanceData())return;
 initCheckinEditor();
 window.saveCheckin=savePastCheckin;
 const original=window.renderToday;
 if(typeof original==='function'&&!original.__editableWorkoutWrapped){
  const wrapped=function(offset){window.balanceEditingDayOffset=offset||0;original.apply(this,arguments);addWorkoutEditor(offset||0)};
  wrapped.__editableWorkoutWrapped=true;window.renderToday=wrapped;
  window.renderToday(0);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();