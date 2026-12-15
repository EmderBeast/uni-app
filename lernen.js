/* Geführte Lernsitzung: großer „Lernen“-Knopf auf Heute (#lern), Ansicht #lernen, Leiste unten (#ldock) in den anderen Ansichten.
   Reihenfolge nach Lernforschung: Abruf zuerst (Aufwärmen, fällige Fehler, fällige Karten), dann Neues aus dem Tagesauftrag,
   direkt danach Verständnis-Check (Mini-Frage aus dem Lernpfad + Aufgaben derselben Art mit neuen Zahlen aus lernen-gen.js),
   dann Üben, gemischt üben, Pausen nach ca. 45 Min., neue Karten, Abschlussfragen, Zusammenfassung.
   Stand je Tag in db sitzung/<datum> (über index.html synchronisiert). Braucht window.UNI, window.LGEN, window.MINIFRAGEN. */
(function(){
'use strict';
const U=window.UNI;if(!U)return;
const st=U.st;st.sitzung=st.sitzung||{};
const LG=window.LGEN,MF=window.MINIFRAGEN||[];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md=s=>U.kmd(String(s).replace(/\\\[([\s\S]+?)\\\]/g,(_,t)=>'$$'+t+'$$').replace(/\\\(([\s\S]+?)\\\)/g,(_,t)=>'$'+t+'$'));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const T=()=>U.todayS();
const host=document.getElementById('v-lernen'),card=document.getElementById('lern');
const PAUSE_AB=45,PAUSE_MIN=5;

/* ---------- Stil ---------- */
const css=`
#lern{padding:18px 20px}
.ln-top{display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.ln-go{display:inline-flex;align-items:center;gap:12px;border:0;border-radius:14px;padding:0 30px;min-height:64px;font:700 22px/1 Inter,system-ui;letter-spacing:-.02em;background:var(--board);color:var(--on,#fff);box-shadow:0 10px 24px -12px rgba(0,0,0,.45);cursor:pointer;transition:transform .12s,opacity .15s}
.ln-go:hover{transform:translateY(-1px)}.ln-go:active{transform:translateY(1px)}
.ln-go svg{width:26px;height:26px}
.ln-go.done{background:#1d6a47}
.ln-info{flex:1;min-width:220px}
.ln-info b{display:block;font-size:16px;margin-bottom:2px}
.ln-info span{color:var(--mute);font-size:14px}
.ln-pbar{height:6px;border-radius:9px;background:var(--line);overflow:hidden;margin-top:10px}.ln-pbar i{display:block;height:100%;background:var(--board);border-radius:9px;transition:width .3s}
.ln-plan{margin:12px 0 0;padding:0;list-style:none;font-size:14px}
.ln-plan li{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:8px;align-items:center;padding:5px 0;border-top:1px solid var(--line)}
.ln-plan li:first-child{border-top:0}
.ln-plan .ic{width:20px;height:20px;border-radius:999px;display:grid;place-items:center;font-size:11px;font-weight:700;background:var(--soft);color:var(--mute)}
.ln-plan li.ok .ic{background:#1d6a47;color:#fff}.ln-plan li.skip .ic{background:var(--line)}.ln-plan li.cur .ic{background:var(--board);color:var(--on,#fff)}
.ln-plan li.ok .tt,.ln-plan li.skip .tt{color:var(--mute)}.ln-plan li.skip .tt{text-decoration:line-through}
.ln-plan li.cur .tt{font-weight:700}
.ln-plan .mn{color:var(--mute);font-size:12.5px;font-variant-numeric:tabular-nums}
.ln-links{display:flex;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:13.5px}
.ln-links button{background:none;border:0;padding:0;color:var(--mute);text-decoration:underline;cursor:pointer;font:inherit}
#v-lernen{padding-bottom:40px}
.ln-wrap{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:20px;align-items:start}
@media(max-width:900px){.ln-wrap{grid-template-columns:1fr}.ln-side{order:2}}
.ln-step{padding:22px 24px}
.ln-kick{font-size:13px;color:var(--mute);display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px}
.ln-step h2{font-size:24px;line-height:1.25;margin:4px 0 10px;letter-spacing:-.02em}
.ln-why{background:var(--soft);border-radius:10px;padding:10px 12px;font-size:14px;color:var(--ink);margin:12px 0}
.ln-why b{font-weight:700}.ln-vid{border:1px solid var(--line);border-radius:12px;padding:12px;margin:12px 0}.ln-vid-h{font-weight:700;margin-bottom:6px}.ln-vid video{width:100%;max-width:560px;aspect-ratio:16/9;border-radius:10px;background:#0f1117;display:block;margin-top:6px}.ln-vid ul{margin:8px 0;padding-left:0;list-style:none}.ln-vid li{padding:5px 0}.ln-vid li a{font-weight:600;text-decoration:none}
.ln-act{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;align-items:center}
.ln-act .btn{min-height:46px;font-size:15.5px}
.ln-act a.btn{display:inline-flex;align-items:center;text-decoration:none}
.ln-small{background:none;border:0;color:var(--mute);text-decoration:underline;cursor:pointer;font:inherit;font-size:14px;padding:4px}
.ln-live{font-size:15px;margin-top:8px}
.ln-q{font-size:18px;line-height:1.5;margin:10px 0 14px}
.ln-f{display:grid;gap:10px;margin:8px 0}
.ln-f label{display:grid;grid-template-columns:minmax(0,12em) minmax(0,1fr);gap:10px;align-items:center;font-size:15px}
@media(max-width:520px){.ln-f label{grid-template-columns:1fr}}
.ln-f input{font:inherit;font-size:17px;padding:10px 12px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);min-width:0}
.ln-f input.ok{border-color:#1d6a47;box-shadow:0 0 0 2px rgba(29,106,71,.25)}.ln-f input.no{border-color:#cf3553;box-shadow:0 0 0 2px rgba(207,53,83,.22)}
.ln-mc{display:grid;gap:8px}
.ln-mc button{text-align:left;font:inherit;font-size:16px;padding:12px 14px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
.ln-mc button[aria-pressed=true]{border-color:var(--board);box-shadow:0 0 0 2px color-mix(in srgb,var(--board) 30%,transparent)}
.ln-mc button.ok{border-color:#1d6a47;background:color-mix(in srgb,#1d6a47 12%,var(--card))}.ln-mc button.no{border-color:#cf3553;background:color-mix(in srgb,#cf3553 10%,var(--card))}
.ln-fb{border-radius:12px;padding:14px 16px;margin-top:14px;font-size:15.5px;line-height:1.55}
.ln-fb.ok{background:color-mix(in srgb,#1d6a47 12%,var(--card));border:1px solid color-mix(in srgb,#1d6a47 40%,transparent)}
.ln-fb.no{background:color-mix(in srgb,#cf3553 8%,var(--card));border:1px solid color-mix(in srgb,#cf3553 35%,transparent)}
.ln-fb h4{margin:0 0 6px;font-size:15.5px}
.ln-fb .alt{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)}
.ln-dots{display:flex;gap:6px;align-items:center;font-size:13px;color:var(--mute)}
.ln-dots i{width:12px;height:12px;border-radius:99px;background:var(--line);display:inline-block}.ln-dots i.ok{background:#1d6a47}.ln-dots i.no{background:#cf3553}
.ln-clock{font:700 56px/1 Inter,system-ui;letter-spacing:-.03em;font-variant-numeric:tabular-nums;margin:10px 0}
.ln-side .card{padding:16px 18px}
.ln-side h3{margin:0 0 6px;font-size:15px}
.ln-end textarea{width:100%;min-height:110px;font:inherit;font-size:15.5px;padding:10px 12px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);box-sizing:border-box}
.ln-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}
.ln-sum div{background:var(--soft);border-radius:10px;padding:10px 12px}.ln-sum b{display:block;font:700 22px/1.1 Inter,system-ui}.ln-sum span{font-size:12.5px;color:var(--mute)}
#ldock{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:6;width:min(760px,calc(100% - 20px));background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 14px 34px -14px rgba(0,0,0,.45);padding:10px 12px;display:none;gap:10px;align-items:center}
#ldock.on{display:flex}
#ldock .dt{flex:1;min-width:0}
#ldock .dt small{display:block;color:var(--mute);font-size:12px}
#ldock .dt b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ldock .dt em{font-style:normal;font-size:13px;color:var(--board);font-weight:600}
#ldock .btn{min-height:40px;white-space:nowrap}
@media(max-width:760px){#ldock{bottom:calc(66px + env(safe-area-inset-bottom));padding:8px 10px}#ldock .hide-s{display:none}}
body.ldock-on main.wrap{padding-bottom:90px}
`;
const sEl=document.createElement('style');sEl.textContent=css;document.head.appendChild(sEl);
const dock=document.createElement('div');dock.id='ldock';dock.setAttribute('role','region');dock.setAttribute('aria-label','Lernsitzung');document.body.appendChild(dock);

/* ---------- Sitzung bauen ---------- */
const WHY={
 r:'<b>Abrufen vor dem Lernen.</b> Was du dir ohne Unterlagen aus dem Kopf holst, festigt sich stärker als Wiederlesen, und du siehst sofort, wo die Lücken sind.',
 fehler:'<b>Fehler von gestern zuerst.</b> Sie liegen genau an der Grenze dessen, was du kannst. Nach einem Tag Abstand noch einmal richtig lösen hält viel besser als sofort.',
 kwdh:'<b>Fällige Karten jetzt.</b> Der Algorithmus legt sie kurz vor dem Vergessen vor. Abrufen mit Anstrengung festigt am stärksten (Testing-Effekt).',
 a:'<b>Neues an ausgearbeiteten Beispielen verstehen.</b> Für Einsteiger wirken vorgerechnete Beispiele besser, als gleich selbst zu probieren (Worked-Example-Effekt). Danach kommt sofort eine Übung.',
 chk:'<b>Direkt prüfen, ob es sitzt.</b> Wer Beispiele nur nachvollzieht, überschätzt sich leicht. Darum eine Verständnisfrage und Aufgaben derselben Art mit neuen Zahlen. Bei einem Fehler siehst du den Lösungsweg und eine zweite Erklärung, dann kommt eine neue Aufgabe.',
 b:'<b>Selbst rechnen, solange es frisch ist.</b> Erst probieren, dann mit der Lösung vergleichen; ein falscher Versuch mit anschließender Korrektur bringt mehr als gleich nachzulesen.',
 c:'<b>Klausurnah üben.</b> Der Trainer stellt die Aufgaben im Moodle-Stil wie in der Klausur.',
 u:'<b>Gemischt üben (Interleaving).</b> Aufgaben verschiedener Themen durcheinander fühlen sich zäher an, trainieren aber das Erkennen des richtigen Lösungswegs, genau wie in der Klausur.',
 wk:'<b>Schwächstes Thema gezielt.</b> Dort bringt jede Minute am meisten Punkte.',
 v:'<b>Vorlauf für die späteren Klausuren.</b> Kurz und über viele Tage verteilt hält besser als alles kurz vor der Prüfung.',
 pause:'<b>Pause nach etwa 45 Minuten.</b> Aufstehen, trinken, aus dem Fenster schauen, nicht aufs Handy. Kurze wache Ruhe hilft dem Gehirn beim Festigen (Wamsley 2019).',
 knew:'<b>Neue Karten erst jetzt.</b> Nach der Erklärung passen sie zu dem, was du gerade verstanden hast, statt fremde Begriffe auswendig zu lernen.',
 mini:'<b>Zum Schluss gemischt abfragen.</b> Abrufen am Ende des Lernens verankert den Stoff, und gemischte Fragen zeigen, ob du die Themen auseinanderhalten kannst.',
 end:'<b>Kurz zusammenfassen.</b> In eigenen Worten aufschreiben, was du heute verstanden hast und was noch offen ist. Das landet in deinen Notizen und ist morgen dein Aufwärmen.',
 task:'<b>Teil deines Tagesauftrags.</b> Er folgt dem Lernplan und der Nähe der Prüfungen.'
};
const est=it=>{const t=it.t||'';if(/Probeklausur/.test(t))return 120;if(/unter Zeit/.test(t))return 60;
 return {r:5,a:30,b:25,c:15,u:15,wk:10,v:30,w1:20,w2:15,w3:5,p1:30,p2:20,h:30,k:45,k2:10}[it.id]||(/^k\d/.test(it.id)?60:20)};
function linkFor(it){if(it.l)return it.l;const s=it.s&&U.SK[it.s];
 if(it.id==='v'&&it.s)return it.s==='inf'?((s&&s.pages&&s.pages[0])||[])[1]:'#karten/'+it.s;
 if(/^k\d/.test(it.id)&&it.s&&it.s!=='m'){if(/unter Zeit|Altklausur|Online-Klausur|Prüfung .* rechnen/.test(it.t))return '#probe';if(/Karteikarten/.test(it.t))return '#karten/'+it.s;return s&&s.pages&&s.pages[0]?s.pages[0][1]:''}
 return ''}
function topicOf(p,it){if(it.id==='w1')return '_warmup';if(it.id==='a'&&LG&&LG.TOP[p.title])return p.title;return null}
function build(d){const p=U.plan(d),its=(U.items?U.items(d):p.it).slice();const S=[];
 const push=o=>S.push(Object.assign({s:'m'},o));
 const r=its.find(x=>x.id==='r');
 if(r)push({id:'t_r',k:'task',task:'r',s:r.s,t:r.t,l:r.l,min:5,w:'r'});
 const fd=U.fehlerDue?U.fehlerDue():0;
 if(fd)push({id:'fehler',k:'fehler',t:'Fehlerheft: '+fd+' '+(fd===1?'Fehler von früher':'Fehler von früher')+' noch einmal lösen',min:Math.min(15,Math.max(5,fd*2)),w:'fehler'});
 const kc=U.kCounts?U.kCounts('alle'):null;
 if(kc&&kc.l+kc.r)push({id:'kwdh',k:'kwdh',t:'Fällige Karteikarten wiederholen ('+(kc.l+kc.r)+')',min:Math.min(20,Math.max(5,Math.round((kc.l+kc.r)*.4))),w:'kwdh',s:null});
 its.filter(x=>x.id!=='r').forEach(it=>{
  push({id:'t_'+it.id,k:'task',task:it.id,s:it.s,t:it.t,l:linkFor(it),min:est(it),w:WHY[it.id]?it.id:/^w1|^h$|^k$/.test(it.id)?'a':'task'});
  const tp=topicOf(p,it);
  if(tp)push({id:'chk_'+it.id,k:'chk',top:tp,t:'Verständnis-Check: '+(tp==='_warmup'?'Mengen und Grundlagen':tp),min:10,w:'chk'})});
 if(kc&&kc.n)push({id:'knew',k:'knew',t:'Neue Karteikarten zum Stoff ('+kc.n+')',min:Math.min(15,Math.max(5,Math.round(kc.n*.6))),w:'knew',s:null});
 if(MF.length&&(its.length||S.length))push({id:'mini',k:'mini',t:'Abschluss: 10 gemischte Mini-Fragen',min:5,w:'mini',s:null});
 push({id:'end',k:'end',t:'Zusammenfassen und Feierabend',min:3,w:'end',s:null});
 // Pausen einfügen
 const out=[];let acc=0,np=0;S.forEach((x,i)=>{if(acc>=PAUSE_AB&&x.k!=='end'&&x.k!=='chk'){out.push({id:'pause'+(++np),k:'pause',t:PAUSE_MIN+' Min. Pause',min:PAUSE_MIN,w:'pause',s:null});acc=0}out.push(x);acc+=x.min});
 return{d,steps:out,i:0,stt:{},res:{},t0:null,t1:null,title:p.title||'',goal:p.goal}}
// Sitzung über Mitternacht: eine gestern begonnene, nicht beendete Sitzung gilt weiter, wenn sie vor weniger als 6 Std. benutzt wurde
const sess=()=>{const t=T();if(st.sitzung[t])return st.sitzung[t];const y=st.sitzung[U.add(t,-1)];return y&&y.t0&&!y.t1&&Date.now()-(y.u||y.t0)<6*36e5?y:null};
function save(s){s.u=Date.now();st.sitzung[s.d]=s;U.write('sitzung/'+s.d,JSON.parse(JSON.stringify(s)))}
const preview=()=>{const s=sess();return s||(pv&&pv.d===T()?pv:(pv=build(T())))};let pv=null;
const cur=s=>s.steps[s.i]||null;
const totMin=s=>s.steps.filter(x=>!s.stt[x.id]).reduce((a,x)=>a+x.min,0);
const doneN=s=>s.steps.filter(x=>s.stt[x.id]).length;

/* ---------- Timer ---------- */
function timerFor(x){if(!U.timerTo)return;if(!x||x.k==='pause'||x.k==='end'){U.timerStop&&U.timerStop();return}U.timerTo(x.s&&U.SK[x.s]?x.s:'m')}

/* ---------- Ablauf ---------- */
function start(){let s=sess();if(!s||!s.steps){s=build(T());pv=null}
 if(!s.t0)s.t0=Date.now();
 // Aufgaben, die im Tagesauftrag schon abgehakt sind, überspringen
 s.steps.forEach(x=>{if(x.k==='task'&&st.checks[s.d+'_'+x.task]&&!s.stt[x.id])s.stt[x.id]='ok'});
 while(s.steps[s.i]&&s.stt[s.steps[s.i].id])s.i++;
 if(!s.steps[s.i])s.i=s.steps.length-1;
 save(s);timerFor(cur(s));open(cur(s),true)}
function open(x,auto){if(!x){location.hash='#lernen';return}
 const l=x.k==='task'?x.l:x.k==='fehler'?'#fehler':x.k==='kwdh'||x.k==='knew'?'#karten/alle':x.k==='mini'?'#fehler/mini/auto':'';
 if(auto&&(!l||l[0]!=='#'||x.k==='task'&&x.task==='r')){location.hash='#lernen';if(location.hash==='#lernen')render();return}
 if(!l){location.hash='#lernen';return}
 if(l[0]==='#'){if(location.hash===l)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=l;
  if(x.k==='fehler')setTimeout(()=>{const b=document.querySelector('#v-fehler [data-fround]');if(b)b.click()},120);return}
 window.open(l,'_blank','noopener')}
function next(how){const s=sess();if(!s)return;const x=cur(s);if(!x)return;
 s.stt[x.id]=how||'ok';
 if(x.k==='task'&&(how||'ok')==='ok'&&!st.checks[s.d+'_'+x.task]){const k=s.d+'_'+x.task;st.checks[k]=true;U.write('checks/'+k,{v:true,at:Date.now()});U.renderDay&&U.renderDay()}
 if(x.k==='pause')s.pz=null;
 let i=s.i+1;while(s.steps[i]&&s.stt[s.steps[i].id])i++;s.i=Math.min(i,s.steps.length-1);
 const n=cur(s);if(n&&n.k==='pause')s.pz=Date.now();
 if(n&&n.k==='end'&&s.stt[n.id])s.t1=s.t1||Date.now();
 save(s);timerFor(n);
 if(n&&n.k==='pause'){U.toast('Zeit für eine kurze Pause');location.hash='#lernen';render();return}
 open(n,true);if(location.hash==='#lernen')scrollTo(0,0);renderAll()}
function back(){const s=sess();if(!s)return;let i=s.i-1;if(i<0)return;const x=s.steps[i];delete s.stt[x.id];s.i=i;save(s);timerFor(x);location.hash='#lernen';render();renderAll()}
function finish(text){const s=sess();if(!s)return;const x=cur(s);
 if(text&&text.trim()&&U.addNote)U.addNote('Lernsitzung '+U.fmt(s.d)+': '+text.trim(),'m');
 if(x)s.stt[x.id]='ok';s.t1=Date.now();s.i=s.steps.length-1;save(s);U.timerStop&&U.timerStop();render();renderAll();U.toast('Lernsitzung geschafft. Stark!')}
function replan(){const s=sess();const old=s;const n=build(T());
 if(old){n.t0=old.t0;Object.keys(old.stt||{}).forEach(k=>{if(n.steps.some(x=>x.id===k))n.stt[k]=old.stt[k]});n.res=old.res||{}}
 while(n.steps[n.i]&&n.stt[n.steps[n.i].id])n.i++;if(!n.steps[n.i])n.i=n.steps.length-1;
 if(old&&old.t0)save(n);else pv=n;render();renderAll();U.toast('Sitzung neu geplant')}
function stop(){const s=sess();if(!s)return;s.paused=Date.now();save(s);U.timerStop&&U.timerStop();location.hash='#heute';renderAll();U.toast('Unterbrochen. Mit „Lernen“ geht es an derselben Stelle weiter.')}
function resume(){const s=sess();if(s&&s.paused){delete s.paused;save(s)}start()}
const isDone=s=>!!(s&&s.t1);
const active=s=>!!(s&&s.t0&&!s.t1&&!s.paused);

/* ---------- Verständnis-Check ---------- */
// Zustand nur lokal (pro Gerät), das Ergebnis geht in die Sitzung
let CK=null;try{CK=JSON.parse(localStorage.getItem('unilernck')||'null')}catch(e){}
const saveCK=()=>{try{localStorage.setItem('unilernck',JSON.stringify(CK))}catch(e){}};
function miniPool(top){const t=LG.TOP[top];if(!t)return[];return MF.filter(q=>q.src===t[1]&&t[2].includes(q.sec))}
function newGen(c,same){const t=LG.TOP[c.top];const gs=t[0];let g=same&&c.g?c.g:gs[c.gi%gs.length];if(!same)c.gi++;
 const o=LG.make(g);c.g=g;c.q=o;c.ans=null;c.res=null;c.alt=false;c.ph='gen'}
function ckFor(x){const s=sess();if(CK&&CK.d===T()&&CK.id===x.id)return CK;
 const pool=shuf(miniPool(x.top));
 CK={d:T(),id:x.id,top:x.top,ph:pool.length?'mini':'gen',mq:pool.slice(0,3).map(q=>q.id),mi:0,mpick:null,gi:0,g:null,q:null,ans:null,res:null,ok:0,no:0,hist:[],miniOk:null};
 if(CK.ph==='gen')newGen(CK);saveCK();return CK}
const MI=Object.fromEntries(MF.map(q=>[q.id,q]));
function parseN(v){let s=String(v||'').trim().replace(/\s+/g,'').replace(/−|–/g,'-').replace(/^\+/,'');if(!s)return NaN;
 s=s.replace(/,/g,'.');const m=s.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/);if(m)return +m[1]/+m[2];if(/^-?\d*\.?\d+$/.test(s))return +s;return NaN}
function parseSet(v){let s=String(v||'').trim().toLowerCase();if(/^(\{\s*\}|∅|leer|leere menge|keine)$/.test(s))return[];
 s=s.replace(/[{}()\[\]]/g,'').replace(/−|–/g,'-');if(!s.trim())return null;const a=s.split(/[;,\s]+/).filter(Boolean).map(Number);if(a.some(x=>!isFinite(x)))return null;return [...new Set(a)].sort((x,y)=>x-y)}
function checkF(f,v){if(f.t==='mc')return +v===f.a;if(f.t==='set'){const a=parseSet(v);if(!a)return false;const b=[...new Set(f.a)].sort((x,y)=>x-y);return a.length===b.length&&a.every((x,i)=>x===b[i])}
 const n=parseN(v);return isFinite(n)&&Math.abs(n-f.a)<=1e-6+1e-4*Math.abs(f.a)}
const NEED=2,MAXNO=4;
function ckHTML(x){const c=ckFor(x);const t=LG.TOP[c.top];
 const dots=`<div class="ln-dots" title="Ziel: ${NEED} Aufgaben richtig">${c.miniOk!=null?`<i class="${c.miniOk?'ok':'no'}"></i>`:''}${c.hist.map(h=>`<i class="${h?'ok':'no'}"></i>`).join('')}<span>${c.ok} von ${NEED} Aufgaben richtig</span></div>`;
 if(c.ph==='done'){const good=c.ok>=NEED;
  return `${dots}<div class="ln-fb ${good?'ok':'no'}"><h4>${good?'Sitzt. Verständnis-Check bestanden.':'Heute noch wackelig. Das ist normal.'}</h4>${good?'Du hast Aufgaben mit neuen Zahlen selbst gelöst, nicht nur das Beispiel nachvollzogen.':'Du bekommst das Thema morgen beim Aufwärmen und im Fehlerheft wieder. Schau dir vorher die Lernseite noch einmal an, besonders die Beispiele.'}</div>
  <div class="ln-act"><button class="btn" data-l="next">Weiter →</button><button class="btn ghost" data-l="ckmore">Noch eine Aufgabe</button>${c.q&&c.q.mg?`<button class="btn ghost" data-l="trainer" data-mg="${esc(c.q.mg)}">Mehr davon im Trainer</button>`:''}</div>`}
 if(c.ph==='mini'){const q=MI[c.mq[c.mi]];if(!q){c.ph='gen';newGen(c);saveCK();return ckHTML(x)}
  const pk=c.mpick;
  return `${dots}<p class="small muted" style="margin:10px 0 0">Verständnisfrage aus dem Lernpfad${q.af&&!/^(idee|end|#\d)$/.test(q.af)?' · '+esc(q.af):''}</p><div class="ln-q">${md(q.q)}</div>
  <div class="ln-mc">${(c.mord||(c.mord=shuf(q.o.map((_,i)=>i)))).map(i=>`<button type="button" data-l="mopt" data-i="${i}" ${pk!=null?'disabled':''} class="${pk==null?'':i===q.a?'ok':i===pk?'no':''}">${md(q.o[i])}</button>`).join('')}</div>
  ${pk!=null?`<div class="ln-fb ${pk===q.a?'ok':'no'}"><h4>${pk===q.a?'Richtig.':'Nicht ganz.'}</h4>${md(q.w||'')}${pk!==q.a?`<div class="alt"><b>Anders gesagt:</b> Die richtige Antwort ist ${md(q.o[q.a])}. ${md(q.w||'')} Lies den Abschnitt${q.af&&!/^(idee|end|#\d)$/.test(q.af)?' „'+esc(q.af)+'“':''} auf der Lernseite noch einmal, dann kommt eine neue Frage.</div>`:''}</div>
  <div class="ln-act">${pk===q.a||c.mi>=c.mq.length-1?`<button class="btn" data-l="m2gen">Weiter zu den Aufgaben →</button>`:`<button class="btn" data-l="mnext">Neue Frage</button>`}<a class="btn ghost" href="#tutor" data-ask="${esc('Ich habe bei der Frage „'+q.q+'“ falsch gelegen. Erklär es mir anders als in der Lernseite, mit einem Alltagsbild und einem kleinen Beispiel.')}" data-askf="${q.s==='m2'?'m':q.s}">Tutor erklärt es anders</a></div>`:''}`}
 // Aufgabe
 const q=c.q;if(!q){newGen(c);saveCK();return ckHTML(x)}
 const answered=c.res!=null;
 const fl=q.f.map((f,i)=>{const v=c.ans?c.ans[i]:'';const cls=answered?(c.res[i]?' ok':' no'):'';
  if(f.t==='mc')return `<div><div style="margin-bottom:6px">${md(f.l)}</div><div class="ln-mc" data-fi="${i}">${f.o.map((o,j)=>`<button type="button" data-l="gopt" data-fi="${i}" data-i="${j}" aria-pressed="${String(v)===String(j)}" ${answered?'disabled':''} class="${answered?(j===f.a?'ok':String(v)===String(j)?'no':''):''}">${md(o)}</button>`).join('')}</div></div>`;
  return `<label><span>${md(f.l)}</span><input class="${cls.trim()}" data-fi="${i}" value="${esc(v)}" ${answered?'disabled':''} autocomplete="off" spellcheck="false" placeholder="${f.t==='set'?'z. B. 1, 3, 5  (leer: {})':'Zahl oder Bruch, z. B. -3/2'}"></label>`}).join('');
 const right=answered&&c.res.every(Boolean);
 return `${dots}<p class="small muted" style="margin:10px 0 0">Aufgabe ${c.hist.length+(answered?0:1)} · dieselbe Art wie in der Erklärung, mit neuen Zahlen</p><div class="ln-q">${md(q.q)}</div>
 <form class="ln-f" data-ckf>${fl}${answered?'':`<div class="ln-act" style="margin-top:6px"><button class="btn" type="submit">Prüfen</button><button type="button" class="ln-small" data-l="reveal">Ich weiß es nicht</button></div>`}</form>
 ${answered?`<div class="ln-fb ${right?'ok':'no'}"><h4>${right?'Richtig!':'Noch nicht. So geht es mit genau diesen Zahlen:'}</h4>${md(q.sol)}
  ${right?'':`<div class="alt"><b>Anders erklärt:</b> ${md(q.alt)}</div>`}</div>
  <div class="ln-act">${right?`<button class="btn" data-l="gnext">${c.ok>=NEED?'Fertig →':'Nächste Aufgabe →'}</button>`:`<button class="btn" data-l="gsame">${c.no>=MAXNO?'Für heute gut sein lassen':'Neue Aufgabe, gleiche Art'}</button><a class="btn ghost" href="#tutor" data-ask="${esc('Ich habe diese Aufgabe falsch gelöst und verstehe es noch nicht. Erklär es mir bitte anders, Schritt für Schritt, mit einem Alltagsbild:\n\n'+q.q.replace(/\$/g,'$')+'\n\nMeine Antwort: '+(c.ans||[]).join(' | ')+'\n\nLösungsweg: '+q.sol)}" data-askf="m">Tutor erklärt es anders</a>`}</div>`:''}`}
function ckSubmit(x,form){const c=ckFor(x);const q=c.q;if(!q||c.res)return;
 const ans=q.f.map((f,i)=>{if(f.t==='mc'){const b=form.querySelector(`.ln-mc[data-fi="${i}"] [aria-pressed=true]`);return b?b.dataset.i:''}const inp=form.querySelector(`input[data-fi="${i}"]`);return inp?inp.value:''});
 if(ans.some(a=>String(a).trim()==='')){U.toast('Bitte alle Felder ausfüllen (oder „Ich weiß es nicht“)');return}
 c.ans=ans;c.res=q.f.map((f,i)=>checkF(f,ans[i]));const ok=c.res.every(Boolean);c.hist.push(ok);if(ok)c.ok++;else c.no++;saveCK();
 if(!ok&&q.mg&&window.MGEN&&MGEN.G[q.mg]&&U.fehlerRes&&c.no>=2){const g=MGEN.G[q.mg];U.fehlerRes('tr',q.mg,{s:'m',tp:(U.TRT[g.topic]||[g.topic])[0],ti:g.title,via:'lernsitzung'},0)}
 recordCk(x,c);render()}
function recordCk(x,c){const s=sess();if(!s)return;s.res[x.id]={ok:c.ok,no:c.no,mini:c.miniOk,top:c.top};save(s)}

/* ---------- Darstellung ---------- */
const kindLbl={task:'Tagesauftrag',fehler:'Fehlerheft',kwdh:'Karteikarten',knew:'Karteikarten',chk:'Verständnis-Check',pause:'Pause',mini:'Mini-Fragen',end:'Abschluss'};
function liveTxt(x){if(!x)return '';
 if(x.k==='kwdh'){const c=U.kCounts?U.kCounts('alle'):null;const n=c?c.l+c.r:0;return n?'noch '+n+' fällig':'alles wiederholt ✓'}
 if(x.k==='knew'){const c=U.kCounts?U.kCounts('alle'):null;const n=c?c.n:0;return n?'noch '+n+' neue':'alle neuen gelernt ✓'}
 if(x.k==='fehler'){const n=U.fehlerDue?U.fehlerDue():0;return n?'noch '+n+' offen':'alle Fehler von heute erledigt ✓'}
 if(x.k==='pause'){const s=sess();const left=s&&s.pz?Math.max(0,PAUSE_MIN*60-Math.floor((Date.now()-s.pz)/1000)):PAUSE_MIN*60;return left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Pause vorbei'}
 return ''}
function actLbl(x){if(x.k==='task'){if(!x.l)return '';if(x.l==='#training')return 'Zum Trainer';if(x.l.startsWith('#blatt'))return 'Zum Übungsblatt';if(x.l.startsWith('#karten'))return 'Zu den Karten';if(x.l==='#probe')return 'Zur Probeklausur';return x.l[0]==='#'?'Öffnen':'Lernseite öffnen ↗'}
 return {fehler:'Fehler-Runde starten',kwdh:'Karten lernen',knew:'Karten lernen',mini:'Mini-Fragen starten'}[x.k]||''}
function planList(s,max){return `<ol class="ln-plan">${s.steps.map((x,i)=>{const stt=s.stt[x.id],c=i===s.i&&s.t0&&!s.t1;
 return `<li class="${stt==='ok'?'ok':stt?'skip':c?'cur':''}"><span class="ic">${stt==='ok'?'✓':i+1}</span><span class="tt">${esc(x.t)}</span><span class="mn">${x.min} Min.</span></li>`}).slice(0,max||99).join('')}</ol>`}
function renderCard(){if(!card)return;const s=preview(),t=T();
 if(!s.steps.length){card.innerHTML='';return}
 const live=sess();const n=s.steps.length,d=doneN(s),x=cur(s);const pct=Math.round(d/n*100);
 const svgPlay='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
 if(isDone(live)){const r=Object.values(live.res||{});
  card.innerHTML=`<div class="ln-top"><button class="ln-go done" data-l="open">✓ Geschafft</button><div class="ln-info"><b>Lernsitzung für heute erledigt</b><span>${d} von ${n} Schritten · ${U.mins(t)} Min. gelernt${r.length?' · Checks: '+r.filter(z=>z.ok>=NEED).length+' von '+r.length+' bestanden':''}</span></div></div>
  <div class="ln-links"><button data-l="extra">Extra-Runde: Fehler, Karten, Mini-Fragen</button><button data-l="open">Rückblick ansehen</button></div>`;return}
 const go=live&&live.t0;
 card.innerHTML=`<div class="ln-top"><button class="ln-go" data-l="${go?'resume':'start'}">${svgPlay}${go?'Weiter lernen':'Lernen'}</button>
  <div class="ln-info"><b>${go?'Schritt '+(s.i+1)+' von '+n+': '+esc(x?x.t:''):(s.title?'Heute: '+esc(s.title):'Geführte Lernsitzung')}</b><span>${go?'noch etwa '+totMin(s)+' Min. · du steigst genau hier wieder ein':n+' Schritte · etwa '+totMin(s)+' Min. · startet mit „'+esc(s.steps[0].t.slice(0,60))+(s.steps[0].t.length>60?'…':'')+'“'}</span>
  ${go?`<div class="ln-pbar"><i style="width:${pct}%"></i></div>`:''}</div></div>
 <details style="margin-top:10px"><summary class="small">Ablauf ansehen</summary>${planList(s)}<div class="ln-links">${go?'<button data-l="replan">Neu planen (Karten, Fehler aktualisieren)</button>':''}</div></details>
 <details class="why"><summary>Warum diese Reihenfolge?</summary><p>Erst <b>abrufen</b> (Aufwärmen aus dem Kopf, fällige Fehler und Karten), solange du frisch bist. Dann <b>Neues verstehen</b> an Beispielen, sofort danach ein <b>Verständnis-Check</b> mit neuen Zahlen. Danach <b>selbst rechnen</b> und <b>gemischt üben</b>, zwischendurch <b>Pausen</b>. Zum Schluss neue Karten und gemischte Fragen. Abrufen, Verteilen und Mischen gehören zu den am besten belegten Lernmethoden (Dunlosky und Kollegen 2013).</p></details>`}
/* Lernvideos (13.12.): nach der Erklärung kurze Videos zum Thema; eigene Animationen spielen direkt */
function vidHTML(x,live){const L=window.LVID;if(!L||x.k!=='task')return '';
 let vs=null,lbl='',more='';
 if(x.task==='a'&&live.title&&L.topic(live.title)){vs=L.topic(live.title);lbl='Kurz als Video';more='lernvideos.html#m'}
 else if(x.s&&x.s!=='m'&&L[x.s]&&x.task!=='r'){lbl='Lernvideos '+L.N[x.s];more='lernvideos.html#'+x.s}
 if(!vs&&!more)return '';
 const e=v=>esc(v);
 const own=vs?vs.filter(v=>v[0].startsWith('own:')):[],yt=vs?vs.filter(v=>!v[0].startsWith('own:')).slice(0,3):[];
 return `<div class="ln-vid"><div class="ln-vid-h">${e(lbl)}</div>${own.map(v=>`<video controls preload="none" playsinline src="${e(v[0].slice(4))}#t=0.1"></video><div class="small muted">${e(v[1])} · eigene Animation, ${e(v[3])} Min.</div>`).join('')}${yt.length?`<ul>${yt.map(v=>`<li><a href="https://www.youtube.com/watch?v=${encodeURIComponent(v[0])}" target="_blank" rel="noopener">▶ ${e(v[1])} ↗</a> <span class="small muted">${e(v[2])}, ${e(v[3])} Min.</span></li>`).join('')}</ul>`:''}<a class="small" href="${more}">${vs?'Alle Videos zu diesem Fach':'Videos je Thema ansehen'} →</a></div>`}
function render(){if(!host||!host.classList.contains('on'))return;U.kKatex&&U.kKatex();
 const s=preview();const live=sess();
 if(!live||!live.t0){host.innerHTML=`<div class="card ln-step"><h2>Lernsitzung</h2><p class="muted">Ein Klick, und die App führt dich Schritt für Schritt durch den Tag.</p>${planList(s)}<div class="ln-act"><button class="btn" data-l="start">Lernen starten</button></div></div>`;return}
 const x=cur(live),n=live.steps.length;
 const side=`<aside class="ln-side"><div class="card"><h3>Ablauf heute</h3><div class="small muted">${doneN(live)} von ${n} erledigt · ${U.mins(T())} Min. gelernt</div>${planList(live)}<div class="ln-links"><button data-l="replan">Neu planen</button><button data-l="stop">Unterbrechen</button></div></div></aside>`;
 let main='';
 const kick=`<div class="ln-kick"><span>Schritt ${live.i+1} von ${n}</span><span>·</span><span>${kindLbl[x.k]}</span><span>·</span><span>ca. ${x.min} Min.</span>${x.s&&U.SK[x.s]?`<span class="pill" style="background:${U.SK[x.s].hex}">${esc(U.SK[x.s].n)}</span>`:''}</div>`;
 const why=`<div class="ln-why">${WHY[x.w]||WHY.task}</div>`;
 if(isDone(live)){const r=Object.values(live.res||{});
  main=`<div class="card ln-step"><div class="ln-kick">Abgeschlossen</div><h2>Für heute geschafft ✓</h2><div class="ln-sum"><div><b>${U.mins(T())}</b><span>Minuten gelernt</span></div><div><b>${doneN(live)}/${n}</b><span>Schritte erledigt</span></div><div><b>${r.length?r.filter(z=>z.ok>=NEED).length+'/'+r.length:'–'}</b><span>Checks bestanden</span></div></div><p class="muted">Schlaf ist Lernzeit: Heute Nacht wird gefestigt, was du geübt hast. Morgen geht es mit dem Aufwärmen weiter.</p><div class="ln-act"><a class="btn" href="#heute">Zu Heute</a><button class="btn ghost" data-l="extra">Extra-Runde</button></div></div>`}
 else if(x.k==='chk'){main=`<div class="card ln-step">${kick}<h2>${esc(x.t)}</h2>${why}<div id="ckbox">${ckHTML(x)}</div><div class="ln-act" style="margin-top:20px"><button class="ln-small" data-l="skip">Überspringen</button><button class="ln-small" data-l="back">Zurück</button></div></div>`}
 else if(x.k==='pause'){main=`<div class="card ln-step">${kick}<h2>Pause</h2><div class="ln-clock" id="lnclock">${liveTxt(x)}</div><p>Steh auf, trink etwas, schau aus dem Fenster. Das Handy bleibt liegen, sonst ist es keine Pause für den Kopf.</p>${why}<div class="ln-act"><button class="btn" data-l="next">Pause beenden, weiter →</button></div></div>`}
 else if(x.k==='end'){main=`<div class="card ln-step ln-end">${kick}<h2>Zusammenfassen</h2>${why}<p>Was hast du heute verstanden? Was ist noch unklar? Zwei, drei Sätze reichen.</p><textarea id="lnsum" placeholder="z. B. Schnitt = nur die gemeinsamen Elemente. Bei der Differenz A \\ B verwechsle ich noch die Richtung."></textarea><div class="ln-act"><button class="btn" data-l="finish">Sitzung abschließen ✓</button><button class="ln-small" data-l="back">Zurück</button></div></div>`}
 else{const a=actLbl(x),lv=liveTxt(x);
  main=`<div class="card ln-step">${kick}<h2>${esc(x.t)}</h2>${lv?`<div class="ln-live">Stand: <b>${esc(lv)}</b></div>`:''}${why}
  ${vidHTML(x,live)}
  ${x.k==='task'&&x.task==='r'?'<p class="small muted">Öffne das Übungsblatt mit „Aus dem Kopf“, schreib 5 Minuten alles auf, was du noch weißt, und vergleiche dann.</p>':''}
  ${x.k==='task'&&x.l&&x.l[0]!=='#'?'<p class="small muted">Die Lernseite öffnet sich in einem neuen Tab. Komm danach hierher zurück und tippe auf „Erledigt“; direkt danach kommt die Übung.</p>':''}
  <div class="ln-act">${a?`<button class="btn" data-l="go">${esc(a)}</button>`:''}<button class="btn ${a?'ghost':''}" data-l="next">Erledigt, weiter →</button><button class="ln-small" data-l="skip">Überspringen</button>${live.i?'<button class="ln-small" data-l="back">Zurück</button>':''}</div></div>`}
 host.innerHTML=`<div class="ln-wrap"><div>${main}</div>${side}</div>`}
function renderDock(){const s=sess(),v=document.body.dataset.v;const on=active(s)&&v!=='lernen'&&v!=='heute';
 dock.classList.toggle('on',on);document.body.classList.toggle('ldock-on',on);if(!on)return;
 const x=cur(s);const lv=liveTxt(x);
 dock.innerHTML=`<div class="dt"><small>Lernsitzung · Schritt ${s.i+1} von ${s.steps.length}</small><b>${esc(x?x.t:'')}</b>${lv?`<em>${esc(lv)}</em>`:''}</div>
 <button class="btn ghost hide-s" data-l="session">Ablauf</button><button class="btn" data-l="next">${x&&x.k==='end'?'Abschließen':'Weiter →'}</button>`}
function renderAll(){renderCard();renderDock()}

/* ---------- Ereignisse ---------- */
function onClick(e){const tg=e.target&&e.target.closest?e.target:e.target&&e.target.parentElement;const b=tg&&tg.closest('[data-l]');if(!b)return;const a=b.dataset.l;let s=sess();
 // Vorschau ohne gestartete Sitzung: Weiter/Überspringen/Los starten die Sitzung jetzt (sonst passierte nichts)
 if(!s&&/^(next|skip|go)$/.test(a)){s=preview();if(!s.t0)s.t0=Date.now();pv=null;save(s);timerFor(cur(s))}
 const x=s&&cur(s);
 if(a==='start'||a==='resume'){e.preventDefault();resume();return}
 if(a==='open'||a==='session'){location.hash='#lernen';return}
 if(a==='go'&&x){open(x,false);return}
 if(a==='next'){if(x&&x.k==='end'){if(location.hash!=='#lernen'){location.hash='#lernen';return}finish((document.getElementById('lnsum')||{}).value||'');return}next('ok');return}
 if(a==='skip'){next('skip');return}
 if(a==='back'){back();return}
 if(a==='finish'){finish((document.getElementById('lnsum')||{}).value||'');return}
 if(a==='replan'){replan();return}
 if(a==='stop'){stop();return}
 if(a==='extra'){const n=build(T());const ex=n.steps.filter(z=>['fehler','kwdh','knew','mini'].includes(z.k));if(!ex.length){U.toast('Gerade ist nichts fällig. Gönn dir die Pause.');return}
  const old=sess()||{};const ss={d:T(),steps:ex.concat([{id:'end',k:'end',t:'Zusammenfassen',min:3,w:'end',s:null}]).map(z=>({...z,id:'x_'+z.id})),i:0,stt:{},res:old.res||{},t0:Date.now(),t1:null,title:'Extra-Runde',extra:1};save(ss);timerFor(ss.steps[0]);open(ss.steps[0],true);renderAll();return}
 // Check
 if(!x||x.k!=='chk')return;const c=ckFor(x);
 if(a==='mopt'){if(c.mpick!=null)return;const q=MI[c.mq[c.mi]];c.mpick=+b.dataset.i;const ok=c.mpick===q.a;if(c.miniOk==null||ok)c.miniOk=ok;if(U.lpRes)U.lpRes(q.id,ok);saveCK();recordCk(x,c);render();return}
 if(a==='mnext'){c.mi++;c.mpick=null;c.mord=null;saveCK();render();return}
 if(a==='m2gen'){newGen(c);saveCK();render();return}
 if(a==='gopt'){const fi=+b.dataset.fi;b.closest('.ln-mc').querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',String(z===b)));return}
 if(a==='reveal'){const q=c.q;c.ans=q.f.map(()=>'–');c.res=q.f.map(()=>false);c.hist.push(false);c.no++;saveCK();recordCk(x,c);render();return}
 if(a==='gnext'){if(c.ok>=NEED){c.ph='done';saveCK();recordCk(x,c);render();return}newGen(c,false);saveCK();render();return}
 if(a==='gsame'){if(c.no>=MAXNO){c.ph='done';saveCK();recordCk(x,c);render();return}newGen(c,true);saveCK();render();setTimeout(()=>{const i=host.querySelector('.ln-f input');i&&i.focus()},30);return}
 if(a==='ckmore'){c.ph='gen';newGen(c,false);saveCK();render();return}
 if(a==='trainer'){U.trainerPin&&U.trainerPin(b.dataset.mg);return}}
// Diagnose (15.12.): Klicks und Fehler der Lernsitzung in sync/dbg festhalten
const dbg=(o)=>{try{U.write('sync/dbg',{...o,at:Date.now(),ua:navigator.userAgent.slice(0,120)})}catch(x){}};
addEventListener('error',ev=>dbg({err:String(ev.message||ev.error),src:(ev.filename||'').split('/').pop()+':'+ev.lineno}));
document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target:e.target&&e.target.parentElement;if(!t||!t.closest('#lern,#v-lernen,#ldock'))return;const b=t.closest('[data-l]');
 try{onClick(e);dbg({a:b&&b.dataset.l,ok:1,i:(sess()||{}).i})}catch(err){dbg({a:b&&b.dataset.l,err:String(err&&err.message||err),st:String(err&&err.stack||'').slice(0,300)});U.toast('Fehler: '+(err&&err.message||err))}});
host&&host.addEventListener('submit',e=>{const f=e.target.closest('[data-ckf]');if(!f)return;e.preventDefault();const s=sess(),x=s&&cur(s);if(x&&x.k==='chk')ckSubmit(x,f)});
addEventListener('keydown',e=>{if(!host||!host.classList.contains('on'))return;if(e.key!=='Enter'||e.ctrlKey||e.metaKey)return;const tg=document.activeElement&&document.activeElement.tagName;if(/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(tg))return;
 const b=host.querySelector('[data-l="gnext"],[data-l="gsame"],[data-l="m2gen"],[data-l="mnext"]');if(b){e.preventDefault();b.click()}});

/* ---------- Einhängen ---------- */
U.renderLernen=render;
const prevK=U.onKatex;U.onKatex=()=>{try{prevK&&prevK()}catch(e){}if(host&&host.classList.contains('on'))render()};
let lastKey='';
const key=()=>{const s=sess();return s?[s.d,s.i,s.t0,s.t1,s.paused,s.u].join('|'):'x'};
(U.onAll=U.onAll||[]).push(()=>{pv=null;renderAll();const k=key();if(k!==lastKey){lastKey=k;const ae=document.activeElement;if(!(ae&&host&&host.contains(ae)&&/INPUT|TEXTAREA/.test(ae.tagName)))render()}});
(U.onRoute=U.onRoute||[]).push(v=>{renderDock();if(v==='lernen')render()});
setInterval(()=>{const s=sess();if(!active(s))return;renderDock();const x=cur(s);
 if(x&&x.k==='pause'){const el=document.getElementById('lnclock');if(el)el.textContent=liveTxt(x);if(s.pz&&Date.now()-s.pz>=PAUSE_MIN*60e3&&!s.pzDone){s.pzDone=1;U.toast('Pause vorbei. Weiter geht’s!')}}
 else if(host&&host.classList.contains('on')&&(x&&['kwdh','knew','fehler'].includes(x.k))){const el=host.querySelector('.ln-live b');if(el)el.textContent=liveTxt(x)}},1000);
renderAll();if(location.hash.startsWith('#lernen'))render();
})();
