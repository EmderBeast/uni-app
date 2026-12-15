/* Lern-Shorts (14.12.2026): Vollbild-Feed zum Durchwischen wie bei TikTok, Ansicht #shorts (#shorts/<fach>, #shorts/fav).
   Inhalte: eigene Hochformat-Clips (shorts-clips.js, Ordner shorts/, ab 14.12.), eigene Animationen (MP4, spielen automatisch), YouTube-Lernvideos (Handy-App: eingebettet über youtube-nocookie;
   Claude-Fassung: Karte mit Link, weil der Artifact-Rahmen keine YouTube-Einbettung erlaubt), Erklär-Häppchen (erklaer.js),
   Zeichen-Häppchen (Lexikon) und Mini-Fragen (minifragen.js).
   Regel „erst erklären, dann abfragen“: Fragen zu einem Thema kommen nur, wenn das Thema laut Lernplan dran war
   (Mathe: Plan-Tag erreicht oder Erklärung vorgezogen; andere Fächer: Freischaltdatum wie bei den Karten)
   oder wenn du in den Shorts schon eine Erklärung/ein Video dazu gesehen hast. Dann werden 2 Fragen direkt danach eingeschoben.
   Daten: settings/main.sh = {S: gesehen, H: gemerkt, Q: Fragen (ts>0 richtig, <0 falsch), E: Thema erklärt}; Werte sind Zeitstempel,
   bei H ist ein negativer Wert „nicht mehr gemerkt“. Gesehene Videos zusätzlich in localStorage lernVideos (Videothek). */
