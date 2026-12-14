/* Statistik (Minuten je Fach und Woche gegen den Lernplan), Wochenbilanz, Erinnerungen
   (Tab-Titel, Desktop-App: Mitteilung, Taskleisten-Symbol, Icon), Vollbild und Home-Bildschirm-Hilfe.
   Braucht window.UNI aus index.html. Ansicht #statistik, Karte #wb oben auf „Heute“. */
(function(){
'use strict';
const U=window.UNI;if(!U)return;
const st=U.st,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const host=document.getElementById('v-statistik');
const T0='2026-12-15',T1='2027-02-18',START='2026-12-07';
const FS=U.SUBJ.map(s=>({k:s.k,n:{m:'Mathe 1',pm:'PM',inf:'Informatik',wr:'Wirtschaftsrecht',mk:'Marketing'}[s.k]||s.n,c:s.hex}));
const LSK='uniextra';let X={};try{X=JSON.parse(localStorage.getItem(LSK)||'{}')||{}}catch(e){}
const saveX=()=>{try{localStorage.setItem(LSK,JSON.stringify(X))}catch(e){}};

/* ---------- Stil ---------- */
const css=`
#v-statistik{padding-bottom:40px}
.sx-kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}
@media(max-width:760px){.sx-kpi{grid-template-columns:repeat(2,minmax(0,1fr))}}
.sx-kpi .card{padding:14px 16px;margin:0}
.sx-kpi b{display:block;font:700 26px/1.1 Inter,system-ui;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.sx-kpi span{font-size:13px;color:var(--mute)}
.sx-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mute);margin:2px 0 8px}
.sx-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.sx-leg .ref{width:16px;height:0;border-top:1.5px dashed var(--mute);border-radius:0;vertical-align:3px}
.sx-ch{position:relative;height:280px}
.sx-ch svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.sx-tip{position:absolute;pointer-events:none;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 24px -8px rgba(0,0,0,.25);padding:8px 10px;font-size:13px;min-width:170px;z-index:3;display:none}
.sx-tip div{display:flex;justify-content:space-between;gap:12px;font-variant-numeric:tabular-nums}
.sx-tip i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px}
.sx-tab{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
.sx-tab th,.sx-tab td{padding:8px 6px;border-top:1px solid var(--line);text-align:right}
.sx-tab th:first-child,.sx-tab td:first-child{text-align:left}
.sx-tab th{color:var(--mute);font-weight:600;border-top:0}
.sx-row{display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr) 7.5em;gap:10px;align-items:center;font-size:14px;padding:5px 0}
.sx-row .bar{height:8px;border-radius:9px;overflow:hidden;position:relative}.sx-row .bar i{display:block;height:100%;border-radius:9px}
.sx-row .bar u{position:absolute;top:-3px;bottom:-3px;width:0;border-left:1.5px dashed var(--mute)}
.sx-row b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.sx-n{display:flex;align-items:center;gap:8px;font-weight:600}.sx-n i{width:10px;height:10px;border-radius:3px;flex:none}
.sx-set{display:grid;gap:12px}
.sx-set .li2{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:14.5px}
.sx-set select{min-height:38px}
.sx-steps{margin:6px 0 0;padding-left:20px;font-size:14px}.sx-steps li{margin:3px 0}
#wb{margin-bottom:16px}
.wb .wb-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
#wb .wb-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px}
@media(max-width:760px){#wb .wb-g{grid-template-columns:1fr;gap:12px}}
.wb .wb-n{display:flex;flex-wrap:wrap;gap:8px 18px;margin:6px 0 4px}
.wb .wb-n div{font-size:13px;color:var(--mute)}.wb .wb-n b{display:block;font:700 22px/1.1 Inter,system-ui;color:var(--ink);font-variant-numeric:tabular-nums}
.wb .wb-x{border:0;background:none;color:var(--mute);font-size:22px;line-height:1;min-width:36px;min-height:36px;border-radius:8px}
.wb .wb-x:hover{background:var(--soft)}
@media(max-width:1320px){.appbar .sync{display:none}}
`;
const se=document.createElement('style');se.textContent=css;document.head.appendChild(se);

/* ---------- Rechnen ---------- */
const monday=s=>{const d=U.pd(s);return U.add(s,-((d.getDay()+6)%7))};
const kw=s=>{const d=U.pd(s);const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/864e5+1)/7)};
const dm=s=>{const d=U.pd(s);return d.getDate()+'.'+(d.getMonth()+1)+'.'};
// Soll eines Tages je Fach: Tagesziel aus dem Lernplan, aufgeteilt nach den Fächern der Aufgaben
function sollDay(d){const p=U.plan(d),g=p.goal||0,o={};if(!g)return o;
 const it=p.it.filter(x=>x.s),n=it.length;if(!n){o.m=g;return o}
 it.forEach(x=>{o[x.s]=(o[x.s]||0)+g/n});return o}
