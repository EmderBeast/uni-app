/* Abgleich zwischen Claude-Fassung und Handy-App (ohne Server).
   - Jede Schreibaktion merkt sich ihre Zeit (unimt). Beim Zusammenführen gewinnt je Dokument die neuere Fassung.
   - Lernzeit (log) und Karten-Tageszähler (cardlog) werden addiert: jede Seite merkt sich, was von der anderen
     schon übernommen wurde (unik), daher zählt nichts doppelt, auch bei mehrfachem Abgleich.
   - Übertragung als Code (Zwischenablage) oder Datei. */
(()=>{
const HANDY=!!window.UNI_HANDY,ME=HANDY?'handy':'claude',OTHER=HANDY?'claude':'handy';
const NAME={handy:'Handy-App',claude:'Claude-App'};
const COLL={checks:'checks',notes:'notes',cards:'cards',blatt:'blatt',fehler:'fehler',lp:'lp',probe:'probe',sitzung:'sitzung',eigen:'eigenkarten'};
const ADD={log:'log',cardlog:'cardlog'};
const DOCS={set:'settings/main',tr:'trainer/main'};
const P2K={};Object.entries(COLL).forEach(([k,c])=>P2K[c]=k);Object.entries(ADD).forEach(([k,c])=>P2K[c]=k);
const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let MT=J('unimt',{}),K=J('unik',{}),INFO=J('uniabgl',{});
K[OTHER]=K[OTHER]||{};
let db=null,mtT=null;
const saveMT=()=>{S('unimt',MT);if(db){clearTimeout(mtT);mtT=setTimeout(()=>{db.doc('sync/mt').set({m:JSON.stringify(MT)}).catch(()=>{})},4000)}};
const saveK=()=>{S('unik',K);if(db)db.doc('sync/k').set({k:JSON.stringify(K)}).catch(()=>{})};
// von write() in index.html aufgerufen
window.uniMT=(path,mt)=>{if(path.startsWith('sync/')||path.startsWith('tutor/'))return;MT[path]=mt==null?Date.now():mt;saveMT()};

// Claude-Fassung: Zeitstempel und Übernahme-Stände geräteübergreifend in db halten
(async()=>{if(HANDY)return;try{if(!window.claude||!claude.use)return;db=await claude.use('db')}catch(e){db=null}if(!db)return;
 db.doc('sync/mt').onSnapshot(sn=>{if(!sn.exists)return;let o={};try{o=JSON.parse(sn.data().m||'{}')}catch(e){}
  let ch=false;Object.entries(o).forEach(([p,t])=>{if(!(MT[p]>=t)){MT[p]=t;ch=true}});if(ch)S('unimt',MT)},()=>{});
 db.doc('sync/k').onSnapshot(sn=>{if(!sn.exists||sn.metadata.fromCache)return;try{const o=JSON.parse(sn.data().k||'{}');if(o&&o[OTHER]){K=o;S('unik',K)}}catch(e){}},()=>{});
 db.doc('sync/info').onSnapshot(sn=>{if(sn.exists){INFO={...INFO,...sn.data()};S('uniabgl',INFO);paintInfo()}},()=>{})})();

const U=()=>window.UNI;
const num=v=>typeof v==='number'&&isFinite(v);
const own=(key,id)=>{ // eigener Anteil an einem addierten Dokument = Summe minus schon Übernommenes
 const cur=(U().st[key]||{})[id]||{},kn=((K[OTHER][key]||{})[id])||{},o={};
 Object.keys(cur).forEach(f=>{if(num(cur[f]))o[f]=Math.max(0,cur[f]-(num(kn[f])?kn[f]:0))});return o};

function snapshot(){
 const st=U().st,docs={},add={};
 Object.entries(COLL).forEach(([key,c])=>{Object.entries(st[key]||{}).forEach(([id,v])=>{if(v==null||v===false)return;const p=c+'/'+id;
  docs[p]=[MT[p]||0,key==='checks'?{v:true,at:MT[p]||0}:v]})});
 Object.entries(DOCS).forEach(([key,p])=>{const v=st[key];if(v&&Object.keys(v).length){const d=JSON.parse(JSON.stringify(v));if(key==='set')delete d.run;docs[p]=[MT[p]||0,d]}});
 Object.keys(MT).forEach(p=>{if(!(p in docs)){const c=p.split('/')[0];if(P2K[c]&&!ADD[P2K[c]])docs[p]=[MT[p],null]}});
 Object.entries(ADD).forEach(([key])=>{add[key]={};Object.keys(st[key]||{}).forEach(id=>{const o=own(key,id);if(Object.keys(o).length)add[key][id]=o})});
 return{app:'uni-abgleich',v:1,src:ME,at:Date.now(),docs,add,prof:J('professor',null)}}

/* ---------- Zusammenführen ---------- */
const tms=v=>{if(v==null)return 0;if(num(v))return v;const t=Date.parse(v);return isNaN(t)?0:t};
function newer(p,mine,theirs){ // true = fremde Fassung übernehmen
 const [mt,md]=mine,[tt,td]=theirs;
 if(md==null&&!mt)return td!=null; // haben wir nicht
 if(p.startsWith('cards/')&&md&&td){const a=tms(md.last_review),b=tms(td.last_review);if(a!==b)return b>a;if((td.reps||0)!==(md.reps||0))return(td.reps||0)>(md.reps||0)}
 if(tt!==mt)return tt>mt;
 return false}
function mergeTr(a,b){ // Trainer: je Aufgabentyp der Stand mit mehr Versuchen, Prüfungen vereinigt
 const r=JSON.parse(JSON.stringify(a&&a.S?a:{S:{stats:{},exams:[]},by:{}}));r.S.stats=r.S.stats||{};r.S.exams=r.S.exams||[];
 let ch=false;if(!b||!b.S)return[r,false];
 Object.entries(b.S.stats||{}).forEach(([id,s])=>{if(s&&(!r.S.stats[id]||(s.n||0)>(r.S.stats[id].n||0))){r.S.stats[id]=s;ch=true}});
 const seen=new Set(r.S.exams.map(x=>JSON.stringify(x)));(b.S.exams||[]).forEach(x=>{const j=JSON.stringify(x);if(!seen.has(j)){seen.add(j);r.S.exams.push(x);ch=true}});
 if(ch&&b.by)r.by={...(r.by||{}),...b.by};return[r,ch]}

function apply(data){
 if(!data||data.app!=='uni-abgleich')throw new Error('Das ist kein Abgleich-Code der Uni-App.');
 if(data.src===ME)throw new Error('Dieser Code kommt aus der '+NAME[ME]+' selbst. Lies ihn in der '+NAME[OTHER]+' ein.');
 const u=U(),st=u.st,mine=snapshot(),n={};const cnt=k=>n[k]=(n[k]||0)+1;
 Object.entries(data.docs||{}).forEach(([p,th])=>{
  if(!Array.isArray(th))return;const c=p.split('/')[0],id=p.slice(c.length+1),me=mine.docs[p]||[MT[p]||0,null];
  if(p==='trainer/main'){const[r,ch]=mergeTr(st.tr,th[1]);if(ch){st.tr=r;u.write('trainer/main',r,Math.max(th[0],MT[p]||0)||Date.now());cnt('Trainer')}return}
  if(p==='settings/main'){if(th[1]&&newer(p,me,th)){const d={...th[1],run:(st.set||{}).run||null};{const ms=(st.set||{}).sp,ts=th[1].sp;if(ms&&(!ts||(ms.at||0)>(ts.at||0)))d.sp=ms} /* Stundenplan: neuere Fassung behalten */st.set=d;u.write(p,d,th[0]);cnt('Einstellungen')}return}
  const key=P2K[c];if(!key||ADD[key]||!id)return;
  if(!newer(p,me,th))return;
  st[key]=st[key]||{};
  if(th[1]==null){delete st[key][id];u.write(p,null,th[0])}
  else if(key==='checks'){st.checks[id]=true;u.write(p,{v:true,at:th[1].at||th[0]},th[0])}
  else{st[key][id]=th[1];u.write(p,th[1],th[0])}
  cnt(key)});
 let mins=0;
 Object.entries(data.add||{}).forEach(([key,docs])=>{if(!ADD[key])return;K[OTHER][key]=K[OTHER][key]||{};st[key]=st[key]||{};
  Object.entries(docs).forEach(([id,o])=>{const kn=K[OTHER][key][id]||{},cur={...(st[key][id]||{})};let ch=false;
   Object.entries(o).forEach(([f,v])=>{if(!num(v))return;const d=v-(num(kn[f])?kn[f]:0);if(d){cur[f]=Math.max(0,(num(cur[f])?cur[f]:0)+d);ch=true;if(key==='log')mins+=d}});
   K[OTHER][key][id]={...o};if(ch){st[key][id]=cur;u.write(ADD[key]+'/'+id,cur);cnt(key)}})});
 saveK();
 if(data.prof){const p=J('professor',{}),q=data.prof;p.done={...(q.done||{}),...(p.done||{})};p.pos=p.pos||{};
  Object.entries(q.pos||{}).forEach(([id,s])=>{if(num(s)&&!(p.pos[id]>=s))p.pos[id]=s});S('professor',p)}
 INFO={...INFO,['von_'+OTHER]:Date.now()};S('uniabgl',INFO);if(db)db.doc('sync/info').set(INFO).catch(()=>{});
 try{u.all&&u.all();u.initTrainer&&u.initTrainer();u.onBlattSync&&u.onBlattSync();u.onProbeSync&&u.onProbeSync();u.renderDash&&u.renderDash()}catch(e){}
 return{n,mins}}

/* ---------- Kodieren ---------- */
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function pipe(u8,T){const s=new Blob([u8]).stream().pipeThrough(new T('gzip'));return new Uint8Array(await new Response(s).arrayBuffer())}
async function encode(obj){const raw=new TextEncoder().encode(JSON.stringify(obj));
 if(window.CompressionStream){try{return'UNI1.'+b64(await pipe(raw,CompressionStream))}catch(e){}}return'UNI0.'+b64(raw)}
async function decode(txt){txt=String(txt||'').trim();
 if(txt.startsWith('{'))return JSON.parse(txt);
 const m=txt.match(/UNI([01])\.([A-Za-z0-9_-]+)/);if(!m)throw new Error('Kein gültiger Code gefunden. Bitte den ganzen Code einfügen.');
 let u=unb64(m[2]);if(m[1]==='1'){if(!window.DecompressionStream)throw new Error('Dieser Browser kann den Code nicht entpacken.');u=await pipe(u,DecompressionStream)}
 return JSON.parse(new TextDecoder().decode(u))}

/* ---------- Oberfläche ---------- */
const css=document.createElement('style');css.textContent=`
#abglD{border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);padding:0;width:min(560px,94vw);max-height:90vh;box-shadow:0 20px 60px rgba(0,0,0,.3)}
#abglD::backdrop{background:rgba(0,0,0,.45)}#abglD .in{padding:20px;overflow:auto;max-height:90vh;box-sizing:border-box}
#abglD h3{margin:0 0 4px}#abglD h4{margin:18px 0 6px;font-size:15px}#abglD textarea{width:100%;box-sizing:border-box;min-height:84px;font:12px/1.35 ui-monospace,monospace;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);padding:8px}
#abglD .r{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}#abglD .x{position:absolute;right:10px;top:8px;background:none;border:0;font-size:22px;color:var(--mute);cursor:pointer}
#abglD .ok{color:#14a08a;font-weight:600}#abglD .er{color:#cf3553;font-weight:600}#abglD ol{padding-left:20px;margin:6px 0}#abglD li{margin:3px 0}`;
document.head.appendChild(css);
const LBL={checks:'Häkchen',notes:'Notizen',cards:'Karten',blatt:'Übungsblatt',fehler:'Fehlerheft',lp:'Mini-Fragen',probe:'Probeklausuren',sitzung:'Lernsitzungen',eigen:'eigene Karten',log:'Lerntage',cardlog:'Karten-Tage',Trainer:'Trainer',Einstellungen:'Einstellungen'};
const ago=t=>{if(!t)return'noch nie';const m=Math.round((Date.now()-t)/6e4);if(m<2)return'gerade eben';if(m<60)return'vor '+m+' Min.';const h=Math.round(m/60);if(h<36)return'vor '+h+' Std.';return'vor '+Math.round(h/24)+' Tagen'};
let D=null,curCode='';
function paintInfo(){const e=document.getElementById('abglInfo');if(e)e.textContent='Zuletzt aus der '+NAME[OTHER]+' übernommen: '+ago(INFO['von_'+OTHER])+'.'}
function build(){
 D=document.createElement('dialog');D.id='abglD';
 D.innerHTML=`<div class="in" style="position:relative"><button class="x" type="button" aria-label="Schließen">×</button>
 <h3>Lernstand abgleichen</h3><p class="small muted" style="margin:0">Du bist in der <b>${NAME[ME]}</b>. <span id="abglInfo"></span></p>
 <details style="margin-top:10px"><summary class="small">So geht's (1 Minute)</summary><ol class="small">
 <li>In der einen App „Code kopieren“ tippen.</li><li>Die andere App öffnen, unten bei „Code einfügen“ einfügen, „Übernehmen“.</li>
 <li>Dort danach auch „Code kopieren“ und in der ersten App einlesen. Dann sind beide gleich.</li></ol>
 <p class="small muted">Am Handy geht das direkt zwischen Handy-App und Claude-App. Am PC: Datei speichern, z. B. per WhatsApp an dich selbst schicken, und dort mit „Datei wählen“ einlesen. Neuere Änderungen gewinnen, Lernminuten werden addiert und zählen nie doppelt.</p></details>
 <h4>1 · Von hier mitnehmen</h4><div class="r"><button class="btn" id="abglCopy" type="button">Code kopieren</button><button class="btn ghost" id="abglFile" type="button">Als Datei speichern</button></div>
 <textarea id="abglOut" readonly hidden></textarea><p class="small muted" id="abglSize"></p>
 <h4>2 · Aus der ${NAME[OTHER]} übernehmen</h4><textarea id="abglIn" placeholder="Code hier einfügen (UNI1.…)"></textarea>
 <div class="r"><button class="btn" id="abglGo" type="button">Übernehmen</button><button class="btn ghost" id="abglPaste" type="button">Aus Zwischenablage</button><label class="btn ghost" style="display:inline-flex;align-items:center;cursor:pointer">Datei wählen<input type="file" id="abglPick" accept=".json,.txt,application/json,text/plain" hidden></label></div>
 <p id="abglMsg" class="small"></p></div>`;
 document.body.appendChild(D);
 const $=id=>D.querySelector('#'+id),msg=(t,ok)=>{const m=$('abglMsg');m.className='small '+(ok?'ok':'er');m.textContent=t};
 D.querySelector('.x').onclick=()=>D.close();D.addEventListener('click',e=>{if(e.target===D)D.close()});
 const fresh=async()=>{curCode=await encode(snapshot());$('abglSize').textContent='Code: '+Math.round(curCode.length/1024)+' KB';return curCode};
 $('abglCopy').onclick=async()=>{const c=await fresh();const o=$('abglOut');o.value=c;
  try{await navigator.clipboard.writeText(c);o.hidden=true;U().toast('Code kopiert. Jetzt in der '+NAME[OTHER]+' einfügen.')}
  catch(e){o.hidden=false;o.focus();o.select();U().toast('Bitte den markierten Code selbst kopieren')}};
 $('abglFile').onclick=async()=>{const c=await fresh();const d=new Date(),nm='uni-lernstand-'+ME+'-'+d.toISOString().slice(0,16).replace(/[T:]/g,'-')+'.txt';
  const f=new File([c],nm,{type:'text/plain'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})&&/iPhone|iPad|Android/.test(navigator.userAgent)){await navigator.share({files:[f],title:'Uni-Lernstand'});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nm;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);U().toast('Datei gespeichert: '+nm)}
  catch(e){const o=$('abglOut');o.value=c;o.hidden=false;o.select();U().toast('Speichern nicht erlaubt, bitte Code kopieren')}};
 const run=async txt=>{try{const data=await decode(txt);const r=apply(data);const parts=Object.entries(r.n).map(([k,v])=>v+' '+(LBL[k]||k));
   msg(parts.length?'Übernommen: '+parts.join(', ')+(r.mins?' · Lernzeit '+(r.mins>0?'+':'')+r.mins+' Min.':'')+'. Jetzt oben „Code kopieren“ und in der '+NAME[OTHER]+' einlesen, dann sind beide gleich.':'Alles war schon auf dem neuesten Stand.',true);
   $('abglIn').value='';paintInfo()}catch(e){msg(e.message||'Der Code ließ sich nicht lesen.',false)}};
 $('abglGo').onclick=()=>run($('abglIn').value);
 $('abglPaste').onclick=async()=>{try{const t=await navigator.clipboard.readText();$('abglIn').value=t;run(t)}catch(e){msg('Zwischenablage nicht erlaubt: lang ins Feld tippen und „Einfügen“ wählen.',false)}};
 $('abglPick').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(run);e.target.value=''};
}
function open(){if(!D)build();paintInfo();D.querySelector('#abglMsg').textContent='';D.querySelector('#abglOut').hidden=true;D.querySelector('#abglSize').textContent='';
 if(D.showModal)D.showModal();else D.setAttribute('open','')}
window.uniAbgleich=open;window.uniAbglAPI={snapshot,encode,decode,apply};
function addBtn(){const th=document.getElementById('theme');if(!th||document.getElementById('abglB'))return;const b=document.createElement('button');b.className='icb2';b.id='abglB';b.type='button';
 b.title='Lernstand mit der '+NAME[OTHER]+' abgleichen';b.setAttribute('aria-label','Abgleichen');
 b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3l4 4-4 4"/><path d="M3 7h18"/><path d="M7 21l-4-4 4-4"/><path d="M21 17H3"/></svg>';
 b.onclick=open;th.parentNode.insertBefore(b,th)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn();
if(location.hash==='#abgleich')setTimeout(open,600);
})();