(function(){
const U=window.UNI;if(!U)return;
const CL=window.SHCLIPS||[],L=window.LVID||{m:[]},KX=window.KERKL||{SYM:[],T:{}},MF=window.MINIFRAGEN||[],TOP=(window.LGEN&&LGEN.TOP)||{};
const HANDY=!!window.UNI_HANDY;
const K=['m','pm','inf','wr','mk'];
const HEX={m:'#3b74e0',pm:'#c2611b',inf:'#7c4dcc',wr:'#cf3553',mk:'#0f8a77'};
const SN={m:'Mathe',pm:'PM',inf:'Informatik',wr:'Recht',mk:'Marketing'};
const SRC={pm:'PM',inf:'INF',wr:'WR',mk:'MK'};
const UL={T1:'2000-01-01',T2:'2026-12-22',T3:'2027-01-05',T4:'2027-01-12',INF:'2027-01-05',WR:'2027-01-05',MK:'2027-01-05',PM:'2027-01-05'};
// Mini-Fragen-Abschnitt -> Lektion (Index in LVID[fach])
const SEC={pm:{wert:0,mob:1,betrieb:2,ziele:3,gestaltung:4,pps:5,lean:7,qfd:8,unsicher:9},
 inf:{zahlen:0,rechnen:1,bool:3,kanf:4,schaltung:5,strukto:6,konsole:'Windows und Konsole',sicherung:7,sicherheit:8,internet:8,netz:8},
 wr:{recht:0,gewalten:0,va:1,rmk:2,schutz:2,bgb:3,gf:4,vertrag:5,vertretung:6,nichtig:7,schuld:8,stoerung:9,kauf:10,fristen:11,rechtspflege:12,arbeit:13,handel:14},
 mk:{grundlagen:0,abgrenzung:1,segment:2,mafo:3,konzeption:4,neuprodukt:5,programm:6,preis:7,distribution:9,kommunikation:10,mhb:11}};
// Fragen, die ein Bild oder einen Text der Lernseite voraussetzen, passen nicht in den Feed
const CTX=/Einstieg|Bild vom|bild\b|Treppenbild|Fußballbild|Alltagsbild|laut Folie|Folie \d|Lückengrafik|Probeklausur|Kartoffelfall|Planetenträg|Schneiderin|oben|unten|Grafik|Abbildung/i;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md=s=>U.kmd?U.kmd(s):esc(s);
const today=()=>U.todayS();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fmtD=d=>{try{return new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'})}catch(e){return d}};

/* ---------- Speicher ---------- */
let loc={S:{},H:{},Q:{},E:{}};
const mergeM=(a,b)=>{const o={...(a||{})};Object.entries(b||{}).forEach(([k,v])=>{if(!(k in o)||Math.abs(v)>Math.abs(o[k]))o[k]=v});return o};
function SH(){const s=U.st.set.sh||{};const o={};['S','H','Q','E'].forEach(k=>o[k]=mergeM(s[k],loc[k]));return o}
let wt=null;
function put(k,id,v){loc[k]={...loc[k],[id]:v};clearTimeout(wt);wt=setTimeout(flush,2500)}
function flush(){wt=null;const o=SH();U.st.set={...U.st.set,sh:o};U.write('settings/main',U.st.set);loc={S:{},H:{},Q:{},E:{}};}
addEventListener('pagehide',()=>{if(wt){clearTimeout(wt);flush()}});
let LV={};try{LV=JSON.parse(localStorage.getItem('lernVideos')||'{}')||{}}catch(e){}
const isSeen=it=>{const v=SH().S[it.id]||0;return v>0||(v===0&&!!(it.vid&&LV[it.vid]))};
function markSeen(it){if(isSeen(it))return;put('S',it.id,Date.now());if(it.vid){LV[it.vid]=1;try{localStorage.setItem('lernVideos',JSON.stringify(LV))}catch(e){}}
 const el=feed&&feed.querySelector(`.sl[data-i="${it.n}"] [data-seen]`);el&&el.classList.add('on');updCount()}
const isFav=id=>(SH().H[id]||0)>0;

/* ---------- Themen und Inhalte ---------- */
let TD=null;
function topDate(){if(TD)return TD;TD={};for(let x='2026-12-15';x<='2027-01-21';x=U.add(x,1)){const p=U.plan(x);if(p.title&&!TD[p.title])TD[p.title]=x}
 TD['Mengen, Zahlbereiche, Potenz- und Logarithmenregeln']='2000-01-01';return TD}
let BL=null;
function blocks(){if(BL)return BL;BL=[];const td=topDate();
 (L.m||[]).forEach(([t,vs],i)=>{const tp=TOP[t];const ex=Object.entries(KX.T).filter(([k,x])=>x.p===t);
  BL.push({k:'m',key:'m|'+t,t,i,d:td[t]||'2099-01-01',src:tp?tp[1]:'T1',vs,ex,
   qs:MF.filter(q=>q.s==='m'&&tp&&q.src===tp[1]&&tp[2].includes(q.sec)&&!CTX.test(q.q)),xk:ex.map(e=>e[0])})});
 ['pm','inf','wr','mk'].forEach(k=>{const ls=(L[k]||[]).map(([t,vs],i)=>({k,key:k+'|'+t,t,i,src:SRC[k],vs,ex:[],qs:[]}));
  MF.filter(q=>q.s===k&&!CTX.test(q.q)).forEach(q=>{const m=SEC[k][q.sec];if(m===undefined)return;
   let b=typeof m==='number'?ls[m]:ls.find(x=>x.t===m);if(!b){b={k,key:k+'|'+m,t:m,i:ls.length,src:SRC[k],vs:[],ex:[],qs:[]};ls.push(b)}b.qs.push(q)});
  BL.push(...ls)});
 return BL}
function explained(b){const sh=SH();if(sh.E[b.key])return true;
 if(b.k==='m'){if(b.d<=today())return true;const ex=U.st.set.kExp||{};return (b.xk||[]).some(k=>ex[k])}
 return (UL[b.src]||'2000-01-01')<=today()}
function status(b){if(b.k!=='m')return 'Lektion '+(b.i+1);const t=today();if(b===jetzt())return 'Heute dran laut Lernplan';
 return b.d>t?'Vorschau · im Lernplan ab '+fmtD(b.d):'Schon dran gewesen · Wiederholung'}
let JZ;function jetzt(){if(JZ!==undefined)return JZ;const t=today(),m=blocks().filter(b=>b.k==='m'&&b.d<=t);JZ=m.sort((a,b)=>a.d<b.d?1:-1)[0]||null;return JZ}
let NID=0;
function itemsOf(b,o){const out=[];
 const own=b.vs.filter(v=>v[0].startsWith('own:')),yt=b.vs.filter(v=>!v[0].startsWith('own:'));
 CL.filter(c=>c[1]===b.k&&c[2]===b.i).forEach(c=>out.push({ty:'p',id:'c:'+c[0],f:c[0],ti:c[3],len:c[4],b}));
 own.forEach(v=>out.push({ty:'o',id:'v:'+v[0],vid:v[0],f:v[0].slice(4),ti:v[1],ch:v[2],len:v[3],b}));
 // Erklärung und Video abwechselnd, damit es nicht zu textlastig wird
 const ex=b.ex.map(([k,x])=>({ty:'e',id:'e:'+k,ti:k.split('|')[1],body:x.e,b})).filter(it=>!o.unseen||!isSeen(it)).slice(0,o.maxE||99);
 const ys=yt.map(v=>({ty:'y',id:'v:'+v[0],vid:v[0],ti:v[1],ch:v[2],len:v[3],b})).filter(it=>!o.unseen||!isSeen(it)).slice(0,o.maxY||99);
 for(let i=0;i<Math.max(ex.length,ys.length);i++){ex[i]&&out.push(ex[i]);ys[i]&&out.push(ys[i])}
 return out}
function qsOf(b,n){const sh=SH();return shuffle(b.qs.filter(q=>!(sh.Q['q:'+q.id]>0))).slice(0,n).map(q=>({ty:'q',id:'q:'+q.id,q,b}))}
function symItems(){return KX.SYM.map((s,i)=>({ty:'s',id:'s:'+i,s,b:{k:'m',key:'m|_sym',t:'Zeichen-Lexikon'}}))}
function build(mode){JZ=undefined;const all=blocks();let out=[],rest=[];
 const add=(b,o)=>{const its=itemsOf(b,o);its.forEach(it=>(isSeen(it)?rest:out).push(it));if(explained(b))out.push(...qsOf(b,o.q||2))};
 if(mode==='fav'){const h=SH().H;const byId={};all.forEach(b=>itemsOf(b,{}).forEach(it=>byId[it.id]=it));symItems().forEach(it=>byId[it.id]=it);
  MF.forEach(q=>{const b=all.find(x=>x.qs.includes(q));if(b)byId['q:'+q.id]={ty:'q',id:'q:'+q.id,q,b}});
  out=Object.entries(h).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).map(([id])=>byId[id]).filter(Boolean);rest=[]}
 else if(mode==='fy'){const t=today(),jz=jetzt();
  const A=all.filter(b=>b.k==='m'&&b.d<=t&&b!==jz).sort((a,b)=>a.d<b.d?1:-1),C=all.filter(b=>b.k==='m'&&b.d>t).sort((a,b)=>a.d<b.d?-1:1);
  const B={};['pm','inf','wr','mk'].forEach(k=>B[k]=all.filter(b=>b.k===k));
  if(jz)add(jz,{q:3});if(C[0])add(C.shift(),{maxY:2,maxE:2,unseen:1,q:2});
  let r=0;const ok=['pm','inf','wr','mk'];
  while(A.length||C.length||ok.some(k=>B[k].length)){const k=ok[r%4];r++;if(B[k].length)add(B[k].shift(),{maxY:2,maxE:2,unseen:1,q:2});
   if(r%2===0){const m=A.length?A.shift():C.shift();if(m)add(m,{maxY:2,maxE:2,unseen:1,q:2})}
   if(r>200)break}
 }else{const bs=all.filter(b=>b.k===mode);
  if(mode==='m'){const t=today(),jz=jetzt();const A=bs.filter(b=>b.d<=t&&b!==jz).sort((a,b)=>a.d<b.d?1:-1),C=bs.filter(b=>b.d>t);if(jz)add(jz,{q:3});C.concat(A).forEach(b=>add(b,{q:3}))}
  else bs.forEach(b=>add(b,{q:3}))}
 if(mode==='fy'||mode==='m'){const sy=symItems().filter(it=>!isSeen(it));let j=0;const o2=[];out.forEach((it,i)=>{o2.push(it);if(i%7===3&&sy[j])o2.push(sy[j++])});out=o2}
 // nichts doppelt (z. B. dasselbe eigene Video in zwei Themen)
 const seen=new Set();const uniq=a=>a.filter(it=>!seen.has(it.id)&&seen.add(it.id));
 out=uniq(out);rest=uniq(rest).filter(it=>it.ty!=='q');
 return {out,rest}}

/* ---------- Darstellung ---------- */
const host=document.getElementById('v-shorts');if(!host)return;
const css=document.createElement('style');css.textContent=`
body.shon{overflow:hidden}body.shon #ldock{display:none!important}
#shl{position:fixed;inset:0;z-index:60;background:#000;color:#fff;display:none;font-family:Inter,system-ui,sans-serif}
body.shon #shl{display:block}
#shf{position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none}
#shf::-webkit-scrollbar{display:none}
.sl{position:relative;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;display:flex;align-items:center;justify-content:center}
.sl .bg{position:absolute;inset:0;opacity:.55}
.sl .mid{position:relative;width:min(100%,560px);padding:calc(env(safe-area-inset-top) + 72px) 66px 150px 18px;max-height:100%;box-sizing:border-box;overflow-y:auto;scrollbar-width:none}
.sl .mid::-webkit-scrollbar{display:none}
.sl video,.sl iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#111;display:block}
.sl.vy .mid,.sl.vo .mid{padding-right:18px}
.sl video.pv{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;object-fit:contain;border-radius:0;background:transparent}
.sl.vp .bg{opacity:.35}
.sl .needsnd{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:4;background:rgba(0,0,0,.65);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:10px 16px;font-weight:700;font-size:15px;display:none}.sl.nsnd .needsnd{display:block}
.sl .pbar{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.2);z-index:3}.sl .pbar i{display:block;height:100%;width:0;background:#fff}
.sl.vp .meta{background:linear-gradient(transparent,rgba(0,0,0,.55));padding-top:24px}
.sl .kind{display:inline-flex;gap:6px;align-items:center;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.85;margin-bottom:10px}
.sl h3{font-size:clamp(22px,5.6vw,30px);line-height:1.15;margin:0 0 12px;letter-spacing:-.01em}
.sl .txt{font-size:17px;line-height:1.55}
.sl .txt .katex{font-size:1.05em}
.sl .txt.lg{font-size:15px;line-height:1.5}
.sl .meta{position:absolute;left:0;right:0;bottom:0;padding:40px 76px calc(env(safe-area-inset-bottom) + 18px) 16px;background:linear-gradient(transparent,rgba(0,0,0,.75));pointer-events:none}
.sl .meta *{pointer-events:auto}
.sl .chip{display:inline-block;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;margin-right:6px}
.sl .meta .tp{font-weight:700;font-size:15px;margin:8px 0 2px}
.sl .meta .st{font-size:13px;opacity:.8}
.sl .rail{position:absolute;right:10px;bottom:calc(env(safe-area-inset-bottom) + 96px);display:flex;flex-direction:column;gap:16px;align-items:center;z-index:2}
.sl .rail button,.sl .rail a{width:48px;height:48px;border-radius:999px;border:0;background:rgba(255,255,255,.16);color:#fff;display:grid;place-items:center;font-size:21px;text-decoration:none;cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.sl .rail small{display:block;font-size:10px;text-align:center;margin-top:3px;opacity:.85}
.sl .rail .on{background:#fff;color:#e11d48}
.sl .rail [data-seen].on{color:#16a34a}
.sl .ytc{border-radius:16px;padding:22px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18)}
.sl .ytc .big{display:flex;align-items:center;gap:12px;margin-top:14px;background:#e11d1d;color:#fff;text-decoration:none;font-weight:700;border-radius:12px;padding:14px 16px;font-size:17px}
.sl .ytc .big span{font-size:24px}
.sl .ytc p{margin:10px 0 0;font-size:14px;opacity:.85}
.sl .opts{display:grid;gap:10px;margin-top:6px}
.sl .opts button{font:inherit;font-size:17px;text-align:left;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:14px 16px;min-height:52px;cursor:pointer}
.sl .opts button.r{background:#16a34a;border-color:#16a34a}.sl .opts button.f{background:#dc2626;border-color:#dc2626}
.sl .fb{margin-top:12px;font-size:16px;line-height:1.5;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.1)}
.sl .sym{font-size:72px;line-height:1;margin:6px 0 14px}
.sl .yfb{display:inline-block;margin-top:10px;font-size:13px;color:#fff;opacity:.8}
.sl .vbar{height:3px;background:rgba(255,255,255,.25);border-radius:3px;margin-top:8px;overflow:hidden}.sl .vbar i{display:block;height:100%;width:0;background:#fff}
.sl .tap{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;opacity:0;transition:opacity .2s;pointer-events:none}
.sl.paused .tap{opacity:.85}
#shtop{position:absolute;left:0;right:0;top:0;z-index:3;display:flex;gap:8px;align-items:center;padding:calc(env(safe-area-inset-top) + 10px) 10px 14px;background:linear-gradient(rgba(0,0,0,.7),transparent)}
#shtop .chips{flex:1;overflow-x:auto!important;display:flex!important;flex-wrap:nowrap!important;gap:6px;overflow-x:auto;scrollbar-width:none}#shtop .chips::-webkit-scrollbar{display:none}
#shtop .chips a{flex:none;color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.14);white-space:nowrap}
#shtop .chips a.on{background:#fff;color:#000}
#shtop .x{flex:none;width:40px;height:40px;border-radius:999px;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:20px;cursor:pointer}
#shcount{flex:none;font-size:12px;opacity:.8;white-space:nowrap}
#shhint{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 120px);transform:translateX(-50%);z-index:4;background:rgba(0,0,0,.65);padding:10px 16px;border-radius:999px;font-size:14px;font-weight:600;pointer-events:none;animation:shb 1.4s ease-in-out infinite}
@keyframes shb{50%{transform:translate(-50%,-10px)}}
.sl.end .mid{text-align:center}.sl.end button{font:inherit;font-weight:700;margin-top:16px;padding:12px 18px;border-radius:12px;border:0;background:#fff;color:#000;cursor:pointer}
#shheute{display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit}
#shheute .pl{flex:none;width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#e11d48,#7c3aed);color:#fff;display:grid;place-items:center;font-size:20px}
.bnav{grid-template-columns:none!important;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
@media(min-width:761px){.sl .mid{padding-left:24px}}
`;document.head.appendChild(css);
host.innerHTML=`<div id="shl" role="dialog" aria-label="Lern-Shorts"><div id="shtop"><nav class="chips" id="shchips" aria-label="Filter"></nav><button class="x" id="shx" aria-label="Shorts schließen">✕</button></div><div id="shf" tabindex="-1"></div></div>`;
const feed=document.getElementById('shf'),chips=document.getElementById('shchips');
let mode='fy',list=[],cur=-1,timers={},lastV='heute',obs=null,sound=localStorage.getItem('shsnd')!=='0';

function bgOf(b){const c=HEX[b.k]||'#3b74e0';return `background:radial-gradient(120% 80% at 20% 10%,${c},transparent 70%),radial-gradient(120% 90% at 90% 100%,${c}99,#000 75%)`}
function metaHTML(it){const b=it.b;return `<div class="meta"><span class="chip" style="background:${HEX[b.k]}">${esc(SN[b.k])}</span>${it.ty==='q'?'<span class="chip" style="background:rgba(255,255,255,.2)">Frage</span>':''}
 <div class="tp">${esc(b.t)}</div><div class="st">${esc(b.key==='m|_sym'?'Zeichen, die in den Folien vorkommen':status(b))}</div></div>`}
function railHTML(it){const more=it.b.k==='m'&&U.LS&&U.LS[it.b.src]&&it.b.key!=='m|_sym'?U.LS[it.b.src]:(it.ty==='s'?'#karten/lexikon':'lernvideos.html#'+it.b.k);
 return `<div class="rail"><div><button data-fav class="${isFav(it.id)?'on':''}" aria-label="Merken">♥</button><small>Merken</small></div>
 ${it.ty==='q'?'':`<div><button data-seen class="${isSeen(it)?'on':''}" aria-label="Als gesehen markieren">✓</button><small>Gesehen</small></div>`}
 ${(it.ty==='y'&&HANDY)||it.ty==='p'?`<div><button data-snd aria-label="Ton an oder aus">${sound?'🔊':'🔇'}</button><small>Ton</small></div>`:''}
 ${it.ty==='p'?`<div><a href="folien.html#${esc(it.f.replace(/^shorts\/|\.mp4$/g,''))}" aria-label="Folie dazu mit Seitenzahl">📄</a><small>Folie</small></div>`:''}
 <div><a href="${esc(more)}" ${more.startsWith('http')?'target="_blank" rel="noopener"':''} aria-label="Mehr dazu">↗</a><small>Mehr</small></div></div>`}
function bodyHTML(it){
 if(it.ty==='p')return '';
 if(it.ty==='o')return `<div class="kind">▶ Eigene Animation · ${esc(it.len)} Min.</div><h3>${esc(it.ti)}</h3><video muted playsinline loop preload="none" src="${esc(it.f)}#t=0.1"></video><div class="vbar"><i></i></div>`;
 if(it.ty==='y'){const u='https://www.youtube.com/watch?v='+encodeURIComponent(it.vid);
  if(HANDY)return `<div class="kind">▶ ${esc(it.ch)} · ${esc(it.len)} Min.</div><h3>${esc(it.ti)}</h3><div class="yt" data-yt="${esc(it.vid)}" style="aspect-ratio:16/9;border-radius:12px;background:#111"></div><a class="yfb" href="${u}" target="_blank" rel="noopener">Startet nicht? Auf YouTube öffnen ↗</a>`;
  return `<div class="kind">▶ YouTube · ${esc(it.len)} Min.</div><div class="ytc"><h3>${esc(it.ti)}</h3><div style="opacity:.85">${esc(it.ch)}</div><a class="big" href="${u}" target="_blank" rel="noopener" data-open><span>▶</span>Auf YouTube ansehen</a><p>Öffnet sich in einem neuen Tab. Danach hierher zurück und weiterwischen. In der Handy-App läuft das Video direkt hier.</p></div>`}
 if(it.ty==='e')return `<div class="kind">💡 Kurz erklärt</div><h3>${esc(it.ti)}</h3><div class="txt${it.body.length>380?' lg':''}">${md(it.body)}</div>`;
 if(it.ty==='s')return `<div class="kind">🔣 Zeichen erklärt</div><div class="sym">${md('$'+it.s[1]+'$')}</div><h3>${esc(it.s[2])}</h3><div class="txt">${md(it.s[3])}</div>`;
 if(it.ty==='q'){const q=it.q,ord=it.ord||(it.ord=shuffle(q.o.map((_,i)=>i)));
  return `<div class="kind">❓ Kurze Frage${it.fresh?' · zu dem, was du gerade gesehen hast':''}</div><h3>${md(q.q)}</h3><div class="opts">${ord.map(i=>`<button data-o="${i}">${md(q.o[i])}</button>`).join('')}</div><div class="fb" hidden></div>`}
 return ''}
function slideHTML(it,n){it.n=n;return `<section class="sl v${it.ty}" data-i="${n}"><div class="bg" style="${bgOf(it.b)}"></div>${it.ty==='p'?`<video class="pv" muted playsinline loop preload="none" src="${esc(it.f)}#t=0.1" aria-label="${esc(it.ti)}"></video><div class="pbar"><i></i></div><button class="needsnd" data-unmute>🔊 Tippen für Ton</button>`:''}<div class="mid">${bodyHTML(it)}</div>${metaHTML(it)}${railHTML(it)}<div class="tap" aria-hidden="true">▶</div></section>`}
function endHTML(){const n=list.filter(it=>!isSeen(it)&&it.ty!=='q').length;
 return `<section class="sl end" data-end><div class="bg" style="background:radial-gradient(circle at 50% 30%,#7c3aed,#000 70%)"></div><div class="mid"><div class="sym">🎉</div><h3>${mode==='fav'?'Das waren alle gemerkten Clips':'Für diesen Filter hast du alles durch'}</h3><div class="txt">${mode==='fav'?'Merke dir Clips mit dem Herz, dann landen sie hier.':'Neues kommt, sobald der Lernplan das nächste Thema erreicht. Oder wähle oben ein anderes Fach.'}</div><button data-again>Von vorn, mit schon Gesehenem</button></div></section>`}
let withSeen=false;
function render(){const r=build(mode);list=withSeen?r.out.concat(r.rest):r.out;if(!list.length&&r.rest.length&&mode!=='fav'){list=r.rest}
 chips.innerHTML=[['fy','Für dich'],...K.map(k=>[k,SN[k]]),['fav','♥ Gemerkt']].map(([k,n])=>`<a href="#shorts${k==='fy'?'':'/'+k}" class="${k===mode?'on':''}">${esc(n)}<span class="n"></span></a>`).join('')+'<a href="folien.html">📄 Folie + Video</a>';
 stopAll();cur=-1;feed.innerHTML=list.map(slideHTML).join('')+endHTML();feed.scrollTop=0;observe();updCount();
 if(!localStorage.getItem('shhint')){const h=document.createElement('div');h.id='shhint';h.textContent='Nach oben wischen ↑';document.getElementById('shl').appendChild(h);
  const off=()=>{h.remove();try{localStorage.setItem('shhint','1')}catch(e){}feed.removeEventListener('scroll',off)};feed.addEventListener('scroll',off,{passive:true});setTimeout(()=>h.remove(),6000)}}
function updCount(){const c=chips.querySelector('a.on .n');if(!c)return;const n=list.filter(it=>it.ty!=='q'&&!isSeen(it)).length;c.textContent=n?' · '+n+' neu':''}
function observe(){obs&&obs.disconnect();obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>=.6){const i=e.target.dataset.i;activate(i===undefined?-1:+i)}})},{root:feed,threshold:[.6]});
 feed.querySelectorAll('.sl').forEach(s=>obs.observe(s))}