function istDay(d){const l=st.log[d]||{},o={};FS.forEach(f=>{const v=+l[f.k]||0;if(v>0)o[f.k]=v});return o}
function week(mo){const w={mo,ist:{},soll:{},ti:0,ts:0,days:0,cards:0,ok:0,tasks:0,tasksDone:0};
 for(let i=0;i<7;i++){const d=U.add(mo,i),a=istDay(d),b=sollDay(d);let m=0;
  Object.entries(a).forEach(([k,v])=>{w.ist[k]=(w.ist[k]||0)+v;w.ti+=v;m+=v});Object.entries(b).forEach(([k,v])=>{w.soll[k]=(w.soll[k]||0)+v;w.ts+=v});
  if(m>0)w.days++;const cl=st.cardlog[d];if(cl){w.cards+=cl.n||0;w.ok+=cl.ok||0}
  const it=U.plan(d).it;w.tasks+=it.length;w.tasksDone+=it.filter(x=>st.checks[d+'_'+x.id]).length}
 return w}
function weeks(){const out=[];const last=monday(T1>U.todayS()?T1:U.todayS());for(let mo=monday(START);mo<=last;mo=U.add(mo,7))out.push(week(mo));return out}
const fmtMin=m=>{m=Math.round(m);if(m<60)return m+' Min.';const h=Math.floor(m/60),r=m%60;return h+' Std.'+(r?' '+r+' Min.':'')};
const fmtH=m=>(Math.round(m/6)/10).toString().replace('.',',')+' Std.';
function streak(){let s=0,x=U.todayS();if(!(U.mins(x)>0))x=U.add(x,-1);while(U.mins(x)>0){s++;x=U.add(x,-1)}return s}

/* ---------- Diagramm ---------- */
let W=[],ro=null;
function drawChart(){const box=host&&host.querySelector('.sx-ch');if(!box)return;const svg=box.querySelector('svg'),W0=box.clientWidth,H=box.clientHeight;if(!W0)return;
 const padL=40,padR=8,padT=14,padB=26,iw=W0-padL-padR,ih=H-padT-padB;
 const max=Math.max(60,...W.map(w=>Math.max(w.ti,w.ts)));const step=max>1200?300:max>600?120:60;const top=Math.ceil(max*1.08/step)*step;
 const y=v=>padT+ih-ih*v/top,bw=iw/W.length,cw=Math.min(24,bw*.6),t=U.todayS(),cur=monday(t);
 const surf=getComputedStyle(document.body).getPropertyValue('--card').trim()||'#fff';
 let o='';
 for(let v=0;v<=top;v+=step){o+=`<line x1="${padL}" x2="${W0-padR}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${padL-6}" y="${y(v)+4}" font-size="11" fill="var(--mute)" text-anchor="end">${v>=60&&v%60===0?(v/60)+' h':v}</text>`}
 W.forEach((w,i)=>{const cx=padL+bw*i+bw/2,x0=cx-cw/2;let acc=0;const segs=FS.filter(f=>w.ist[f.k]>0);
  segs.forEach((f,j)=>{const v=w.ist[f.k],y1=y(acc+v),y0=y(acc);const h=Math.max(0,y0-y1-(j?2:0));const topSeg=j===segs.length-1;
   o+=topSeg&&h>4?`<path d="M${x0} ${y0-(j?2:0)}V${y1+4}q0 -4 4 -4h${cw-8}q4 0 4 4V${y0-(j?2:0)}z" fill="${f.c}"/>`:`<rect x="${x0}" y="${y1}" width="${cw}" height="${h}" fill="${f.c}"/>`;acc+=v});
  if(w.ts>0){const ys=y(w.ts);o+=`<line x1="${cx-bw*.42}" x2="${cx+bw*.42}" y1="${ys}" y2="${ys}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="6 4"/>`}
  const lab=(w.mo===cur?'diese ':'')+(bw<46?'KW'+kw(w.mo):'KW '+kw(w.mo));
  if(bw>=30||i%2===0||w.mo===cur)o+=`<text x="${cx}" y="${H-8}" font-size="11" text-anchor="middle" fill="${w.mo===cur?'var(--ink)':'var(--mute)'}" font-weight="${w.mo===cur?700:400}">${w.mo===cur&&bw>=60?'diese Woche':'KW '+kw(w.mo)}</text>`;
  o+=`<rect x="${padL+bw*i}" y="${padT}" width="${bw}" height="${ih}" fill="transparent" data-wi="${i}"/>`});
 svg.setAttribute('viewBox',`0 0 ${W0} ${H}`);svg.innerHTML=o;
 const tip=box.querySelector('.sx-tip');
 const show=(i,ev)=>{const w=W[i];if(!w){tip.style.display='none';return}
  tip.innerHTML=`<b>KW ${kw(w.mo)} · ${dm(w.mo)}–${dm(U.add(w.mo,6))}</b>`+FS.filter(f=>w.ist[f.k]||w.soll[f.k]).map(f=>`<div><span><i style="background:${f.c}"></i>${esc(f.n)}</span><span>${Math.round(w.ist[f.k]||0)} / ${Math.round(w.soll[f.k]||0)}</span></div>`).join('')+`<div style="border-top:1px solid var(--line);margin-top:4px;padding-top:4px"><span>Gesamt (Ist / Plan)</span><b>${Math.round(w.ti)} / ${Math.round(w.ts)}</b></div>`;
  tip.style.display='block';const r=box.getBoundingClientRect();let lx=padL+bw*i+bw/2+12;if(lx+190>W0)lx=padL+bw*i+bw/2-200;tip.style.left=Math.max(0,lx)+'px';tip.style.top='8px'};
 svg.onpointermove=e=>{const r=e.target.closest('[data-wi]');show(r?+r.dataset.wi:-1,e)};svg.onpointerleave=()=>tip.style.display='none'}

