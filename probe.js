/* Probeklausuren im Altklausur-Format für PM, Informatik, Wirtschaftsrecht, Marketing (Mathe: Klausurtrainer).
   Laufende Klausur in localStorage "uniprobe", Ergebnisse in db probe/<id>. Schwache Aufgaben gehen ins Fehlerheft.
   Braucht window.UNI (index.html), BLATT_AUFGABEN, MINIFRAGEN und PROBE_DATA (probe-data.js). Ansicht #probe. */
(function(){
'use strict';
const U=window.UNI,D=window.PROBE_DATA;if(!U||!D)return;
const st=U.st,host=document.getElementById('v-probe');if(!host)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {R,pick,shuf}=D,nf=(x,d=1)=>Number(x).toLocaleString('de-DE',{maximumFractionDigits:d});
const BA=window.BLATT_AUFGABEN||[],BI={};BA.forEach(b=>BI[b.id]=b);
const MQ=(window.MINIFRAGEN||[]).filter(q=>q.s==='pm');
const LSK='uniprobe';let X={};try{X=JSON.parse(localStorage.getItem(LSK)||'{}')||{}}catch(e){}
const save=()=>{try{localStorage.setItem(LSK,JSON.stringify(X))}catch(e){U.toast('Speicher voll: Klausur nur in diesem Fenster')}};
const r05=x=>Math.round(x*2)/2;
const ptsOf=b=>{const m=String(b.pts||'').match(/(\d+(?:,\d+)?)\s*Punkt/);return m?+m[1].replace(',','.'):0};

const F={
 pm:{n:'Produktionsmanagement',min:60,fmt:'E-Klausur wie 2023: 40 Fragen, rund 100 Punkte, 60 Minuten. Kästchen (Anzahl der richtigen steht dabei), Einfachauswahl, Rechenergebnis aus mehreren Zahlen wählen. Alles wird automatisch bewertet.'},
 inf:{n:'Informatik',min:60,fmt:'Elektronische Prüfung, 60 Minuten, 100 Punkte: Aufgabe 1 Wissensfragen (ca. 40 P.), Aufgabe 2 Struktogramm (30 P.), Aufgabe 3 Dualzahlen und Logik (30 P., neue Zahlen bei jedem Versuch).'},
 wr:{n:'Wirtschaftsrecht',min:90,fmt:'Klausur wie die Altklausur: 30 kurze offene Fragen, 100 Punkte, 90 Minuten. Bei „erläutern“ gibt es Abzug, wenn die Erläuterung fehlt.',vars:[['orig','Original-Altklausur (30 Fragen in Reihenfolge)'],['mix','Gemischt (Altklausur + Fragensammlung)']]},
 mk:{n:'Grundlagen Marketing',min:90,fmt:'Klausur wie bei Riegermann: 90 Punkte in 90 Minuten, Theorie und Rechenaufgaben aus Abgrenzung/Segmentierung, Marktforschung, Produkt-, Preis- und Distributions- oder Kommunikationspolitik. Neue Zahlen bei jedem Versuch.'}
};
const FK=['pm','inf','wr','mk'];
const hex=k=>(U.SUBJ.find(s=>s.k===k)||{}).hex||'#71717a';
const sdate=k=>(U.SUBJ.find(s=>s.k===k)||{}).date;

/* ---------- Klausur zusammenstellen ---------- */
const fromPool=(b,blk,pts)=>{const it={kind:'pool',ref:b.id,blk:blk||b.t,pts:pts??ptsOf(b),t:'',q:b.q,a:b.a};
 if(b.mc){it.type='mc';it.o=b.mc;it.ok=b.ok}else it.type='open';return it};
function buildPM(){
 const Q=[['Wertschöpfung',6],['Make or Buy',3],['Betrieb und Ziele',2],['Fertigung, Zeiten, Losgröße',5],['Bestand und Fluss',4],['Lean und Qualität',2],['QFD und FMEA',5],['PLM, IT, Industrie 4.0',2]];
 let it=[];Q.forEach(([t,n])=>shuf(BA.filter(b=>b.s==='pm'&&b.t===t&&b.mc)).slice(0,n).forEach(b=>it.push(fromPool(b,t,2.5))));
 const gk=['andler','little','auftrag','produkt'];gk.push(pick(gk));
 gk.forEach(k=>{const g=D.PG[k]();it.push({kind:'gen',...g})});
 const SEC={wert:'Wertschöpfung',mob:'Make or Buy'};
 shuf(MQ).slice(0,6).forEach(q=>it.push({kind:'mini',ref:q.id,blk:SEC[q.sec]||'Gemischte Kurzfragen',pts:2,type:'sc',q:'<p>'+esc(q.q)+'</p>',o:q.o,ok:[q.a],a:'<p>'+esc(q.w||'')+'</p>'}));
 const order=Q.map(x=>x[0]).concat(['Gemischte Kurzfragen']);
 it.sort((a,b)=>(order.indexOf(a.blk)+99)%99-(order.indexOf(b.blk)+99)%99);
 return it}
function buildINF(){
 let it=[];const A1=shuf(BA.filter(b=>b.s==='inf'&&(b.t==='Aufgabe 1: Wissensfragen'||b.t==='Netzwerke')&&ptsOf(b)>0&&ptsOf(b)<=8));
 let s=0;for(const b of A1){const p=ptsOf(b);if(s+p>42)continue;it.push(fromPool(b,'Aufgabe 1: Wissensfragen',p));s+=p;if(s>=38)break}
 const S=BI[pick(['inf-2a','inf-2b'])];if(S)it.push(fromPool(S,'Aufgabe 2: Struktogramm',30));
 const k3=pick(['mul','sub','hex']);[D.IG.div(),D.IG.kanf(),{...D.IG[k3](),pts:10}].forEach(g=>it.push({kind:'gen',type:'open',...g}));
 return it}
function buildWR(v){
 const A=n=>BI['wr-A'+n];if(v!=='mix')return Array.from({length:30},(_,i)=>fromPool(A(i+1),i<20?'Öffentliches Recht und Zivilrecht':'Arbeits- und Handelsrecht'));
 const a=shuf(Array.from({length:20},(_,i)=>i+1)).slice(0,18).sort((x,y)=>x-y),b=shuf([21,22,23,24,25,26,27,28,29,30]).slice(0,6).sort((x,y)=>x-y);
 const c=shuf(BA.filter(x=>x.s==='wr'&&/^wr-[BC]/.test(x.id))).slice(0,6);
 return [...a.map(n=>fromPool(A(n),'Öffentliches Recht und Zivilrecht')),...c.map(x=>fromPool(x,'Fragensammlung',3)),...b.map(n=>fromPool(A(n),'Arbeits- und Handelsrecht'))]}
function buildMK(){
 const skip=pick(['Distribution','Kommunikation']),blks=D.MKBLK.filter(b=>b[0]!==skip);let it=[];
 blks.forEach(([blk,T,gens])=>{let s=0;const gs=shuf(gens);
  const add=x=>{it.push({kind:x.kind,type:'open',blk,...x});s+=x.pts};
  if(gs.length){const g=D.G[gs[0]]();add({kind:'gen',...g})}
  const th=shuf(D.MKTH.filter(t=>t[0]===blk));
  for(const t of th){if(s>=T)break;if(s+t[1]>T+1)continue;add({kind:'th',t:'',pts:t[1],q:'<p>'+esc(t[2])+'</p>',a:'<p>'+esc(t[3])+'</p>'})}
  for(let i=1;i<gs.length&&s<T-3;i++){const g=D.G[gs[i]]();if(s+g.pts<=T+2)add({kind:'gen',...g})}});
 return it}
function start(f,v){
 const items=f==='pm'?buildPM():f==='inf'?buildINF():f==='wr'?buildWR(v):buildMK();
 items.forEach(x=>{x.ans='';x.sel=[];x.p=null});
 X.run={id:Date.now().toString(36),f,v:v||'',at:Date.now(),acc:0,from:Date.now(),paused:false,dur:F[f].min*60,items,phase:'run',warn:0};
 save();location.hash='#probe/laufend';render();window.scrollTo(0,0)}

/* ---------- Zeit ---------- */
const used=r=>r.acc+(r.paused||r.phase!=='run'?0:(Date.now()-r.from)/1000);
const mmss=s=>{const a=Math.abs(Math.round(s));return (s<0?'+':'')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0')};
let tick=null;
function timer(){const r=X.run;if(!r||r.phase!=='run'){clearInterval(tick);tick=null;return}
 const left=r.dur-used(r),el=document.getElementById('pb-left');if(el){el.textContent=mmss(left);el.parentNode.classList.toggle('late',left<0);el.parentNode.classList.toggle('soon',left>=0&&left<300)}
 const w=left<0?3:left<300?2:left<600?1:0;if(w>(r.warn||0)){r.warn=w;save();if(!r.paused)U.toast(w===3?'Zeit ist um. Du kannst weiterschreiben, die Überzeit wird angezeigt.':w===2?'Noch 5 Minuten':'Noch 10 Minuten')}}

/* ---------- Bewertung ---------- */
function auto(x){if(x.type==='mc'){const ok=new Set(x.ok);let h=0,f=0;x.sel.forEach(i=>ok.has(i)?h++:f++);return r05(Math.max(0,(h-f)/ok.size)*x.pts)}
 if(x.type==='sc')return x.sel.length===1&&x.ok.includes(x.sel[0])?x.pts:0;return null}
const note=p=>p>=95?'1,0':p>=90?'1,3':p>=85?'1,7':p>=80?'2,0':p>=75?'2,3':p>=70?'2,7':p>=65?'3,0':p>=60?'3,3':p>=55?'3,7':p>=50?'4,0':'5,0';
const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return (d.textContent||'').replace(/\s+/g,' ').trim()};
function submit(){const r=X.run;r.acc=used(r);r.paused=false;r.phase='grade';r.items.forEach(x=>{const a=auto(x);if(a!==null)x.p=a});save();render();window.scrollTo(0,0)}
function finish(){const r=X.run,it=r.items;it.forEach(x=>{if(x.p==null)x.p=0});
 const pts=it.reduce((a,x)=>a+x.p,0),max=it.reduce((a,x)=>a+x.pts,0),by={};
 it.forEach(x=>{const b=by[x.blk]||(by[x.blk]={p:0,m:0});b.p+=x.p;b.m+=x.pts});
 const rec={f:r.f,v:r.v,at:r.at,dur:r.dur,used:Math.round(r.acc),pts:r05(pts),max:r05(max),n:it.length,by};
 st.probe[r.id]=rec;U.write('probe/'+r.id,rec);
 let nf2=0;it.forEach(x=>{const ok=x.p>=x.pts*.5;
  if(x.kind==='pool'&&U.fehlerRes){U.fehlerRes('blatt',x.ref,{s:r.f,tp:x.blk,tpk:x.blk,ti:(x.t?x.t+': ':'')+txt(x.q).slice(0,120),via:'probeklausur'},x.p>=x.pts*.99?1:0);if(!ok)nf2++}
  if(x.kind==='mini'&&U.lpRes)U.lpRes(x.ref,x.p>=x.pts)});
 r.phase='done';r.res={...rec,fe:nf2};X.last=r;delete X.run;save();
 window.UNI.onBlattRated&&window.UNI.onBlattRated();
 location.hash='#probe/ergebnis';render();window.scrollTo(0,0)}
let sample=null,aiBusy=false;
(async()=>{try{if(window.claude&&claude.use)sample=await claude.use('sample')}catch(e){sample=null}})();
async function aiGrade(){const r=X.run;if(!sample||aiBusy)return;const open=r.items.map((x,i)=>({x,i})).filter(o=>o.x.type==='open');
 const todo=open.filter(o=>(o.x.ans||'').trim());if(!todo.length){U.toast('Keine getippten Antworten. Auf Papier gelöste Aufgaben bewertest du selbst.');return}
 aiBusy=true;render();
 const prompt=`Du korrigierst eine Probeklausur im Fach ${F[r.f].n} an einer deutschen Hochschule, streng aber fair wie ein Prüfer. Vergib für jede Aufgabe Punkte in 0,5er-Schritten zwischen 0 und der Höchstpunktzahl. Maßstab ist die Musterlösung; inhaltlich gleichwertige Antworten in anderen Worten zählen voll. Fehlende Erläuterung, wenn danach gefragt ist, kostet Punkte. Rechenwege: Folgefehler nur einmal abziehen. Antworte NUR mit JSON: [{"i":Nummer,"p":Punkte,"fb":"ein bis zwei kurze Sätze auf Deutsch, was fehlt oder falsch ist"}].\n\n`+
  todo.map(o=>`### Aufgabe ${o.i+1} (max. ${o.x.pts} P.)\nFrage: ${txt(o.x.q)}\nMusterlösung: ${txt(o.x.a)}\nAntwort des Studenten: ${o.x.ans.trim().slice(0,3000)}`).join('\n\n');
 try{const res=await sample([{role:'user',content:prompt}],{cache:false,modelTier:'complex'});const m=String(res.text||'').match(/\[[\s\S]*\]/);
  const arr=m?JSON.parse(m[0]):[];let n=0;arr.forEach(g=>{const x=r.items[(g.i|0)-1];if(!x||x.type!=='open')return;x.p=Math.min(x.pts,Math.max(0,r05(+g.p||0)));x.fb=String(g.fb||'').slice(0,400);x.ki=1;n++});
  save();U.toast(n?n+' Antworten vorbewertet. Prüf die Vorschläge kurz.':'Keine Bewertung erhalten')}
 catch(e){U.toast(e&&e.code==='rate_limited'?'Gerade zu viele Anfragen, gleich nochmal versuchen.':'KI-Korrektur hat nicht geklappt'+(e&&e.message?': '+e.message:''))}
 aiBusy=false;render()}

/* ---------- Stil ---------- */
const css=`
#v-probe{padding-bottom:60px}
.pb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}@media(max-width:820px){.pb-grid{grid-template-columns:1fr}}
.pb-card{position:relative;overflow:hidden}.pb-card::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--c)}
.pb-grid .card{margin:0}#v-probe a.btn,.pb-hint a.btn{text-decoration:none;display:inline-flex;align-items:center}
.pb-card h3{margin:2px 0 6px;font-size:18px}.pb-card .fmt{font-size:14px;color:var(--mute);margin:0 0 12px;line-height:1.45}
.pb-hist{display:grid;gap:4px;margin:10px 0 0;font-size:14px}.pb-hist div{display:flex;justify-content:space-between;gap:10px;font-variant-numeric:tabular-nums;border-top:1px solid var(--line);padding-top:6px}
.pb-bar{position:sticky;top:calc(var(--abh,56px) + 6px);z-index:30;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:var(--sh);padding:10px 14px;margin-bottom:14px}
.pb-bar .clk{font:700 24px/1 Inter,system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.02em;min-width:4.2em}
.pb-bar.soon .clk{color:#d97706}.pb-bar.late .clk{color:#dc2626}
.pb-bar .sp{flex:1}@media(max-width:600px){.pb-bar{flex-wrap:nowrap;padding:8px 10px;gap:8px}.pb-bar .clk{font-size:20px;min-width:0}.pb-bar .nm{display:none}.pb-bar .small{font-size:12px}.pb-bar .btn.sm{padding:0 10px;min-height:36px}}.pb-bar .small{color:var(--mute)}
.pb-nav{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 14px}.pb-nav a{min-width:30px;height:30px;display:grid;place-items:center;border:1px solid var(--line);border-radius:7px;font-size:13px;color:var(--mute);text-decoration:none;background:var(--card)}
.pb-nav a.on{background:var(--board);color:var(--on);border-color:var(--board)}.pb-nav a.bad{border-color:#dc2626;color:#dc2626}.pb-nav a.mid{border-color:#d97706;color:#d97706}
.pb-q{scroll-margin-top:calc(var(--abh,56px) + 80px)}
.pb-q .hd{display:flex;justify-content:space-between;gap:10px;align-items:baseline;margin-bottom:6px}.pb-q .hd b{font-size:15px}.pb-q .hd span{font-size:13px;color:var(--mute);white-space:nowrap}
.pb-q .qq{line-height:1.55}.pb-q .qq table,.pb-q .an table{border-collapse:collapse;margin:8px 0;font-size:14px}.pb-q td,.pb-q th{border:1px solid var(--line);padding:4px 8px;text-align:left}
.pb-q pre{background:var(--soft);border-radius:8px;padding:10px;overflow:auto;font-size:13.5px}
.pb-q i.pp{color:var(--mute);font-style:normal;font-size:13px;white-space:nowrap}
.pb-o{display:grid;gap:6px;margin-top:10px}.pb-o label{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:9px;padding:9px 12px;cursor:pointer;background:var(--card)}
.pb-o label:has(input:checked){border-color:var(--ink);box-shadow:inset 3px 0 0 var(--ink)}
.pb-o input{margin-top:3px;accent-color:var(--ink)}.pb-o label.r{border-color:#16a34a;box-shadow:inset 3px 0 0 #16a34a}.pb-o label.w{border-color:#dc2626;box-shadow:inset 3px 0 0 #dc2626}
.pb-q textarea{width:100%;min-height:110px;margin-top:10px;border:1px solid var(--line);border-radius:9px;padding:10px;font:inherit;font-size:15px;background:var(--card);color:var(--ink);resize:vertical;box-sizing:border-box}
.pb-q .an{margin-top:12px;border-left:3px solid var(--line);padding:4px 0 4px 12px;font-size:14.5px;line-height:1.55}
.pb-q .an h4{margin:0 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--mute)}
.pb-q .mine{white-space:pre-wrap;background:var(--soft);border-radius:8px;padding:8px 10px;font-size:14.5px;margin-top:10px}
.pb-g{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px}.pb-g button{min-width:44px;min-height:36px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums}
.pb-g button.on{background:var(--board);color:var(--on);border-color:var(--board)}.pb-g input{width:70px;min-height:36px;border:1px solid var(--line);border-radius:8px;padding:0 8px;background:var(--card);color:var(--ink);font:inherit}
.pb-fb{font-size:14px;margin-top:8px;color:var(--mute)}.pb-fb b{color:var(--ink)}
.pb-sc{font-weight:700;font-variant-numeric:tabular-nums}
.pb-res b.big{color:var(--ink);font:700 44px/1 Inter,system-ui;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.pb-blk{display:grid;grid-template-columns:minmax(0,14em) minmax(0,1fr) 6.5em;gap:10px;align-items:center;font-size:14px;padding:5px 0}
.pb-blk .bar{height:8px;border-radius:9px;background:var(--soft);overflow:hidden}.pb-blk .bar i{display:block;height:100%;border-radius:9px}
.pb-blk b{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
@media(max-width:600px){.pb-blk{grid-template-columns:minmax(0,1fr) 5.5em}.pb-blk .bar{grid-column:1/-1;order:3}}
.pb-hint{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--card);box-shadow:var(--sh)}
`;
const se=document.createElement('style');se.textContent=css;document.head.appendChild(se);

/* ---------- Ansichten ---------- */
const hist=f=>Object.entries(st.probe||{}).map(([id,v])=>({id,...v})).filter(v=>v.f===f&&v.max).sort((a,b)=>b.at-a.at);
const dstr=t=>new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'});
function overview(){const r=X.run,tS=U.todayS();
 const tr=(st.tr.S&&st.tr.S.exams)||[],lt=tr[tr.length-1];
 let h=`<div class="card" style="margin-bottom:16px"><h2 style="margin:0 0 6px">Probeklausuren</h2><p class="muted small" style="margin:0">Unter echten Bedingungen schreiben: Uhr läuft, keine Lösungen bis zur Abgabe. Danach bewertest du offene Antworten mit der Musterlösung (oder lässt die KI vorbewerten), und alles unter der Hälfte landet im Fehlerheft.</p>
 <details class="why" style="margin-top:10px"><summary>Warum so?</summary><p class="small">Abrufen unter Zeitdruck trainiert genau das, was in der Klausur verlangt wird (Testeffekt), und zeigt ehrlich, welche Themen noch nicht sitzen. Am meisten bringt es zwei bis drei Wochen vor der Prüfung und dann noch einmal kurz davor.</p></details></div>`;
 if(r)h+=`<div class="pb-hint"><div style="flex:1"><b>Laufende Probeklausur: ${esc(F[r.f].n)}</b><div class="small muted">${r.phase==='run'?'Restzeit '+mmss(r.dur-used(r))+(r.paused?' (pausiert)':''):'Wartet auf deine Korrektur'}</div></div><a class="btn" href="#probe/laufend">Weiter</a></div>`;
 if(X.last&&X.last.res)h+=`<div class="pb-hint"><div style="flex:1"><b>Letzte Auswertung: ${esc(F[X.last.f].n)}</b><div class="small muted">${dstr(X.last.at)} · ${nf(X.last.res.pts)} von ${nf(X.last.res.max)} Punkten</div></div><a class="btn ghost" href="#probe/ergebnis">Ansehen</a></div>`;
 h+='<div class="pb-grid">';
 h+=`<div class="card pb-card" style="--c:${hex('m')}"><div class="small muted">Mathe 1 · ${U.diff(tS,sdate('m'))} Tage</div><h3>Mathe 1</h3><p class="fmt">Die Mathe-Probeklausur (30 Fragen, 120 Minuten) läuft im Klausurtrainer.</p>${lt?`<div class="pb-hist"><div><span>letzter Versuch ${esc(lt.d||'')}${lt.min?' · '+lt.min+' Min.':''}</span><b>${nf(lt.pts)} Punkte · ${lt.n} Fragen</b></div></div>`:''}<div class="row" style="margin-top:12px"><a class="btn" href="#training">Zum Klausurtrainer</a></div></div>`;
 FK.forEach(f=>{const H=hist(f),n=U.diff(tS,sdate(f));
  h+=`<div class="card pb-card" style="--c:${hex(f)}"><div class="small muted">${n>=0?'Prüfung in '+n+' Tagen':'Prüfung vorbei'} · ${F[f].min} Min.</div><h3>${esc(F[f].n)}</h3><p class="fmt">${esc(F[f].fmt)}</p>
  ${H.length?'<div class="pb-hist">'+H.slice(0,3).map(v=>`<div><span>${dstr(v.at)}${v.v==='mix'?' · gemischt':v.v==='orig'?' · Original':''} · ${Math.round(v.used/60)} Min.</span><b>${nf(v.pts)} / ${nf(v.max)} P. · ${Math.round(v.pts/v.max*100)} %</b></div>`).join('')+'</div>':'<div class="small muted">Noch kein Versuch.</div>'}
  <div class="row" style="margin-top:12px">${F[f].vars?F[f].vars.map((v,i)=>`<button class="btn${i?' ghost':''}" data-pbs="${f}" data-v="${v[0]}"${r?' disabled':''}>${esc(v[1])}</button>`).join(''):`<button class="btn" data-pbs="${f}"${r?' disabled':''}>Probeklausur starten</button>`}</div></div>`});
 h+='</div>';if(r)h+='<p class="small muted">Eine neue Klausur kannst du starten, sobald die laufende abgegeben und ausgewertet ist.</p>';
 return h}
function qhead(x,i,r){return `<div class="hd"><b>Aufgabe ${i+1}${x.t?' · '+esc(x.t):''}</b><span>${esc(x.blk)} · ${nf(x.pts)} P.${r.phase!=='run'&&x.p!=null?' · <span class="pb-sc">'+nf(x.p)+' P.</span>':''}</span></div>`}
function opts(x,i,r){const ty=x.type==='mc'?'checkbox':'radio',g=r.phase!=='run';
 return (x.type==='mc'?`<div class="small muted" style="margin-top:8px">${x.ok.length} ${x.ok.length===1?'Antwort ist':'Antworten sind'} richtig.</div>`:'')+'<div class="pb-o">'+x.o.map((o,j)=>{const on=x.sel.includes(j),ok=x.ok.includes(j);
  return `<label class="${g?(ok?'r':on?'w':''):''}"><input type="${ty}" name="pb${i}" data-pq="${i}" data-po="${j}"${on?' checked':''}${g?' disabled':''}><span>${esc(o)}${g&&ok?' ✓':''}</span></label>`}).join('')+'</div>'}
function grader(x,i){const st4=[0,.25,.5,.75,1].map(k=>r05(k*x.pts)).filter((v,j,a)=>a.indexOf(v)===j);
 return `<div class="pb-g"><span class="small muted">Deine Punkte:</span>${st4.map(v=>`<button data-pg="${i}" data-p="${v}" class="${x.p===v?'on':''}">${nf(v)}</button>`).join('')}<input type="number" min="0" max="${x.pts}" step="0.5" inputmode="decimal" data-pgi="${i}" value="${x.p??''}" aria-label="Punkte für Aufgabe ${i+1}"></div>${x.fb?`<div class="pb-fb"><b>${x.ki?'KI-Vorschlag':'Hinweis'}:</b> ${esc(x.fb)}</div>`:''}`}
function exam(){const r=X.run,g=r.phase!=='run',it=r.items;
 const answered=it.filter(x=>x.type==='open'?(x.ans||'').trim()||x.paper:x.sel.length).length;
 const openN=it.filter(x=>x.type==='open').length,ungraded=it.filter(x=>x.type==='open'&&x.p==null).length;
 let h=`<div class="pb-bar${!g&&r.dur-used(r)<0?' late':''}" style="border-top:3px solid ${hex(r.f)}">`;
 if(!g)h+=`<span class="clk" id="pb-left">${mmss(r.dur-used(r))}</span><span class="small"><span class="nm">${esc(F[r.f].n)} · </span><span id="pb-cnt">${answered}</span>/${it.length} bearbeitet${r.paused?' · pausiert':''}</span><span class="sp"></span><button class="btn ghost sm" data-pbp>${r.paused?'Weiter':'Pause'}</button><button class="btn sm" data-pbsub>${X.conf?'Wirklich abgeben?':'Abgeben'}</button>`;
 else h+=`<span class="small"><b>${esc(F[r.f].n)}</b> · Korrektur · ${ungraded?ungraded+' von '+openN+' offenen Antworten noch ohne Punkte':'alles bewertet'}</span><span class="sp"></span>${sample&&openN?`<button class="btn ghost sm" data-pbai${aiBusy?' disabled':''}>${aiBusy?'KI korrigiert …':'KI vorbewerten lassen'}</button>`:''}<button class="btn sm" data-pbfin>${X.conf2?(ungraded?'Rest mit 0 werten?':'Wirklich auswerten?'):'Auswerten'}</button>`;
 h+='</div>';
 h+='<div class="pb-nav">'+it.map((x,i)=>{const done=x.type==='open'?(x.ans||'').trim()||x.paper:x.sel.length;let c='';if(g&&x.p!=null)c=x.p>=x.pts*.99?'on':x.p>=x.pts*.5?'mid':'bad';else if(!g&&done)c='on';return `<a href="#" data-pbj="${i}" class="${c}">${i+1}</a>`}).join('')+'</div>';
 if(r.paused&&!g)h+='<div class="card"><p>Pausiert. Die Aufgaben sind ausgeblendet, damit die Pause ehrlich bleibt.</p><button class="btn" data-pbp>Weiterschreiben</button></div>';
 else it.forEach((x,i)=>{h+=`<div class="card pb-q" id="pbq${i}">${qhead(x,i,r)}<div class="qq">${x.q}</div>`;
  if(x.type!=='open')h+=opts(x,i,r);
  else if(!g)h+=`<textarea data-pa="${i}" placeholder="Antwort tippen, oder auf Papier lösen und hier nur Stichworte notieren">${esc(x.ans)}</textarea><label class="small muted" style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" data-pap="${i}"${x.paper?' checked':''}> auf Papier gelöst</label>`;
  else h+=(x.ans?`<div class="mine">${esc(x.ans)}</div>`:`<div class="small muted" style="margin-top:8px">${x.paper?'Auf Papier gelöst.':'Keine Antwort.'}</div>`);
  if(g)h+=`<div class="an"><h4>Musterlösung</h4>${x.a}</div>`+(x.type==='open'?grader(x,i):'');
  h+='</div>'});
 if(!g)h+=`<div class="row" style="margin:16px 0"><button class="btn" data-pbsub>${X.conf?'Wirklich abgeben?':'Abgeben'}</button><button class="btn ghost" data-pbx>Abbrechen (wird nicht gewertet)</button></div>`;
 return h}
function result(){const r=X.last,s=r.res,pc=s.pts/s.max*100,c=hex(r.f);
 const weak=r.items.map((x,i)=>({x,i})).filter(o=>o.x.p<o.x.pts*.5);
 let h=`<div class="card pb-res" style="border-top:3px solid ${c}"><div class="small muted">${esc(F[r.f].n)} · ${dstr(r.at)} · ${Math.round(s.used/60)} von ${Math.round(s.dur/60)} Minuten</div>
 <div class="row" style="gap:24px;margin:10px 0 6px;align-items:flex-end"><div><b class="big">${nf(s.pts)}</b> <span class="muted">/ ${nf(s.max)} Punkte</span></div><div><b class="big">${Math.round(pc)} %</b></div><div><b class="big">${note(pc)}</b> <span class="muted">Note</span></div></div>
 <p class="small muted" style="margin:0">Note nach üblicher Skala (50 % = 4,0, je 5 % eine Stufe). Die echte Skala legt ${esc((U.SUBJ.find(x=>x.k===r.f)||{}).prof||'der Prüfer')} fest.${s.used>s.dur?' Du hast '+Math.round((s.used-s.dur)/60)+' Minuten überzogen.':''}</p></div>`;
 h+='<div class="card"><h3 style="margin:0 0 8px">Nach Themen</h3>'+Object.entries(s.by).sort((a,b)=>a[1].p/a[1].m-b[1].p/b[1].m).map(([k,v])=>{const q=v.p/v.m*100;return `<div class="pb-blk"><span>${esc(k)}</span><div class="bar"><i style="width:${q}%;background:${c}"></i></div><b>${nf(v.p)}/${nf(v.m)} P.</b></div>`}).join('')+'</div>';
 h+=`<div class="card"><h3 style="margin:0 0 8px">Was jetzt?</h3><p class="small" style="margin:0 0 10px">${weak.length?`${weak.length} Aufgaben unter der Hälfte der Punkte. ${s.fe?s.fe+' davon stehen jetzt im Fehlerheft und kommen morgen wieder.':''} Schau dir zuerst das schwächste Thema oben an.`:'Keine Aufgabe unter der Hälfte. Stark! Nächster Versuch in ein paar Tagen, dann mit neuen Zahlen.'}</p>
 <div class="row"><a class="btn" href="#fehler">Zum Fehlerheft</a><a class="btn ghost" href="#probe">Neue Probeklausur</a>${U.askTutor&&weak.length?`<button class="btn ghost" data-pbt>Schwächstes Thema mit dem Tutor üben</button>`:''}</div></div>`;
 h+='<details class="card"><summary style="cursor:pointer;font-weight:600">Alle Aufgaben mit Lösung</summary>'+r.items.map((x,i)=>`<div class="pb-q" style="border-top:1px solid var(--line);padding-top:12px;margin-top:12px">${qhead(x,i,r)}<div class="qq">${x.q}</div>${x.type!=='open'?opts(x,i,r):x.ans?`<div class="mine">${esc(x.ans)}</div>`:''}<div class="an"><h4>Musterlösung</h4>${x.a}</div>${x.fb?`<div class="pb-fb"><b>${x.ki?'KI':'Hinweis'}:</b> ${esc(x.fb)}</div>`:''}</div>`).join('')+'</details>';
 return h}
let curArg='';
function render(arg){if(arg!==undefined)curArg=arg;
 const a=(location.hash.split('/')[1]||'');let h;
 if(a==='laufend'&&X.run)h=exam();else if(a==='ergebnis'&&X.last&&X.last.res)h=result();else h=overview();
 const y=window.scrollY,same=host.dataset.a===a;host.dataset.a=a;host.innerHTML=h;if(same&&a==='laufend')window.scrollTo(0,y);
 if(X.run&&X.run.phase==='run'&&a==='laufend'){if(!tick)tick=setInterval(timer,1000);timer()}else{clearInterval(tick);tick=null}}
U.renderProbe=render;U.onProbeSync=()=>{if(location.hash.startsWith('#probe')&&!(X.run&&location.hash==='#probe/laufend'))render()};

/* ---------- Bedienung ---------- */
let saveT=null;
const cnt=()=>{const r=X.run,el=document.getElementById('pb-cnt');if(r&&el)el.textContent=r.items.filter(x=>x.type==='open'?(x.ans||'').trim()||x.paper:x.sel.length).length};
host.addEventListener('input',e=>{const t=e.target,r=X.run;if(!r)return;
 if(t.dataset.pa!=null){r.items[+t.dataset.pa].ans=t.value;clearTimeout(saveT);saveT=setTimeout(()=>{save();const n=host.querySelector(`[data-pbj="${t.dataset.pa}"]`);if(n)n.classList.toggle('on',!!t.value.trim());cnt()},400)}
 if(t.dataset.pgi!=null){const x=r.items[+t.dataset.pgi],v=t.value===''?null:Math.min(x.pts,Math.max(0,r05(+t.value.replace(',','.'))));x.p=v;x.ki=0;save();
  host.querySelectorAll(`[data-pg="${t.dataset.pgi}"]`).forEach(b=>b.classList.toggle('on',+b.dataset.p===v))}});
host.addEventListener('change',e=>{const t=e.target,r=X.run;if(!r)return;
 if(t.dataset.pq!=null){const x=r.items[+t.dataset.pq],j=+t.dataset.po;if(x.type==='sc')x.sel=[j];else x.sel=t.checked?[...new Set([...x.sel,j])]:x.sel.filter(v=>v!==j);save();
  const n=host.querySelector(`[data-pbj="${t.dataset.pq}"]`);if(n)n.classList.toggle('on',x.sel.length>0);cnt()}
 if(t.dataset.pap!=null){r.items[+t.dataset.pap].paper=t.checked;save();cnt()}});
host.addEventListener('click',e=>{const b=e.target.closest('button,a[data-pbj]');if(!b)return;const r=X.run;
 if(b.dataset.pbs){start(b.dataset.pbs,b.dataset.v);return}
 if(b.dataset.pbj!=null){e.preventDefault();const q=document.getElementById('pbq'+b.dataset.pbj);if(q)q.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(b.hasAttribute('data-pbp')&&r){if(r.paused){r.paused=false;r.from=Date.now()}else{r.acc=used(r);r.paused=true}save();render();return}
 if(b.hasAttribute('data-pbsub')&&r){if(!X.conf){X.conf=1;render();setTimeout(()=>{if(X.conf){X.conf=0;if(X.run&&X.run.phase==='run')render()}},4000);return}X.conf=0;submit();return}
 if(b.hasAttribute('data-pbx')&&r){if(!X.conx){X.conx=1;b.textContent='Wirklich abbrechen? Nochmal tippen';setTimeout(()=>{X.conx=0},4000);return}X.conx=0;delete X.run;save();location.hash='#probe';render();return}
 if(b.hasAttribute('data-pbai')){aiGrade();return}
 if(b.dataset.pg!=null&&r){const x=r.items[+b.dataset.pg];x.p=+b.dataset.p;x.ki=0;save();render();return}
 if(b.hasAttribute('data-pbfin')&&r){if(!X.conf2){X.conf2=1;render();setTimeout(()=>{if(X.conf2){X.conf2=0;if(X.run)render()}},4000);return}X.conf2=0;finish();return}
 if(b.hasAttribute('data-pbt')&&X.last){const by=X.last.res.by,w=Object.entries(by).sort((a,b)=>a[1].p/a[1].m-b[1].p/b[1].m)[0];
  U.askTutor(`Ich habe in der Probeklausur ${F[X.last.f].n} beim Thema „${w[0]}“ nur ${nf(w[1].p)} von ${nf(w[1].m)} Punkten geholt. Erklär mir die wichtigsten Punkte dazu kurz und frag mich dann mit zwei Klausurfragen ab.`,X.last.f,'abfragen')}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)timer()});

/* Hinweise: Heute (Prüfung in 21 Tagen, seit 7 Tagen keine Probeklausur) und Prüfungen-Ansicht */
function hint(){const tS=U.todayS(),old=document.getElementById('pbh');
 const due=FK.map(f=>({f,n:U.diff(tS,sdate(f)),last:hist(f)[0]})).filter(o=>o.n>=2&&o.n<=21&&(!o.last||Date.now()-o.last.at>7*864e5)).sort((a,b)=>a.n-b.n)[0];
 if(!due||X.run){if(old)old.remove();return}
 const html=`<div style="flex:1"><b>Probeklausur ${esc(F[due.f].n)}</b><div class="small muted">Prüfung in ${due.n} Tagen${due.last?', letzter Versuch vor '+Math.round((Date.now()-due.last.at)/864e5)+' Tagen':', noch kein Versuch'}. ${F[due.f].min} Minuten am Stück einplanen.</div></div><a class="btn sm" href="#probe">Starten</a>`;
 if(old){old.innerHTML=html;return}const d=document.createElement('div');d.id='pbh';d.className='pb-hint';d.innerHTML=html;
 const ref=document.getElementById('dash')||document.querySelector('#v-heute .grid');if(ref&&ref.parentNode)ref.parentNode.insertBefore(d,ref)}
(U.onAll=U.onAll||[]).push(hint);
const ex=document.getElementById('exams');if(ex&&!document.getElementById('pb-ex')){const d=document.createElement('div');d.id='pb-ex';d.className='row';d.style.marginTop='16px';d.innerHTML='<a class="btn" href="#probe">Probeklausur schreiben</a><span class="small muted">PM, Informatik, Wirtschaftsrecht und Marketing im Altklausur-Format, Mathe im Klausurtrainer.</span>';ex.after(d)}
hint();
if(location.hash.startsWith('#probe'))render();
})();