function slEl(n){return feed.querySelector(`.sl[data-i="${n}"]`)}
function stopAll(){Object.values(timers).forEach(clearTimeout);timers={};feed.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});feed.querySelectorAll('.yt').forEach(y=>y.innerHTML='')}
function activate(n){if(n===cur)return;const prev=slEl(cur);if(prev){const v=prev.querySelector('video');v&&v.pause();const y=prev.querySelector('.yt');if(y)y.innerHTML='';prev.classList.remove('paused')}
 Object.values(timers).forEach(clearTimeout);timers={};cur=n;if(n<0)return;const it=list[n],el=slEl(n);if(!it||!el)return;
 if(it.ty==='o'||it.ty==='p'){const v=el.querySelector('video'),bar=el.querySelector('.vbar i,.pbar i');v.currentTime=0;v.muted=!(it.ty==='p'&&sound);el.classList.remove('nsnd');
  v.play().catch(()=>{if(!v.muted){v.muted=true;v.play().then(()=>el.classList.add('nsnd')).catch(()=>el.classList.add('paused'))}else el.classList.add('paused')});
  v.ontimeupdate=()=>{if(v.duration){bar.style.width=(v.currentTime/v.duration*100)+'%';if(v.currentTime>v.duration*.8)seenNow(it)}}}
 else if(it.ty==='y'&&HANDY){const y=el.querySelector('.yt');y.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(it.vid)}?autoplay=1&mute=${sound?0:1}&playsinline=1&rel=0&modestbranding=1&enablejsapi=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(it.ti)}"></iframe>`;
  timers.s=setTimeout(()=>seenNow(it),25000)}
 else if(it.ty==='e'||it.ty==='s')timers.s=setTimeout(()=>seenNow(it),4000);
 // nächstes eigenes Video schon mal laden
 const nx=list[n+1];if(nx&&(nx.ty==='o'||nx.ty==='p')){const v=slEl(n+1)&&slEl(n+1).querySelector('video');if(v&&v.preload==='none')v.preload='auto'}}