/* ---------- Ansicht Statistik ---------- */
function renderStats(){if(!host)return;W=weeks();const t=U.todayS(),cur=W.find(w=>w.mo===monday(t))||week(monday(t)),prev=week(U.add(monday(t),-7));
 const total=Object.values(st.log).reduce((a,l)=>a+Object.values(l||{}).reduce((x,y)=>x+(+y||0),0),0);
 const lernTage=Object.values(st.log).filter(l=>Object.values(l||{}).some(v=>+v>0)).length;
 // Soll bis heute (laufende Woche anteilig)
 let sollBis=0;for(let i=0;i<7;i++){const d=U.add(cur.mo,i);if(d<=t)Object.values(sollDay(d)).forEach(v=>sollBis+=v)}
 const pct=sollBis?Math.round(cur.ti/sollBis*100):null;
 const tot={};Object.values(st.log).forEach(l=>Object.entries(l||{}).forEach(([k,v])=>tot[k]=(tot[k]||0)+(+v||0)));
 const sollTot={};for(let d=T0;d<=t&&d<=T1;d=U.add(d,1))Object.entries(sollDay(d)).forEach(([k,v])=>sollTot[k]=(sollTot[k]||0)+v);
 const mx=Math.max(1,...FS.map(f=>Math.max(cur.ist[f.k]||0,cur.soll[f.k]||0)));
 host.innerHTML=`<div class="khead"><h2 style="margin:0">Statistik</h2><span class="small muted">Lernzeit aus dem Timer, Plan aus dem Lernplan</span></div>
 <div class="sx-kpi">
  <div class="card"><b>${fmtMin(cur.ti)}</b><span>diese Woche${sollBis?`, ${pct} % vom Plan bis heute`:''}</span></div>
  <div class="card"><b>${fmtH(total)}</b><span>gelernt seit Start, an ${lernTage} ${lernTage===1?'Tag':'Tagen'}</span></div>
  <div class="card"><b>${streak()} ${streak()===1?'Tag':'Tage'}</b><span>Serie ohne Lücke</span></div>
  <div class="card"><b>${lernTage?fmtMin(total/lernTage):'–'}</b><span>im Schnitt pro Lerntag</span></div>
 </div>
 <div class="card"><h2>${cur.ts&&cur.ti>=cur.ts?'Wochenziel geschafft':'Minuten je Woche und Fach'}</h2>
  <div class="sx-leg">${FS.map(f=>`<span><i style="background:${f.c}"></i>${esc(f.n)}</span>`).join('')}<span><i class="ref"></i>Plan (Tagesziele der Woche)</span></div>
  <div class="sx-ch"><svg role="img" aria-label="Gestapelte Säulen: Lernminuten je Woche nach Fach, gestrichelt das Wochenziel aus dem Lernplan"></svg><div class="sx-tip"></div></div>
  <details class="why"><summary>Als Tabelle</summary><div style="overflow-x:auto"><table class="sx-tab"><tr><th>Woche</th>${FS.map(f=>`<th>${esc(f.n)}</th>`).join('')}<th>Ist</th><th>Plan</th></tr>${W.filter(w=>w.mo<=monday(t)).map(w=>`<tr><td>KW ${kw(w.mo)} (${dm(w.mo)})</td>${FS.map(f=>`<td>${Math.round(w.ist[f.k]||0)}</td>`).join('')}<td><b>${Math.round(w.ti)}</b></td><td>${Math.round(w.ts)}</td></tr>`).join('')}</table></div><p class="small muted">Alle Angaben in Minuten.</p></details>
 </div>
 <div class="grid" style="margin-top:16px"><div>
  <div class="card"><h2>Diese Woche je Fach</h2>${FS.map(f=>{const a=cur.ist[f.k]||0,b=cur.soll[f.k]||0;return `<div class="sx-row"><span class="sx-n"><i style="background:${f.c}"></i>${esc(f.n)}</span><span class="bar" style="background:var(--soft)"><i style="width:${a/mx*100}%;background:${f.c}"></i>${b?`<u style="left:${Math.min(100,b/mx*100)}%"></u>`:''}</span><b>${Math.round(a)} / ${Math.round(b)}</b></div>`}).join('')}
   <p class="small muted" style="margin:8px 0 0">Ist / Plan in Minuten. Gestrichelt: Plan der ganzen Woche. Der Plan teilt jedes Tagesziel auf die Fächer der Tagesaufgaben auf, er ist also eine Schätzung.</p></div>
  <div class="card"><h2>Seit Start je Fach</h2>${FS.map(f=>{const a=tot[f.k]||0,b=sollTot[f.k]||0,m=Math.max(1,...FS.map(g=>Math.max(tot[g.k]||0,sollTot[g.k]||0)));return `<div class="sx-row"><span class="sx-n"><i style="background:${f.c}"></i>${esc(f.n)}</span><span class="bar" style="background:var(--soft)"><i style="width:${a/m*100}%;background:${f.c}"></i>${b?`<u style="left:${Math.min(100,b/m*100)}%"></u>`:''}</span><b>${fmtH(a)}</b></div>`}).join('')}
   <p class="small muted" style="margin:8px 0 0">Gestrichelt: was der Lernplan bis heute vorsieht.</p></div>
 </div><div>
  ${prev.mo>=START?wbHTML(prev,true):''}
  ${setHTML()}
 </div></div>`;
 if(ro)ro.disconnect();ro=new ResizeObserver(drawChart);ro.observe(host.querySelector('.sx-ch'));drawChart();bindSet()}
