(function(){
'use strict';
const $=id=>document.getElementById(id), today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ensure(){data.bodyMetricsHistory=data.bodyMetricsHistory||[];data.dailyRecords=data.dailyRecords||{};data.checkinHistory=data.checkinHistory||[];data.weeklyLearningReports=data.weeklyLearningReports||[];}
function persist(){if(typeof save==='function')save();}
function addStyles(){if($('bodyRecompStyles'))return;const st=document.createElement('style');st.id='bodyRecompStyles';st.textContent='#bodyRecomp .br-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}#bodyRecomp .br-card{grid-column:span 4;background:#1b2420;border:1px solid #34423a;border-radius:15px;padding:15px;min-width:0}#bodyRecomp .br-wide{grid-column:span 12}#bodyRecomp .br-half{grid-column:span 6}#bodyRecomp .br-value{font-size:27px;font-weight:750}#bodyRecomp .br-muted{font-size:12px;color:#aab4ae}#bodyRecomp .br-risk{border-left:4px solid #829b88}#bodyRecomp .br-risk.medium{border-left-color:#d8b979}#bodyRecomp .br-risk.high{border-left-color:#c77d70}#bodyRecomp .br-metric{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #34423a}@media(max-width:760px){#bodyRecomp .br-card,#bodyRecomp .br-half{grid-column:span 12}}';document.head.appendChild(st);}
function addPanel(){
 const nav=$('tabs'),main=document.querySelector('main');
 if(!$('bodyRecompTab')){const b=document.createElement('button');b.id='bodyRecompTab';b.dataset.tab='bodyRecomp';b.textContent='Körper & Lernen';nav.appendChild(b);b.addEventListener('click',()=>{showTab('bodyRecomp');render()});}
 if(!$('bodyRecomp')){
 const s=document.createElement('section');s.id='bodyRecomp';s.className='panel';
 s.innerHTML=[
 '<div class="card"><div class="eyebrow">BALANCE · BODY RECOMPOSITION</div><h1>Körperveränderung ohne Alles-oder-nichts-Denken</h1><p>Wir beobachten Körperzusammensetzung, Kraft, Energie und Alltag gemeinsam. Einzelne Waagenwerte sind Schätzungen und keine Diagnose.</p><div class="br-grid" style="margin-top:16px">',
 '<div class="br-card"><div class="eyebrow">Gewicht</div><div class="br-value" id="brWeight">—</div><div class="br-muted">Letzter gespeicherter Wert</div></div><div class="br-card"><div class="eyebrow">Bauchumfang</div><div class="br-value" id="brWaist">—</div><div class="br-muted">cm · letzter Eintrag</div></div><div class="br-card"><div class="eyebrow">Körperfett</div><div class="br-value" id="brFat">—</div><div class="br-muted">BIA-Schätzung, Trend beobachten</div></div>',
 '<div class="br-card br-wide"><h2>Messung hinzufügen</h2><p>Miss möglichst unter ähnlichen Bedingungen. Nicht alle Felder müssen ausgefüllt werden.</p><div class="br-grid">',
 '<div class="br-half"><label for="brDate">Datum</label><input id="brDate" type="date"></div><div class="br-half"><label for="brWeightInput">Gewicht (kg)</label><input id="brWeightInput" type="number" step=".1" min="1"></div>',
 '<div class="br-half"><label for="brWaistInput">Bauchumfang (cm)</label><input id="brWaistInput" type="number" step=".1" min="1"></div><div class="br-half"><label for="brFatInput">Körperfett (%)</label><input id="brFatInput" type="number" step=".1" min="1" max="75"></div>',
 '<div class="br-half"><label for="brMuscleInput">Muskelmasse (kg, falls Waage sie angibt)</label><input id="brMuscleInput" type="number" step=".1" min="1"></div><div class="br-half"><label for="brNote">Notiz (optional)</label><input id="brNote" type="text" placeholder="z. B. morgens, vor dem Frühstück"></div></div>',
 '<div class="actions"><button class="btn primary" id="brSaveMeasurement">Messung speichern</button></div><div id="brSaveStatus" class="br-muted" role="status"></div></div>',
 '<div class="br-card br-wide"><h2>Dein aktueller Rhythmus</h2><div id="brRisk" class="br-risk card"><b id="brRiskTitle">Noch keine Einschätzung</b><p id="brRiskText">Mit einigen Check-ins und Tagesabschlüssen kann BALANCE wiederkehrende Hindernisse erkennen.</p></div><div id="brActions"></div></div>',
 '<div class="br-card br-half"><h2>Letzte Messungen</h2><div id="brHistory"></div></div><div class="br-card br-half"><h2>Gesundheits-Check</h2><p>Erinnerungsbereich, keine medizinische Bewertung. Besprich Kontrollen und Medikamentenfragen mit deiner behandelnden Praxis.</p><label for="brLabDate">Letzte Blutkontrolle</label><input id="brLabDate" type="date"><label for="brNextReview">Nächster ärztlicher Kontrolltermin (optional)</label><input id="brNextReview" type="date"><div class="actions"><button class="btn" id="brSaveHealth">Kontrolldaten speichern</button></div><p id="brHealthStatus" class="br-muted"></p></div>',
 '<div class="br-card br-wide"><h2>Dein Wochen-Lernbericht</h2><div id="brWeekly"></div><div class="actions"><button class="btn primary" id="brBuildWeekly">Wochenbericht aktualisieren</button></div></div><div class="br-card br-wide"><h2>Was wir aus deinen Daten lernen</h2><p id="brLearning">BALANCE unterscheidet Beobachtungen von Vermutungen. Mehrere Wochen sind aussagekräftiger als einzelne Tage.</p><div id="brPatterns"></div></div></div></div>'
 ].join('');
 main.appendChild(s);
 }
 $('brDate').value=today();$('brSaveMeasurement').addEventListener('click',saveMeasurement);$('brSaveHealth').addEventListener('click',saveHealth);$('brBuildWeekly').addEventListener('click',()=>renderWeekly(true));
}
function saveMeasurement(){
 ensure();const date=$('brDate').value||today(),fields={weight:'brWeightInput',waist:'brWaistInput',bodyFatRate:'brFatInput',muscleMass:'brMuscleInput'};
 const entry={date,source:'manual-body-recomposition',note:$('brNote').value.trim(),savedAt:new Date().toISOString()};let count=0;
 for(const [k,id] of Object.entries(fields)){const raw=$(id).value;if(raw!==''&&Number.isFinite(Number(raw))){entry[k]=Number(raw);count++;}}
 if(!count){$('brSaveStatus').textContent='Bitte mindestens einen Messwert eintragen.';return;}
 data.bodyMetricsHistory=data.bodyMetricsHistory.filter(x=>x.date!==date);data.bodyMetricsHistory.push(entry);data.bodyMetricsHistory.sort((a,b)=>a.date.localeCompare(b.date));
 if(entry.weight){data.history=data.history||[];const ix=data.history.findIndex(x=>x.date===date);if(ix>=0)data.history[ix]={...data.history[ix],weight:entry.weight,source:'body-recomposition'};else data.history.push({date,weight:entry.weight,source:'body-recomposition'});data.history.sort((a,b)=>a.date.localeCompare(b.date));data.weight=entry.weight;}
 persist();$('brSaveStatus').textContent='Messung gespeichert. Trends werden mit der Zeit aussagekräftiger.';render();
}
function saveHealth(){data.bodyHealthTracking={lastLabDate:$('brLabDate').value,nextReview:$('brNextReview').value};persist();$('brHealthStatus').textContent='Kontrolldaten lokal gespeichert.';}
function latestMetric(key){const a=(data.bodyMetricsHistory||[]).filter(x=>Number.isFinite(+x[key])).sort((x,y)=>x.date.localeCompare(y.date));if(a.length)return a[a.length-1][key];if(key==='weight'){const h=(data.history||[]).filter(x=>Number.isFinite(+x.weight)).sort((x,y)=>x.date.localeCompare(y.date));return h.at(-1)?.weight??data.weight;}return null;}
function riskAssessment(){
 const checks=[...(data.checkinHistory||[])];if(data.checkin&&!checks.some(x=>x.date===data.checkin.date))checks.push(data.checkin);
 const cut=new Date();cut.setDate(cut.getDate()-6);const since=cut.getFullYear()+'-'+String(cut.getMonth()+1).padStart(2,'0')+'-'+String(cut.getDate()).padStart(2,'0');
 const recent=checks.filter(x=>x.date>=since),records=Object.entries(data.dailyRecords||{}).filter(([d])=>d>=since);let score=0,reasons=[];
 if(!recent.length){score+=12;reasons.push('Noch wenige aktuelle Check-ins');}
 if(recent.filter(x=>+x.energy<=4).length>=2){score+=20;reasons.push('Niedrige Energie wurde mehrfach erfasst');}
 if(recent.filter(x=>+x.sleep>0&&+x.sleep<6).length>=2){score+=15;reasons.push('Kurze Schlafdauer wurde mehrfach erfasst');}
 if(recent.filter(x=>+x.hunger>=8).length>=2){score+=15;reasons.push('Starker Hunger wurde mehrfach erfasst');}
 if(recent.filter(x=>x.workload==='high').length>=2){score+=12;reasons.push('Mehrere stark belastende Arbeitstage');}
 let total=0,done=0;records.forEach(([d,r])=>{const a=Object.values(r.tasks||{});total+=a.length;done+=a.filter(Boolean).length;});
 if(total>=4&&done/total<.4){score+=15;reasons.push('Die geplanten Schritte waren zuletzt schwer umzusetzen');}
 if(records.filter(([d,r])=>r.reason).length>=2){score+=10;reasons.push('Mehrere Unterbrechungen wurden dokumentiert');}
 return {score:Math.min(100,score),level:score>=55?'high':score>=30?'medium':'low',reasons};
}
function renderRisk(){
 const r=riskAssessment(),card=$('brRisk');card.className='br-risk card '+r.level;
 $('brRiskTitle').textContent=r.level==='high'?'Mehr Unterstützung einplanen':r.level==='medium'?'Einige Hindernisse zeichnen sich ab':'Derzeit wenige dokumentierte Warnsignale';
 const intro=r.level==='high'?'Das ist kein persönliches Versagen und keine medizinische Prognose. Der aktuelle Plan könnte zu anspruchsvoll sein.':r.level==='medium'?'Ein kleiner Plan-Check kann helfen, bevor mehrere Unterbrechungen entstehen.':'Das bedeutet nicht, dass alles sicher klappt. Es liegen aktuell nur wenige Warnsignale in den erfassten Daten vor.';
 $('brRiskText').textContent=intro+(r.reasons.length?' Beobachtete Faktoren: '+r.reasons.join('; ')+'.':'');
 const advice=r.level==='high'?['Setze für heute Minimum oder Erholung.','Plane eine einfache, sättigende Mahlzeit.','Reduziere Trainingsumfang; nichts nachholen.']:r.level==='medium'?['Prüfe deine nächste Schicht und plane eine leichtere Variante.','Lege Essen oder Kleidung am Vorabend bereit.']:['Behalte deinen realistischen Standardplan bei.','Nutze den Check-in, wenn sich Energie oder Hunger verändern.'];
 $('brActions').innerHTML='<p><b>Vorschlag für den nächsten Schritt</b></p><ul>'+advice.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="br-muted">Regelbasierte Orientierung aus maximal sieben Tagen. Kein validiertes Vorhersagemodell und keine Diagnose.</p>';
}
function renderHistory(){const a=(data.bodyMetricsHistory||[]).slice().sort((x,y)=>y.date.localeCompare(x.date)).slice(0,6);$('brHistory').innerHTML=a.map(x=>'<div class="br-metric"><span>'+esc(x.date)+'</span><span>'+[x.weight!=null?x.weight+' kg':null,x.waist!=null?x.waist+' cm Taille':null,x.bodyFatRate!=null?x.bodyFatRate+' % Fett':null].filter(Boolean).join(' · ')+'</span></div>').join('')||'<p class="br-muted">Noch keine Körpermessungen erfasst. Du kannst auch nur den Bauchumfang eintragen.</p>';}
function renderWeekly(saveReport=false){
 ensure();const since=new Date();since.setDate(since.getDate()-6);const start=since.getFullYear()+'-'+String(since.getMonth()+1).padStart(2,'0')+'-'+String(since.getDate()).padStart(2,'0');
 const days=Object.entries(data.dailyRecords).filter(([d])=>d>=start&&d<=today()),checks=(data.checkinHistory||[]).filter(x=>x.date>=start&&x.date<=today());let total=0,done=0;
 days.forEach(([d,r])=>{const a=Object.values(r.tasks||{});total+=a.length;done+=a.filter(Boolean).length;});
 const meals=Object.entries(data.mealOverrides||{}).filter(([k,v])=>k.slice(0,10)>=start&&v);
 const weights=(data.bodyMetricsHistory||[]).filter(x=>x.date>=start&&Number.isFinite(+x.weight)).sort((a,b)=>a.date.localeCompare(b.date));
 const waists=(data.bodyMetricsHistory||[]).filter(x=>x.date>=start&&Number.isFinite(+x.waist)).sort((a,b)=>a.date.localeCompare(b.date));
 const adherence=total?Math.round(done/total*100):null,report={weekEnding:today(),daysTracked:days.length,checkins:checks.length,stepsDone:done,stepsTotal:total,adherence,mealsLogged:meals.length,weightChange:weights.length>=2?+(weights.at(-1).weight-weights[0].weight).toFixed(1):null,waistChange:waists.length>=2?+(waists.at(-1).waist-waists[0].waist).toFixed(1):null,summary:adherence===null?'Noch keine ausreichenden Tagesaufgaben für eine Umsetzungsquote.':adherence>=70?'Viele der geplanten Schritte waren umsetzbar.':adherence>=40?'Ein Teil des Plans hat funktioniert. Prüfe, welche Schritte zu groß oder ungünstig terminiert waren.':'Der Plan war möglicherweise nicht passend zu deiner Woche. Für nächste Woche kleiner und flexibler planen.',createdAt:new Date().toISOString()};
 if(saveReport){data.weeklyLearningReports.push(report);data.weeklyLearningReports=data.weeklyLearningReports.slice(-52);persist();}
 $('brWeekly').innerHTML='<div class="br-grid"><div class="br-card"><div class="br-value">'+days.length+'</div><div class="br-muted">Tage mit Plan</div></div><div class="br-card"><div class="br-value">'+checks.length+'</div><div class="br-muted">Check-ins</div></div><div class="br-card"><div class="br-value">'+(adherence===null?'—':adherence+'%')+'</div><div class="br-muted">Erledigte geplante Schritte</div></div></div><p><b>Was funktionierte:</b> '+esc(report.summary)+'</p><p><b>Ernährung dokumentiert:</b> '+meals.length+' Mahlzeiten-Einträge.</p><p><b>Gewichtstrend:</b> '+(report.weightChange===null?'Noch nicht genügend Messungen':(report.weightChange>0?'+':'')+report.weightChange+' kg zwischen den erfassten Messungen.')+'</p><p><b>Bauchumfang:</b> '+(report.waistChange===null?'Noch nicht genügend Messungen':(report.waistChange>0?'+':'')+report.waistChange+' cm zwischen den erfassten Messungen.')+'</p><p class="br-muted">Einzelne Wochenwerte schwanken. Keine Bewertung als Erfolg oder Misserfolg.</p>';
}
function renderPatterns(){const r=riskAssessment(),history=(data.weeklyLearningReports||[]).slice(-4),p=[];if(r.reasons.length)p.push('Aktuelle mögliche Hindernisse: '+r.reasons.join('; ')+'.');if(history.length>=2){const rates=history.map(x=>x.adherence).filter(x=>x!==null);if(rates.length>=2)p.push('Die Umsetzungsquote schwankte zwischen '+Math.min(...rates)+'% und '+Math.max(...rates)+'% in den letzten gespeicherten Wochenberichten.');}if(!p.length)p.push('Noch kein stabiles Muster erkennbar. Erfasse einige Wochen lang Check-ins, Tagesaufgaben und Körpermessungen.');$('brPatterns').innerHTML=p.map(x=>'<p>'+esc(x)+'</p>').join('');}
function render(){ensure();const w=latestMetric('weight'),wa=latestMetric('waist'),f=latestMetric('bodyFatRate');$('brWeight').textContent=w==null?'—':Number(w).toFixed(1)+' kg';$('brWaist').textContent=wa==null?'—':Number(wa).toFixed(1)+' cm';$('brFat').textContent=f==null?'—':Number(f).toFixed(1)+' %';renderRisk();renderHistory();renderWeekly(false);renderPatterns();if(data.bodyHealthTracking){$('brLabDate').value=data.bodyHealthTracking.lastLabDate||'';$('brNextReview').value=data.bodyHealthTracking.nextReview||'';}}
function init(){if(typeof data==='undefined')return;ensure();addStyles();addPanel();render();const original=window.showTab;if(typeof original==='function'&&!original.__bodyRecompWrapped){const wrapped=function(id){original.apply(this,arguments);if(id==='bodyRecomp')render();};wrapped.__bodyRecompWrapped=true;window.showTab=wrapped;}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();