function seenNow(it){markSeen(it);if(it.ty!=='q')explain(it)}
/* Erklärung gesehen -> Thema gilt als erklärt; 2 Fragen dazu direkt danach einschieben */
function explain(it){const b=it.b;if(!b||!b.qs||!b.qs.length)return;const was=explained(b);if(!SH().E[b.key])put('E',b.key,Date.now());if(was)return;
 if(list.some((x,i)=>i>it.n&&x.ty==='q'&&x.b===b))return;
 let at=it.n;while(list[at+1]&&list[at+1].b===b&&list[at+1].ty!=='q')at++;
 const qs=qsOf(b,2);qs.forEach(q=>q.fresh=1);if(!qs.length)return;
 list.splice(at+1,0,...qs);
 // neu nummerieren, ohne die schon gezeigten Folien neu aufzubauen
 const els=[...feed.querySelectorAll('.sl[data-i]')];const ref=els[at+1]||feed.querySelector('[data-end]');
 const tmp=document.createElement('div');tmp.innerHTML=qs.map((q,j)=>slideHTML(q,at+1+j)).join('');
 [...tmp.children].forEach(c=>{feed.insertBefore(c,ref);obs&&obs.observe(c)});
 for(let i=at+1+qs.length;i<list.length;i++)list[i].n=i;
 els.slice(at+1).forEach((e,j)=>e.dataset.i=at+1+qs.length+j)}