U.renderStats=renderStats;

/* ---------- Wochenbilanz ---------- */
function verdict(w){if(!w.ts)return 'Keine Planwoche.';const r=w.ti/w.ts;
 if(r>=1)return 'Plan geschafft. Genau so weiter, und denk an die Pausen.';
 if(r>=.75)return 'Fast im Plan. Ein Puffer-Sonntag holt den Rest.';
 if(r>=.4)return 'Etwa die Hälfte. Lieber jeden Tag kurz als selten lang: starte diese Woche mit 30 Minuten am Stück.';
 return w.ti>0?'Deutlich unter Plan. Kein Grund zur Panik: such dir einen festen Lern-Slot pro Tag und fang klein an.':'Keine Lernzeit erfasst. Hast du den Timer vergessen? Mit „+15“ unter dem Timer kannst du nachtragen.'}
function wbHTML(w,inStats){const nx=U.plan(U.add(w.mo,7));const best=[0,1,2,3,4,5,6].map(i=>[U.add(w.mo,i),U.mins(U.add(w.mo,i))]).sort((a,b)=>b[1]-a[1])[0];
 const fk=Object.values(st.fehler||{}).filter(o=>o&&o.done&&o.doneAt&&o.doneAt>=+U.pd(w.mo)&&o.doneAt<+U.pd(U.add(w.mo,7))).length;
 const pk=Object.values(st.probe||{}).filter(o=>o&&o.at>=+U.pd(w.mo)&&o.at<+U.pd(U.add(w.mo,7)));
 return `<div class="card wb"${inStats?'':' id="wb"'}><div class="wb-h"><h2 style="margin:0">Wochenbilanz KW ${kw(w.mo)}</h2>${inStats?`<span class="small muted">${dm(w.mo)}–${dm(U.add(w.mo,6))}</span>`:`<button class="wb-x" data-wbx aria-label="Wochenbilanz ausblenden" title="Ausblenden">×</button>`}</div>
 <div class="wb-n"><div><b>${fmtMin(w.ti)}</b>von ${fmtMin(w.ts)} Plan</div><div><b>${w.days}</b>Lerntage</div><div><b>${w.cards}</b>Karten${w.cards?`, ${Math.round(w.ok/w.cards*100)} % gewusst`:''}</div><div><b>${w.tasks?Math.round(w.tasksDone/w.tasks*100)+' %':'–'}</b>Tagesaufgaben</div>${fk?`<div><b>${fk}</b>Fehler geknackt</div>`:''}${pk.length?`<div><b>${pk.length}</b>Probeklausur${pk.length>1?'en':''}</div>`:''}</div>
 <p style="margin:8px 0 4px">${esc(verdict(w))}${best&&best[1]>0?` Stärkster Tag: ${esc(U.fmt(best[0]))} (${fmtMin(best[1])}).`:''}</p>
 ${nx&&nx.ph?`<p class="small muted" style="margin:0">Diese Woche: ${esc(nx.ph)}${nx.title?' · '+esc(nx.title):''}.</p>`:''}
 ${inStats?'':'<a href="#statistik" class="small" style="display:inline-block;margin-top:8px">Ganze Statistik →</a>'}</div>`}
