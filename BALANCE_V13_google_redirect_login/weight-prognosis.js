/* BALANCE: personal weight forecast + Education library. Additive module; does not replace existing data. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const app=()=>typeof window.balanceData==='function'?window.balanceData():null;
const n=v=>{const x=Number(String(v??'').replace(',','.'));return Number.isFinite(x)?x:NaN};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString('de-DE',{month:'long',year:'numeric'});
const ARTICLES=[
{id:'weight-basics',title:'Gewicht verstehen: Trend statt Tageszahl',cat:'Körper & Gewicht',minutes:4,tags:['weight','body'],intro:'Das Körpergewicht schwankt täglich. Aussagekräftiger ist der Verlauf über mehrere Wochen.',body:'Wasserhaushalt, Salz, Verdauung, Zyklus, Schlaf und Training können das Gewicht kurzfristig verändern. Ein einzelner Messwert sagt deshalb wenig über eine tatsächliche Veränderung des Körpergewebes aus.\\n\\nWiegen ist dann hilfreich, wenn du vergleichbare Bedingungen nutzt und den Trend betrachtest – nicht, wenn du jeden Ausschlag als Erfolg oder Rückschritt bewertest.',steps:['Wenn du dich wiegst, nutze möglichst ähnliche Bedingungen.','Vergleiche Wochenmittel oder mehrere Messpunkte statt einzelner Tage.','Ergänze bei Bedarf Taillenumfang, Energie und Kraft – nicht nur Gewicht.'],why:'Hilft, kurzfristige Schwankungen richtig einzuordnen.'},
{id:'protein',title:'Protein: Baustein für Muskeln und Sättigung',cat:'Ernährung',minutes:5,tags:['weight','strength','body'],intro:'Protein unterstützt den Erhalt und Aufbau von Muskelgewebe und kann Mahlzeiten sättigender machen.',body:'Protein steckt unter anderem in Eiern, Joghurt und Topfen, Hülsenfrüchten, Fisch, Fleisch und Tofu. Die passende Menge hängt von Körper, Aktivität und Gesundheit ab. Eine ausgewogene Verteilung über den Tag ist für viele Menschen praktikabler als eine große Portion am Abend.',steps:['Plane eine Proteinquelle in deine Hauptmahlzeiten ein.','Wähle Lebensmittel, die du gerne isst und gut verträgst.','Kombiniere Protein mit Gemüse, Obst oder ballaststoffreichen Beilagen.'],why:'Praktisch für Ziele rund um Körperzusammensetzung und Kraft.'},
{id:'strength-muscle',title:'Krafttraining: Fortschritt ohne tägliches Maximum',cat:'Bewegung & Kraft',minutes:5,tags:['strength','body','firmness','musclemass','definition'],intro:'Regelmäßige, passende Kraftreize können helfen, Kraft und Muskelmasse zu erhalten oder aufzubauen.',body:'Muskeln brauchen einen Trainingsreiz und Zeit zur Erholung. Mehr ist nicht automatisch besser: Technik, ein realistischer Rhythmus und eine allmähliche Steigerung sind wichtiger als jede Einheit maximal auszureizen. Auch kurze Einheiten können ein sinnvoller Einstieg sein.',steps:['Wähle wenige Übungen, die du sicher ausführen kannst.','Steigere zuerst Regelmäßigkeit oder Wiederholungen, nicht alles gleichzeitig.','Plane Erholung ein und passe die Belastung an Beschwerden und Tagesform an.'],why:'Passt zu Zielen wie Kraft, Straffheit und Muskel-Erhalt.'},
{id:'hunger',title:'Hunger und Sättigung besser beobachten',cat:'Ernährung & Selbstbeobachtung',minutes:4,tags:['weight','energy','wellbeing'],intro:'Hunger ist ein Signal – kein persönliches Versagen. Muster zu erkennen ist hilfreicher als strenge Regeln.',body:'Hunger kann durch Essensabstände, Schlaf, Stress, Bewegung, Medikamente und viele weitere Faktoren beeinflusst werden. Ein kurzes Protokoll kann zeigen, wann Hunger besonders stark ist und welche Mahlzeiten länger sättigen. Beobachtungen sind keine Diagnose.',steps:['Notiere gelegentlich Hunger vor einer Mahlzeit und Sättigung danach.','Beobachte Schlaf, Arbeitsbelastung und Essensabstände dazu.','Teste nur eine kleine Veränderung gleichzeitig und prüfe, ob sie alltagstauglich ist.'],why:'Unterstützt die Anpassung von Mahlzeiten an deinen Alltag.'},
{id:'recovery',title:'Erholung ist Teil des Plans',cat:'Regeneration',minutes:3,tags:['recovery','energy','routine','wellbeing'],intro:'Pausen und leichtere Tage sind keine verlorenen Tage – sie helfen, Belastung langfristig tragbar zu halten.',body:'Schlaf, Pausen und eine angemessene Trainingsbelastung beeinflussen, wie gut sich ein Plan umsetzen lässt. Bei Krankheit oder deutlichen Beschwerden sollte Erholung Vorrang haben. Bei anhaltenden oder neuen Beschwerden ist medizinische Abklärung sinnvoll.',steps:['Nutze Energie und Arbeitsbelastung als Hinweise für die Tagesplanung.','Ersetze eine harte Einheit bei Erschöpfung durch eine leichtere Option oder Pause.','Bewerte eine Woche auch danach, ob sie gut erholbar war.'],why:'Besonders relevant an Tagen mit wenig Energie oder hoher Belastung.'},
{id:'habits',title:'Kontinuität: klein anfangen, wieder einsteigen',cat:'Gewohnheiten & Motivation',minutes:4,tags:['routine','daily','wellbeing','weight'],intro:'Ein Plan funktioniert nur, wenn er auch an durchschnittlichen Tagen machbar bleibt.',body:'Motivation schwankt. Eine kleine Mindestversion einer Gewohnheit kann helfen, den Einstieg leichter zu machen. Nach einer Unterbrechung musst du nichts nachholen: Beginne mit dem nächsten passenden Schritt.',steps:['Definiere eine kurze Minimum-Version für anstrengende Tage.','Lege einen einfachen Auslöser fest, zum Beispiel nach dem Frühstück.','Nach einer Pause: normal weitermachen, statt doppelt so viel leisten zu wollen.'],why:'Hilft, Fortschritt über längere Zeit aufzubauen.'},
{id:'medication-conversation',title:'Gewicht und Medikamente: Beobachten und ansprechen',cat:'Gesundheit & Orientierung',minutes:5,tags:['weight','wellbeing','energy'],intro:'Manche Medikamente können Appetit oder Gewicht beeinflussen. Veränderungen sollten sachlich dokumentiert und medizinisch besprochen werden.',body:'Wenn du Veränderungen im Gewicht oder Appetit zeitlich mit einer Medikamentenumstellung bemerkst, kann ein kurzes Verlaufsprotokoll beim Arztgespräch helfen. Medikamente niemals eigenständig absetzen oder die Dosis verändern. Welche Optionen sinnvoll sind, muss die behandelnde Fachperson gemeinsam mit dir beurteilen.',steps:['Notiere zeitliche Veränderungen bei Gewicht, Appetit, Schlaf und Energie.','Nimm konkrete Fragen und Messverläufe zum nächsten Termin mit.','Ändere oder beende Medikamente nicht ohne ärztliche Rücksprache.'],why:'Ein sachlicher Gesprächseinstieg – keine individuelle Therapieempfehlung.'}
];
function dataSafe(){const d=app();if(!d)return null;d.educationProgress=d.educationProgress||{read:[],saved:[],feedback:[]};return d}
function selectedKinds(d){return (d.goalProfile?.selected||[]).map(x=>x.id)}
function relevant(a,d){
 const ids=selectedKinds(d),c=d.checkin||{},tags=a.tags||[];
 let score=0;
 if(ids.some(id=>tags.includes(id)))score+=5;
 if((c.energy&&c.energy<=4)||c.health==='tired'||c.workload==='high'){if(tags.some(t=>['recovery','energy','routine'].includes(t)))score+=4}
 if(c.health==='ill'||c.health==='symptoms'){if(a.id==='recovery')score+=8}
 if(!ids.length&&a.id==='habits')score+=2;
 return score;
}
function styles(){
 if($('balanceLearnStyles'))return;
 const st=document.createElement('style');st.id='balanceLearnStyles';st.textContent=
 '#weightPrognosis .wp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}#weightPrognosis .wp-scenario{background:#17251c;border:1px solid #34483a;border-radius:13px;padding:13px;min-width:0}#weightPrognosis .wp-number{font-size:23px;font-weight:750;color:#eff8f1}#weightPrognosis .wp-muted{font-size:12px;color:#aab8ad}#weightPrognosis .wp-track{height:8px;background:#2a392f;border-radius:99px;overflow:hidden;margin:10px 0}#weightPrognosis .wp-track i{display:block;height:100%;background:#61d69a;border-radius:99px}#weightPrognosis .wp-note{padding:12px;border:1px solid #34483a;border-radius:12px;background:#111d16;margin-top:12px;font-size:13px}#weightPrognosis svg{width:100%;height:auto;display:block;margin-top:12px}#education .edu-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}#education .edu-card{background:#142219;border:1px solid #304638;border-radius:16px;padding:17px}#education .edu-meta{font-size:12px;color:#aab8ad}#education .edu-tags{display:flex;gap:6px;flex-wrap:wrap;margin:9px 0}#education .edu-tag{font-size:11px;padding:4px 8px;border:1px solid #385342;border-radius:20px;color:#b9d8c3}#education .edu-reader{white-space:pre-line;line-height:1.65;padding:16px;background:#101b14;border:1px solid #34483a;border-radius:14px;margin-top:16px}#education .edu-reader li{margin:7px 0}#education .edu-filter{max-width:280px}@media(max-width:700px){#weightPrognosis .wp-grid,#education .edu-grid{grid-template-columns:1fr}}';
 document.head.appendChild(st);
}
function weightRows(d){
 const rows=(d.history||[]).filter(x=>x&&x.date&&Number.isFinite(n(x.weight))&&n(x.weight)>0).slice();
 if(Number.isFinite(n(d.weight))&&d.weight>0&&!rows.some(x=>x.date===today()))rows.push({date:today(),weight:n(d.weight)});
 const map={};rows.forEach(x=>{map[x.date]=x});return Object.values(map).sort((a,b)=>a.date.localeCompare(b.date));
}
function observedRate(rows){
 if(rows.length<3)return null;
 const last=rows[rows.length-1],cut=new Date(last.date+'T12:00:00');cut.setDate(cut.getDate()-35);
 const sample=rows.filter(x=>new Date(x.date+'T12:00:00')>=cut);
 if(sample.length<3)return null;
 const a=sample[0],b=sample[sample.length-1],days=(new Date(b.date+'T12:00:00')-new Date(a.date+'T12:00:00'))/86400000;
 if(days<14)return null;
 const r=(n(a.weight)-n(b.weight))/days*7;
 return r>=0.08&&r<=0.8?r:null;
}
function prognosisHTML(d){
 const rows=weightRows(d),current=rows.length?n(rows[rows.length-1].weight):n(d.weight),target=n(d.goal);
 if(!Number.isFinite(current)||!Number.isFinite(target)||current<=target||target<=0)return '<p>Trage im Profil ein aktuelles Gewicht und ein Zielgewicht ein, damit BALANCE eine Vorschau berechnen kann.</p>';
 const remaining=current-target,rate=observedRate(rows),base=rate||0.4;
 const scenarios=[{name:'Ruhiges Tempo',r:Math.max(.15,Math.min(.3,base*.65||.25))},{name:'Mittleres Tempo',r:Math.max(.25,Math.min(.5,base||.4))},{name:'Zügigeres Tempo',r:Math.max(.3,Math.min(.5,base*1.25||.5))}];
 const end=new Date();end.setHours(12,0,0,0);
 const cards=scenarios.map((x)=>{const weeks=Math.ceil(remaining/x.r);const date=new Date(end);date.setDate(date.getDate()+weeks*7);return '<div class="wp-scenario"><div class="wp-muted">'+x.name+'</div><div class="wp-number">'+weeks+' Wochen</div><b>'+fmt(dateISO(date))+'</b><div class="wp-track"><i style="width:'+Math.min(100,x.r/.5*100)+'%"></i></div><div class="wp-muted">'+x.r.toFixed(2).replace('.',',')+' kg/Woche als Rechenannahme</div></div>'}).join('');
 const c=d.checkin||{},context=c.date===today()?'Heutiger Check-in: Energie '+(c.energy||'–')+'/10 · Schlaf '+(c.sleep||'–')+' h · Hunger '+(c.hunger||'–')+'/10 · Belastung '+(c.workload||'–')+'.':'Der Check-in wird bei der Einordnung der Umsetzbarkeit berücksichtigt, verändert aber nicht automatisch die Gewichtsrate.';
 return '<div><div class="wp-muted">Aktuell dokumentiert</div><div class="wp-number">'+current.toFixed(1).replace('.',',')+' kg <span class="wp-muted">→ Ziel '+target.toFixed(1).replace('.',',')+' kg</span></div><p>Noch '+remaining.toFixed(1).replace('.',',')+' kg bis zum eingetragenen Ziel.</p><div class="wp-grid">'+cards+'</div><div class="wp-note">'+(rate?'Die mittlere Annahme orientiert sich am jüngeren dokumentierten Verlauf.':'Noch zu wenige vergleichbare Messungen für eine persönliche Trendrate. Die Szenarien nutzen deshalb vorsichtige Rechenannahmen.')+' '+context+'<br><b>Wichtig:</b> Das sind Orientierungsszenarien, keine Vorhersage oder medizinische Zielvorgabe. Gewicht verläuft nicht linear. BALANCE aktualisiert die Einordnung frühestens nach 14 Tagen und bei neuen Messdaten.</div></div>';
}
function renderForecast(){
 const d=dataSafe();if(!d)return;
 const root=$('weightPrognosis');if(root)root.innerHTML=prognosisHTML(d);
 const p=$('weightPrognosisProgress');if(p)p.innerHTML=prognosisHTML(d);
}
function renderEducation(){
 const d=dataSafe();if(!d)return;
 const root=$('educationContent');if(!root)return;
 const state=d.educationProgress,filter=$('educationFilter')?.value||'all';
 const ordered=ARTICLES.slice().sort((a,b)=>relevant(b,d)-relevant(a,d));
 const list=ordered.filter(a=>filter==='all'||a.cat===filter);
 root.innerHTML='<div class="edu-grid">'+list.map(a=>{
 const done=state.read.includes(a.id),saved=state.saved.includes(a.id),score=relevant(a,d);
 return '<article class="edu-card"><div class="edu-meta">'+esc(a.cat)+' · '+a.minutes+' Min. '+(done?'· Gelesen':'')+'</div><h2>'+esc(a.title)+'</h2><p>'+esc(a.intro)+'</p><div class="edu-tags">'+(score>0?'<span class="edu-tag">Passt zu deinen Zielen</span>':'')+(saved?'<span class="edu-tag">Gespeichert</span>':'')+'</div><div class="actions"><button class="btn primary" onclick="balanceOpenArticle(\\''+a.id+'\\')">Artikel lesen</button><button class="btn" onclick="balanceSaveArticle(\\''+a.id+'\\')">'+(saved?'Merkliste entfernen':'Merken')+'</button></div></article>';
 }).join('')+'</div>';
}
window.balanceOpenArticle=function(id){
 const a=ARTICLES.find(x=>x.id===id),d=dataSafe();if(!a||!d)return;
 const root=$('educationReader');root.innerHTML='<div class="edu-reader"><div class="edu-meta">'+esc(a.cat)+' · '+a.minutes+' Minuten</div><h2>'+esc(a.title)+'</h2><p><b>'+esc(a.intro)+'</b></p><p>'+esc(a.body)+'</p><h3>Das kannst du ausprobieren</h3><ul>'+a.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="edu-meta">Warum dieser Inhalt angezeigt wird: '+esc(a.why)+'</p><div class="actions"><button class="btn primary" onclick="balanceArticleFeedback(\\''+id+'\\',\\'useful\\')">Hilfreich</button><button class="btn" onclick="balanceArticleFeedback(\\''+id+'\\',\\'notuseful\\')">Nicht passend</button><button class="btn" onclick="balanceMarkRead(\\''+id+'\\')">Als gelesen markieren</button></div></div>';
 root.scrollIntoView({behavior:'smooth',block:'start'});
};
window.balanceSaveArticle=function(id){const d=dataSafe();if(!d)return;const a=d.educationProgress.saved,i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);save();renderEducation()};
window.balanceMarkRead=function(id){const d=dataSafe();if(!d)return;if(!d.educationProgress.read.includes(id))d.educationProgress.read.push(id);save();renderEducation();};
window.balanceArticleFeedback=function(id,rating){const d=dataSafe();if(!d)return;d.educationProgress.feedback.push({articleId:id,rating,date:today()});d.educationProgress.feedback=d.educationProgress.feedback.slice(-200);save();const root=$('educationReader');if(root)root.insertAdjacentHTML('beforeend','<p class="edu-meta">Rückmeldung gespeichert. BALANCE berücksichtigt sie bei der künftigen Auswahl.</p>')};
function install(){
 styles();
 const nav=$('tabs');
 if(nav&&!nav.querySelector('[data-tab="education"]')){
  const b=document.createElement('button');b.type='button';b.dataset.tab='education';b.textContent='Education';b.onclick=()=>window.showTab('education');const profile=nav.querySelector('[data-tab="profile"]');nav.insertBefore(b,profile||null);
 }
 const dash=$('dashboard');
 if(dash&&!$('weightPrognosis')){const card=document.createElement('div');card.className='card';card.id='weightPrognosis';card.style.marginTop='18px';card.innerHTML='<div class="eyebrow">Dein Weg zum Ziel</div><h2>Gewichtsprognose</h2>'+prognosisHTML(dataSafe()||{});const kpis=dash.querySelector('.dashboard-kpis');if(kpis)kpis.insertAdjacentElement('afterend',card);else dash.appendChild(card)}
 const progress=$('progressCharts');
 if(progress&&!$('weightPrognosisProgress')){const card=document.createElement('div');card.className='item';card.id='weightPrognosisProgress';card.innerHTML='<div class="eyebrow">Szenarien & Trend</div><h2>Wie könnte sich dein Verlauf entwickeln?</h2>'+prognosisHTML(dataSafe()||{});progress.closest('.item')?.insertAdjacentElement('beforebegin',card)}
 if(!$('education')){
  const sec=document.createElement('section');sec.id='education';sec.className='panel';sec.innerHTML='<div class="card"><div class="eyebrow">BALANCE · Education</div><h1>Lernen, das deine Ziele unterstützt</h1><p>Kurze Artikel und praktische Impulse. BALANCE sortiert sie anhand deiner Ziele und deiner aktuellen Rückmeldung. Du entscheidest, was du lesen und ausprobieren möchtest.</p><div class="actions"><div><label for="educationFilter">Themenbereich</label><select id="educationFilter" class="edu-filter"><option value="all">Alle Themen</option>'+[...new Set(ARTICLES.map(a=>a.cat))].map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('')+'</select></div></div><div id="educationContent"></div><div id="educationReader"></div><div class="item"><h2>Dein Lernverlauf</h2><p id="educationStats"></p></div><p class="wp-muted">Die Inhalte dienen der allgemeinen Information und ersetzen keine medizinische Beratung. Bei Beschwerden oder Fragen zu Medikamenten bitte medizinisches Fachpersonal einbeziehen.</p></div>';
  const host=$('dashboard')?.parentElement||$('checkin')?.parentElement;if(host)host.appendChild(sec);
 }
 $('educationFilter')?.addEventListener('change',renderEducation);
 renderForecast();renderEducation();
}
const oldShow=window.showTab;
if(typeof oldShow==='function')window.showTab=function(id){oldShow(id);if(id==='education')renderEducation();if(id==='dashboard')renderForecast()};
const oldRender=window.renderAll;
if(typeof oldRender==='function')window.renderAll=function(){oldRender.apply(this,arguments);renderForecast()};
document.addEventListener('DOMContentLoaded',install);
if(document.readyState!=='loading')install();
window.balanceRenderEducation=renderEducation;
window.balanceRenderForecast=renderForecast;
})();