feed.addEventListener('click',e=>{const sl=e.target.closest('.sl');if(!sl)return;
 if(e.target.closest('[data-again]')){withSeen=true;render();return}
 const n=+sl.dataset.i,it=list[n];if(!it)return;
 const fb=e.target.closest('[data-fav]');if(fb){const on=!isFav(it.id);put('H',it.id,on?Date.now():-Date.now());fb.classList.toggle('on',on);U.toast&&U.toast(on?'Gemerkt ♥ (Filter „Gemerkt“)':'Nicht mehr gemerkt');return}
 const sb=e.target.closest('[data-seen]');if(sb){if(isSeen(it)){put('S',it.id,-Date.now());sb.classList.remove('on');if(it.vid){delete LV[it.vid];try{localStorage.setItem('lernVideos',JSON.stringify(LV))}catch(x){}}updCount()}else seenNow(it);return}
 if(e.target.closest('[data-unmute]')){const v=sl.querySelector('video.pv');if(v){v.muted=false;v.play().catch(()=>{})}sl.classList.remove('nsnd');return}
 const snd=e.target.closest('[data-snd]');if(snd){sound=!sound;try{localStorage.setItem('shsnd',sound?'1':'0')}catch(x){}feed.querySelectorAll('[data-snd]').forEach(b=>b.textContent=sound?'🔊':'🔇');
  const pv=sl.querySelector('video.pv');if(pv){pv.muted=!sound;sl.classList.remove('nsnd');if(sound&&pv.paused){pv.play().catch(()=>{});sl.classList.remove('paused')}}
  const f=sl.querySelector('iframe');f&&f.contentWindow&&f.contentWindow.postMessage(JSON.stringify({event:'command',func:sound?'unMute':'mute',args:[]}),'*');return}
 if(e.target.closest('[data-open]')){seenNow(it);return}
 const ob=e.target.closest('[data-o]');if(ob&&it.ty==='q'){if(sl.dataset.done)return;sl.dataset.done=1;const ok=+ob.dataset.o===it.q.a;
  sl.querySelectorAll('[data-o]').forEach(b=>{if(+b.dataset.o===it.q.a)b.classList.add('r');else if(b===ob)b.classList.add('f')});
  const f=sl.querySelector('.fb');f.hidden=false;f.innerHTML=(ok?'<b>Richtig!</b> ':'<b>Nicht ganz.</b> ')+md(it.q.w||'')+'<div style="opacity:.7;font-size:13px;margin-top:6px">Weiterwischen ↑</div>';
  put('Q',it.id,ok?Date.now():-Date.now());markSeen(it);return}
 if((it.ty==='o'||it.ty==='p')&&!e.target.closest('a,button')){const v=sl.querySelector('video');if(v.paused){v.play().catch(()=>{});sl.classList.remove('paused')}else{v.pause();sl.classList.add('paused')}}});