function renderWB(){const old=document.getElementById('wb');const t=U.todayS(),mo=monday(t),d=(U.pd(t).getDay()+6)%7;
 const show=d<=2&&X.wbHide!==mo&&mo>START;// Mo bis Mi der neuen Woche
 if(!show){old&&old.remove();return}
 const w=week(U.add(mo,-7));if(!w.ts&&!w.ti){old&&old.remove();return}
 const tmp=document.createElement('div');tmp.innerHTML=wbHTML(w,false);const nu=tmp.firstElementChild;
 if(old)old.replaceWith(nu);else{const dash=document.getElementById('dash');dash&&dash.parentNode.insertBefore(nu,dash)}
 nu.querySelector('[data-wbx]').onclick=()=>{X.wbHide=mo;saveX();nu.remove()}}

/* ---------- Einstellungen: Erinnerungen, Vollbild, Handy ---------- */
let DK=null,perm={};
function rem(){return {on:false,time:'18:00',tray:false,...(st.set.rem||{})}}
function setRem(p){st.set={...st.set,rem:{...rem(),...p}};U.write('settings/main',st.set)}
function setHTML(){const r=rem(),hasN=!!(DK&&DK.notification),hasT=!!(DK&&DK.tray);
 const times=['07:00','08:00','12:00','16:00','17:00','18:00','19:00','20:00','21:00'];
 return `<div class="card sx-set" id="sxset"><h2 style="margin:0">Erinnerungen und App</h2>
 ${hasN?`<label class="li2"><input type="checkbox" class="chk" id="rOn"${r.on&&perm.notifications==='granted'?' checked':''}> Täglich erinnern um <select id="rTime">${times.map(x=>`<option${x===r.time?' selected':''}>${x}</option>`).join('')}</select> Uhr, wenn Karten, Fehler oder das Tagesziel offen sind</label>
  ${hasT?`<label class="li2"><input type="checkbox" class="chk" id="rTray"${r.tray&&perm['menu-bar']==='granted'?' checked':''}> Symbol in der Taskleiste mit „heute fällig“ und Schnellmenü</label>`:''}
  ${perm.notifications==='denied'||perm['menu-bar']==='denied'?'<button class="btn ghost sm" id="rManage">Berechtigungen der App ändern</button>':''}
  <p class="small muted" style="margin:0">Mitteilungen kommen, solange die Desktop-App läuft (auch minimiert). Montags gibt es zusätzlich die Wochenbilanz.</p>`
 :`<p class="small" style="margin:0"><b>Mitteilungen</b> gibt es in der Desktop-App: in der Claude-Desktop-App auf „Als App installieren“ (oben rechts) tippen, dann die App öffnen und hier einschalten. Im Browser und auf dem Handy darf eine eingebettete Seite keine Mitteilungen schicken. Dafür zeigt der Browser-Tab die Zahl der fälligen Wiederholungen, und oben auf „Heute“ steht, was dran ist.</p>`}
 <details class="why"><summary>Auf dem Handy wie eine App</summary>
  <p><b>Echte Handy-App ohne Claude:</b> emderbeast.github.io/uni-app in Safari öffnen, Teilen → „Zum Home-Bildschirm“. Lernstand mit dem Knopf ⇄ oben abgleichen.</p>
  <p>Eine echte installierbare Web-App (PWA) geht hier nicht: Die Uni-App läuft in einem geschützten Rahmen von claude.ai, der Service Worker und App-Manifeste nicht zulässt. So kommt sie trotzdem mit einem Tipp auf den Home-Bildschirm:</p>
  <ol class="sx-steps"><li><b>iPhone/iPad (Safari):</b> diesen Link öffnen, unten auf Teilen, dann „Zum Home-Bildschirm“.</li><li><b>Android (Chrome):</b> Link öffnen, Menü ⋮, dann „Zum Startbildschirm hinzufügen“.</li><li><b>Windows-PC:</b> In der Claude-Desktop-App „Als App installieren“: eigenes Fenster, Icon, Mitteilungen.</li></ol>
  <p class="small muted">Link der App: claude.ai/artifact/2Gidz7Q1qq3FEQ8SimCL8M <button class="btn ghost sm" id="rCopy" type="button">Kopieren</button></p></details>
 ${document.fullscreenEnabled?`<div><button class="btn ghost sm" id="rFs" type="button">${document.fullscreenElement?'Vollbild beenden':'Vollbild'}</button> <span class="small muted">blendet die Browserleisten aus, gut zum Lernen ohne Ablenkung</span></div>`:''}
 </div>`}
