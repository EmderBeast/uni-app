/* Fehlerheft, Mini-Fragen, Lernstand-Dashboard und Offline-Vorbereitung (Uni-App) */
(()=>{
const U=window.UNI;if(!U)return;
const st=U.st;st.fehler=st.fehler||{};st.lp=st.lp||{};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MF=window.MINIFRAGEN||[],MI=Object.fromEntries(MF.map(x=>[x.id,x]));
const FA=[['m','Mathe 1','#3b74e0'],['pm','PM','#e07a2e'],['inf','Informatik','#8a5ad8'],['wr','Wirtschaftsrecht','#cf3553'],['mk','Marketing','#14a08a'],['m2','Mathe 2','#6f8fd0']];
const FN=Object.fromEntries(FA.map(x=>[x[0],x]));
const SRC={tr:'Trainer',blatt:'Übungsblatt',lp:'Mini-Frage',karte:'Karteikarte',prof:'Professor-Quiz'};
const T=()=>U.todayS();
const addD=(s,n)=>{const[y,m,d]=s.split('-').map(Number);const x=new Date(y,m-1,d+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const fid=(src,ref)=>(src+'_'+ref).replace(/[^A-Za-z0-9_-]/g,'_').slice(0,140);
const md=s=>U.kmd(String(s).replace(/\\\[([\s\S]+?)\\\]/g,(_,t)=>'$$'+t+'$$').replace(/\\\(([\s\S]+?)\\\)/g,(_,t)=>'$'+t+'$'));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- Fehler erfassen ----------
 falsch: kommt morgen wieder. richtig an einem späteren Tag: in 3 Tagen nochmal, beim zweiten Mal geknackt. */
function res(src,ref,meta,score){
 if(src==='prof')src='lp';
 const id=fid(src,ref),o=st.fehler[id],t=T();
 if(score<.99){
  const n={...(o||{}),src,ref:String(ref),s:meta.s||(o&&o.s)||'',tp:String(meta.tp||(o&&o.tp)||'').slice(0,80),tpk:String(meta.tpk||(o&&o.tpk)||'').slice(0,80),ti:String(meta.ti||(o&&o.ti)||'').slice(0,160),
   n:((o&&!o.done&&o.n)||0)+1,ok:0,last:t,due:addD(t,1),done:false,at:(o&&!o.done&&o.at)||Date.now(),via:meta.via||(o&&o.via)||''};
  st.fehler[id]=n;U.write('fehler/'+id,n);return n}
 if(!o||o.done)return o;
 if(o.last===t){if(o.due<=t){const n={...o,due:addD(t,1)};st.fehler[id]=n;U.write('fehler/'+id,n);return n}return o} // gleicher Tag zählt nicht
 const ok=(o.ok||0)+1,n={...o,ok,last:t,due:addD(t,3),done:ok>=2,doneAt:ok>=2?Date.now():null};
 st.fehler[id]=n;U.write('fehler/'+id,n);if(n.done)U.toast('Fehler geknackt: '+(n.ti||'Aufgabe').slice(0,60));return n}
U.fehlerRes=res;
function lpRes(id,ok){const q=MI[id];if(!q)return;const o=st.lp[id]||{n:0,ok:0};const n={n:o.n+1,ok:(o.ok||0)+(ok?1:0),last:ok?1:0,at:Date.now()};st.lp[id]=n;U.write('lp/'+id,n);
 res('lp',id,{s:q.s,tp:q.af&&q.af!=='idee'&&q.af!=='end'?q.af:SECN(q),ti:q.q},ok?1:0)}
const SECN=q=>({T1:'Mathe Teil 1',T2:'Mathe Teil 2',T3:'Mathe Teil 3',T4:'Mathe Teil 4',T5:'Mathe 2: DGL',T6:'Mathe 2: Mehrdim.',PM:'PM',INF:'Informatik',WR:'Wirtschaftsrecht',MK:'Marketing'}[q.src]||'');
U.lpRes=lpRes;
// Professor-Quiz (eigene Seite) legt Ergebnisse in localStorage ab
function drainQ(){let q=[];try{q=JSON.parse(localStorage.getItem('uniFehlerQ')||'[]')}catch(e){}if(!q.length)return;
 try{localStorage.setItem('uniFehlerQ','[]')}catch(e){}
 q.forEach(x=>{if(x&&x.id&&MI[x.id])lpRes(x.id,!!x.ok)});refresh()}
addEventListener('storage',e=>{if(e.key==='uniFehlerQ')drainQ()});addEventListener('focus',drainQ);document.addEventListener('visibilitychange',()=>{if(!document.hidden)drainQ()});

const open=()=>Object.entries(st.fehler).filter(([k,o])=>o&&!o.done).map(([k,o])=>({id:k,...o}));
const dueL=f=>open().filter(o=>o.due<=T()&&(!f||f==='alle'||o.s===f));
U.fehlerDue=()=>dueL().length;U.fehlerOpen=f=>open().filter(o=>!f||o.s===f).length;

/* ---------- Ansicht #fehler ---------- */
const host=document.getElementById('v-fehler');
let ff='alle',round=null; // round={items,i,shown,pick,ok}
function itemCard(o){const f=FN[o.s]||['','Allgemein','#888'];const t=T();
 const dl=o.due<=t?'<b>heute dran</b>':o.due===addD(t,1)?'morgen':'ab '+U.fmt(o.due);
 return `<div class="fh-it" style="--c:${f[2]}"><div class="fh-m"><span class="pill" style="background:${f[2]}">${esc(f[1])}</span><span class="fh-src">${esc(SRC[o.src]||o.src)}</span>${o.tp?`<span class="fh-tp">${esc(o.tp)}</span>`:''}</div>
 <div class="fh-t">${o.src==='lp'||o.src==='karte'?md(o.ti):esc(o.ti)}</div>
 <div class="fh-f"><span>${o.n}× falsch${o.ok?' · 1× wieder richtig':''} · ${dl}</span><span class="row">${act(o)}<button class="x" data-fdel="${esc(o.id)}" title="Aus dem Fehlerheft nehmen" aria-label="Aus dem Fehlerheft nehmen">×</button></span></div></div>`}
function act(o){if(o.src==='tr')return `<button class="btn ghost sm" data-ftr="${esc(o.ref)}">Im Trainer üben</button>`;
 if(o.src==='blatt')return `<button class="btn ghost sm" data-fbl="${esc(o.s)}" data-key="${esc(o.ref)}">Mit Stift rechnen</button>`;return ''}
function render(){if(!host)return;U.kKatex();
 const all=open(),t=T(),due=dueL(ff),done=Object.values(st.fehler).filter(o=>o&&o.done).length;
 const quick=due.filter(o=>o.src==='lp'||o.src==='karte'),tr=due.filter(o=>o.src==='tr'),bl=due.filter(o=>o.src==='blatt');
 const fs=[['alle','Alle']].concat(FA.filter(x=>all.some(o=>o.s===x[0])).map(x=>[x[0],x[1]]));
 let h=`<div class="khead"><h2 style="margin:0">Fehlerheft</h2><span class="small muted">${all.length} offen · ${dueL().length} heute dran · ${done} geknackt</span></div>`;
 if(round){host.innerHTML=h+roundHTML();bindRound();return}
 h+=`<div class="filter">${fs.map(f=>`<button type="button" data-ff="${f[0]}" aria-pressed="${ff===f[0]}">${esc(f[1])}${f[0]==='alle'?'':' · '+all.filter(o=>o.s===f[0]).length}</button>`).join('')}</div>`;
 h+=`<div class="grid fh-grid"><div>`;
 h+=`<div class="card"><h2>Heute dran</h2>${due.length?`<p class="small muted" style="margin-top:0">${due.length} ${due.length===1?'Fehler kommt':'Fehler kommen'} heute wieder. Erst selbst lösen, dann vergleichen.</p>`:`<p class="empty" style="padding-top:0">${all.length?'Heute ist nichts fällig. Die offenen Fehler kommen an ihrem Tag wieder.':'Noch keine Fehler gesammelt. Sobald du im Trainer, auf dem Übungsblatt, bei Mini-Fragen oder Karten danebenliegst, landet es hier.'}</p>`}
  ${quick.length?`<button class="btn" data-fround>Fehler-Runde starten (${quick.length} Fragen und Karten)</button>`:''}
  ${bl.length?`<div class="fh-grp"><b>Mit Stift</b> · ${bl.length} Aufgaben<div class="row" style="margin-top:6px">${[...new Set(bl.map(o=>o.s))].map(s=>`<button class="btn ghost sm" data-fsheet="${s}">${esc((FN[s]||['',s])[1])}: Fehlerblatt (${bl.filter(o=>o.s===s).length})</button>`).join('')}</div></div>`:''}
  ${tr.length?`<div class="fh-grp"><b>Im Trainer</b> · neue Zahlen, gleicher Aufgabentyp<div class="row" style="margin-top:6px">${tr.slice(0,8).map(o=>`<button class="btn ghost sm" data-ftr="${esc(o.ref)}">${esc(o.ti)}</button>`).join('')}</div></div>`:''}
 </div>`;
 h+=`<div class="card"><h2>Alle offenen Fehler</h2>${all.filter(o=>ff==='alle'||o.s===ff).sort((a,b)=>(a.due>b.due)-(a.due<b.due)||b.n-a.n).map(itemCard).join('')||'<p class="empty">Keine offenen Fehler.</p>'}</div>`;
 h+=`</div><div>`;
 h+=miniHTML();
 h+=`<div class="card"><details class="why" open><summary>So funktioniert das Fehlerheft</summary><ul>
  <li><b>Automatisch:</b> Falsche oder halb richtige Aufgaben im Trainer und auf dem Übungsblatt, falsche Mini-Fragen (hier und im Professor-Quiz) und Karten mit „Nochmal“ landen hier.</li>
  <li><b>Abstände:</b> Ein Fehler kommt am nächsten Tag wieder. Richtig an einem späteren Tag heißt: in 3 Tagen nochmal. Beim zweiten Mal richtig gilt er als geknackt. Wieder falsch heißt: von vorn.</li>
  <li><b>Warum?</b> Gezielt die eigenen Fehler nachzuarbeiten, mit etwas Abstand, wirkt stärker als alles noch einmal zu lesen (Testing-Effekt, verteiltes Üben).</li>
  <li>Die Lernpfad-Fragen auf den einzelnen Lernseiten sind eigene Seiten; was du dort falsch hast, sieht die App nicht. Dieselben Fragen übst du rechts als Mini-Fragen, dann werden sie mitgezählt.</li></ul></details></div>`;
 h+=`</div></div>`;
 host.innerHTML=h}
/* Mini-Fragen aus den Lernpfaden */
let mf=null;
const lpReached=q=>{const u={T1:'2000-01-01',T2:'2026-12-22',T3:'2027-01-05',T4:'2027-01-12',T5:'2099-01-01',T6:'2099-01-01',PM:'2027-01-05',INF:'2027-01-05',WR:'2027-01-05',MK:'2027-01-05'}[q.src]||'2000-01-01';return u<=T()};
function miniStats(f){const qs=MF.filter(q=>q.s===f);let a=0,ok=0;qs.forEach(q=>{const o=st.lp[q.id];if(o){a++;if(o.last)ok++}});return{tot:qs.length,a,ok}}
function miniHTML(){const sel=mf||'auto';
 return `<div class="card"><h2>Mini-Fragen</h2><p class="small muted" style="margin-top:0">${MF.length} Fragen aus den Lernpfaden der Lernseiten. Eine Runde hat 10 Fragen: zuerst noch nie beantwortete aus Themen, die der Lernplan schon erreicht hat, dann zuletzt falsche.</p>
 <div class="fh-mini">${FA.map(([k,n,c])=>{const s=miniStats(k);if(!s.tot)return '';return `<button type="button" class="fh-mb" data-fmini="${k}" style="--c:${c}"><b>${esc(n)}</b><span>${s.a} von ${s.tot} beantwortet${s.a?' · '+Math.round(s.ok/s.a*100)+' % richtig':''}</span></button>`}).join('')}</div>
 <button class="btn" data-fmini="auto" style="margin-top:10px">Gemischte Runde nach Lernplan</button></div>`}
function pickMini(f){const t=T();let pool=MF.filter(q=>f==='auto'?(q.s!=='m2'&&lpReached(q)):q.s===f);
 const sc=q=>{const o=st.lp[q.id];if(!o)return 1+Math.random();if(!o.last)return 2+Math.random();return 4+Math.random()+(o.n||0)};
 const out=pool.map(q=>({q,s:sc(q)})).sort((a,b)=>a.s-b.s).slice(0,10).map(x=>x.q);
 return shuf(out).map(q=>({k:'lp',id:q.id}))}
/* Runde (Fehler oder Mini-Fragen) */
function startRound(items,title){if(!items.length){U.toast('Nichts zu üben');return}round={items,i:0,shown:false,pick:null,ok:0,title,ord:null};render();scrollTo(0,host.offsetTop-70)}
function roundHTML(){const r=round;if(r.i>=r.items.length){return `<div class="kcard"><div class="kdone"><b>✓</b><h3 style="margin-top:12px">${esc(r.title)} geschafft</h3><p class="muted">${r.ok} von ${r.items.length} richtig. ${r.items.length-r.ok?'Was falsch war, kommt morgen wieder.':'Stark.'}</p><button class="btn" data-fend>Zurück zum Fehlerheft</button></div></div>`}
 const it=r.items[r.i];const head=`<div class="kmeta"><span>${esc(r.title)} · ${r.i+1} von ${r.items.length}</span><button class="btn ghost sm" data-fend style="margin-left:auto">Beenden</button></div>`;
 if(it.k==='lp'){const q=MI[it.id];if(!q){r.i++;return roundHTML()}const f=FN[q.s];if(!r.ord)r.ord=shuf(q.o.map((_,i)=>i));
  return `<article class="kcard" style="--c:${f[2]}">${head}<div class="kmeta"><span class="pill" style="background:${f[2]}">${esc(f[1])}</span><span>${esc(q.af&&!/^(idee|end)$/.test(q.af)?q.af:SECN(q))}</span></div><div class="kq">${md(q.q)}</div>
  <div class="fh-opts">${r.ord.map(i=>{const c=r.pick==null?'':i===q.a?' right':i===r.pick?' wrong':'';return `<button class="fh-o${c}" data-fopt="${i}" ${r.pick!=null?'disabled':''}>${md(q.o[i])}</button>`}).join('')}</div>
  ${r.pick!=null?`<div class="ka">${r.pick===q.a?'<b>Richtig.</b> ':'<b>Nicht ganz.</b> '}${md(q.w||'')}</div><div class="kref"><a href="#tutor" data-ask="${esc('Ich habe bei der Frage „'+q.q+'“ falsch gelegen. Erklär mir anschaulich, worum es geht.')}" data-askf="${q.s==='m2'?'m':q.s}">Tutor erklärt es dir →</a></div><button class="btn kshow" data-fnext>Weiter</button>`:''}</article>`}
 if(it.k==='karte'){const c=U.KI[it.id];if(!c){r.i++;return roundHTML()}const f=FN[c.s]||FN.m;
  return `<article class="kcard" style="--c:${f[2]}">${head}<div class="kmeta"><span class="pill" style="background:${f[2]}">${esc(f[1])}</span><span>${esc(c.t)}</span></div><div class="kq">${md(c.f)}</div>
  ${r.shown?`<div class="ka">${md(c.b)}</div><div class="kbtns" style="grid-template-columns:1fr 1fr"><button class="kb1" data-fk="0">Nicht gewusst</button><button class="kb3" data-fk="1">Gewusst</button></div>`:`<button class="btn kshow" data-fshow>Antwort zeigen</button>`}</article>`}
 r.i++;return roundHTML()}
function bindRound(){U.kKatex()}
U.onKatex=()=>{if(host&&host.classList.contains('on'))render()};
function nextR(){round.i++;round.shown=false;round.pick=null;round.ord=null;render()}
host&&host.addEventListener('click',e=>{const b=e.target.closest('button,[data-ask]');if(!b)return;
 if(b.dataset.ff){ff=b.dataset.ff;render();return}
 if(b.hasAttribute('data-fround')){startRound(shuf(dueL(ff).filter(o=>o.src==='lp'||o.src==='karte')).slice(0,15).map(o=>({k:o.src,id:o.ref})),'Fehler-Runde');return}
 if(b.dataset.fmini){mf=b.dataset.fmini;const it=pickMini(mf);startRound(it,'Mini-Fragen'+(mf==='auto'?'':' '+FN[mf][1]));return}
 if(b.hasAttribute('data-fend')){round=null;render();return}
 if(b.dataset.fopt!=null&&round){const it=round.items[round.i],q=MI[it.id],p=+b.dataset.fopt;round.pick=p;if(p===q.a)round.ok++;lpRes(q.id,p===q.a);render();return}
 if(b.hasAttribute('data-fnext')){nextR();return}
 if(b.hasAttribute('data-fshow')){round.shown=true;render();return}
 if(b.dataset.fk!=null){const it=round.items[round.i],c=U.KI[it.id],ok=b.dataset.fk==='1';if(ok)round.ok++;res('karte',it.id,{s:c.s,tp:c.t,ti:c.f},ok?1:0);nextR();return}
 if(b.dataset.fdel){const id=b.dataset.fdel,o=st.fehler[id];if(!o)return;const n={...o,done:true,doneAt:Date.now(),manual:true};st.fehler[id]=n;U.write('fehler/'+id,n);U.toast('Aus dem Fehlerheft genommen');render();return}
 if(b.dataset.ftr){U.trainerPin(b.dataset.ftr);return}
 if(b.dataset.fsheet){const s=b.dataset.fsheet;U.blattSheet&&U.blattSheet(s,dueL(s).filter(o=>o.src==='blatt').slice(0,6).map(o=>({ref:o.ref,tp:o.tpk})));return}
 if(b.dataset.fbl){const o=st.fehler[fid('blatt',b.dataset.key)];U.blattSheet&&U.blattSheet(b.dataset.fbl,[{ref:b.dataset.key,tp:o&&o.tpk}]);return}});
addEventListener('keydown',e=>{if(!host||!host.classList.contains('on')||!round)return;const tg=document.activeElement&&document.activeElement.tagName;if(/INPUT|TEXTAREA|SELECT/.test(tg)||e.ctrlKey||e.metaKey)return;
 const it=round.items[round.i];if(!it)return;
 if(it.k==='lp'&&round.pick==null&&/^[1-4]$/.test(e.key)&&round.ord&&round.ord[+e.key-1]!=null){e.preventDefault();host.querySelectorAll('[data-fopt]')[+e.key-1].click()}
 else if((e.key==='Enter'||e.key===' ')&&(round.pick!=null&&it.k==='lp')){e.preventDefault();nextR()}
 else if(it.k==='karte'&&!round.shown&&(e.key===' '||e.key==='Enter')){e.preventDefault();round.shown=true;render()}
 else if(it.k==='karte'&&round.shown&&(e.key==='1'||e.key==='2')){e.preventDefault();host.querySelector(`[data-fk="${e.key==='1'?0:1}"]`).click()}});

/* ---------- Lernstand-Dashboard ---------- */
const LEK={m:23,pm:10,inf:10,wr:15,mk:12};
function prof(){try{return JSON.parse(localStorage.getItem('professor')||'{}')}catch(e){return{}}}
function sicher(k){
 const P=[];// [name, wert 0..1, gewicht, text]
 const cs=U.KC.filter(c=>c.s===k);
 if(cs.length){let s=0,seen=0;cs.forEach(c=>{const o=st.cards[c.id];if(!o||o.state===0)return;seen++;s+=o.state===2?Math.min(1,(o.stability||0)/21):.1});P.push(['Karteikarten',s/cs.length,.3,`${seen} von ${cs.length} Karten gelernt`])}
 let up=0,un=0,ut=0;
 if(k==='m'){const by=st.tr.by||{},bb=U.blattBy?U.blattBy('m'):{};Object.keys(U.TRT).forEach(t=>{const v=by[t]||{},b=bb[t]||{},n1=v.p!=null?(v.n||0):0,n2=b.n||0;if(n1+n2){ut++;un+=n1+n2;up+=((n1?v.p*n1:0)+(n2?b.p*n2:0))/(n1+n2)}});
  const cov=ut/Object.keys(U.TRT).length;P.push(['Trainer und Übungsblatt',ut?up/ut*cov:0,.3,ut?`${ut} von 7 Themen geübt, Schnitt ${Math.round(up/ut*100)} %`:'noch nichts geübt'])}
 else{const bb=U.blattBy?U.blattBy(k):{};Object.values(bb).forEach(b=>{ut++;un+=b.n;up+=b.p});const cov=Math.min(1,un/24);P.push(['Übungsblatt',ut?up/ut*cov:0,.3,ut?`${un} Bewertungen in ${ut} Themen, Schnitt ${Math.round(up/ut*100)} %`:'noch nichts gerechnet'])}
 const ms=miniStats(k);if(ms.tot)P.push(['Mini-Fragen',ms.a?(ms.ok/ms.a)*(ms.a/ms.tot):0,.15,`${ms.a} von ${ms.tot} beantwortet`]);
 const s=U.SUBJ.find(x=>x.k===k);if(s){const n=5+(s.topics||[]).length;let d=0;for(let i=0;i<5;i++)if(st.checks['st_'+k+'_'+i])d++;(s.topics||[]).forEach((_,i)=>{if(st.checks['tp_'+k+'_'+i])d++});P.push(['Checkliste (Fächer)',d/n,.15,`${d} von ${n} abgehakt`])}
 if(LEK[k]){const p=prof(),dn=Object.keys(p.done||{}).filter(id=>id.replace(/\d+$/,'')===k).length;P.push(['Professor gehört',Math.min(1,dn/LEK[k]),.1,`${dn} von ${LEK[k]} Lektionen`])}
 const W=P.reduce((a,x)=>a+x[2],0)||1;let v=P.reduce((a,x)=>a+x[1]*x[2],0)/W;
 const of=open().filter(o=>o.s===k).length,pen=Math.min(.15,of*.015);v=Math.max(0,v-pen);
 return{v,P,of,pen}}
const LBL=v=>v<.15?['Start','#a1a1aa']:v<.4?['wackelig','#cf3553']:v<.7?['wird','#e0a12e']:['sicher','#1d6a47'];
const active=k=>k==='m'||T()>='2027-01-05';
function suggest(){const t=T(),out=[];const fd=U.fehlerDue();
 if(fd)out.push(['Fehlerheft: '+fd+' '+(fd===1?'Fehler ist':'Fehler sind')+' heute wieder dran','#fehler','10 Min.']);
 const kc=U.kCounts?U.kCounts('alle'):null,kn=kc?kc.l+kc.r+kc.n:0;if(kn)out.push([kn+' Karteikarten wiederholen','#karten',Math.max(5,Math.round(kn*.4))+' Min.']);
 const ex=U.SUBJ.filter(s=>s.date>=t);
 const sc=ex.filter(s=>active(s.k)).map(s=>{const d=Math.max(1,U.diff(t,s.date)),x=sicher(s.k);return{s,d,x,u:(1-x.v)*(s.k==='m'?2:1)/Math.sqrt(d)}}).sort((a,b)=>b.u-a.u);
 const top=sc[0];
 if(top){const k=top.s.k;
  if(k==='m'){const w=U.weakest()[0];if(w)out.push(['Mathe: schwächstes Thema „'+U.TRT[w.k][0]+'“ ('+Math.round(w.p*100)+' %) im Trainer üben','#training','20 Min.']);else out.push(['Mathe: Übungsblatt „Gemischt“ mit Stift','#blatt/m','20 Min.'])}
  else{out.push([(FN[k]||['',top.s.n])[1]+': Übungsblatt mit Stift (Sicherheit '+Math.round(top.x.v*100)+' %, noch '+top.d+' Tage)','#blatt/'+k,'25 Min.'])}
  const ms=miniStats(k);if(ms.a<ms.tot)out.push([(FN[k]||['',top.s.n])[1]+': 10 Mini-Fragen','#fehler/mini/'+k,'5 Min.'])}
 const p=prof(),nx=ex.find(s=>active(s.k)&&LEK[s.k]&&Object.keys(p.done||{}).filter(id=>id.replace(/\d+$/,'')===s.k).length<LEK[s.k]);
 if(nx)out.push(['Für unterwegs: nächste Professor-Lektion '+(FN[nx.k]||['',nx.n])[1]+' hören','professor.html#'+nx.k,'6 Min.']);
 return out.slice(0,5)}
function renderDash(){const el=document.getElementById('dash');if(!el)return;const t=T();
 const rows=U.SUBJ.map(s=>{const x=sicher(s.k),p=Math.round(x.v*100),l=LBL(x.v),d=U.diff(t,s.date);
  return `<details class="ds-r"><summary><span class="ds-n"><i style="background:${s.hex}"></i>${esc((FN[s.k]||['',s.n])[1])}</span><span class="bar"><i style="width:${p}%;background:${l[1]}"></i></span><b>${p} %</b><span class="ds-l" style="color:${l[1]}">${l[0]}</span><span class="ds-d">${d<0?'vorbei':d===0?'heute':d+' T.'}</span></summary>
  <div class="ds-x">${x.P.map(q=>`<div><span>${esc(q[0])}</span><span class="bar"><i style="width:${Math.round(q[1]*100)}%"></i></span><span>${esc(q[3])}</span></div>`).join('')}${x.of?`<div><span>Offene Fehler</span><span></span><span>${x.of} offen, minus ${Math.round(x.pen*100)} Punkte</span></div>`:''}${!active(s.k)?'<p class="small muted" style="margin:4px 0 0">Laut Lernplan startet dieses Fach am 5. Januar.</p>':''}</div></details>`}).join('');
 const sg=suggest();
 el.innerHTML=`<div class="ds"><div><h2>Lernstand</h2>${rows}<p class="small muted" style="margin:8px 0 0">Tippe auf ein Fach für die Zusammensetzung.</p></div>
 <div><h2>Heute vorgeschlagen</h2>${sg.length?`<ol class="ds-s">${sg.map(x=>`<li><a href="${x[1]}">${esc(x[0])}</a><span>${esc(x[2])}</span></li>`).join('')}</ol>`:'<p class="empty">Alles erledigt.</p>'}
 <details class="why"><summary>Wie entsteht der Sicherheitsgrad?</summary><p>Pro Fach zählen Karteikarten (30 %, wie stabil das Gedächtnis laut FSRS ist), Trainer und Übungsblatt (30 %, Trefferquote mal Anteil geübter Themen), Mini-Fragen (15 %), deine Checkliste unter „Fächer“ (15 %) und gehörte Professor-Lektionen (10 %). Offene Fehler ziehen bis zu 15 Punkte ab. Der Vorschlag nimmt das Fach, bei dem wenig Sicherheit auf wenig Zeit trifft; Mathe zählt doppelt, weil es 10 CP hat und zuerst dran ist.</p></details></div></div>`}
U.renderDash=renderDash;

/* ---------- Offline für unterwegs ---------- */
const KX='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/';
const KXF=['KaTeX_Main-Regular','KaTeX_Main-Bold','KaTeX_Main-Italic','KaTeX_Math-Italic','KaTeX_Size1-Regular','KaTeX_Size2-Regular','KaTeX_AMS-Regular'];
let pdb=null;const PDB=()=>pdb||(pdb=new Promise((ok,no)=>{try{const r=indexedDB.open('professor',1);r.onupgradeneeded=()=>r.result.createObjectStore('mp3');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}));
const pIdb=(mode,fn)=>PDB().then(d=>new Promise((ok,no)=>{const t=d.transaction('mp3',mode),q=fn(t.objectStore('mp3'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)}));
let PJ=null;const pj=()=>PJ||(PJ=fetch('professor.json').then(r=>r.json()).catch(()=>{PJ=null;return[]}));
async function offState(){const L=await pj(),p=prof(),v=p.voice||'florian',keys=new Set(await pIdb('readonly',s=>s.getAllKeys()).catch(()=>[]));
 const url=l=>(l.u&&(l.u[v]||Object.values(l.u)[0]))||'';
 const by={};L.forEach(l=>{const b=by[l.s]=by[l.s]||{n:0,off:0,next:[]};b.n++;if(keys.has(url(l)))b.off++;else if(!(p.done||{})[l.id])b.next.push(l)});return{L,by,url,keys}}
async function renderOff(){const el=document.getElementById('offl');if(!el)return;const s=await offState();
 const pend=U.pendingN?U.pendingN():0,on=navigator.onLine;
 el.innerHTML=`<h2>Unterwegs ohne Netz</h2><div class="small" style="margin-bottom:8px">${on?'<span style="color:#1d6a47">● online</span>':'<span style="color:#cf3553">● offline</span>'}${pend?` · ${pend} Änderungen warten aufs Netz`:' · alles synchronisiert oder lokal gesichert'}</div>
 <div class="fh-mini">${U.SUBJ.map(x=>{const b=s.by[x.k];if(!b)return '';return `<button type="button" class="fh-mb" data-offl="${x.k}" style="--c:${x.hex}"><b>${esc((FN[x.k]||['',x.n])[1])}</b><span>${b.off} von ${b.n} Lektionen offline</span></button>`}).join('')}</div>
 <button class="btn" id="offAll" style="margin-top:10px">Für die Bahn vorbereiten</button>
 <p class="small muted" style="margin:8px 0 0">Lädt die nächsten 4 ungehörten Professor-Lektionen der aktuellen Fächer (je ca. 2 MB), Klausurtrainer und Matheschrift. Tippe auf ein Fach, um alle seine Lektionen zu laden. Karten, Übungsblatt, Mini-Fragen und Fehlerheft stecken schon in der App. Wichtig: die App einmal mit Netz öffnen und den Tab offen lassen, ohne Netz lässt sie sich nicht neu starten.</p>`}
async function grab(ls,b){const s=await offState();let i=0,fail=0;
 for(const l of ls){const u=s.url(l);if(!u||s.keys.has(u))continue;b&&(b.textContent=`Lade ${++i}/${ls.length} …`);
  try{const r=await fetch(u);if(!r.ok)throw 0;const bl=await r.blob();await pIdb('readwrite',st=>st.put(bl,u))}catch(e){fail++}}
 return fail}
async function prepAll(b){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 b.disabled=true;b.textContent='Bereite vor …';
 U.kKatex();try{await Promise.all([fetch(KX+'contrib/auto-render.min.js',{mode:'no-cors'}),...KXF.map(f=>fetch(KX+'fonts/'+f+'.woff2',{mode:'no-cors'}))])}catch(e){}
 U.trainerWarm&&U.trainerWarm();
 const s=await offState(),t=T();const ls=[];U.SUBJ.filter(x=>x.date>=t&&active(x.k)).forEach(x=>{const bb=s.by[x.k];if(bb)ls.push(...bb.next.slice(0,4))});
 const fail=await grab(ls,b);b.disabled=false;b.textContent='Für die Bahn vorbereiten';
 U.toast(fail?fail+' Lektionen konnten nicht geladen werden, nochmal tippen':'Fertig: Trainer, Matheschrift und '+ls.length+' Lektionen sind offline da');renderOff()}
document.addEventListener('click',async e=>{const b=e.target.closest('#offAll,[data-offl]');if(!b)return;
 if(b.id==='offAll'){prepAll(b);return}
 const k=b.dataset.offl,s=await offState(),ls=s.L.filter(l=>l.s===k);const sp=b.querySelector('span');sp&&(sp.textContent='lädt …');
 const fail=await grab(ls,null);U.toast(fail?fail+' Lektionen fehlen noch, nochmal tippen':'Alle Lektionen dieses Fachs sind offline da');renderOff()});
addEventListener('online',renderOff);addEventListener('offline',renderOff);
U.renderOff=renderOff;

/* ---------- Einbindung ---------- */
function refresh(){renderDash();if(host&&host.classList.contains('on')&&!round)render()}
U.onFehlerSync=refresh;
U.renderFehler=sub=>{if(sub&&sub[0]==='mini'){const k=sub[1]&&FN[sub[1]]?sub[1]:'auto';history.replaceState(null,'','#fehler');mf=k;startRound(pickMini(k),'Mini-Fragen'+(k==='auto'?'':' '+FN[k][1]));return}render()};
drainQ();renderDash();renderOff();
if(location.hash.startsWith('#fehler'))U.renderFehler(location.hash.slice(1).split('/').slice(1));
})();