document.getElementById('shx').onclick=()=>{location.hash='#'+(lastV&&lastV!=='shorts'?lastV:'heute')};
addEventListener('keydown',e=>{if(!document.body.classList.contains('shon'))return;
 if(e.key==='Escape'){document.getElementById('shx').click();return}
 if(['ArrowDown','ArrowUp','PageDown','PageUp','j','k'].includes(e.key)&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();const dn=['ArrowDown','PageDown','j'].includes(e.key);feed.scrollBy({top:(dn?1:-1)*feed.clientHeight,behavior:'smooth'})}
 if(e.key===' '&&cur>=0&&list[cur]&&/^[op]$/.test(list[cur].ty)){e.preventDefault();slEl(cur).click()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){const el=slEl(cur);const v=el&&el.querySelector('video');v&&v.pause()}});
// Wischen per Mausrad am PC: ein Schritt pro Geste
let wl=0;feed.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<8)return;e.preventDefault();const t=Date.now();if(t-wl<550)return;wl=t;feed.scrollBy({top:Math.sign(e.deltaY)*feed.clientHeight,behavior:'smooth'})},{passive:false});

function open(sub){const m=sub==='fav'||K.includes(sub)?sub:'fy';document.body.classList.add('shon');U.kKatex&&U.kKatex();
 if(m!==mode||!list.length){mode=m;withSeen=false;render()}else if(cur>=0){const c=cur;cur=-1;activate(c)}feed.focus({preventScroll:true})}
