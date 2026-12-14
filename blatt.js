/* Übungsblatt: Aufgaben wie auf Papier, darunter Schreibfläche (Apple Pencil, Finger, Maus),
   Musterlösung aufdecken und vergleichen, Selbstbewertung -> Wiederholung in Abständen + Schwachstellen.
   Braucht window.UNI (index.html), window.MGEN (mathe-gen.js), window.BLATT_AUFGABEN (blatt-aufgaben.js). */
(function(){
'use strict';
const U=window.UNI;if(!U)return;
const host=document.getElementById('v-blatt');if(!host)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M=window.MGEN||null,X=window.BLATT_AUFGABEN||[];
const F=[['m','Mathe 1','#3b74e0'],['pm','PM','#e07a2e'],['inf','Informatik','#8a5ad8'],['wr','Wirtschaftsrecht','#cf3553'],['mk','Marketing','#14a08a']];
const FN=Object.fromEntries(F.map(x=>[x[0],x]));
const SUBP=k=>{const s=U.SUBJ.find(x=>x.k===k);return s&&s.pages&&s.pages[0]?s.pages[0][1]:null};
// Ab wann der Lernplan ein Mathe-Thema erreicht (für die Mischung)
const MREACH={fkt:'2026-12-15',kz:'2026-12-15',vek:'2026-12-22',gw:'2026-12-22',abl:'2026-12-29',int:'2027-01-05',la:'2027-01-12'};

/* ---------- Stil ---------- */
const css=`
#v-blatt{padding-bottom:40px;--paper:#fdfcf7;--pink:#e7b9b9;--grid:#c9dbef}
.bl-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}.bl-head h2{margin:0;flex:1}
.bl-cfg{display:grid;gap:12px}
.bl-cfg .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.bl-cfg label.lb{font-size:13px;font-weight:600;color:var(--mute);min-width:64px}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:9px;overflow:hidden;background:var(--card);flex-wrap:wrap}
.seg button{border:0;background:none;padding:7px 12px;font-size:14px;font-weight:600;min-height:36px;color:var(--ink)}
.seg button+button{border-left:1px solid var(--line)}
.seg button[aria-pressed=true]{background:var(--board);color:var(--on,#fff)}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chips button{white-space:nowrap;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:5px 11px;font-size:13.5px;min-height:34px;color:var(--ink)}
.chips button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.chips button i{font-style:normal;opacity:.7;font-size:12px;margin-left:4px}
.why{margin-top:10px;font-size:14px;color:var(--mute)}
.why summary{cursor:pointer;font-weight:600;color:var(--ink);font-size:13.5px;list-style:none;display:inline-flex;align-items:center;gap:6px}
.why summary::-webkit-details-marker{display:none}
.why summary::before{content:"?";display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:var(--soft,#eee);font-size:12px}
.why[open] summary{margin-bottom:6px}.why p{margin:4px 0}.why ul{margin:4px 0;padding-left:18px}
.bl-stats{display:grid;gap:6px;margin-top:8px}
.bl-stats .tb{display:grid;grid-template-columns:minmax(0,1fr) 90px 44px;gap:8px;align-items:center;font-size:13.5px}
.bl-stats .tb .bar{height:7px;border-radius:9px;overflow:hidden}.bl-stats .tb .bar i{display:block;height:100%}
/* Blatt */
.sheet{background:var(--paper);color:#1d232a;border-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.08),0 12px 32px -14px rgba(0,0,0,.35);padding:22px 0 10px;margin:14px auto 0;max-width:980px;color-scheme:light;position:relative}
.sheet a{color:#1d4ed8}
.sh-top{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 14px;padding:0 26px 12px;border-bottom:2px solid #1d232a;margin:0 0 6px;font-size:13.5px}
.sh-top b{font-size:17px;font-family:Lexend,Inter,system-ui,sans-serif}
.sh-top .ln{border-bottom:1px solid #9aa3ad;min-width:120px;display:inline-block}
.sh-timer{position:sticky;top:calc(var(--abh,58px) + 6px);z-index:3;margin:0 auto;width:max-content;max-width:calc(100% - 24px);background:#111;color:#fff;border-radius:999px;padding:6px 14px;font:600 14px/1.2 Inter,system-ui;display:flex;gap:10px;align-items:center}
.sh-timer.low{background:#b91c1c}
.tk{padding:14px 26px 18px;border-bottom:1px dashed #c8c3b4}
.tk:last-child{border-bottom:0}
.tq{position:sticky;top:var(--abh,58px);z-index:2;background:var(--paper);padding:8px 0 8px;margin:0 0 6px;max-height:38vh;overflow:auto;overscroll-behavior:contain;border-bottom:1px solid transparent}
.tq.stuck{border-bottom-color:#ddd6c4;box-shadow:0 8px 10px -10px rgba(0,0,0,.25)}
.tq.mini .tqb{display:none}
.tqh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.tqh .no{font:700 16px Lexend,Inter,system-ui;}
.tqh .tp{font-size:12.5px;color:#5e6670}.tqh .pts{margin-left:auto;font-size:12.5px;color:#5e6670;white-space:nowrap}
.tqh .mini{border:1px solid #d8d2c2;background:#fff;border-radius:7px;font-size:12px;padding:2px 8px;color:#333;min-height:28px}
.tqb{font-size:16px;line-height:1.55;overflow-wrap:anywhere}
.tqb p{margin:6px 0}.tqb .katex-display{overflow-x:auto;overflow-y:hidden;padding:2px 0;margin:6px 0}
.tqb table{border-collapse:collapse;max-width:100%;display:block;overflow-x:auto}.tqb td,.tqb th{border:1px solid #cfc8b6;padding:3px 8px}
.tqb pre,.tqb .out,.tqb .calc{white-space:pre-wrap;overflow-x:auto;font:13.5px/1.45 ui-monospace,Menlo,Consolas,monospace;background:#f3f0e6;border-radius:6px;padding:8px}
.tqb img,.tqb svg{max-width:100%;height:auto}
.pf{display:inline-block;min-width:70px;border-bottom:1.5px solid #333;margin:0 4px;height:1.3em;vertical-align:-3px}
.pf.sel{border:0;min-width:0;height:auto;font-size:14px;color:#444}
.pmc{list-style:none;padding:0;margin:6px 0;display:grid;gap:4px}
.pmc li{display:flex;gap:8px;align-items:flex-start}.pmc li::before{content:"";flex:none;width:15px;height:15px;border:1.5px solid #333;border-radius:3px;margin-top:4px}
.pmc li.ok::before{background:#16a34a;border-color:#16a34a}
.pyn{border-collapse:collapse;margin:6px 0}.pyn td,.pyn th{border:1px solid #cfc8b6;padding:3px 10px;font-size:14px}
.ptiles{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.ptiles span{border:1px solid #b9b19c;border-radius:6px;padding:2px 8px;background:#fff}
.hint{margin:6px 0 0;font-size:14.5px;background:#fff7d6;border:1px solid #f1df9a;border-radius:8px;padding:8px 10px}
/* Schreibfläche */
.work{display:block}
.padw{position:relative;border-radius:4px;overflow:hidden;background-color:#fff;touch-action:pan-y pinch-zoom;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.padw.kar{background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:var(--g) var(--g);background-position:-1px -1px}
.padw.lin{background-image:linear-gradient(90deg,transparent calc(var(--g)*2.4),var(--pink) calc(var(--g)*2.4),var(--pink) calc(var(--g)*2.4 + 1.5px),transparent calc(var(--g)*2.4 + 1.5px)),linear-gradient(transparent calc(var(--g)*1.6 - 1px),#b7c9dd calc(var(--g)*1.6 - 1px));background-size:100% 100%,100% calc(var(--g)*1.6)}
.padw canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.padw.finger,.padw.finger canvas{touch-action:none}
.padw .ph{position:absolute;left:14px;top:10px;font-size:13px;color:#98a2ad;pointer-events:none}
.padf{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center}
.padf .sp{flex:1}
.b2{border:1px solid #d6cfbd;background:#fff;color:#222;border-radius:8px;min-height:36px;padding:4px 12px;font-size:14px;font-weight:600}
.b2.pri{background:#18181b;color:#fff;border-color:#18181b}
.b2:disabled{opacity:.45}
.cmp{display:none;margin:10px 0 6px}
.tk.rev .cmp{display:flex}
.sol{display:none;background:#f0f7f1;border:1px solid #b7dcc0;border-radius:8px;padding:10px 14px;font-size:15.5px;line-height:1.55;overflow-wrap:anywhere}
.sol h4{margin:0 0 4px;font:700 13px Inter,system-ui;text-transform:uppercase;letter-spacing:.04em;color:#166534}
.sol p{margin:6px 0}.sol .katex-display{overflow-x:auto;overflow-y:hidden}
.sol table{border-collapse:collapse;display:block;overflow-x:auto;max-width:100%}.sol td,.sol th{border:1px solid #b7dcc0;padding:3px 8px}
.sol pre,.sol .out,.sol .calc{white-space:pre-wrap;overflow-x:auto;font:13.5px/1.45 ui-monospace,Menlo,Consolas,monospace;background:#e3f1e6;border-radius:6px;padding:8px}
.tk.rev .sol{display:block}
.tk.rev[data-cmp=mine] .sol{display:none}
.tk.rev[data-cmp=sol] .padwrap{display:none}
.tk.rev[data-cmp=both] .tq{position:static;max-height:none}
.tk.rev[data-cmp=both] .sol{position:sticky;top:calc(var(--abh,58px) + 4px);z-index:2;max-height:46vh;overflow:auto;overscroll-behavior:contain;box-shadow:0 10px 18px -14px rgba(0,0,0,.4);margin-bottom:8px}
@media(min-width:1000px){.tk.rev[data-cmp=both] .work{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start}
 .tk.rev[data-cmp=both] .sol{order:2;max-height:calc(100vh - var(--abh,58px) - 24px)}.tk.rev[data-cmp=both] .padwrap{order:1}}
.rate{display:none;margin-top:10px;gap:6px;flex-wrap:wrap;align-items:center}
.tk.rev .rate{display:flex}
.rate .q{font-size:13.5px;font-weight:600;margin-right:4px}
.rate button{border-radius:8px;min-height:38px;padding:4px 12px;font-weight:600;border:1px solid #d6cfbd;background:#fff;color:#222}
.rate button[aria-pressed=true].r0{background:#fee2e2;border-color:#ef4444}
.rate button[aria-pressed=true].r1{background:#fef3c7;border-color:#f59e0b}
.rate button[aria-pressed=true].r2{background:#dcfce7;border-color:#22c55e}
.rate .nx{font-size:12.5px;color:#5e6670;width:100%}
.tbar{position:sticky;bottom:calc(12px + env(safe-area-inset-bottom));z-index:4;margin:12px auto 0;width:max-content;max-width:calc(100% - 8px);display:flex;gap:4px;align-items:center;background:color-mix(in srgb,#18181b 92%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:6px;border-radius:14px;box-shadow:0 10px 30px -10px rgba(0,0,0,.5);flex-wrap:wrap;justify-content:center}
@media(max-width:760px){.tbar{bottom:calc(70px + env(safe-area-inset-bottom));flex-wrap:nowrap;gap:1px;padding:4px}.tbar button{width:33px;height:36px}.tbar .dot{width:16px;height:16px}.tbar .sep{margin:0}}
.tbar button{width:40px;height:40px;border-radius:10px;border:0;background:none;color:#e4e4e7;display:grid;place-items:center;padding:0}
.tbar button[aria-pressed=true]{background:#3f3f46;color:#fff}
.tbar .dot{width:18px;height:18px;border-radius:50%;border:2px solid #fff}
.tbar .sep{width:1px;height:26px;background:#3f3f46;margin:0 2px}
.bl-end{padding:14px 26px 6px;font-size:14.5px}
.bl-empty{text-align:center;padding:30px 10px}
@media(max-width:600px){.sh-top,.tk,.bl-end{padding-left:12px;padding-right:12px}.sheet{border-radius:0;margin-left:calc(-1*max(4vw,16px));margin-right:calc(-1*max(4vw,16px));box-shadow:none;border-top:1px solid #e5e0d2}.tqb{font-size:15.5px}}
`;
const stEl=document.createElement('style');stEl.textContent=css;document.head.appendChild(stEl);

/* ---------- KaTeX ---------- */
let arP=null;
function tex(el){if(!el)return;const go=()=>{try{renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false},{left:'\\(',right:'\\)',display:false}],throwOnError:false})}catch(e){}};
 if(window.renderMathInElement)return go();
 U.kKatex&&U.kKatex();
 if(!arP)arP=new Promise(res=>{const wait=()=>{if(!window.katex)return setTimeout(wait,150);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js';s.onload=res;s.onerror=res;document.head.appendChild(s)};wait()});
 arP.then(()=>{if(window.renderMathInElement)go()})}

/* ---------- Speicher ---------- */
const st=U.st;st.blatt=st.blatt||{};
const LSK='uniblatt';
let B=null;try{B=JSON.parse(localStorage.getItem(LSK)||'null')}catch(e){}
let C={f:'m',tp:'mix',n:4,mode:'ueben',paper:'auto',...(B&&B.cfg||{})};
let S=B&&B.sheet||null;
const saveB=()=>{try{localStorage.setItem(LSK,JSON.stringify({cfg:C,sheet:S}))}catch(e){}};
// Zeichnungen: IndexedDB (nur auf diesem Gerät)
let idb=null;const idbP=new Promise(res=>{try{const r=indexedDB.open('uniblatt',1);r.onupgradeneeded=()=>r.result.createObjectStore('ink');r.onsuccess=()=>{idb=r.result;res(idb)};r.onerror=()=>res(null)}catch(e){res(null)}});
const inkGet=k=>idbP.then(d=>d?new Promise(res=>{const q=d.transaction('ink').objectStore('ink').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}):null);
const inkPut=(k,v)=>idbP.then(d=>{if(!d)return;try{d.transaction('ink','readwrite').objectStore('ink').put(v,k)}catch(e){}});
const inkDel=pre=>idbP.then(d=>{if(!d)return;try{const os=d.transaction('ink','readwrite').objectStore('ink');const r=os.openCursor();r.onsuccess=()=>{const c=r.result;if(!c)return;if(String(c.key).startsWith(pre))c.delete();c.continue()}}catch(e){}});

/* ---------- Bewertung, Abstände, Schwachstellen ---------- */
const today=()=>U.todayS();
const addD=(s,n)=>{const[y,m,d]=s.split('-').map(Number);const x=new Date(y,m-1,d+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
function rateKey(key,s,tp,title,score){
 const o=st.blatt[key]||{r:[],lvl:0};let lvl;
 if(score===0)lvl=1;else if(score===.5)lvl=3;else lvl=Math.min(30,Math.max(6,Math.round((o.lvl||3)*2.5)));
 const n={s,tp,ti:String(title||'').slice(0,120),r:[...(o.r||[]),score].slice(-6),lvl,due:addD(today(),lvl),at:Date.now()};
 st.blatt[key]=n;U.write('blatt/'+key,n);
 if(U.fehlerRes){const tn=s==='m'&&M&&M.TOPICS[tp]?M.TOPICS[tp].name:tp;U.fehlerRes('blatt',key,{s,tp:tn,tpk:tp,ti:title||tn,via:'blatt'},score)}
 return n}
function topicStats(f){const by={};Object.values(st.blatt).forEach(o=>{if(!o||o.s!==f||!o.r||!o.r.length)return;const b=by[o.tp]=by[o.tp]||{sum:0,n:0};o.r.slice(-3).forEach(v=>{b.sum+=v;b.n++})});
 Object.keys(by).forEach(k=>by[k].p=by[k].sum/by[k].n);return by}
U.blattBy=f=>topicStats(f||'m');
const dueKeys=f=>Object.entries(st.blatt).filter(([k,o])=>o&&o.s===f&&o.due&&o.due<=today()).map(([k])=>k);

/* ---------- Aufgaben-Pool ---------- */
function topics(f){
 if(f==='m')return M?Object.entries(M.TOPICS).map(([k,v])=>[k,v.name]):[];
 const seen=[];X.forEach(t=>{if(t.s===f&&!seen.includes(t.t))seen.push(t.t)});return seen.map(t=>[t,t])}
function pool(f,tp){
 if(f==='m'){if(!M)return[];return Object.keys(M.G).filter(id=>tp==='mix'||tp==='frei'||M.G[id].topic===tp).map(id=>({key:'m-'+id,tp:M.G[id].topic,gid:id}))}
 return X.filter(t=>t.s===f&&(tp==='mix'||tp==='frei'||t.t===tp)).map(t=>({key:t.id,tp:t.t,x:t}))}
function choose(f,tp,n){
 const P=pool(f,tp),T=today(),ws=topicStats(f);
 const reached=k=>f!=='m'||!MREACH[k]||MREACH[k]<=T||!Object.values(MREACH).some(d=>d<=T);
 const sc=P.map(p=>{const o=st.blatt[p.key];let s;
  if(o&&o.due&&o.due<=T)s=0;            // fällige Wiederholung zuerst (verteiltes Üben)
  else if(!o)s=reached(p.tp)?2:5;       // Neues aus Themen, die der Lernplan schon erreicht hat
  else s=4;
  const w=ws[p.tp];if(w&&w.p<.7)s-=1;   // schwache Themen etwas nach vorn
  return {p,s:s+Math.random()*1.6}}).sort((a,b)=>a.s-b.s);
 // Mischen: möglichst nie zweimal dasselbe Thema hintereinander (Interleaving)
 const out=[],rest=sc.map(x=>x.p);
 while(out.length<n&&rest.length){const last=out.length?out[out.length-1].tp:null;let i=rest.findIndex(x=>x.tp!==last&&!out.some(o=>o.key===x.key));if(i<0)i=rest.findIndex(x=>!out.some(o=>o.key===x.key));if(i<0)break;out.push(rest.splice(i,1)[0])}
 return out}
// Mathe-Aufgabe auf Papier umsetzen
function paperQ(q){
 const fld=(f)=>{if(!f)return '';if(f.k==='num'||f.k==='tile')return '<span class="pf"></span>';
  if(f.k==='sel')return '<span class="pf sel">('+f.opts.map(esc).join(' / ')+')</span><span class="pf"></span>';
  if(f.k==='mc')return '<ul class="pmc">'+f.opts.map(o=>'<li>'+o.t+'</li>').join('')+'</ul>';
  if(f.k==='yn')return '<table class="pyn"><tr><th>Ja</th><th>Nein</th><th></th></tr>'+f.rows.map(r=>'<tr><td>☐</td><td>☐</td><td>'+esc(r.t)+'</td></tr>').join('')+'</table>';
  return '<span class="pf"></span>'};
 let h=q.q.replace(/\[\[(\d+)\]\]/g,(_,i)=>fld(q.fields[+i]));
 // Bedienhinweise des Online-Trainers passen nicht aufs Papier
 h=h.replace(/\s*\(Eingabe[^()]*(\([^()]*\)[^()]*)*\)\.?/g,'').replace(/Klicken Sie jeweils „Ja“ oder „Nein“ an/g,'Kreuzen Sie jeweils Ja oder Nein an').replace(/Klicken Sie/g,'Kreuzen Sie').replace(/\s*\(Kärtchen in die Felder ziehen[^)]*\)/g,'').replace(/Ziehen Sie die korrekte Lösung in das Feld/g,'Wählen Sie die korrekte Lösung aus den Bausteinen');
 if(q.tiles)h+='<div class="ptiles"><span style="border:0;background:none;padding:0;color:#5e6670">Bausteine:</span>'+q.tiles.map(t=>'<span>$'+t+'$</span>').join('')+'</div>';
 return h}
function paperA(q){
 const res=(q.fields||[]).map((f,i)=>{if(f.k==='num')return '$'+f.tex+'$';if(f.k==='sel')return esc(f.opts[f.ans]);if(f.k==='tile')return '$'+f.ans+'$';
  if(f.k==='mc')return f.opts.filter(o=>o.ok).map(o=>o.t).join(' · ')||'keine';if(f.k==='yn')return f.rows.map(r=>esc(r.t)+': '+(r.ans?'Ja':'Nein')).join(', ');return ''}).filter(Boolean);
 return (res.length?'<p><b>Ergebnis:</b> '+res.join(' &nbsp;|&nbsp; ')+'</p>':'')+String(q.sol||'').replace(/\s*\(Eingabe[^()]*(\([^()]*\)[^()]*)*\)/g,'')}
function mkItem(p,f){
 if(p.gid){const q=M.makeQ(p.gid);const tn=M.TOPICS[q.topic];return {key:p.key,tp:q.topic,tpn:tn?tn.name:'',title:q.title,q:'<p><b>'+esc(q.title)+'</b></p>'+paperQ(q),a:paperA(q),idee:q.idee||'',min:4,lnk:tn&&U.LS[tn.page]?[U.LS[tn.page],'Lernseite '+tn.page.slice(1)]:null}}
 const t=p.x;const pts=parseInt(t.pts)||0;
 const mc=t.mc?'<ul class="pmc">'+t.mc.map(o=>'<li>'+o+'</li>').join('')+'</ul><p style="font-size:13px;color:#5e6670">Kreuze alle richtigen an. Begründe kurz auf der Schreibfläche.</p>':'';
 const amc=t.mc&&t.ok?'<ul class="pmc">'+t.mc.map((o,i)=>'<li class="'+(t.ok.includes(i)?'ok':'')+'">'+o+'</li>').join('')+'</ul>':'';
 return {key:p.key,tp:t.t,tpn:t.t,title:(t.n?t.n+' · ':'')+t.t,q:t.q+mc,a:amc+t.a,pts:t.pts,min:pts?Math.max(3,Math.round(pts*0.9)):(t.mc?2:5),lnk:SUBP(f)?[SUBP(f),'Lernseite']:null}}
const freeKey=(f,tp)=>'frei-'+f+'-'+String(tp).toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,40);
function freeItem(f,tp){const tn=f==='m'&&M&&M.TOPICS[tp]?M.TOPICS[tp].name:tp;const lk=f==='m'&&M&&M.TOPICS[tp]?U.LS[M.TOPICS[tp].page]:SUBP(f);
 return {key:freeKey(f,tp),tp,tpn:tn,title:'Aus dem Kopf: '+tn,free:1,min:6,
  q:`<p><b>Gedächtnis-Blatt: ${esc(tn)}</b></p><p>Leg alle Unterlagen weg. Schreib in 5 bis 6 Minuten alles auf, was du zu diesem Thema weißt: Begriffe, Formeln oder Paragrafen, ein eigenes Beispiel, eine typische Falle. Skizzen sind erwünscht.</p>`,
  a:`<p>Vergleiche jetzt mit der ${lk?`<a href="${lk}" target="_blank" rel="noopener">Lernseite (Spickzettel am Ende) ↗</a>`:'Lernseite'}. Ergänze mit dem <b style="color:#dc2626">roten Stift</b>, was gefehlt hat oder falsch war. Genau diese roten Stellen sind morgen dran.</p>`,lnk:lk?[lk,'Lernseite']:null}}
const FREI={inf:['Zahlensysteme umrechnen','Rechnen im Dualsystem','Boolesche Algebra, KNF und DNF','Logische Schaltungen','Struktogramme','Windows-Konsole','Datensicherung und Passwörter','Netzwerke und IT-Sicherheit'],
 wr:['Öffentliches und privates Recht','Verwaltungsakt','Rechtmäßigkeit und Rechtsschutz','Geschäftsfähigkeit','Vertragsschluss und Form','Stellvertretung','Nichtigkeit und Anfechtung','AGB und Schuldverhältnis','Leistungsstörungen','Kaufvertrag und Mängelrechte','Fristen und Verjährung','Arbeitsrecht','Handelsrecht'],
 mk:['Marketing-Grundbegriffe','Marktabgrenzung und Kennzahlen','Segmentierung','Marktforschung','Neue Produkte','Lebenszyklus und Marke','Preis und Preiselastizität','Preisstrategien','Distribution','Kommunikation','Positionierung und Programm']};
function newSheet(){
 const f=C.f;let items;
 if(C.tp==='frei'){const tps=FREI[f]||topics(f).map(x=>x[0]);const sc=t=>{const o=st.blatt[freeKey(f,t)];return o?(o.due<=today()?0:2+(o.r[o.r.length-1]||0)):1};const pick=tps.slice().sort((a,b)=>sc(a)-sc(b)+(Math.random()-.5)*.9)[0];items=[freeItem(f,pick)]}
 else items=choose(f,C.tp,C.n).map(p=>mkItem(p,f));
 if(S)inkDel(S.id+':');
 S={id:'b'+Date.now().toString(36),f,tp:C.tp,mode:C.mode,paper:C.paper,items,rev:{},rate:{},t0:null,dur:items.reduce((a,b)=>a+(b.min||4),0),done:false,at:Date.now()};
 if(C.mode==='pruefung')S.t0=Date.now();
 saveB();render()}

/* ---------- Schreibfläche ---------- */
const LW=1000; // logische Breite
const TOOL={t:'pen',c:'#111827',finger:false};
try{Object.assign(TOOL,JSON.parse(localStorage.getItem('uniblattTool')||'{}'))}catch(e){}
const saveTool=()=>{try{localStorage.setItem('uniblattTool',JSON.stringify(TOOL))}catch(e){}};
const pads=new Map();let penSeen=false;
class Pad{
 constructor(wrap,key){this.w=wrap;this.key=key;this.H=760;this.strokes=[];this.undo=[];this.redo=[];this.cv=document.createElement('canvas');wrap.appendChild(this.cv);this.ctx=this.cv.getContext('2d');
  this.ph=document.createElement('div');this.ph.className='ph';this.ph.textContent='Hier schreiben · mit Apple Pencil, Maus oder (Finger-Modus) Finger';wrap.appendChild(this.ph);
  this.ro=new ResizeObserver(()=>this.fit());this.ro.observe(wrap);this.bind();
  inkGet(key).then(v=>{if(v&&v.strokes){this.strokes=v.strokes;this.H=v.H||this.H}this.fit()});this.fit()}
 get s(){return (this.w.clientWidth||1)/LW}
 fit(){const s=this.s,dpr=Math.min(2,window.devicePixelRatio||1),cw=this.w.clientWidth;if(!cw)return;const ch=Math.round(this.H*s);
  this.w.style.height=ch+'px';const W=Math.round(cw*dpr),Hh=Math.round(ch*dpr);if(this.cv.width!==W||this.cv.height!==Hh){this.cv.width=W;this.cv.height=Hh}
  this.w.style.setProperty('--g',(LW/50*s).toFixed(2)+'px');this.dpr=dpr;this.draw()}
 draw(){const c=this.ctx,s=this.s*this.dpr;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);c.setTransform(s,0,0,s,0,0);this.strokes.forEach(st=>this.paint(c,st,0));this.ph.style.display=this.strokes.length?'none':''}
 paint(c,st,from){const p=st.p,hl=st.t==='hl';c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=st.c;if(hl){c.globalAlpha=.32;c.globalCompositeOperation='multiply'}
  const wd=i=>hl?st.w:st.w*(0.45+1.25*p[i+2]);
  if(p.length<=3){c.fillStyle=st.c;c.beginPath();c.arc(p[0],p[1],wd(0)/2,0,7);c.fill();c.restore();return}
  if(hl){c.lineWidth=st.w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=3;i<p.length;i+=3)c.lineTo(p[i],p[i+1]);c.stroke();c.restore();return}
  for(let i=Math.max(3,from);i<p.length;i+=3){const x0=p[i-3],y0=p[i-2],x1=p[i],y1=p[i+1];const px=i>=6?(p[i-6]+x0)/2:x0,py=i>=6?(p[i-5]+y0)/2:y0;const mx=(x0+x1)/2,my=(y0+y1)/2;
   c.lineWidth=wd(i);c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(x0,y0,mx,my);c.stroke()}
  c.restore()}
 pt(e){const r=this.cv.getBoundingClientRect(),k=LW/r.width;let pr=e.pressure;if(e.pointerType!=='pen'||!pr)pr=.5;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k,Math.round(pr*100)/100]}
 bind(){const cv=this.cv;let cur=null,er=null,pid=null;
  const may=e=>{if(e.pointerType==='pen'){penSeen=true;return true}if(e.pointerType==='touch')return TOOL.finger;return e.button===0};
  // iPad: Stift zeichnet, Finger scrollt. Safari darf beim Stift nicht scrollen.
  const tstop=e=>{for(const t of e.changedTouches)if(t.touchType==='stylus'){e.preventDefault();return}};
  cv.addEventListener('touchstart',tstop,{passive:false});cv.addEventListener('touchmove',tstop,{passive:false});
  cv.addEventListener('pointerdown',e=>{if(!may(e)||pid!==null)return;e.preventDefault();pid=e.pointerId;try{cv.setPointerCapture(pid)}catch(x){}
   if(TOOL.t==='er'){er={t:'er',del:[]};this.erase(this.pt(e),er);return}
   const hl=TOOL.t==='hl';cur={n:Date.now()+Math.random(),t:hl?'hl':'pen',c:hl?'#facc15':TOOL.c,w:hl?22:(TOOL.c==='#dc2626'?3:3.2),p:this.pt(e)};this.strokes.push(cur);this.ph.style.display='none';this.live(cur,0)});
  cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
   if(er){evs.forEach(x=>this.erase(this.pt(x),er));return}
   if(!cur)return;const from=cur.p.length;evs.forEach(x=>{const q=this.pt(x),L=cur.p.length;if(Math.hypot(q[0]-cur.p[L-3],q[1]-cur.p[L-2])>.6)cur.p.push(...q)});
   if(cur.t==='hl')this.draw();else this.live(cur,from);
   if(cur.p[cur.p.length-2]>this.H-60){this.H+=300;this.fit()}});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;
   if(er){if(er.del.length){this.undo.push(er);this.redo=[];this.save()}er=null;return}
   if(cur){this.undo.push({t:'add',s:cur});this.redo=[];cur=null;this.save();this.draw()}};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);cv.addEventListener('lostpointercapture',end)}
 live(st,from){const c=this.ctx,s=this.s*this.dpr;c.setTransform(s,0,0,s,0,0);this.paint(c,st,from)}
 erase(q,buf){const r=14;const keep=[];let hit=false;this.strokes.forEach(st=>{const p=st.p;let h=false;for(let i=0;i<p.length;i+=3)if(Math.hypot(p[i]-q[0],p[i+1]-q[1])<r+st.w/2){h=true;break}
   if(h){hit=true;buf.del.push(st)}else keep.push(st)});if(hit){this.strokes=keep;this.draw()}}
 order(){this.strokes.sort((a,b)=>(a.n||0)-(b.n||0))}
 doUndo(){const a=this.undo.pop();if(!a)return;if(a.t==='add'){this.strokes=this.strokes.filter(x=>x!==a.s)}else if(a.t==='er'){this.strokes.push(...a.del);this.order()}else if(a.t==='clr'){this.strokes=a.old}
  this.redo.push(a);this.draw();this.save()}
 doRedo(){const a=this.redo.pop();if(!a)return;if(a.t==='add'){this.strokes.push(a.s);this.order()}else if(a.t==='er'){const set=new Set(a.del);this.strokes=this.strokes.filter(x=>!set.has(x))}else if(a.t==='clr')this.strokes=[];
  this.undo.push(a);this.draw();this.save()}
 clear(){if(!this.strokes.length)return;this.undo.push({t:'clr',old:this.strokes});this.strokes=[];this.redo=[];this.draw();this.save()}
 more(){this.H+=400;this.fit();this.save()}
 save(){clearTimeout(this.tm);this.tm=setTimeout(()=>inkPut(this.key,{H:this.H,strokes:this.strokes}),500)}
 blob(){const sc=.9,c=document.createElement('canvas');let maxY=0;this.strokes.forEach(s=>{for(let i=1;i<s.p.length;i+=3)maxY=Math.max(maxY,s.p[i])});const H=Math.min(this.H,Math.max(300,maxY+60));
  c.width=LW*sc;c.height=H*sc;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.setTransform(sc,0,0,sc,0,0);this.strokes.forEach(s=>this.paint(x,s,0));
  return new Promise(res=>c.toBlob(b=>res(b),'image/png'))}
}
/* ---------- Werkzeugleiste ---------- */
const IC={pen:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>',
 hl:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 15l-4 5h6l2-2M8 14l7-9 4 4-9 7z"/></svg>',
 er:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 20h12M5 15l9-9 5 5-8 8H8z"/></svg>',
 un:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
 re:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/></svg>',
 fi:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11V5a2 2 0 0 1 4 0v6M13 10V8a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-1.5-3a1.6 1.6 0 0 1 2.7-1.6L9 15"/></svg>'};
const COLS=[['#111827','Schwarz'],['#1d4ed8','Blau'],['#dc2626','Rot (Korrektur)'],['#15803d','Grün']];
let lastPad=null;
function toolbar(){return `<div class="tbar" role="toolbar" aria-label="Stift">
 ${COLS.map(c=>`<button type="button" data-col="${c[0]}" aria-label="${c[1]}" title="${c[1]}" aria-pressed="${TOOL.t==='pen'&&TOOL.c===c[0]}"><span class="dot" style="background:${c[0]}"></span></button>`).join('')}
 <button type="button" data-tool="hl" title="Textmarker" aria-label="Textmarker" aria-pressed="${TOOL.t==='hl'}">${IC.hl}</button>
 <button type="button" data-tool="er" title="Radierer (ganze Striche)" aria-label="Radierer" aria-pressed="${TOOL.t==='er'}">${IC.er}</button>
 <span class="sep"></span>
 <button type="button" data-undo title="Rückgängig" aria-label="Rückgängig">${IC.un}</button>
 <button type="button" data-redo title="Wiederholen" aria-label="Wiederholen">${IC.re}</button>
 <span class="sep"></span>
 <button type="button" data-finger title="Mit dem Finger schreiben (sonst scrollt der Finger und nur der Stift schreibt)" aria-label="Finger schreibt" aria-pressed="${TOOL.finger}">${IC.fi}</button></div>`}
function syncTools(){host.querySelectorAll('.tbar [data-col]').forEach(b=>b.setAttribute('aria-pressed',String(TOOL.t==='pen'&&TOOL.c===b.dataset.col)));
 host.querySelectorAll('.tbar [data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(TOOL.t===b.dataset.tool)));
 const fb=host.querySelector('.tbar [data-finger]');if(fb)fb.setAttribute('aria-pressed',String(TOOL.finger));
 host.querySelectorAll('.padw').forEach(w=>w.classList.toggle('finger',!!TOOL.finger))}

/* ---------- Ansicht ---------- */
const paperOf=()=>{const p=S&&S.paper||C.paper;return p==='auto'?(S&&S.f==='m'||(!S&&C.f==='m')||(S&&S.f==='inf')?'kar':'lin'):p};
const WHY=`<details class="why"><summary>Warum so?</summary>
<p><b>Abrufen schlägt Wiederlesen.</b> Wer eine Aufgabe erst selbst versucht und danach vergleicht, behält deutlich mehr als nach erneutem Lesen (Testing-Effekt, Roediger und Karpicke 2006; in der großen Übersicht von Dunlosky und Kollegen 2013 eine der zwei Methoden mit „hohem Nutzen“).</p>
<p><b>Gemischt statt am Stück.</b> Das Blatt mischt die Themen. Das fühlt sich schwerer an, trainiert aber, den richtigen Lösungsweg zu <i>erkennen</i>, wie in der Klausur. In einer Schulstudie lagen gemischt Übende einen Monat später bei 61 % gegenüber 38 % (Rohrer und Kollegen 2020).</p>
<p><b>Mit der Hand und erst raten.</b> Selbst erzeugte Antworten bleiben besser hängen als gelesene (Generierungseffekt), auch Fehlversuche helfen, wenn du danach die Lösung siehst. Handschrift aktiviert laut EEG-Studien mehr Hirnnetzwerke als Tippen (Van der Meer 2024), und in der Klausur schreibst du ja auch selbst.</p>
<p><b>Bewerten und wiederkommen.</b> Deine Einschätzung plant die Wiederholung: falsch nach 1 Tag, teilweise nach 3 Tagen, richtig nach 1 bis 4 Wochen (verteiltes Üben, Cepeda und Kollegen 2006). Schwache Themen landen im Lernstand.</p></details>`;
function cfgHTML(){
 const tps=topics(C.f),ws=topicStats(C.f),due=dueKeys(C.f).length;
 return `<div class="card bl-cfg">
 <div class="row"><span class="lb">Fach</span><div class="chips" id="blF">${F.map(f=>`<button type="button" data-f="${f[0]}" aria-pressed="${C.f===f[0]}">${esc(f[1])}${dueKeys(f[0]).length?`<i>${dueKeys(f[0]).length} fällig</i>`:''}</button>`).join('')}</div></div>
 <div class="row"><span class="lb">Thema</span><div class="chips" id="blT"><button type="button" data-t="mix" aria-pressed="${C.tp==='mix'}">Gemischt (empfohlen)${due?`<i>${due} Wiederholungen</i>`:''}</button><button type="button" data-t="frei" aria-pressed="${C.tp==='frei'}">Aus dem Kopf</button>${tps.map(t=>`<button type="button" data-t="${esc(t[0])}" aria-pressed="${C.tp===t[0]}">${esc(t[1])}${ws[t[0]]?`<i>${Math.round(ws[t[0]].p*100)} %</i>`:''}</button>`).join('')}</div></div>
 <div class="row"><span class="lb">Umfang</span><div class="seg" id="blN">${[2,4,6,8].map(n=>`<button type="button" data-n="${n}" aria-pressed="${C.n===n}"${C.tp==='frei'?' disabled':''}>${n}</button>`).join('')}</div>
  <span class="lb" style="margin-left:8px">Modus</span><div class="seg" id="blM"><button type="button" data-m="ueben" aria-pressed="${C.mode==='ueben'}">Üben</button><button type="button" data-m="pruefung" aria-pressed="${C.mode==='pruefung'}">Prüfung mit Zeit</button></div>
  <span class="lb" style="margin-left:8px">Papier</span><div class="seg" id="blP">${[['auto','Auto'],['kar','Kariert'],['lin','Liniert'],['leer','Blanko']].map(p=>`<button type="button" data-p="${p[0]}" aria-pressed="${C.paper===p[0]}">${p[1]}</button>`).join('')}</div></div>
 <div class="row"><button class="btn" id="blNew" type="button">Neues Blatt</button>${S?`<span class="small muted">Aktuelles Blatt: ${esc(FN[S.f]?FN[S.f][1]:'')} · ${S.items.length} ${S.items.length===1?'Aufgabe':'Aufgaben'} · ${new Date(S.at).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}</span>`:''}</div>
 ${WHY}
 ${Object.keys(ws).length?`<details class="why"><summary>Dein Stand in ${esc(FN[C.f][1])} (letzte 3 Bewertungen je Thema)</summary><div class="bl-stats">${Object.entries(ws).sort((a,b)=>a[1].p-b[1].p).map(([k,v])=>{const nm=C.f==='m'&&M&&M.TOPICS[k]?M.TOPICS[k].name:k;const col=v.p>=.8?'#1d6a47':v.p>=.5?'#e0a12e':'#cf3553';return `<div class="tb"><span>${esc(nm)}</span><div class="bar" style="background:var(--soft,#eee)"><i style="width:${Math.round(v.p*100)}%;background:${col}"></i></div><b>${Math.round(v.p*100)} %</b></div>`}).join('')}</div></details>`:''}
</div>`}
function sheetHTML(){if(!S)return `<div class="card bl-empty"><p>Noch kein Blatt. Wähle oben Fach und Thema und tippe auf <b>Neues Blatt</b>.</p></div>`;
 const f=FN[S.f]||['','',''],pr=S.mode==='pruefung',locked=pr&&!S.done,pap=paperOf();
 const d=new Date(S.at);
 return `${pr&&!S.done?`<div class="sh-timer" id="blTimer"></div>`:''}<article class="sheet" aria-label="Übungsblatt">
 <div class="sh-top"><div><b>Übungsblatt ${esc(f[1])}</b><div>${pr?'Prüfungsmodus · '+S.dur+' Minuten · ohne Hilfsmittel':'Übungsmodus · erst selbst lösen, dann aufdecken'}</div></div>
  <div style="text-align:right">Datum: ${d.toLocaleDateString('de-DE')}<br>Name: <span class="ln">Emre</span></div></div>
 ${S.items.map((it,i)=>{const r=S.rate[i],rv=!!S.rev[i];return `<section class="tk${rv?' rev':''}" data-i="${i}" data-cmp="${S.cmp&&S.cmp[i]||'both'}">
  <div class="tq"><div class="tqh"><span class="no">Aufgabe ${i+1}</span><span class="tp">${esc(it.tpn||'')}</span>${it.pts?`<span class="pts">${esc(it.pts)}</span>`:''}<button type="button" class="mini" data-mini aria-label="Aufgabe ein- oder ausklappen">▴</button></div>
   <div class="tqb">${it.q}${it.hint?`<div class="hint">💡 ${it.idee}</div>`:''}</div></div>
  <div class="cmp seg" role="group" aria-label="Vergleichen"><button type="button" data-cmp="mine">Meine Lösung</button><button type="button" data-cmp="sol">Musterlösung</button><button type="button" data-cmp="both">Beides</button></div>
  <div class="work"><div class="sol" aria-live="polite">${rv?`<h4>Musterlösung</h4>${it.a}${it.lnk?`<p style="font-size:13.5px"><a href="${it.lnk[0]}" target="_blank" rel="noopener">${esc(it.lnk[1])} zum Thema ↗</a></p>`:''}`:''}</div>
   <div class="padwrap"><div class="padw ${pap}${TOOL.finger?' finger':''}" data-pad="${S.id}:${i}"></div>
    <div class="padf"><button type="button" class="b2" data-more>+ Platz</button><button type="button" class="b2" data-clr>Leeren</button><span class="sp"></span>
     ${!rv&&it.idee&&!it.hint&&!pr?`<button type="button" class="b2" data-hint>Tipp</button>`:''}
     ${!rv&&!locked?`<button type="button" class="b2 pri" data-rev>Lösung aufdecken</button>`:''}
     ${rv?`<button type="button" class="b2" data-tutor title="Schickt deine Schrift als Bild an den Tutor">Tutor prüft meine Lösung</button>`:''}</div></div></div>
  <div class="rate" role="group" aria-label="Selbstbewertung"><span class="q">Wie lief’s?</span>
   <button type="button" class="r0" data-r="0" aria-pressed="${r===0}">Falsch</button><button type="button" class="r1" data-r=".5" aria-pressed="${r===.5}">Teilweise</button><button type="button" class="r2" data-r="1" aria-pressed="${r===1}">Richtig</button>
   <span class="nx">${r==null?'Ehrlich bewerten: Das bestimmt, wann die Aufgabe wiederkommt.':r===0?'Kommt morgen wieder. Schreib dir in Rot dazu, woran es lag.':r===.5?'Kommt in 3 Tagen wieder.':'Kommt in ein paar Wochen wieder.'}</span></div>
 </section>`}).join('')}
 <div class="bl-end">${locked?`<button type="button" class="b2 pri" data-submit>Abgeben und alle Lösungen zeigen</button>`:S.items.every((_,i)=>S.rate[i]!=null)?`<b>Blatt fertig.</b> ${score()} <button type="button" class="b2 pri" id="blNew2" style="margin-left:8px">Nächstes Blatt</button>`:`<span style="color:#5e6670">Tipp: Erst alle Aufgaben versuchen, dann aufdecken. Kurz innehalten und dir selbst erklären, <i>warum</i> der Lösungsweg so geht, bringt mehr als das bloße Abhaken.</span>`}</div>
 </article>${toolbar()}`}
function score(){const v=S.items.map((_,i)=>S.rate[i]);const p=v.reduce((a,b)=>a+b,0)/v.length;return `${Math.round(p*100)} % aus eigener Sicht.`}
function render(){
 pads.forEach(p=>p.ro.disconnect());pads.clear();
 host.innerHTML=`<div class="bl-head"><h2>Übungsblatt</h2><span class="small muted">Stift auf dem iPad · Finger scrollt</span></div>${cfgHTML()}${sheetHTML()}`;
 host.querySelectorAll('.padw').forEach(w=>{const p=new Pad(w,w.dataset.pad);pads.set(w.dataset.pad,p)});
 tex(host.querySelector('.sheet'));timerTick()}
function renderCfg(){const c=host.querySelector('.bl-cfg');if(!c){render();return}const t=document.createElement('div');t.innerHTML=cfgHTML();c.replaceWith(t.firstElementChild)}
function rerenderTask(i){const old=host.querySelector(`.tk[data-i="${i}"]`);if(!old){render();return}
 const keep=pads.get(S.id+':'+i);const tmp=document.createElement('div');tmp.innerHTML=sheetHTML();const nu=tmp.querySelector(`.tk[data-i="${i}"]`);
 // Schreibfläche behalten, Rest ersetzen
 const pw=old.querySelector('.padw');nu.querySelector('.padw').replaceWith(pw);old.replaceWith(nu);tex(nu);
 const end=host.querySelector('.bl-end'),ne=tmp.querySelector('.bl-end');if(end&&ne)end.replaceWith(ne);if(keep)keep.fit()}
let tmr=null;function timerTick(){clearInterval(tmr);const el=document.getElementById('blTimer');if(!el||!S||!S.t0)return;
 const up=()=>{const left=S.t0+S.dur*6e4-Date.now();const m=Math.floor(Math.abs(left)/6e4),s=Math.floor(Math.abs(left)%6e4/1e3);
  el.innerHTML=`⏱ ${left<0?'+':''}${m}:${String(s).padStart(2,'0')} <span style="opacity:.7;font-weight:500">${left<0?'über der Zeit':'übrig'}</span>`;el.classList.toggle('low',left<120000)};up();tmr=setInterval(up,1000)}

/* ---------- Ereignisse ---------- */
host.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.f){C.f=b.dataset.f;if(C.tp!=='mix'&&C.tp!=='frei')C.tp='mix';saveB();renderCfg();return}
 if(b.dataset.t!==undefined&&b.closest('#blT')){C.tp=b.dataset.t;saveB();renderCfg();return}
 if(b.dataset.n){C.n=+b.dataset.n;saveB();renderCfg();return}
 if(b.dataset.m){C.mode=b.dataset.m;saveB();renderCfg();return}
 if(b.dataset.p){C.paper=b.dataset.p;if(S){S.paper=C.paper;host.querySelectorAll('.padw').forEach(w=>{w.classList.remove('kar','lin','leer');w.classList.add(paperOf())})}saveB();renderCfg();return}
 if(b.id==='blNew'||b.id==='blNew2'){if(S&&S.items.some((_,i)=>S.rev[i]&&S.rate[i]==null)&&!confirmSoft(b))return;newSheet();host.querySelector('.sheet')&&host.querySelector('.sheet').scrollIntoView({behavior:'smooth',block:'start'});return}
 if(b.dataset.col){TOOL.t='pen';TOOL.c=b.dataset.col;saveTool();syncTools();return}
 if(b.dataset.tool){TOOL.t=TOOL.t===b.dataset.tool?'pen':b.dataset.tool;saveTool();syncTools();return}
 if(b.dataset.finger!==undefined){TOOL.finger=!TOOL.finger;saveTool();syncTools();U.toast(TOOL.finger?'Finger schreibt jetzt. Scrollen mit zwei Fingern oder am Rand.':'Finger scrollt, nur Stift oder Maus schreiben');return}
 if(b.dataset.undo!==undefined){(lastPad||[...pads.values()][0])&&(lastPad||[...pads.values()][0]).doUndo();return}
 if(b.dataset.redo!==undefined){(lastPad||[...pads.values()][0])&&(lastPad||[...pads.values()][0]).doRedo();return}
 if(b.dataset.submit!==undefined){S.done=true;S.items.forEach((_,i)=>S.rev[i]=true);const used=Math.round((Date.now()-S.t0)/6e4);S.used=used;saveB();render();U.toast('Abgegeben nach '+used+' Min. Jetzt vergleichen und bewerten.');return}
 const tk=b.closest('.tk');if(!tk)return;const i=+tk.dataset.i,it=S.items[i],pad=pads.get(S.id+':'+i);
 if(b.dataset.mini!==undefined){const q=tk.querySelector('.tq');q.classList.toggle('mini');b.textContent=q.classList.contains('mini')?'▾':'▴';return}
 if(b.dataset.more!==undefined){pad&&pad.more();return}
 if(b.dataset.clr!==undefined){pad&&pad.clear();U.toast('Geleert · Rückgängig mit dem Pfeil');return}
 if(b.dataset.hint!==undefined){it.hint=1;saveB();rerenderTask(i);return}
 if(b.dataset.rev!==undefined){S.rev[i]=true;S.cmp=S.cmp||{};S.cmp[i]='both';saveB();rerenderTask(i);const n=host.querySelector(`.tk[data-i="${i}"] .cmp`);n&&n.scrollIntoView({behavior:'smooth',block:'nearest'});return}
 if(b.dataset.cmp){S.cmp=S.cmp||{};S.cmp[i]=b.dataset.cmp;tk.dataset.cmp=b.dataset.cmp;saveB();pad&&requestAnimationFrame(()=>pad.fit());return}
 if(b.dataset.r!==undefined){const v=+b.dataset.r;S.rate[i]=v;saveB();rateKey(it.key,S.f,it.tp,it.title,v);rerenderTask(i);renderCfg();U.onBlattRated&&U.onBlattRated();return}
 if(b.dataset.tutor!==undefined){if(!U.askTutor){U.toast('Tutor nicht verfügbar');return}const bl=pad?await pad.blob():null;
  const plain=h=>{const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('.katex-mathml').forEach(x=>x.remove());d.querySelectorAll('annotation').forEach(x=>x.remove());return d.textContent.replace(/\s+/g,' ').trim().slice(0,2500)};
  const txt=`Prüf bitte meine handschriftliche Lösung (Bild) zu dieser Aufgabe. Sag mir, was stimmt, wo genau der Fehler steckt und was ich mir merken soll. Gib mir nicht einfach die ganze Lösung, sondern führ mich hin.\n\nAufgabe: ${plain(it.q)}\n\nMusterlösung zum Abgleich: ${plain(it.a)}`;
  U.askTutor(txt,S.f,'pruefen',bl);return}
});
host.addEventListener('pointerdown',e=>{const w=e.target.closest('.padw');if(w)lastPad=pads.get(w.dataset.pad)},true);
function confirmSoft(b){if(b.dataset.sure)return true;b.dataset.sure='1';b.textContent='Wirklich? Bewertungen fehlen noch';setTimeout(()=>{delete b.dataset.sure;b.textContent=b.id==='blNew2'?'Nächstes Blatt':'Neues Blatt'},3000);return false}
// Tastatur: Strg+Z / Strg+Y
addEventListener('keydown',e=>{if(!host.classList.contains('on'))return;if(!(e.ctrlKey||e.metaKey))return;const p=lastPad||[...pads.values()][0];if(!p)return;
 if(e.key==='z'&&!e.shiftKey){e.preventDefault();p.doUndo()}else if(e.key==='y'||(e.key==='z'&&e.shiftKey)){e.preventDefault();p.doRedo()}});