function bindSet(){const g=id=>document.getElementById(id);
 const on=g('rOn'),tm=g('rTime'),tr=g('rTray'),mg=g('rManage'),cp=g('rCopy'),fs=g('rFs');
 if(on)on.onchange=async()=>{if(on.checked){try{perm=await DK.permissions.request(['notifications'])}catch(e){}if(perm.notifications!=='granted'){on.checked=false;U.toast('Mitteilungen wurden nicht erlaubt');renderStats();return}
   setRem({on:true});try{await DK.notification.show({body:'Erinnerungen sind an. Ich melde mich täglich um '+rem().time+' Uhr, wenn etwas offen ist.'})}catch(e){}}else setRem({on:false})};
 if(tm)tm.onchange=()=>{setRem({time:tm.value,last:null});U.toast('Erinnerung um '+tm.value+' Uhr')};
 if(tr)tr.onchange=async()=>{if(tr.checked){try{perm=await DK.permissions.request(['menu-bar'])}catch(e){}if(perm['menu-bar']!=='granted'){tr.checked=false;U.toast('Taskleisten-Symbol wurde nicht erlaubt');return}setRem({tray:true});tray()}else{setRem({tray:false});try{DK.tray.remove()}catch(e){}}};
 if(mg)mg.onclick=()=>DK.permissions.manage().then(async()=>{perm=await DK.permissions.state();renderStats()}).catch(()=>{});
 if(cp)cp.onclick=()=>{navigator.clipboard.writeText('https://claude.ai/artifact/2Gidz7Q1qq3FEQ8SimCL8M').then(()=>U.toast('Link kopiert'),()=>U.toast('Kopieren nicht erlaubt, bitte von Hand markieren'))};
 if(fs)fs.onclick=fsToggle}
function fsToggle(){if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
 document.documentElement.requestFullscreen().catch(()=>U.toast('Vollbild ist in diesem Rahmen nicht erlaubt. In der Desktop-App oder über den direkten Link geht es.'))}
addEventListener('fullscreenchange',()=>{const b=document.getElementById('rFs');if(b)b.textContent=document.fullscreenElement?'Vollbild beenden':'Vollbild'});

/* ---------- Was ist heute offen? ---------- */
function openToday(){const t=U.todayS();const kc=U.kCounts?U.kCounts('alle'):null,k=kc?kc.l+kc.r+kc.n:0,f=U.fehlerDue?U.fehlerDue():0;
 const bl=Object.values(st.blatt||{}).filter(o=>o&&o.due&&o.due<=t).length,g=U.plan(t).goal||0,m=U.mins(t);
 return {k,f,bl,g,m,rest:Math.max(0,g-m),n:k+f}}