function close(){document.body.classList.remove('shon');stopAll();cur=-1;if(wt){clearTimeout(wt);flush()}}
(U.onRoute=U.onRoute||[]).push(v=>{if(v==='shorts'){open(location.hash.slice(1).split('/')[1])}else{if(document.body.classList.contains('shon'))close();lastV=v;if(v==='heute')heute()}});
const prevK=U.onKatex;U.onKatex=()=>{try{prevK&&prevK()}catch(e){}feed.querySelectorAll('.sl[data-i]').forEach(el=>{const it=list[+el.dataset.i];if(it&&/^[esq]$/.test(it.ty)&&!el.dataset.done)el.querySelector('.mid').innerHTML=bodyHTML(it)})};
/* Karte auf Heute */
function heute(){const lern=document.getElementById('lern');if(!lern)return;let c=document.getElementById('shcard');
 if(!c){c=document.createElement('div');c.className='card';c.id='shcard';lern.after(c)}
 let n=0,t='';try{const r=build('fy');n=r.out.filter(it=>it.ty!=='q').length;const jz=jetzt();t=jz?jz.t:''}catch(e){}
 c.innerHTML=`<a id="shheute" href="#shorts"><span class="pl" aria-hidden="true">▶</span><span style="flex:1"><b>Lern-Shorts</b><span class="small muted" style="display:block">${n?n+' neue Clips und Häppchen zum Durchwischen':'Alles gesehen, neue Clips kommen mit dem Lernplan'}${t?' · Thema: '+esc(t):''}</span></span><span aria-hidden="true">›</span></a>`}
(U.onAll=U.onAll||[]).push(()=>{if(document.body.dataset.v==='heute')heute()});
if(location.hash.startsWith('#shorts'))open(location.hash.slice(1).split('/')[1]);else heute();
U.shorts={build,blocks};
})();
