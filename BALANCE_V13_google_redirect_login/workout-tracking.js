(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
let editing=null;
function records(){const d=window.balanceData();return d.workoutLog||(d.workoutLog=[])}
function render(){
 const root=$('workoutTracker');if(!root)return;
 const logs=records().slice().sort((a,b)=>b.date.localeCompare(a.date)||b.updatedAt.localeCompare(a.updatedAt));
 const e=logs.find(x=>x.id===editing)||{};
 root.innerHTML='<h3>Workout-Tracking</h3><p class="small">Erfasse dein tatsächliches Training – auch kurze Einheiten.</p>'+
 '<form id="workoutLogForm"><div class="grid">'+
 field('Datum','date','date',e.date||iso(),'required max="'+iso()+'"')+
 field('Workout / Aktivität','name','text',e.name||($('workout')?.querySelector('b')?.textContent||''),'required')+
 field('Dauer (Minuten)','minutes','number',e.minutes??'','required min="1" max="1440"')+
 field('Anstrengung (1–10)','effort','number',e.effort??'','min="1" max="10"')+
 '<div class="span12"><label>Übungen (eine pro Zeile: Name | Sätze | Wiederholungen | kg)</label><textarea name="exercises" rows="3" placeholder="Kniebeugen | 3 | 10 | 20">'+esc(e.exercises||'')+'</textarea></div>'+
 field('Distanz (km, optional)','distance','number',e.distance??'','min="0" step="0.1"')+
 '<div class="span12"><label>Notizen / Energie</label><textarea name="notes" rows="2">'+esc(e.notes||'')+'</textarea></div></div>'+
 '<div class="actions"><button class="btn primary" type="submit">Training speichern</button><button class="btn" type="button" id="cancelWorkoutLog">Neuer Eintrag</button></div></form>'+
 '<p><b>'+logs.length+' Einheiten · '+logs.reduce((s,x)=>s+Number(x.minutes||0),0)+' Minuten insgesamt</b></p>'+
 '<h3>Trainingsverlauf</h3>'+logs.map(x=>'<div class="item"><b>'+esc(x.date)+' · '+esc(x.name)+'</b><p>'+esc(x.minutes)+' Min.'+(x.effort?' · Anstrengung '+esc(x.effort)+'/10':'')+(x.distance?' · '+esc(x.distance)+' km':'')+'</p><p style="white-space:pre-wrap">'+esc(x.exercises)+'\n'+esc(x.notes)+'</p><button class="btn" type="button" data-edit="'+esc(x.id)+'">Bearbeiten</button></div>').join('')+(logs.length?'':'<p class="small">Noch keine Einheiten gespeichert.</p>');
 const form=$('workoutLogForm');
 form.onsubmit=ev=>{ev.preventDefault();const f=new FormData(form);const item={id:editing||('w'+Date.now()+'-'+Math.random().toString(36).slice(2)),date:f.get('date'),name:String(f.get('name')).trim(),minutes:Number(f.get('minutes')),effort:f.get('effort')?Number(f.get('effort')):null,distance:f.get('distance')?Number(f.get('distance')):null,exercises:String(f.get('exercises')||''),notes:String(f.get('notes')||''),updatedAt:new Date().toISOString()};if(!item.name)return;const a=records();const i=a.findIndex(x=>x.id===item.id);if(i<0)a.push(item);else a[i]=item;editing=null;window.save();render();};
 $('cancelWorkoutLog').onclick=()=>{editing=null;render()};
 root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{editing=b.dataset.edit;render();root.scrollIntoView({block:'start'});});
}
function field(label,name,type,value,attrs){return '<div class="span6"><label>'+label+'</label><input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></div>'}
function init(){const w=$('workout');if(!w||$('workoutTracker'))return;const root=document.createElement('div');root.id='workoutTracker';w.parentElement.appendChild(root);render();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();