function remText(o){const p=[];if(o.k)p.push(o.k+' Karteikarten');if(o.f)p.push(o.f+' Fehler');if(o.bl)p.push(o.bl+' Blatt-Wiederholungen');
 let s=p.length?'Heute fällig: '+p.join(', ')+'.':'';if(o.rest>0)s+=(s?' ':'')+'Bis zum Tagesziel fehlen noch '+o.rest+' Min.';return s}
let baseTitle=document.title;
function badge(){const o=openToday();document.title=(o.n?'('+o.n+') ':'')+baseTitle;
 if(DK&&DK.app&&DK.app.dock)DK.app.dock.setBadge(o.n?String(o.n):'').catch(()=>{});
 if(DK&&DK.tray&&rem().tray&&perm['menu-bar']==='granted')tray(o)}
function tray(o){o=o||openToday();if(!DK||!DK.tray)return;
 DK.tray.set({icon:ICON32||undefined,iconIsTemplate:false,title:o.n?String(o.n):'',toolTip:(remText(o)||'Für heute ist alles erledigt.').slice(0,100),
  menu:[{label:'Heute öffnen',click:()=>{DK.window.show();location.hash='#heute'}},{label:'Karteikarten ('+o.k+' fällig)',click:()=>{DK.window.show();location.hash='#karten'}},{label:'Fehlerheft ('+o.f+' dran)',click:()=>{DK.window.show();location.hash='#fehler'}},{type:'separator'},{label:'Statistik',click:()=>{DK.window.show();location.hash='#statistik'}}]}).catch(()=>{})}
function tickRem(){const r=rem();if(!DK||!DK.notification||!r.on||perm.notifications!=='granted')return;
 const now=new Date(),t=U.todayS(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 if(hm>=r.time&&X.remDay!==t){const o=openToday();X.remDay=t;saveX();const s=remText(o);if(s)DK.notification.show({body:s.slice(0,300)}).catch(()=>{})}
 const mo=monday(t);if(now.getDay()===1&&now.getHours()>=8&&X.wbNote!==mo){X.wbNote=mo;saveX();const w=week(U.add(mo,-7));if(w.ts||w.ti)DK.notification.show({body:('Wochenbilanz KW '+kw(w.mo)+': '+fmtMin(w.ti)+' von '+fmtMin(w.ts)+' Plan, '+w.cards+' Karten. '+verdict(w)).slice(0,300)}).catch(()=>{})}}

/* ---------- Icon der Desktop-App ---------- */
let ICON32=null;
function drawIcon(n){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),r=n*.22;
 x.fillStyle='#18181b';x.beginPath();x.moveTo(r,0);x.arcTo(n,0,n,n,r);x.arcTo(n,n,0,n,r);x.arcTo(0,n,0,0,r);x.arcTo(0,0,n,0,r);x.fill();
 x.fillStyle='#fafafa';x.font=`800 ${Math.round(n*.56)}px Inter,system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('E',n*.5,n*.47);
 const cols=FS.map(f=>f.c),w=n*.11,g=n*.035,tot=cols.length*w+(cols.length-1)*g;cols.forEach((col,i)=>{x.fillStyle=col;x.beginPath();x.arc(n/2-tot/2+w/2+i*(w+g),n*.82,w/2,0,7);x.fill()});
 return c.toDataURL('image/png')}
(async()=>{try{if(!window.claude||!claude.use)return;const dk=await claude.use('desktop');if(!dk||!dk.app)return;DK=dk;
 try{await document.fonts.load('800 64px Inter')}catch(e){}
 dk.app.dock.setIcon(drawIcon(256)).catch(()=>{});ICON32=drawIcon(32);
 try{perm=await dk.permissions.state()}catch(e){perm={}}
 badge();tickRem();setInterval(tickRem,60000);
 if(host&&host.classList.contains('on'))renderStats()}catch(e){}})();

/* ---------- Einbinden ---------- */
(U.onAll=U.onAll||[]).push(()=>{badge();renderWB();if(host&&host.classList.contains('on'))renderStats()});
setInterval(badge,5*60000);
renderWB();badge();
if(location.hash.startsWith('#statistik'))renderStats();
})();
