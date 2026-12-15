/* Tipps von Jannik Abt (TikTok @jannikabt), eingebaut 13.12.2026:
   1) Eigene Karteikarten aus Foto oder Text von Claude erstellen lassen (Karten-Ansicht), Anki-Export
   2) Prüfungstag-Routine (Karte auf „Heute“ am Vortag und am Klausurtag, Einstellungen unter „Prüfungen“)
   Braucht window.UNI aus index.html. Daten: db eigenkarten/<id>, settings/main ptag {weg,song,ck}. */
(function(){
'use strict';
const U=window.UNI;if(!U)return;
const st=U.st,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!st.eigen||typeof st.eigen!=='object')st.eigen={};
const FN={m:['Mathe 1','#3b74e0'],pm:['Produktionsmanagement','#e07a2e'],inf:['Informatik','#8a5ad8'],wr:['Wirtschaftsrecht','#cf3553'],mk:['Grundlagen Marketing','#14a08a'],m2:['Mathe 2','#6f8fd0']};

/* ---------- Stil ---------- */
const css=`
.ek-sum{cursor:pointer;font-weight:600;list-style:none;display:flex;align-items:center;gap:8px}
.ek-sum::-webkit-details-marker{display:none}
.ek-sum .pl{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:var(--board);color:var(--on,#fff);font-weight:700}
.ek-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}
@media(max-width:700px){.ek-grid{grid-template-columns:1fr}}
.ek-grid label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mute)}
.ek-thumbs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.ek-thumbs span{position:relative}
.ek-thumbs img{width:76px;height:76px;object-fit:cover;border-radius:8px;border:1px solid var(--line);display:block}
.ek-thumbs button{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:1px solid var(--line);background:var(--card);cursor:pointer;line-height:1;padding:0}
.ek-drop{display:flex;align-items:center;justify-content:center;gap:8px;border:1.5px dashed var(--line);border-radius:10px;padding:16px;cursor:pointer;color:var(--mute);text-align:center}
.ek-drop:hover{border-color:var(--mute)}
.ek-ta{width:100%;min-height:90px;box-sizing:border-box;margin-top:8px}
.ek-prev{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.ek-c{border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:start}
.ek-c.off{opacity:.5}
.ek-c textarea{width:100%;box-sizing:border-box;min-height:44px;font-size:15px;resize:vertical}
.ek-c .lb{font-size:12px;color:var(--mute);margin:2px 0}
.ek-c .rd{font-size:14px;margin-top:4px;padding:6px 8px;background:var(--soft,var(--bg));border-radius:8px}
.ek-list{max-height:320px;overflow:auto;margin-top:8px}
.ek-row{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line);font-size:14px}
.ek-row div{flex:1;min-width:0}
.ek-row button{border:0;background:none;color:var(--mute);cursor:pointer;font-size:18px;padding:0 4px}
.pt-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.pt-time{font:700 15px/1.2 Inter,system-ui;font-variant-numeric:tabular-nums;white-space:nowrap}
.pt-sec{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mute);margin:14px 0 2px;font-weight:600}
.pt-set{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}
@media(max-width:700px){.pt-set{grid-template-columns:1fr}}
.pt-set label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mute)}
.pt-set input{border:1px solid var(--line);background:var(--card);border-radius:8px;min-height:40px;padding:8px 12px;font-size:16px}
`;
const se=document.createElement('style');se.textContent=css;document.head.appendChild(se);

/* =====================================================================
   1) EIGENE KARTEIKARTEN AUS FOTO ODER TEXT
   ===================================================================== */
const KC=U.KC,KI=U.KI;
function inject(){
 Object.entries(st.eigen).forEach(([id,c])=>{if(!c||!c.f)return;const card={id,s:c.s,src:'EIGEN',t:c.t||'Eigene Karte',f:c.f,b:c.b||'',ref:c.ref||'Eigene Karte',own:1};
  if(KI[id]){Object.assign(KI[id],card)}else{KC.push(card);KI[id]=card}});
 for(let i=KC.length-1;i>=0;i--){const c=KC[i];if(c.own&&!st.eigen[c.id]){KC.splice(i,1);delete KI[c.id]}}}
inject();
const refreshK=()=>{inject();U.allK&&U.allK();renderEK()};

// Sync mit db (eigene Sammlung, unabhängig von index.html)
(async()=>{let db=null;try{db=await claude.use('db')}catch(e){}if(!db)return;let first=false;
 db.collection('eigenkarten').onSnapshot(sn=>{const o={};sn.docs.forEach(d=>{o[d.id]=JSON.parse(JSON.stringify(d.data()))});
  if(!sn.metadata.fromCache&&!first){first=true;Object.keys(st.eigen).forEach(k=>{if(!(k in o)&&st.eigen[k]){o[k]=st.eigen[k];U.write('eigenkarten/'+k,st.eigen[k])}})}
  st.eigen=o;try{const c=JSON.parse(localStorage.getItem('uniapp')||'{}');c.eigen=o;localStorage.setItem('uniapp',JSON.stringify(c))}catch(e){}
  refreshK()},()=>{})})();

let SMP=null,smpOk=null,imgOk=false;
async function getSample(){if(smpOk!==null)return SMP;try{SMP=await claude.use('sample')}catch(e){SMP=null}smpOk=!!SMP;
 if(SMP&&SMP.limits){try{const l=await SMP.limits();imgOk=!!(l&&l.images)}catch(e){}}return SMP}
const EK={fach:'m',thema:'',n:10,imgs:[],text:'',busy:null,prev:[],msg:'',open:false};
try{const x=JSON.parse(localStorage.getItem('uniek')||'null');if(x){EK.fach=x.fach||'m';EK.n=x.n||10}}catch(e){}
const saveEK=()=>{try{localStorage.setItem('uniek',JSON.stringify({fach:EK.fach,n:EK.n}))}catch(e){}};

// Fotos verkleinern (lange Seite max. 1600 px), spart Zeit beim Hochladen
function shrink(file){return new Promise(res=>{const url=URL.createObjectURL(file);const im=new Image();
 im.onload=()=>{const m=1600,r=Math.min(1,m/Math.max(im.width,im.height));if(r===1&&file.size<1.5e6){res({blob:file,url});return}
  const cv=document.createElement('canvas');cv.width=Math.round(im.width*r);cv.height=Math.round(im.height*r);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
  cv.toBlob(b=>{URL.revokeObjectURL(url);res({blob:b||file,url:URL.createObjectURL(b||file)})},'image/jpeg',.85)};
 im.onerror=()=>res({blob:file,url});im.src=url})}

const box=document.createElement('div');box.className='card';box.id='ekcard';box.style.cssText='margin-top:20px;max-width:820px';
const kv=document.getElementById('v-karten'),kb=document.getElementById('kbox');
if(kv&&kb)kb.insertAdjacentElement('afterend',box);

function ownList(){return Object.entries(st.eigen).filter(([,c])=>c&&c.f).sort((a,b)=>(b[1].at||0)-(a[1].at||0))}
function renderEK(){if(!box.isConnected)return;const own=ownList();
 const fsel=Object.entries(FN).map(([k,v])=>`<option value="${k}"${EK.fach===k?' selected':''}>${esc(v[0])}</option>`).join('');
 const sel=EK.prev.filter(c=>c.on).length;
 box.innerHTML=`<details id="ekd"${EK.open?' open':''}><summary class="ek-sum"><span class="pl">+</span>Eigene Karten aus Foto oder Text erstellen<span class="small muted" style="font-weight:400;margin-left:auto">${own.length?own.length+' eigene':''}</span></summary>
 <p class="small muted" style="margin:10px 0 0">Fotografier Folien, Skriptseiten oder deine Mitschrift (ganz normal mit dem Handy, nicht scannen) oder füg Text ein. Claude macht daraus Frage-Antwort-Karten. Du siehst sie vorher durch und übernimmst nur die guten. Sie laufen dann mit dem gleichen Wiederholungs-Algorithmus wie alle anderen Karten.</p>
 ${smpOk===false?'<p class="small" style="color:#cf3553">Dafür braucht die App die Verbindung zu Claude. Öffne sie direkt in Claude (claude.ai oder die Claude-App).</p>':''}
 <div class="ek-grid"><label>Fach<select id="ekF">${fsel}</select></label><label>Thema (optional)<input type="text" id="ekT" value="${esc(EK.thema)}" placeholder="z. B. Partialbruchzerlegung"></label>
  <label>Wie viele Karten?<select id="ekN">${[5,10,15,20,30].map(n=>`<option${EK.n===n?' selected':''}>${n}</option>`).join('')}</select></label></div>
 ${smpOk!==false&&imgOk!==false?`<label class="ek-drop" for="ekI"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-8 8"/></svg>Fotos wählen oder aufnehmen (bis 6 Seiten)</label><input type="file" id="ekI" accept="image/*" multiple hidden>`:''}
 ${EK.imgs.length?`<div class="ek-thumbs">${EK.imgs.map((x,i)=>`<span><img src="${x.url}" alt="Foto ${i+1}"><button type="button" data-ekrm="${i}" aria-label="Foto entfernen">×</button></span>`).join('')}</div>`:''}
 <textarea class="ek-ta" id="ekX" placeholder="… oder Text einfügen (Mitschrift, Folientext, Paragraf)" aria-label="Text für Karten">${esc(EK.text)}</textarea>
 <div class="row" style="margin-top:10px;gap:10px">${EK.busy?`<button class="btn ghost" type="button" data-ekstop>Abbrechen</button>`:`<button class="btn" type="button" data-ekgo${smpOk===false?' disabled':''}>Karten erstellen</button>`}<span class="small muted" id="ekM" aria-live="polite">${esc(EK.msg)}</span></div>
 ${EK.prev.length?`<div class="ek-prev"><div class="row" style="justify-content:space-between"><b>Vorschau: ${EK.prev.length} Karten</b><span class="small muted">Abhaken = übernehmen. Text kannst du direkt ändern.</span></div>
  ${EK.prev.map((c,i)=>`<div class="ek-c${c.on?'':' off'}"><input type="checkbox" class="chk" data-ekon="${i}"${c.on?' checked':''} aria-label="Karte ${i+1} übernehmen">
   <div><div class="lb">Frage${c.t?' · '+esc(c.t):''}</div><textarea data-ekf="${i}" rows="2">${esc(c.f)}</textarea><div class="lb">Antwort</div><textarea data-ekb="${i}" rows="3">${esc(c.b)}</textarea>${/\$/.test(c.f+c.b)?`<div class="rd" data-ekr="${i}">${U.kmd(c.f)}<hr style="border:0;border-top:1px solid var(--line);margin:6px 0">${U.kmd(c.b)}</div>`:''}</div></div>`).join('')}
  <div class="row" style="gap:10px"><button class="btn" type="button" data-eksave${sel?'':' disabled'}>${sel} ${sel===1?'Karte':'Karten'} übernehmen</button><button class="btn ghost" type="button" data-ekdrop>Verwerfen</button></div></div>`:''}
 ${own.length?`<details style="margin-top:16px"><summary class="small" style="cursor:pointer">Meine eigenen Karten (${own.length}) · Anki-Export</summary>
  <div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" type="button" data-ekanki>Als Anki-Datei speichern</button><button class="btn ghost sm" type="button" data-ekcopy>Für Anki kopieren</button></div>
  <div class="ek-list">${own.map(([id,c])=>`<div class="ek-row"><span class="pill" style="background:${(FN[c.s]||FN.m)[1]}">${esc((FN[c.s]||FN.m)[0].split(' ')[0])}</span><div><b>${esc(c.f)}</b><div class="muted">${esc(c.b)}</div></div><button type="button" data-ekdel="${esc(id)}" aria-label="Karte löschen" title="Löschen">×</button></div>`).join('')}</div></details>`:''}
 <details class="why"><summary>Warum so?</summary><p><b>Tipp von Jannik Abt (Harvard, TikTok @jannikabt):</b> Karteikarten nicht mehr stundenlang selbst schreiben, sondern Fotos der Seiten von Claude in Karten verwandeln lassen und die gesparte Zeit ins Wiederholen stecken.</p><p><b>Sein eigener Einwand stimmt aber:</b> Selbst formulieren hilft beim Merken (Generierungseffekt, Slamecka und Graf 1978). Darum gibt es die Vorschau: Lies jede Karte, wirf schwache raus und formulier wenigstens die Frage in deinen Worten um. Das kostet Sekunden statt Stunden und holt einen Teil des Effekts zurück.</p></details>
 </details>`}

async function generate(){
 const sm=await getSample();if(!sm){EK.msg='Claude ist hier nicht erreichbar.';renderEK();return}
 const text=EK.text.trim();if(!EK.imgs.length&&!text){EK.msg='Erst Fotos wählen oder Text einfügen.';renderEK();return}
 const fn=FN[EK.fach][0];
 const prompt=`Du erstellst Karteikarten für Emre, Student Wirtschaftsingenieurwesen (1. Semester, Hochschule Bochum), für die Klausur im Fach ${fn}${EK.thema?', Thema: '+EK.thema:''}.
Quelle: ${EK.imgs.length?EK.imgs.length+' Foto(s) von Folien, Skript oder Mitschrift (angehängt)':''}${EK.imgs.length&&text?' und ':''}${text?'der Text unten':''}.

Erstelle genau ${EK.n} Karteikarten (weniger, wenn die Quelle nicht so viel hergibt) nach diesen Regeln:
- Nur Inhalte aus der Quelle, nichts dazuerfinden. Schreibweisen und Bezeichnungen der Quelle übernehmen.
- Eine Karte = ein Gedanke (Minimum-Information-Prinzip). Lange Listen auf mehrere Karten verteilen.
- Frage präzise und eindeutig, so wie sie in einer Klausur gestellt werden könnte (Definition, Formel, Rechenschritt, Unterschied, Paragraf, Beispiel). Keine Ja/Nein-Fragen.
- Antwort kurz (1–4 Zeilen), mit Zeilenumbrüchen \\n. Bei Rechnungen ein kleines Beispiel mit Lösung.
- Formeln in LaTeX zwischen $...$, Dezimalkomma (0,5). **fett** für Schlüsselwörter erlaubt.
- t = kurzes Thema der Karte (2–4 Wörter).
- Deutsch.
Antworte nur mit JSON: {"karten":[{"t":"…","f":"Frage","b":"Antwort"}]}
${text?'\nText:\n<<<\n'+text.slice(0,20000)+'\n>>>':''}`;
 const ac=new AbortController();EK.busy=ac;EK.msg=EK.imgs.length?'Claude liest '+(EK.imgs.length===1?'das Foto':'die Fotos')+' und schreibt Karten … (ca. 30–60 Sek.)':'Claude schreibt Karten …';renderEK();
 try{const opt={signal:ac.signal,modelTier:'complex',...(EK.imgs.length&&imgOk?{images:EK.imgs.map(x=>x.blob)}:{})};
  let v;if(typeof sm.json==='function')v=await sm.json(prompt,opt);else{const r=await sm(prompt,opt);const m=(r.text||'').match(/\{[\s\S]*\}/);v=m?JSON.parse(m[0]):null}
  const arr=(v&&Array.isArray(v.karten)?v.karten:Array.isArray(v)?v:[]).filter(c=>c&&c.f&&c.b).slice(0,40);
  if(!arr.length){EK.msg='Keine Karten erhalten. Probier ein schärferes Foto oder mehr Text.'}
  else{EK.prev=arr.map(c=>({t:String(c.t||EK.thema||'').slice(0,60),f:String(c.f),b:String(c.b),on:true}));EK.msg='Fertig. Kurz durchsehen, dann übernehmen.'}}
 catch(e){if(ac.signal.aborted||(e&&e.name==='AbortError'))EK.msg='Abgebrochen.';else EK.msg=e&&e.code==='rate_limited'?'Gerade zu viele Anfragen, gleich nochmal versuchen.':e&&e.code==='not_granted'?'Keine Freigabe für Claude. Bitte den Zugriff erlauben.':'Das hat nicht geklappt'+(e&&e.message?': '+e.message:'')+'.'}
 EK.busy=null;renderEK();if(EK.prev.length)U.kKatex()}

function saveSel(){const now=Date.now();let n=0;
 EK.prev.forEach((c,i)=>{if(!c.on||!c.f.trim()||!c.b.trim())return;const id='e'+now.toString(36)+i.toString(36)+Math.random().toString(36).slice(2,5);
  const d={s:EK.fach,t:c.t||EK.thema||'Eigene Karte',f:c.f.trim(),b:c.b.trim(),ref:'Eigene Karte'+(EK.thema?' · '+EK.thema:''),at:now+i};st.eigen[id]=d;U.write('eigenkarten/'+id,d);n++});
 EK.prev=[];EK.imgs.forEach(x=>URL.revokeObjectURL(x.url));EK.imgs=[];EK.text='';EK.msg=n+(n===1?' Karte':' Karten')+' übernommen. Sie kommen als neue Karten in '+FN[EK.fach][0]+' dran.';
 refreshK();U.toast(n+' eigene '+(n===1?'Karte':'Karten')+' gespeichert')}

function ankiText(){return ownList().map(([,c])=>[c.f,c.b].map(x=>String(x).replace(/\t/g,' ').replace(/\n/g,'<br>')).join('\t')+'\t'+('Uni::'+(FN[c.s]||FN.m)[0].replace(/\s+/g,'_'))).join('\n')}

box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ekgo!==undefined){generate();return}
 if(d.ekstop!==undefined){EK.busy&&EK.busy.abort();return}
 if(d.ekrm!==undefined){const x=EK.imgs.splice(+d.ekrm,1)[0];x&&URL.revokeObjectURL(x.url);renderEK();return}
 if(d.eksave!==undefined){saveSel();return}
 if(d.ekdrop!==undefined){EK.prev=[];EK.msg='';renderEK();return}
 if(d.ekdel){const id=d.ekdel;if(!confirmDel(b))return;delete st.eigen[id];U.write('eigenkarten/'+id,null);if(st.cards[id]){delete st.cards[id];U.write('cards/'+id,null)}refreshK();U.toast('Eigene Karte gelöscht');return}
 if(d.ekanki!==undefined){const blob=new Blob(['#separator:tab\n#html:true\n#tags column:3\n'+ankiText()],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Uni-eigene-Karten-Anki.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);U.toast('In Anki: Datei → Importieren');return}
 if(d.ekcopy!==undefined){navigator.clipboard&&navigator.clipboard.writeText(ankiText()).then(()=>U.toast('Kopiert (Tab-getrennt)'),()=>{});return}});
// Löschen mit zweitem Klick bestätigen (keine Browser-Dialoge)
function confirmDel(b){if(b.dataset.sure)return true;b.dataset.sure='1';b.textContent='Löschen?';b.style.fontSize='13px';b.style.color='#cf3553';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='×';b.style.fontSize='';b.style.color=''}},3000);return false}
box.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='ekF'){EK.fach=t.value;saveEK();return}
 if(t.id==='ekN'){EK.n=+t.value;saveEK();return}
 if(t.id==='ekI'){const fs=[...t.files].slice(0,6-EK.imgs.length);EK.msg=fs.length?'Fotos werden vorbereitet …':'';renderEK();for(const f of fs)EK.imgs.push(await shrink(f));EK.msg='';renderEK();return}
 if(t.dataset.ekon!==undefined){EK.prev[+t.dataset.ekon].on=t.checked;renderEK();return}});
box.addEventListener('input',e=>{const t=e.target;
 if(t.id==='ekT')EK.thema=t.value;else if(t.id==='ekX')EK.text=t.value;
 else if(t.dataset.ekf!==undefined)EK.prev[+t.dataset.ekf].f=t.value;else if(t.dataset.ekb!==undefined)EK.prev[+t.dataset.ekb].b=t.value});
box.addEventListener('toggle',e=>{if(e.target.id==='ekd'){EK.open=e.target.open;if(EK.open&&smpOk===null)getSample().then(renderEK)}},true);
renderEK();

/* =====================================================================
   2) PRÜFUNGSTAG-ROUTINE
   ===================================================================== */
const P=()=>st.set.ptag||{};
const hm=s=>{const m=String(s||'').match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
const tstr=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function examTimes(s){let a,b;if(s.k==='pm'){a=hm(st.set.pm||'16:00');b=a+60}else{const ms=String(s.time).match(/\d{1,2}:\d{2}/g)||[];a=hm(ms[0]);b=ms[1]?hm(ms[1]):a+120}return{a,b}}
function songOk(u){return /^https:\/\/\S+$/i.test(String(u||'').trim())}
function routine(s){const p=P(),weg=Math.max(0,Math.min(240,+p.weg||30)),{a}=examTimes(s);
 const da=a-20,leave=da-weg,wake=leave-90;
 const hilf=s.k==='m'?'kein Taschenrechner, keine Unterlagen':s.k==='wr'?'Gesetzestexte nur, wenn erlaubt: in Moodle nachsehen':'erlaubte Hilfsmittel in Moodle nachsehen';
 const pmNote=s.k==='pm'&&!st.set.pm?' (Gruppe noch offen, gerechnet mit 16:00: unter Prüfungen einstellen)':'';
 return{a,da,leave,wake,weg,
  abend:[
   ['v1','Sachen packen: Personalausweis, Studienausweis, 2 Stifte, Wasser. Hilfsmittel: '+hilf],
   ['v2','Raum und Weg nachsehen: '+s.room],
   ['v3','Wecker auf '+tstr(wake)+' stellen (Beginn '+tstr(a)+pmNote+', '+weg+' Min. Weg, 20 Min. Puffer, 90 Min. Morgenroutine)'],
   ['v4','Kein neuer Stoff mehr: nur Spickzettel und fällige Karten, dann früh schlafen (7–8 Std.)']],
  morgen:[
   ['m1',tstr(wake)+' aufstehen, 10–20 Min. locker bewegen (joggen oder zügig gehen): Kopf durchlüften, nicht auspowern'],
   ['m2','Frühstücken, auch wenn du sonst nicht frühstückst: etwas Leichtes, dazu Wasser'],
   ['m3','5 Min. Ruhe-Ritual: tief atmen, kurz meditieren oder dein eigenes Ritual'],
   ['m4','Nervös? 10 Min. alle Sorgen zur Klausur aufschreiben, dann weglegen'],
   ['m5','Um '+tstr(leave)+' losgehen, um '+tstr(da)+' da sein: Raum finden, Toilette, ankommen. Nicht früher, sonst steigert man sich vor der Tür rein'],
   ['m6','Klausursong hören, dann geht es los']]}}
function nextExam(){const t=U.todayS();return U.SUBJ.find(s=>s.date>=t)}
function ckKey(s,id){return s.date+'_'+id}
function itemsHtml(s,list){const ck=(P().ck||{});return list.map(([id,t])=>{const on=!!ck[ckKey(s,id)];
 const song=id==='m6'&&songOk(P().song)?` <a href="${esc(P().song.trim())}" target="_blank" rel="noopener">▶ Song abspielen</a>`:id==='m6'?' <a href="#pruefungen">Song festlegen →</a>':'';
 const notiz=id==='m4'?' <a href="#notizen">zu den Notizen →</a>':'';
 return `<label class="task${on?' done':''}"><input type="checkbox" class="chk" data-ptk="${esc(ckKey(s,id))}"${on?' checked':''}><span><span class="tt">${esc(t)}</span>${song||notiz?`<span class="tl2">${song}${notiz}</span>`:''}</span></label>`}).join('')}
const why=`<details class="why"><summary>Warum so?</summary><p><b>Jannik Abts „heilige Routine“ (TikTok @jannikabt):</b> morgens kurz joggen, frühstücken, 5 Minuten Ruhe vor der Prüfung, genau 20 Minuten vorher da sein und als Letztes immer denselben Klausursong hören. So hat er jede Klausurenphase ohne Nervenzusammenbruch überstanden.</p><p><b>Das passt zur Forschung:</b> Schon 20 Minuten lockere Bewegung schärfen kurzfristig die Aufmerksamkeit (Hillman und Kollegen 2009). Ein festes Ritual vor einer Leistungssituation senkt die Nervosität und verbessert die Leistung (Brooks und Kollegen 2016). Sorgen vor der Prüfung 10 Minuten aufzuschreiben hat in Studien die Noten ängstlicher Studierender verbessert (Ramirez und Beilock 2011).</p></details>`;

// Karte auf „Heute“: am Vortag und am Klausurtag bis Klausurende
const hc=document.createElement('div');hc.className='card';hc.id='ptag';hc.hidden=true;
const vh=document.getElementById('v-heute');if(vh)vh.insertBefore(hc,vh.firstChild);
function renderHeute(){if(!hc.isConnected)return;const s=nextExam();if(!s){hc.hidden=true;return}
 const t=U.todayS(),n=U.diff(t,s.date),now=new Date(),nm=now.getHours()*60+now.getMinutes();const{b}=examTimes(s);
 if(n>1||(n===0&&nm>b)){hc.hidden=true;return}
 const r=routine(s);hc.hidden=false;hc.style.borderLeft='4px solid '+s.hex;
 const list=n===1?r.abend:r.morgen,ck=P().ck||{},done=list.filter(([id])=>ck[ckKey(s,id)]).length;
 hc.innerHTML=`<div class="pt-head"><h2 style="margin:0">${n===1?'Morgen':'Heute'}: Klausur ${esc(s.n)}</h2><span class="pt-time">${n===1?'Wecker '+tstr(r.wake):'Los um '+tstr(r.leave)} · Beginn ${tstr(r.a)}</span></div>
 <div class="small muted" style="margin:4px 0 6px">${n===1?'Prüfungstag-Routine, Teil 1: heute Abend':'Prüfungstag-Routine: Schritt für Schritt'} · ${done} von ${list.length} erledigt</div>
 ${itemsHtml(s,list)}${n===1?`<div class="pt-sec">Morgen früh</div><div class="small muted">${tstr(r.wake)} aufstehen · kurz bewegen · frühstücken · 5 Min. Ruhe · ${tstr(r.leave)} los · ${tstr(r.da)} da · Klausursong</div>`:''}${why}`}
hc.addEventListener('change',onCk);

// Einstellungen und Vorschau unter „Prüfungen“
const pc=document.createElement('div');pc.className='card';pc.id='ptset';
const vp=document.getElementById('v-pruefungen');if(vp)vp.appendChild(pc);
let ptOpen=false;
function renderSet(){if(!pc.isConnected)return;const p=P(),s=nextExam();
 const r=s?routine(s):null;
 pc.innerHTML=`<h2>Prüfungstag-Routine</h2><p class="small muted" style="margin-top:0">Erscheint am Vortag und am Klausurtag oben auf „Heute“, mit Weckzeit und Losgeh-Zeit für die jeweilige Klausur.</p>
 <div class="pt-set"><label>Weg zur Hochschule (Minuten)<input type="number" min="0" max="240" step="5" id="ptW" value="${esc(p.weg??30)}" inputmode="numeric"></label>
 <label>Dein Klausursong (Link zu Spotify, YouTube …)<input type="url" id="ptS" value="${esc(p.song||'')}" placeholder="https://open.spotify.com/track/…"></label></div>
 ${p.song&&!songOk(p.song)?'<p class="small" style="color:#cf3553;margin-top:-4px">Der Link muss mit https:// beginnen.</p>':''}
 ${s&&r?`<details${ptOpen?' open':''} id="ptD"><summary class="small" style="cursor:pointer">Vorschau für ${esc(s.n)} (${esc(U.fmt(s.date))}): Wecker ${tstr(r.wake)}, los um ${tstr(r.leave)}</summary>
 <div class="pt-sec">Am Abend vorher</div>${itemsHtml(s,r.abend)}<div class="pt-sec">Am Klausurtag</div>${itemsHtml(s,r.morgen)}</details>`:''}${why}`}
function setP(o){st.set={...st.set,ptag:{...P(),...o}};U.write('settings/main',st.set)}
pc.addEventListener('change',e=>{const t=e.target;
 if(t.id==='ptW'){setP({weg:Math.max(0,Math.min(240,Math.round(+t.value||0)))});renderAll();return}
 if(t.id==='ptS'){setP({song:t.value.trim()});renderAll();U.toast(t.value.trim()?'Klausursong gespeichert':'Klausursong entfernt');return}
 onCk(e)});
pc.addEventListener('toggle',e=>{if(e.target.id==='ptD')ptOpen=e.target.open},true);
function onCk(e){const k=e.target.dataset&&e.target.dataset.ptk;if(!k)return;const ck={...(P().ck||{})};
 if(e.target.checked)ck[k]=1;else delete ck[k];
 // alte Häkchen (vergangene Klausuren) aufräumen
 const t=U.todayS();Object.keys(ck).forEach(x=>{if(x.slice(0,10)<U.add(t,-3))delete ck[x]});
 setP({ck});renderAll()}
function renderAll(){renderHeute();renderSet()}
renderAll();
(U.onAll=U.onAll||[]).push(()=>{renderAll();if(!box.contains(document.activeElement))renderEK()});
setInterval(renderHeute,60000);

/* =====================================================================
   3) VORLESUNG NACHBEREITEN (Mitschrift „Harvard Style“) — Ansicht Notizen
   ===================================================================== */
const NB={fach:'m',titel:'',text:'',imgs:[],busy:null,out:'',msg:''};
const nbc=document.createElement('div');nbc.className='card';nbc.id='nbcard';
const vn=document.getElementById('v-notizen');if(vn)vn.insertBefore(nbc,vn.firstChild);
{const s2=document.createElement('style');s2.textContent='.note p{white-space:pre-wrap}.nb-out{margin-top:14px;padding:14px 16px;border:1px solid var(--line);border-radius:10px;font-size:15px;line-height:1.55}.nb-out h4{margin:12px 0 4px;font-size:15px}';document.head.appendChild(s2)}
function nbMd(t){return String(t).split('\n').map(l=>{const h=l.match(/^#{1,4}\s+(.*)/);if(h)return '<h4>'+U.kmd(h[1])+'</h4>';const b=l.match(/^\s*[-*]\s+(.*)/);if(b)return '<div style="padding-left:16px;text-indent:-12px">• '+U.kmd(b[1])+'</div>';return l.trim()?'<div>'+U.kmd(l)+'</div>':'<div style="height:6px"></div>'}).join('')}
function renderNB(){if(!nbc.isConnected)return;
 const fsel=Object.entries(FN).filter(([k])=>k!=='m2').map(([k,v])=>`<option value="${k}"${NB.fach===k?' selected':''}>${esc(v[0])}</option>`).join('');
 nbc.innerHTML=`<details id="nbd"${NB.open?' open':''}><summary class="ek-sum"><span class="pl">✎</span>Vorlesung nachbereiten</summary>
 <p class="small muted" style="margin:10px 0 0">In der Vorlesung nur grob mitschreiben: 3–4 Stichpunkte pro Folie, Unklares mit „?“ markieren. Am selben Tag hier deine Stichpunkte einfügen oder fotografieren (gern dazu ein Foto der Folien). Claude macht daraus ein ordentliches Protokoll und erklärt die Stellen mit „?“.</p>
 <div class="ek-grid"><label>Fach<select id="nbF">${fsel}</select></label><label style="grid-column:span 2">Vorlesung / Thema<input type="text" id="nbT" value="${esc(NB.titel)}" placeholder="z. B. VL 9: Taylor-Polynome"></label></div>
 ${imgOk!==false?`<label class="ek-drop" for="nbI"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-8 8"/></svg>Fotos von Mitschrift oder Folien (bis 6)</label><input type="file" id="nbI" accept="image/*" multiple hidden>`:''}
 ${NB.imgs.length?`<div class="ek-thumbs">${NB.imgs.map((x,i)=>`<span><img src="${x.url}" alt="Foto ${i+1}"><button type="button" data-nbrm="${i}" aria-label="Foto entfernen">×</button></span>`).join('')}</div>`:''}
 <textarea class="ek-ta" id="nbX" placeholder="Deine groben Stichpunkte aus der Vorlesung …" aria-label="Mitschrift">${esc(NB.text)}</textarea>
 <div class="row" style="margin-top:10px;gap:10px">${NB.busy?'<button class="btn ghost" type="button" data-nbstop>Abbrechen</button>':`<button class="btn" type="button" data-nbgo${smpOk===false?' disabled':''}>Protokoll erstellen</button>`}<span class="small muted" aria-live="polite">${esc(NB.msg)}</span></div>
 ${NB.out?`<div class="nb-out">${nbMd(NB.out)}</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn" type="button" data-nbsave>Als Notiz speichern</button><button class="btn ghost" type="button" data-nbkarten>Karten daraus machen</button><button class="btn ghost" type="button" data-nbcopy>Kopieren</button></div>`:''}
 <details class="why"><summary>Warum so?</summary><p><b>Jannik Abts Mitschrift-Tipp „Harvard Style“:</b> In der Vorlesung nur das Wesentliche in Stichpunkten, Unklares markieren, und die eigentliche Arbeit danach: noch am selben Tag mit Folien, Notizen und KI ein sauberes Skript machen. Dann ist vor der Klausur alles schon fertig. Er schaut sich außerdem die Folien vorher kurz an, damit er in der Vorlesung nicht verloren ist.</p><p><b>Forschung dazu:</b> Wer zu viel wortwörtlich mitschreibt, versteht weniger (Mueller und Oppenheimer 2014). Nacharbeiten am selben Tag ist eine frühe Wiederholung, bevor die Vergessenskurve zuschlägt.</p></details></details>`}
async function nbGo(){const sm=await getSample();if(!sm){NB.msg='Claude ist hier nicht erreichbar.';renderNB();return}
 if(!NB.text.trim()&&!NB.imgs.length){NB.msg='Erst Stichpunkte einfügen oder Fotos wählen.';renderNB();return}
 const prompt=`Du hilfst Emre (Wirtschaftsingenieurwesen, 1. Semester, Hochschule Bochum) beim Nachbereiten einer Vorlesung im Fach ${FN[NB.fach][0]}${NB.titel?' („'+NB.titel+'“)':''}.
Quelle: ${NB.imgs.length?NB.imgs.length+' Foto(s) seiner Mitschrift und/oder der Folien (angehängt)':''}${NB.imgs.length&&NB.text.trim()?' und ':''}${NB.text.trim()?'seine Stichpunkte unten':''}.

Erstelle daraus ein ordentliches Vorlesungsprotokoll:
- ### Überschriften je Unterthema, darunter Stichpunkte (- ), knapp und klar. Wichtige Begriffe **fett**, Formeln in LaTeX zwischen $...$, Dezimalkomma.
- Halte dich an den Inhalt der Quelle. Wo du etwas ergänzt, damit es verständlich wird, markiere es mit „(Ergänzung)“.
- Stellen, die Emre mit „?“ markiert hat oder die erkennbar lückenhaft sind: eigener Abschnitt „### Deine Fragen, kurz erklärt“ mit einer verständlichen Erklärung (Alltagsbild + kleines Beispiel).
- Zum Schluss „### In 3 Sätzen“ (Kernaussagen) und „### Prüf dich selbst“ mit 3 kurzen Fragen ohne Lösung.
- Deutsch, keine Einleitung, kein HTML.
${NB.text.trim()?'\nStichpunkte:\n<<<\n'+NB.text.slice(0,20000)+'\n>>>':''}`;
 const ac=new AbortController();NB.busy=ac;NB.out='';NB.msg='Claude schreibt das Protokoll …';renderNB();
 try{const r=await sm(prompt,{signal:ac.signal,modelTier:'complex',...(NB.imgs.length&&imgOk?{images:NB.imgs.map(x=>x.blob)}:{}),onText:({text})=>{NB.out=text;const o=nbc.querySelector('.nb-out');if(o)o.innerHTML=nbMd(text);else renderNB()}});
  NB.out=r.text||NB.out;NB.msg=r.truncated?'Etwas abgeschnitten, bei Bedarf in zwei Teilen erstellen.':'Fertig.'}
 catch(e){NB.msg=(ac.signal.aborted||(e&&e.name==='AbortError'))?'Abgebrochen.':e&&e.code==='rate_limited'?'Gerade zu viele Anfragen, gleich nochmal versuchen.':'Das hat nicht geklappt'+(e&&e.message?': '+e.message:'')+'.'}
 NB.busy=null;renderNB();U.kKatex()}
nbc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.nbgo!==undefined){nbGo();return}
 if(d.nbstop!==undefined){NB.busy&&NB.busy.abort();return}
 if(d.nbrm!==undefined){const x=NB.imgs.splice(+d.nbrm,1)[0];x&&URL.revokeObjectURL(x.url);renderNB();return}
 if(d.nbsave!==undefined){U.addNote('Protokoll'+(NB.titel?': '+NB.titel:'')+'\n\n'+NB.out,NB.fach);U.toast('Als Notiz gespeichert');return}
 if(d.nbcopy!==undefined){navigator.clipboard&&navigator.clipboard.writeText(NB.out).then(()=>U.toast('Kopiert'),()=>{});return}
 if(d.nbkarten!==undefined){EK.fach=NB.fach;EK.thema=NB.titel;EK.text=NB.out;EK.open=true;saveEK();renderEK();location.hash='#karten';setTimeout(()=>{box.scrollIntoView({behavior:'smooth',block:'start'})},300);U.toast('Protokoll übernommen: jetzt „Karten erstellen“ tippen');return}});
nbc.addEventListener('change',async e=>{const t=e.target;if(t.id==='nbF'){NB.fach=t.value;return}
 if(t.id==='nbI'){const fs=[...t.files].slice(0,6-NB.imgs.length);for(const f of fs)NB.imgs.push(await shrink(f));renderNB()}});
nbc.addEventListener('input',e=>{const t=e.target;if(t.id==='nbT')NB.titel=t.value;else if(t.id==='nbX')NB.text=t.value});
nbc.addEventListener('toggle',e=>{if(e.target.id==='nbd'){NB.open=e.target.open;if(NB.open&&smpOk===null)getSample().then(renderNB)}},true);
renderNB();

/* =====================================================================
   4) PRÜFUNGSORDNUNG: die wichtigsten Regeln (Jannik: „30 Minuten am Anfang investieren“)
   ===================================================================== */
const po=document.createElement('div');po.className='card';po.id='pocard';
if(vp)vp.insertBefore(po,pc);
function renderPO(){if(!po.isConnected)return;const t=U.todayS();
 const rows=U.SUBJ.map(s=>{const ab=U.add(s.date,-7),n=U.diff(t,ab);return `<tr><td><span class="pill" style="background:${s.hex}">${esc(s.n)}</span></td><td>${esc(U.fmt(s.date))}</td><td><b>${esc(U.fmt(ab))}</b></td><td class="muted">${n<0?'vorbei':n===0?'heute!':'in '+n+' Tagen'}</td></tr>`}).join('');
 po.innerHTML=`<h2>Prüfungsregeln, die man kennen muss</h2>
 <p class="small muted" style="margin-top:0">Kurz aus den Infos des Studienbüros der Hochschule Bochum. Verbindlich ist deine Prüfungsordnung (Wirt.-Ing. MB, PO 2019). Im Zweifel beim Studienbüro nachfragen.</p>
 <div style="overflow-x:auto"><table class="ktab"><thead><tr><th>Klausur</th><th>Termin</th><th>Abmelden bis</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
 <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6">
 <li><b>Abmelden</b> geht ohne Grund bis 7 Tage vor der Klausur im Studierendenportal. Wer angemeldet ist und ohne Abmeldung fehlt, hat „nicht bestanden“.</li>
 <li><b>Krank am Prüfungstag:</b> Ärztliche Bescheinigung über <b>Prüfungsunfähigkeit</b> (keine normale Krankschreibung), ausgestellt spätestens am Prüfungstag, auf dem Briefbogen der Praxis, mit Matrikelnummer und Klausur. Sie muss innerhalb von 7 Kalendertagen beim Studienbüro sein.</li>
 <li><b>Krank während der Klausur:</b> sofort der Aufsicht sagen und direkt zu einer Vertrauensarztpraxis der Hochschule. Wer trotz Attest mitschreibt, dessen Leistung zählt.</li>
 <li><b>Wiederholen:</b> Jede Prüfung kann zweimal wiederholt werden, meist im Prüfungszeitraum des nächsten Semesters. Durchgefallene Klausuren aus dem 1. Semester halten dich nicht von denen des 2. ab.</li></ul>
 <p class="small" style="margin-bottom:0"><a href="https://www.hochschule-bochum.de/studienbueros/uebersicht/pruefungsangelegenheiten/" target="_blank" rel="noopener">Prüfungsangelegenheiten beim Studienbüro ↗</a> · <a href="https://studonline.hs-bochum.de" target="_blank" rel="noopener">Studierendenportal ↗</a></p>
 <details class="why"><summary>Warum das hier steht</summary><p><b>Tipp von Jannik Abt:</b> Einmal 30 Minuten in die Prüfungsordnung investieren: Wie oft darf ich wiederholen, bis wann kann ich mich abmelden, was gilt bei Krankheit? Wer das weiß, trifft in der Klausurenphase ruhigere Entscheidungen, zum Beispiel sich rechtzeitig abzumelden, statt unvorbereitet einen Versuch zu verbrauchen.</p></details>`}
renderPO();
(U.onAll=U.onAll||[]).push(()=>{renderPO();if(!nbc.contains(document.activeElement)&&!NB.busy)renderNB()});
})();