// Aufgabenstellung klebt oben: Schatten zeigen, wenn sie klebt
addEventListener('scroll',()=>{if(!host.classList.contains('on'))return;const ab=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--abh'))||58;host.querySelectorAll('.tq').forEach(q=>{const t=q.getBoundingClientRect().top;q.classList.toggle('stuck',Math.abs(t-ab)<2)})},{passive:true});

/* ---------- Fehlerblatt aus dem Fehlerheft ---------- */
U.blattSheet=(f,list)=>{const items=(list||[]).map(o=>{const k=String(o.ref||'');
  if(k.startsWith('frei-'))return o.tp?freeItem(f,o.tp):null;
  if(k.startsWith('m-')&&M){const gid=k.slice(2);return M.G[gid]?mkItem({key:k,tp:M.G[gid].topic,gid},f):null}
  const x=X.find(t=>t.id===k);return x?mkItem({key:x.id,tp:x.t,x},f):null}).filter(Boolean);
 if(!items.length){U.toast('Diese Aufgabe gibt es nicht mehr');return}
 if(S)inkDel(S.id+':');C.f=f;C.tp='mix';
 S={id:'b'+Date.now().toString(36),f,tp:'mix',mode:'ueben',paper:C.paper,items,rev:{},rate:{},t0:null,dur:items.reduce((a,b)=>a+(b.min||4),0),done:false,at:Date.now(),fehler:1};
 saveB();host.dataset.built='';if(location.hash==='#blatt/'+f)U.renderBlatt(true);else location.hash='#blatt/'+f};

/* ---------- Einbindung ---------- */
U.onBlattSync=()=>{if(host.classList.contains('on'))renderCfg()};
U.renderBlatt=r=>{const hs=location.hash.split('/');if(hs[1]&&FN[hs[1]]&&(!S||S.f!==hs[1])){C.f=hs[1];C.tp='mix';saveB()}
 if(!host.dataset.built||r){host.dataset.built=1;render()}else{renderCfg();pads.forEach(p=>p.fit())}};
if(location.hash.startsWith('#blatt'))U.renderBlatt(true);
})();
