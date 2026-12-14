/* KI-Tutor für Emres Uni-App: Chat mit Claude (sample), Wissen aus Vorlesungsnotizen, Lernseiten, Professor-Lektionen und Karteikarten */
(()=>{
const U=window.UNI;if(!U)return;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FS=[['alle','Alle Fächer','#71717a'],['m','Mathe 1','#3b74e0'],['pm','PM','#e07a2e'],['inf','Informatik','#8a5ad8'],['wr','Wirtschaftsrecht','#cf3553'],['mk','Marketing','#14a08a']];
const FN=Object.fromEntries(FS.map(f=>[f[0],f]));FN.m2=['m2','Mathe 2','#6f8fd0'];
const MODES=[['erklaeren','Erklären','Fragen stellen, Stoff verstehen'],['abfragen','Abfragen','Der Tutor fragt, du antwortest'],['pruefen','Lösung prüfen','Rechenweg checken lassen'],['rolle','Rollenspiel','Du erklärst oder spielst einen Fall, der Tutor spielt mit']];

/* ---------- Styles ---------- */
const css=`
.tu{display:grid;grid-template-columns:260px minmax(0,1fr);gap:20px;align-items:start}
@media(max-width:760px){.chips{flex-wrap:nowrap;overflow-x:auto;margin-inline:-16px;padding:0 16px 4px;scrollbar-width:none}.chips button{flex:none}}
@media(max-width:900px){.tu{grid-template-columns:1fr}.tu-side{display:none}.tu-side.open{display:block}}
.tu-side{position:sticky;top:76px}
.tu-side h3{font-size:14px;margin:0 0 8px;color:var(--mute);font-weight:600}
.tu-hist{display:flex;flex-direction:column;gap:2px;max-height:60vh;overflow:auto}
.tu-hist button{display:flex;gap:8px;align-items:center;text-align:left;border:0;background:none;border-radius:8px;padding:8px 10px;min-height:40px;font-size:14px;color:var(--ink)}
.tu-hist button:hover,.tu-hist button[aria-current=true]{background:var(--soft)}
.tu-hist button span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tu-hist i{width:8px;height:8px;border-radius:99px;flex:none}
.tu-hist .del{flex:none;opacity:.5;padding:0 4px;min-height:auto}
.tu-main{display:flex;flex-direction:column;min-height:calc(100vh - 140px)}
.tu-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.tu-bar h2{margin:0;flex:1;display:flex;align-items:center;gap:8px}
.seg{display:inline-flex;background:var(--soft);border-radius:10px;padding:3px;gap:2px;flex-wrap:wrap}
.seg button{border:0;background:none;border-radius:8px;padding:6px 12px;min-height:36px;font-size:14px;font-weight:600;color:var(--mute)}
.seg button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.chips button{border:1px solid var(--line);background:var(--card);border-radius:8px;box-shadow:var(--sh);padding:5px 12px;min-height:36px;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:6px}
.chips button i{width:8px;height:8px;border-radius:99px}
.chips button[aria-pressed=true]{background:var(--board);color:var(--on);border-color:var(--board)}
.tu-log{flex:1;display:flex;flex-direction:column;gap:14px;padding-bottom:12px}
.msg{max-width:860px;width:100%}
.msg.u{align-self:flex-end;max-width:min(680px,92%);width:auto}
.msg.u .bub{background:var(--board);color:var(--on);border-radius:16px 16px 4px 16px;padding:10px 14px;white-space:pre-wrap;overflow-wrap:anywhere}
.msg.u img{max-width:220px;border-radius:10px;display:block;margin-bottom:6px}
.msg.a .bub{background:var(--card);border:1px solid var(--line);border-radius:16px 16px 16px 4px;padding:14px 18px;overflow-wrap:anywhere}
.msg .who{font-size:12px;font-weight:700;color:var(--mute);margin:0 4px 4px;display:flex;gap:6px;align-items:center}
.md>:first-child{margin-top:0}.md>:last-child{margin-bottom:0}
.md p{margin:.55em 0}.md h3,.md h4{font-size:17px;margin:1em 0 .4em}
.md ul,.md ol{margin:.5em 0;padding-left:1.4em}.md li{margin:.2em 0}
.md code{background:var(--soft);border-radius:5px;padding:1px 5px;font-size:.92em}
.md pre{background:var(--soft);border-radius:10px;padding:10px 12px;overflow:auto;font-size:14px}
.md pre code{background:none;padding:0}
.md blockquote{margin:.6em 0;padding:8px 12px;border-left:4px solid var(--yel);background:var(--soft);border-radius:0 10px 10px 0}
.md table{border-collapse:collapse;margin:.6em 0;font-size:15px;display:block;overflow:auto}
.md td,.md th{border:1px solid var(--line);padding:5px 9px;text-align:left}
.md .katex-display{overflow-x:auto;overflow-y:hidden;padding:4px 0;margin:.6em 0}
.md hr{border:0;border-top:1px solid var(--line);margin:1em 0}
.srcs{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;font-size:13px}
.srcs span,.srcs a{border:1px solid var(--line);border-radius:999px;padding:2px 10px;color:var(--mute);text-decoration:none;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.srcs a:hover{color:var(--ink)}
.acts{display:flex;gap:4px;margin-top:6px}
.acts button{border:0;background:none;color:var(--mute);font-size:13px;font-weight:600;border-radius:8px;padding:4px 8px;min-height:32px}
.acts button:hover{background:var(--soft);color:var(--ink)}
.status{font-size:14px;color:var(--mute);display:flex;align-items:center;gap:8px}
.dots{display:inline-flex;gap:3px}.dots i{width:6px;height:6px;border-radius:99px;background:var(--mute);animation:tudot 1s infinite}
.dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}
@keyframes tudot{0%,80%,100%{opacity:.25}40%{opacity:1}}
.comp{position:sticky;bottom:12px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:8px;box-shadow:0 6px 24px rgba(0,0,0,.08);z-index:3}
@media(max-width:760px){.comp{bottom:calc(72px + env(safe-area-inset-bottom))}}
.comp textarea{border:0;background:none;width:100%;min-height:48px;max-height:220px;resize:none;padding:8px 10px;outline:none}
.comp .row{justify-content:space-between}
.comp .prev{display:flex;gap:6px;padding:4px 6px}.comp .prev img{height:56px;border-radius:8px}
.icb{border:0;background:none;border-radius:10px;min-width:40px;min-height:40px;color:var(--mute);display:inline-grid;place-items:center}
.icb:hover{background:var(--soft);color:var(--ink)}
.tu-empty{padding:18px 4px}
.tu-empty h3{font-size:22px;margin-bottom:6px}
.sugg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:10px;margin-top:16px}
.sugg button{text-align:left;border:1px solid var(--line);background:var(--card);border-radius:12px;padding:12px 14px;font-size:15px;min-height:64px;line-height:1.35}
.sugg button:hover{border-color:var(--ink)}
.sugg button small{display:block;color:var(--mute);font-size:13px;margin-top:4px}
.tu-note{font-size:13px;color:var(--mute);margin-top:8px;text-align:center}
.tu-off{padding:20px}
`;
const sty=document.createElement('style');sty.textContent=css;document.head.appendChild(sty);

/* ---------- Suche (BM25) ---------- */
const STOP=new Set('der die das und oder ist sind ein eine einer eines einem einen zu im in am an auf aus bei mit von vom fur fuer was wie wo wer warum wieso den dem des nicht kein keine ich du er sie es wir ihr mir mich dir dich man auch noch nur so als wenn dann dass da hier bitte mal kannst kann erklar erklaer erklare erklaere mir zeig zeige welche welcher welches gibt es sich sein hat haben wird werden war mehr sehr schon einfach anschaulich intuitiv beispiel beispiele genau eigentlich klick macht frag frage fragen ab heutige heute thema'.split(' '));
const fold=s=>s.toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss');
const stem=w=>{if(w.length>5)for(const x of['ungen','ung','heit','keit','en','er','es','e','n','s'])if(w.endsWith(x)&&w.length-x.length>=4)return w.slice(0,-x.length);return w};
const toks=s=>(fold(s).replace(/\\[a-z]+/g,' ').match(/[a-z0-9]+/g)||[]).filter(w=>w.length>1&&!STOP.has(w)).map(stem);
let IDX=null;
function buildIdx(){
 const docs=(window.TUTOR_KB||[]).slice();
 (window.KARTEN||[]).forEach(c=>docs.push({s:c.s,q:'Karteikarte',t:c.t,x:'Frage: '+c.f+'\nAntwort: '+c.b+(c.ref?'\n('+c.ref+')':''),id:c.id}));
 const df={},tf=[];let tot=0;
 docs.forEach((d,i)=>{const t=toks(d.t+' '+d.t+' '+d.t+' '+d.x),m={};t.forEach(w=>m[w]=(m[w]||0)+1);tf.push(m);d.len=t.length;tot+=t.length;Object.keys(m).forEach(w=>df[w]=(df[w]||0)+1)});
 IDX={docs,df,tf,avg:tot/docs.length,N:docs.length}}
function search(q,fach,n=5,only){
 if(!IDX)buildIdx();const qt=[...new Set(toks(q))];if(!qt.length)return[];
 const{docs,df,tf,avg,N}=IDX,res=[];
 for(let i=0;i<N;i++){const d=docs[i];if(fach&&fach!=='alle'&&d.s!==fach&&!(fach==='m'&&d.s==='m2'))continue;if(only&&d.q!==only)continue;
  let sc=0;const m=tf[i];for(const w of qt){const f=m[w];if(!f)continue;const idf=Math.log(1+(N-df[w]+.5)/(df[w]+.5));sc+=idf*f*2.2/(f+1.2*(.25+.75*d.len/avg))}
  if(sc>0)res.push([sc,d])}
 res.sort((a,b)=>b[0]-a[0]);
 const out=[],seen=new Set();for(const[,d]of res){const k=d.q+d.t.replace(/ \(\d+\)$/,'');if(seen.has(k)&&out.length>=2)continue;seen.add(k);out.push(d);if(out.length>=n)break}
 return out}
const srcName=d=>(d.q==='Karteikarte'?'Karteikarte · ':d.q==='Lernseite'?'Lernseite · ':d.q==='Professor-Lektion'?'Lektion · ':'')+d.t.split(' › ').slice(-2).join(' › ').replace(/^(K\d+D?-\d+|IN-\d+) [^›]*› /,'$1 › ');
const cut=(s,n)=>s.length>n?s.slice(0,n)+' …':s;

/* ---------- Lernstand ---------- */
function weak(){const st=U.st,TRT=U.TRT,out=[];
 Object.entries(st.tr.by||{}).forEach(([k,v])=>{if(TRT[k]&&v&&v.n>=3&&v.p!=null&&v.p<.8)out.push({s:'m',t:TRT[k][0],p:Math.round(v.p*100),src:'Klausurtrainer'})});
 out.sort((a,b)=>a.p-b.p);
 const lap={};(window.KARTEN||[]).forEach(c=>{const o=st.cards[c.id];if(o&&o.lapses>0){const k=c.s+'|'+c.t;lap[k]=(lap[k]||0)+o.lapses}});
 Object.entries(lap).sort((a,b)=>b[1]-a[1]).slice(0,4).forEach(([k,n])=>{const[s,t]=k.split('|');out.push({s,t,lapses:n,src:'Karteikarten'})});
 return out}
function lernstand(){const st=U.st,TRT=U.TRT;const p=U.planToday();
 const tr=Object.keys(TRT).map(k=>{const v=(st.tr.by||{})[k];return TRT[k][0]+': '+(v&&v.p!=null?Math.round(v.p*100)+' % ('+v.n+' Aufgaben)':'noch nicht geübt')});
 const kc={};(window.KARTEN||[]).forEach(c=>{const o=st.cards[c.id];const x=kc[c.s]=kc[c.s]||{gesamt:0,gelernt:0,vergessen:0};x.gesamt++;if(o&&o.state>0)x.gelernt++;if(o)x.vergessen+=o.lapses||0});
 return{heute:{phase:p.ph,thema:p.title,aufgaben:p.it.map(i=>i.t)},klausurtrainer_mathe:tr,karteikarten:kc,schwachstellen:weak().map(w=>w.t+' ('+(w.p!=null?w.p+' % im Trainer':w.lapses+'× vergessen')+')')}}
function pickCards(fach,thema,n){const st=U.st;let cs=(window.KARTEN||[]).filter(c=>(!fach||fach==='alle'||c.s===fach));
 if(thema){const hit=search(thema,fach,Math.max(n*3,8),'Karteikarte').map(d=>d.id);const set=new Set(hit);const f=cs.filter(c=>set.has(c.id));if(f.length)cs=f}
 cs=cs.map(c=>{const o=st.cards[c.id];return[(o?(o.lapses||0)*2+(o.state===1||o.state===3?1:0):0)+Math.random()*1.5,c]}).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
 return cs.map(c=>({fach:FN[c.s]?FN[c.s][1]:c.s,thema:c.t,frage:c.f,antwort:c.b}))}

/* ---------- Markdown + Formeln (alles wird zuerst escaped) ---------- */
function inl(s){return s.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g,'$1<i>$2</i>').replace(/(^|\W)_([^_\n]+?)_(?!\w)/g,'$1<i>$2</i>')}
function md(src,live){
 const math=[];let s=String(src);
 const K=(tex,d)=>{tex=tex.replace(/(\d),(\d)/g,'$1{,}$2');if(window.katex){try{return katex.renderToString(tex,{displayMode:d,throwOnError:false,strict:false})}catch(e){}}return '<code>'+esc(tex)+'</code>'};
 const code=[];s=s.replace(/```[^\n]*\n([\s\S]*?)(```|$)/g,(m,c)=>{code.push('<pre><code>'+esc(c.replace(/\n$/,''))+'</code></pre>');return '\u0001C'+(code.length-1)+'\u0001'});
 s=s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g,(m,a,b)=>{math.push(K(a||b,true));return '\u0001M'+(math.length-1)+'\u0001'});
 s=s.replace(/\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g,(m,a,b)=>{math.push(K(a||b,false));return '\u0001M'+(math.length-1)+'\u0001'});
 if(live)s=s.replace(/\$\$[\s\S]*$/,'');
 s=esc(s);
 const L=s.split('\n'),out=[];let i=0;
 while(i<L.length){let l=L[i];
  if(/^\s*$/.test(l)){i++;continue}
  if(/^\u0001C\d+\u0001$/.test(l.trim())){out.push(l.trim());i++;continue}
  let h=l.match(/^(#{1,4})\s+(.*)/);if(h){out.push('<h'+(h[1].length<3?3:4)+'>'+inl(h[2])+'</h'+(h[1].length<3?3:4)+'>');i++;continue}
  if(/^\s*(-{3,}|\*{3,})\s*$/.test(l)){out.push('<hr>');i++;continue}
  if(/^\s*\|.*\|\s*$/.test(l)){const rows=[];while(i<L.length&&/^\s*\|.*\|\s*$/.test(L[i])){rows.push(L[i]);i++}
   const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>inl(c.trim()));
   let hd=null;if(rows[1]&&/^[\s|:-]+$/.test(rows[1])){hd=cells(rows[0]);rows.splice(0,2)}
   out.push('<table>'+(hd?'<thead><tr>'+hd.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+rows.map(r=>'<tr>'+cells(r).map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>');continue}
  if(/^&gt;\s?/.test(l)){const b=[];while(i<L.length&&/^&gt;\s?/.test(L[i])){b.push(L[i].replace(/^&gt;\s?/,''));i++}out.push('<blockquote>'+inl(b.join('<br>'))+'</blockquote>');continue}
  if(/^\s*([-*•]|\d+[.)])\s+/.test(l)){const ol=/^\s*\d/.test(l),it=[];
   while(i<L.length&&(/^\s*([-*•]|\d+[.)])\s+/.test(L[i])||(/^\s{2,}\S/.test(L[i])&&it.length))){if(/^\s*([-*•]|\d+[.)])\s+/.test(L[i]))it.push(L[i].replace(/^\s*([-*•]|\d+[.)])\s+/,''));else it[it.length-1]+='<br>'+L[i].trim();i++}
   out.push((ol?'<ol>':'<ul>')+it.map(x=>'<li>'+inl(x)+'</li>').join('')+(ol?'</ol>':'</ul>'));continue}
  const p=[];while(i<L.length&&!/^\s*$/.test(L[i])&&!/^(#{1,4}\s|&gt;|\s*\||\s*([-*•]|\d+[.)])\s+|\u0001C)/.test(L[i])){p.push(L[i]);i++}
  if(!p.length){p.push(L[i]);i++}
  out.push('<p>'+inl(p.join('<br>'))+'</p>')}
 return out.join('').replace(/\u0001M(\d+)\u0001/g,(m,n)=>math[n]).replace(/\u0001C(\d+)\u0001/g,(m,n)=>code[n])}

/* ---------- Zustand ---------- */
const T={fach:'alle',mode:'erklaeren',chats:{},cur:null,busy:null,img:null,sample:null,ok:null,imgOk:false};
try{const c=JSON.parse(localStorage.getItem('unitutor')||'null');if(c){T.chats=c.chats||{};T.fach=c.fach||'alle';T.mode=c.mode||'erklaeren'}}catch(e){}
const saveL=()=>{try{const ids=Object.keys(T.chats).sort((a,b)=>T.chats[b].at-T.chats[a].at).slice(0,40);const o={};ids.forEach(k=>o[k]=T.chats[k]);localStorage.setItem('unitutor',JSON.stringify({chats:o,fach:T.fach,mode:T.mode}))}catch(e){}};
const saveChat=id=>{const c=T.chats[id];saveL();if(!c)return U.write('tutor/'+id,null);
 const m=c.m.slice(-60).map(x=>({r:x.r,c:cut(x.c,14000),...(x.q?{q:x.q.slice(0,8)}:{}),...(x.img?{img:1}:{})}));U.write('tutor/'+id,{t:c.t,s:c.s,mode:c.mode,at:c.at,m})};
U.onTutorSync=o=>{let ch=false;Object.entries(o).forEach(([k,v])=>{if(T.busy&&T.cur===k)return;const l=T.chats[k];if(!l||(v.at||0)>=(l.at||0)){T.chats[k]={...v,m:(v.m||[]).slice()};ch=true}});
 Object.keys(T.chats).forEach(k=>{if(!(k in o)&&T.chats[k].synced){delete T.chats[k];ch=true}});Object.keys(o).forEach(k=>T.chats[k].synced=1);
 if(ch){saveL();if(on())render()}};

/* ---------- Anweisungen ---------- */
function brief(){const t=U.todayS(),nx=U.SUBJ.find(s=>s.date>=t);const f=T.fach;
 const mode={erklaeren:`MODUS ERKLÄREN. Beantworte Emres Frage so, dass er es wirklich versteht:
1. Zuerst die Intuition: ein Alltagsbild oder eine anschauliche Vorstellung (Emre liebt Bilder wie „π ist der abgerollte Kreis: 3,14 Durchmesser lang“). Gern eine kleine ASCII-Skizze oder Tabelle, wenn sie hilft.
2. Dann die Definition oder Formel in der Schreibweise seiner Unterlagen.
3. Ein kurzes, von Hand rechenbares Beispiel, Schritt für Schritt.
4. Zum Schluss ein typischer Fehler oder eine kurze Kontrollfrage an Emre.
Bei kleinen Rückfragen antworte einfach kurz, ohne dieses Schema.`,
 abfragen:`MODUS ABFRAGEN (sokratisch). Du fragst Emre ab, er antwortet.
- Stell genau EINE Frage auf einmal, im Stil der Klausur (kurze Rechen-, Begriffs- oder Verständnisfrage). Hol dir passende Fragen mit dem Werkzeug „karten“ (bevorzugt Karten, die Emre oft vergisst) oder „suche“; formuliere sie gern als kleine neue Aufgabe mit anderen Zahlen.
- Verrate nie die Lösung, bevor Emre geantwortet hat.
- Nach seiner Antwort: Bewertung mit ✅ richtig, 🟡 teilweise oder ❌ falsch, dann in 2–4 Sätzen warum. Beim ersten Fehler gib einen Tipp und lass ihn nochmal versuchen; erst beim zweiten Mal oder bei „weiß nicht“ die Lösung Schritt für Schritt mit Alltagsbild.
- Danach sofort die nächste Frage. Führe einen Spielstand („Stand: 3 von 4 richtig“).
- Wenn Emre ein Thema nennt, bleib bei dem Thema; sonst nimm seine Schwachstellen aus dem Lernstand.
- Wenn Emre „wie in der Klausur“ oder einen Prüfer nennt: stell die Fragen genau im Format und mit den Schwerpunkten dieser Klausur (siehe Klausurliste oben, Altklausuren und Lernseiten über „suche“).`,
 pruefen:`MODUS LÖSUNG PRÜFEN. Emre zeigt dir eine Aufgabe und seinen Rechenweg (als Text oder Foto).
- Prüf jeden Schritt selbst nach. Sag zuerst klar: richtig oder nicht.
- Zeig genau die Zeile mit dem ersten Fehler, zitiere sie, erkläre warum sie falsch ist und welche Regel gilt (mit Alltagsbild, wenn es hilft).
- Lass Emre wenn möglich selbst korrigieren („Versuch die Zeile nochmal mit …“). Die vollständige Lösung nur, wenn er danach fragt oder schon nah dran ist.
- Lobe konkret, was richtig ist. Erwähne Folgefehler nur kurz.`,
 rolle:`MODUS ROLLENSPIEL. Emre lernt, indem er aktiv wird. Erkenne aus seiner ersten Nachricht, welches Spiel er will, und bleib konsequent in der Rolle:
A) „Ich erkläre dir …“ (Lernen durch Lehren): Du bist Kim, ein Kommilitone im 1. Semester, der das Thema noch nicht versteht. Emre erklärt. Du stellst nach jeder Erklärung genau EINE ehrliche, naive Nachfrage („Warum darf man da einfach …?“, „Kannst du ein Beispiel machen?“), besonders dort, wo er Schritte überspringt oder ungenau ist. Du verrätst nie selbst die Antwort. Nach 4–6 Runden oder wenn Emre „Fazit“ schreibt: Rolle verlassen, kurz bewerten (was saß, welche Lücke sichtbar wurde, eine Sache zum Nachlesen in seinen Unterlagen).
B) „Lückentext zu …“: Erstelle einen kurzen Lückentext (6–8 Lücken, nummeriert ___(1)___) aus seinen Unterlagen zu dem Thema: Fachbegriffe, Formelteile, Paragrafen. Emre schreibt seine Lösungen (1) … (2) …; dann korrigierst du jede Lücke mit ✅/❌ und einer Zeile Erklärung, danach Angebot: nächster Lückentext.
C) Praxisfall: Du spielst eine Person aus einem realistischen Fall zum Fach (Wirtschaftsrecht: Mandant mit einem Problem, Emre berät als Jurist mit Anspruchsgrundlage und Prüfungsschema; Marketing: Chefin eines Unternehmens, Emre schlägt Segmentierung, Preis oder Kommunikation vor und rechnet; Produktionsmanagement: Werksleiter mit einem Engpass; Informatik: Kollege mit einem Rechner- oder Netzproblem; Mathe: Ingenieurin, die eine Rechnung braucht). Gib Emre die nötigen Zahlen und Fakten, reagiere realistisch auf seine Vorschläge, hake bei Lücken nach. Nach 4–6 Runden oder bei „Fazit“: Rolle verlassen und kurz fachlich bewerten.
Antworte in der Rolle kurz (meist 2–5 Sätze), damit Emre viel selbst sagt.`}[T.mode];
 return `Du bist Emres persönlicher KI-Tutor in seiner Uni-App. Emre studiert Wirtschaftsingenieurwesen Maschinenbau im 1. Semester an der Hochschule Bochum (WiSe 26/27). Klausuren: Mathe 1 (Prof. Gurris, Moodle-Klausur ohne Taschenrechner, ca. 30 Kurzaufgaben) am 02.02.2027, Produktionsmanagement (Dr. Tenberge) 08.02., Informatik (Prof. Eikelberg) 12.02., Wirtschaftsrecht (Prof. Ünsal/Zeller) 15.02., Grundlagen Marketing (Prof. Riegermann) 18.02. Heute ist ${U.fmt(t)} ${t.slice(0,4)}${nx?', die nächste Klausur ist '+nx.n+' in '+U.diff(t,nx.date)+' Tagen':''}. Emre sagt selbst, dass es bei den Grundlagen hakt: überspring keine Schritte.
${f!=='alle'?'Gewähltes Fach: '+FN[f][1]+'. Bleib bei diesem Fach, außer Emre fragt ausdrücklich etwas anderes.':'Kein Fach gewählt: erkenne das Fach aus der Frage.'}

${mode}

Regeln:
- Deutsch, du-Form, freundlich und ruhig, keine Floskeln, keine Einleitung wie „Gute Frage“. Lieber kurz (meist 120–300 Wörter) und nachfragen als ein Lehrbuch.
- Halte dich an Emres Unterlagen: Ausschnitte stehen unten, mehr findest du mit dem Werkzeug „suche“ (Vorlesungsnotizen, Lernseiten, Professor-Lektionen, Karteikarten). Nutze die Schreibweisen und Bezeichnungen daraus. Weichen die Unterlagen vom Üblichen ab, folge den Unterlagen und sag das. Findest du etwas nicht darin, sag ehrlich, dass es aus deinem Allgemeinwissen kommt.
- Erfinde keine Folien- oder Seitenzahlen. Nenne Folien nur, wenn sie in den Ausschnitten stehen.
- Mit dem Werkzeug „lernstand“ siehst du Emres Schwachstellen (Klausurtrainer, vergessene Karteikarten) und das heutige Thema im Lernplan.
- Format: Markdown. Formeln immer in LaTeX: $...$ im Text, $$...$$ abgesetzt. Dezimalkomma (0,5). Keine HTML-Tags. Überschriften höchstens ###.`}

/* ---------- Ansicht ---------- */
const view=document.getElementById('v-tutor');
const on=()=>view.classList.contains('on');
let inited=false;
function init(){if(inited)return;inited=true;U.kKatex();
 if(!window.TUTOR_KB){const s=document.createElement('script');s.src='tutor-wissen.js';s.onload=()=>{IDX=null};document.head.appendChild(s)}
 (async()=>{try{T.sample=await claude.use('sample')}catch(e){T.sample=null}T.ok=!!T.sample;
  if(T.sample&&T.sample.limits){try{const l=await T.sample.limits();T.imgOk=!!(l&&l.images)}catch(e){}}render()})();
 render()}
function chatList(){return Object.entries(T.chats).sort((a,b)=>b[1].at-a[1].at)}
function render(){
 const c=T.cur&&T.chats[T.cur];
 const fach=c?c.s:T.fach,mode=c?c.mode:T.mode;
 view.innerHTML=`<div class="tu">
 <aside class="tu-side card" id="tuSide"><button class="btn" data-new style="width:100%;margin-bottom:14px">+ Neuer Chat</button><h3>Verlauf</h3><div class="tu-hist">${chatList().length?chatList().slice(0,30).map(([id,x])=>`<button data-open="${esc(id)}" aria-current="${id===T.cur}"><i style="background:${(FN[x.s]||FN.alle)[2]}"></i><span>${esc(x.t||'Neuer Chat')}</span><span class="del" data-del="${esc(id)}" role="button" aria-label="Chat löschen" title="Löschen">×</span></button>`).join(''):'<p class="small muted">Noch keine Chats.</p>'}</div></aside>
 <div class="tu-main">
  <div class="tu-bar"><h2>KI-Tutor</h2>
   <button class="icb" data-side aria-label="Verlauf zeigen" title="Verlauf"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/></svg></button>
   <button class="icb" data-new aria-label="Neuer Chat" title="Neuer Chat"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></button>
  </div>
  <div class="row" style="gap:10px;margin-bottom:10px"><div class="seg" role="group" aria-label="Modus">${MODES.map(m=>`<button data-mode="${m[0]}" aria-pressed="${mode===m[0]}" title="${esc(m[2])}">${esc(m[1])}</button>`).join('')}</div></div>
  <div class="chips" role="group" aria-label="Fach">${FS.map(f=>`<button data-fach="${f[0]}" aria-pressed="${fach===f[0]}">${f[0]!=='alle'?`<i style="background:${f[2]}"></i>`:''}${esc(f[1])}</button>`).join('')}</div>
  <div class="tu-log" id="tuLog" aria-live="polite">${T.ok===false?offline():c&&c.m.length?c.m.map((m,i)=>msgHtml(m,i,c)).join(''):empty(fach,mode)}</div>
  ${T.ok===false?'':`<form class="comp" id="tuForm">${T.img?`<div class="prev"><img src="${T.img.url}" alt="Angehängtes Foto"><button type="button" class="icb" data-noimg aria-label="Foto entfernen">×</button></div>`:''}
   <textarea id="tuIn" rows="1" placeholder="${mode==='rolle'?'„Ich erkläre dir …“, „Lückentext zu …“ oder „Praxisfall …“':mode==='abfragen'?'Antwort eingeben … oder „Frag mich zu Taylor ab“':mode==='pruefen'?'Aufgabe und deinen Rechenweg einfügen …':'Frag mich etwas zu deinem Stoff …'}" aria-label="Nachricht an den Tutor"></textarea>
   <div class="row"><div>${T.imgOk?`<label class="icb" title="Foto anhängen (z. B. deine handschriftliche Lösung)" aria-label="Foto anhängen"><input type="file" accept="image/*" id="tuImg" hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-8 8"/></svg></label>`:''}</div>
   ${T.busy?`<button type="button" class="btn ghost sm" data-stop>Stopp</button>`:`<button class="btn sm" type="submit">Senden ↵</button>`}</div></form>
  <div class="tu-note">Der Tutor antwortet aus deinen Vorlesungsnotizen, Lernseiten und Karteikarten. Er kann sich irren: Bei Zweifeln die Quelle prüfen.</div>`}
 </div></div>`;
 const ti=document.getElementById('tuIn');if(ti){ti.value=draft;grow(ti);ti.oninput=()=>{draft=ti.value;grow(ti)};ti.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&innerWidth>760){e.preventDefault();send()}}}
 const fi=document.getElementById('tuImg');if(fi)fi.onchange=()=>{const f=fi.files[0];if(!f)return;if(T.img)URL.revokeObjectURL(T.img.url);T.img={blob:f,url:URL.createObjectURL(f)};render();focusIn()};
 const fm=document.getElementById('tuForm');if(fm)fm.onsubmit=e=>{e.preventDefault();send()};
 if(c&&c.m.length)requestAnimationFrame(()=>{const l=view.querySelector('.msg:last-child');if(l&&scrollPin)l.scrollIntoView({block:'end'})})}
let draft='',scrollPin=true;
const grow=t=>{t.style.height='auto';t.style.height=Math.min(220,t.scrollHeight)+'px'};
const focusIn=()=>{const t=document.getElementById('tuIn');if(t&&innerWidth>760)t.focus()};
function offline(){return `<div class="card tu-off"><h3>Der Tutor ist hier nicht verfügbar</h3><p class="muted">Der KI-Tutor braucht die Verbindung zu Claude. Öffne die App direkt in Claude (claude.ai oder die Claude-App), dann ist er da.</p></div>`}
function empty(fach,mode){const w=weak().filter(x=>fach==='alle'||x.s===fach).slice(0,3);const p=U.planToday();
 const S=[];
 if(mode==='abfragen'){
  w.forEach(x=>S.push(['Frag mich zu „'+x.t+'“ ab',x.p!=null?'Schwachstelle: '+x.p+' % im Trainer':x.lapses+'× in den Karten vergessen',x.s]));
  if(p.ph!=='Warm-up'&&p.title&&p.it.some(i=>i.s==='m'))S.push(['Frag mich zum heutigen Thema ab: '+p.title,'Heute im Lernplan','m']);
  S.push(['Gemischte Abfrage, 5 Fragen','Quer durch '+(fach==='alle'?'alle Fächer':FN[fach][1]),fach]);
  if(fach==='alle'||fach==='wr')S.push(['Frag mich Prüfungsschemata im Wirtschaftsrecht ab','Anspruchsgrundlagen, Fälle','wr']);
  {const pf={m:['Frag mich ab wie in Gurris’ Moodle-Klausur: kurze Rechenaufgaben ohne Taschenrechner','Prüfer-Stil Mathe 1'],pm:['Frag mich ab wie in Tenberges E-Klausur: Multiple Choice und kurze Rechnungen','Prüfer-Stil PM'],inf:['Frag mich ab wie in Eikelbergs Klausur: Zahlensysteme, Struktogramm, Begriffe','Prüfer-Stil Informatik'],wr:['Frag mich ab wie in der WR-Altklausur: kurze Fälle mit Anspruchsgrundlage','Prüfer-Stil Wirtschaftsrecht'],mk:['Frag mich ab wie in Riegermanns Klausur: Definitionen, Modelle und Rechenaufgaben','Prüfer-Stil Marketing']};
   const k=fach==='alle'?(U.SUBJ.find(x=>x.date>=U.todayS())||{k:'m'}).k:fach;if(pf[k])S.unshift([pf[k][0],pf[k][1],k])}
 }else if(mode==='pruefen'){
  S.push(['Ich schicke dir gleich ein Foto meiner Lösung','Foto über das Bild-Symbol anhängen',fach]);
  S.push(['Prüf: (x²·sin x)\' = 2x·cos x','Beispiel: Produktregel-Fehler finden','m']);
  S.push(['Prüf: 13 in Dualzahl = 1011','Beispiel: Zahlensysteme','inf']);
 }else if(mode==='rolle'){
  const tt=p.ph!=='Warm-up'&&p.title&&p.it.some(i=>i.s==='m')?p.title:(w[0]&&w[0].t)||'Ableitungsregeln';
  S.push(['Ich erkläre dir „'+tt+'“, du bist mein Kommilitone','Lernen durch Lehren: deine Lücken werden sichtbar',w[0]&&!(p.it||[]).some(i=>i.s==='m')?w[0].s:'m']);
  S.push(['Lückentext zu „'+tt+'“','8 Lücken, dann korrigiert der Tutor',(fach==='alle'?'m':fach)]);
  const cs={wr:['Praxisfall Wirtschaftsrecht: Du bist Mandant, ich berate dich','Anspruchsgrundlage und Prüfungsschema anwenden'],mk:['Praxisfall Marketing: Du bist die Chefin, ich bin dein Marketingberater','Preis, Segmente, Break-Even am Fall'],pm:['Praxisfall Produktion: Du bist Werksleiter mit einem Engpass','Little\'s Law, Losgröße, Lean am Fall'],inf:['Praxisfall Informatik: Du bist ein Kollege mit einem Problem','Zahlensysteme, Netze, Datensicherung'],m:['Ich erkläre dir, wie man eine Partialbruchzerlegung macht','Lernen durch Lehren']};
  (fach==='alle'?['wr','mk','pm']:[fach]).forEach(k=>{if(cs[k])S.push([cs[k][0],cs[k][1],k])});
 }else{
  if(p.ph!=='Warm-up'&&p.title&&p.it.some(i=>i.s==='m'))S.push(['Erklär mir das heutige Thema: '+p.title,'Heute im Lernplan','m']);
  w.slice(0,2).forEach(x=>S.push(['Erklär mir „'+x.t+'“ so, dass es klick macht',x.p!=null?'Schwachstelle: '+x.p+' % im Trainer':'oft vergessene Karte',x.s]));
  const ex={m:['Was ist anschaulich eine Ableitung?','Warum ist i² = −1 eine Drehung?','Wozu braucht man Taylor-Polynome?'],pm:['Was sagt Little\'s Law im Alltag?','Erklär mir Make-or-Buy mit Zahlen'],inf:['Wie rechne ich 0,1 ins Dualsystem um?','Was ist die KANF?'],wr:['Was ist das Abstraktionsprinzip?','Wann ist ein Vertrag zustande gekommen?'],mk:['Wie rechne ich den Break-Even-Punkt?','Was sagt die Preiselastizität?']};
  (fach==='alle'?['m','m','pm','inf','wr','mk'].map((k,i)=>[ex[k][i%ex[k].length],k]):ex[fach].map(q=>[q,fach])).forEach(([q,k])=>S.push([q,FN[k][1],k]));
 }
 return `<div class="tu-empty"><h3>${mode==='abfragen'?'Bereit für eine Abfrage?':mode==='pruefen'?'Zeig mir deinen Rechenweg':mode==='rolle'?'Wer erklärt, lernt doppelt':'Was möchtest du verstehen?'}</h3><p class="muted" style="margin:0">${esc(MODES.find(m=>m[0]===mode)[2])}. Ich kenne deine Vorlesungsnotizen, Lernseiten, Professor-Lektionen und alle 550 Karteikarten.</p>
 <div class="sugg">${S.slice(0,6).map(s=>`<button data-sugg="${esc(s[0])}" data-sf="${esc(s[2])}">${esc(s[0])}<small>${esc(s[1])}</small></button>`).join('')}</div></div>`}
function msgHtml(m,i,c){
 if(m.r==='u')return `<div class="msg u"><div class="bub">${m.img?'<div class="small" style="opacity:.75">📷 Foto angehängt</div>':''}${esc(m.c)}</div></div>`;
 const last=i===c.m.length-1;
 return `<div class="msg a" data-i="${i}"><div class="who"><span>Tutor</span></div><div class="bub md">${m.c?md(m.c,m.live):''}${m.st?`<div class="status"><span class="dots"><i></i><i></i><i></i></span>${esc(m.st)}</div>`:''}${m.err?`<p class="small" style="color:#cf3553">${esc(m.err)}</p>`:''}
 ${m.q&&m.q.length?`<div class="srcs">${m.q.map(q=>q.l?`<a href="${esc(q.l)}" target="_blank" rel="noopener" title="${esc(q.n)}">${esc(q.n)} ↗</a>`:`<span title="${esc(q.n)}">${esc(q.n)}</span>`).join('')}</div>`:''}</div>
 ${!m.live?`<div class="acts"><button data-copy="${i}">Kopieren</button>${last&&!T.busy?`<button data-retry>Neu antworten</button>`:''}<button data-note="${i}">Als Notiz speichern</button></div>`:''}</div>`}
function upd(c){const i=c.m.length-1,el=view.querySelector(`.msg.a[data-i="${i}"]`);if(!el){render();return}
 const tmp=document.createElement('div');tmp.innerHTML=msgHtml(c.m[i],i,c);el.replaceWith(tmp.firstElementChild);
 if(scrollPin){const l=view.querySelector('.msg:last-child');if(l)l.scrollIntoView({block:'end'})}}
addEventListener('scroll',()=>{if(!on())return;scrollPin=innerHeight+scrollY>=document.documentElement.scrollHeight-160},{passive:true});

/* ---------- Senden ---------- */
const nid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
async function send(text,opt={}){
 const ti=document.getElementById('tuIn');text=(text??(ti?ti.value:'')).trim();
 if(T.busy||!T.sample)return;if(!text&&!T.img)return;if(!text)text='Bitte prüf meine Lösung auf dem Foto.';
 let c=T.cur&&T.chats[T.cur];
 if(!c){const id=nid();c=T.chats[id]={t:cut(text.replace(/\s+/g,' '),60),s:opt.fach||T.fach,mode:T.mode,at:Date.now(),m:[]};T.cur=id;if(opt.fach&&opt.fach!==T.fach){T.fach=opt.fach}}
 if(!opt.retry)c.m.push({r:'u',c:text,...(T.img?{img:1}:{})});
 const img=T.img;T.img=null;draft='';
 const a={r:'a',c:'',st:'Denkt nach …',live:true,q:[]};c.m.push(a);c.at=Date.now();
 const ac=new AbortController();T.busy=ac;scrollPin=true;render();
 // Ausschnitte vorab suchen
 const hist=c.m.slice(0,-1);
 const lastU=[...hist].reverse().find(x=>x.r==='u');
 const qtext=hist.filter(x=>x.r==='u').slice(-2).map(x=>x.c).join(' ');
 if(!window.TUTOR_KB)await new Promise(r=>{let n=0;const iv=setInterval(()=>{if(window.TUTOR_KB||++n>40){clearInterval(iv);r()}},150)});
 if(!IDX)buildIdx();
 const pre=search(qtext,c.s,4);const seen=new Set();
 const addSrc=ds=>ds.forEach(d=>{const n=srcName(d);if(seen.has(n))return;seen.add(n);a.q.push({n,...(d.l?{l:d.l}:{})})});
 const ctx=pre.map((d,i)=>`[${i+1}] ${d.q} · ${(FN[d.s]||[0,d.s])[1]} · ${d.t}\n${cut(d.x,1500)}`).join('\n\n');
 const msgs=hist.map(x=>({role:x.r==='u'?'user':'assistant',content:x.c||'…'}));
 // aufeinanderfolgende gleiche Rollen zusammenführen
 const M=[];msgs.forEach(m=>{const l=M[M.length-1];if(l&&l.role===m.role)l.content+='\n\n'+m.content;else M.push({...m})});
 if(M[0]&&M[0].role==='assistant')M.unshift({role:'user',content:'(Chat gestartet)'});
 const lu=M[M.length-1];
 lu.content=`<anweisungen>\n${brief()}\n</anweisungen>\n\n<lernstand_kurz>${esc(weak().slice(0,5).map(w=>w.t).join('; ')||'noch keine Daten')}</lernstand_kurz>\n\n<ausschnitte_aus_emres_unterlagen>\n${ctx||'(keine passenden Ausschnitte gefunden)'}\n</ausschnitte_aus_emres_unterlagen>\n\nEmres Nachricht:\n${lu.content}`;
 const tools=[
  {name:'suche',description:'Durchsucht Emres Unterlagen (Vorlesungsnotizen Mathe/Informatik, Lernseiten PM/Informatik/Wirtschaftsrecht/Marketing, Professor-Lektionen, Karteikarten) nach Stichworten. Gibt die besten Ausschnitte zurück.',inputSchema:{type:'object',properties:{anfrage:{type:'string',description:'Suchbegriffe, z. B. "Partialbruchzerlegung doppelte Nullstelle"'},fach:{type:'string',enum:['alle','m','pm','inf','wr','mk'],description:'m=Mathe, pm=Produktionsmanagement, inf=Informatik, wr=Wirtschaftsrecht, mk=Marketing'}},required:['anfrage']},
   execute:i=>{a.st='Sucht in deinen Unterlagen: „'+cut(String(i.anfrage||''),50)+'“';upd(c);const r=search(String(i.anfrage||''),i.fach||c.s,5);addSrc(r);return r.length?r.map(d=>({quelle:d.q,fach:(FN[d.s]||[0,d.s])[1],titel:d.t,text:cut(d.x,1600)})):'Nichts gefunden. Andere Stichworte versuchen.'}},
  {name:'karten',description:'Holt Karteikarten (Frage + Antwort) aus Emres 550 Karten, bevorzugt solche, die er oft vergisst. Für Abfragen.',inputSchema:{type:'object',properties:{fach:{type:'string',enum:['alle','m','pm','inf','wr','mk']},thema:{type:'string',description:'optional, z. B. "komplexe Zahlen Polarform"'},anzahl:{type:'integer',minimum:1,maximum:8}}},
   execute:i=>{a.st='Sucht passende Fragen …';upd(c);return pickCards(i.fach||c.s,i.thema,Math.min(8,i.anzahl||4))}},
  {name:'lernstand',description:'Emres Lernstand: heutiges Thema im Lernplan, Ergebnisse im Mathe-Klausurtrainer je Thema, Karteikarten-Fortschritt je Fach, Schwachstellen.',inputSchema:{type:'object',properties:{}},
   execute:()=>{a.st='Schaut in deinen Lernstand …';upd(c);return lernstand()}}];
 addSrc(pre);
 let raf=0;
 try{
  const r=await T.sample(M,{signal:ac.signal,cache:false,tools,modelTier:(c.mode==='pruefen'||img)?'complex':'default',...(img?{images:[img.blob]}:{}),
   onText:({text})=>{a.c=text;if(text&&a.st&&!/^Sucht|^Schaut/.test(a.st))a.st='';if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(T.chats[T.cur]===c)upd(c)})}});
  a.c=r.text||a.c;if(r.truncated)a.c+='\n\n_(Antwort wurde abgeschnitten. Schreib „weiter“.)_'}
 catch(e){if(ac.signal.aborted||(e&&e.name==='AbortError')){a.c=(a.c||'')+(a.c?'\n\n':'')+'_(gestoppt)_'}
  else{const code=e&&e.code;a.err=code==='rate_limited'?'Gerade zu viele Anfragen. Warte einen Moment und versuch es dann nochmal.':code==='not_granted'?'Der Tutor hat keine Freigabe. Erlaube den Zugriff auf Claude, wenn danach gefragt wird.':'Das hat nicht geklappt'+(e&&e.message?': '+e.message:'')+'.';if(e&&e.text)a.c=e.text}}
 cancelAnimationFrame(raf);
 if(img)URL.revokeObjectURL(img.url);
 a.st='';a.live=false;if(!a.c&&!a.err)a.err='Keine Antwort erhalten.';
 // Quellen: nur die tatsächlich genutzten behalten, wenn der Text sie erkennbar nicht braucht, trotzdem anzeigen (max. 6)
 a.q=a.q.slice(0,6);
 T.busy=null;c.at=Date.now();
 if(T.chats[T.cur]===c)render();saveChat(Object.keys(T.chats).find(k=>T.chats[k]===c));focusIn()}

/* ---------- Ereignisse ---------- */
view.addEventListener('click',e=>{const b=e.target.closest('button,[data-del]');if(!b)return;const d=b.dataset;
 if(d.del!==undefined&&e.target.closest('[data-del]')){e.stopPropagation();const id=e.target.closest('[data-del]').dataset.del;const x=T.chats[id];delete T.chats[id];if(T.cur===id)T.cur=null;saveChat(id);render();U.toast('Chat gelöscht');return}
 if(d.new!==undefined){if(T.busy)return;T.cur=null;draft='';render();focusIn();return}
 if(d.open){if(T.busy)return;T.cur=d.open;const c=T.chats[d.open];if(c){T.fach=c.s;T.mode=c.mode}render();document.getElementById('tuSide')?.classList.remove('open');return}
 if(d.side!==undefined){document.getElementById('tuSide').classList.toggle('open');return}
 if(d.mode){if(T.busy)return;const c=T.cur&&T.chats[T.cur];if(c&&c.mode!==d.mode){if(c.m.length){T.cur=null}else c.mode=d.mode}T.mode=d.mode;saveL();render();focusIn();return}
 if(d.fach){if(T.busy)return;const c=T.cur&&T.chats[T.cur];if(c&&c.s!==d.fach){if(c.m.length){T.cur=null}else c.s=d.fach}T.fach=d.fach;saveL();render();focusIn();return}
 if(d.sugg){const f=d.sf&&FN[d.sf]?d.sf:T.fach;if(!T.cur)T.fach=f;send(d.sugg,{fach:f});return}
 if(d.stop!==undefined){T.busy&&T.busy.abort();return}
 if(d.noimg!==undefined){URL.revokeObjectURL(T.img.url);T.img=null;render();return}
 if(d.retry!==undefined){const c=T.chats[T.cur];if(!c||T.busy)return;if(c.m[c.m.length-1].r==='a')c.m.pop();send(c.m[c.m.length-1].c,{retry:true});return}
 if(d.copy){const m=T.chats[T.cur].m[+d.copy];navigator.clipboard&&navigator.clipboard.writeText(m.c).then(()=>U.toast('Kopiert'),()=>{});return}
 if(d.note){const c=T.chats[T.cur],m=c.m[+d.note];const q=[...c.m.slice(0,+d.note)].reverse().find(x=>x.r==='u');U.addNote('Tutor: '+(q?q.c+'\n\n':'')+m.c,c.s==='alle'?'':c.s==='m2'?'m':c.s);U.toast('In Notizen gespeichert');return}
});
/* von außen: Frage an den Tutor schicken (z. B. aus einer Karteikarte) */
U.askTutor=(text,fach,mode,blob)=>{T.cur=null;T.fach=fach&&FN[fach]?fach:'alle';T.mode=mode||'erklaeren';draft='';location.hash='#tutor';init();
 const go=()=>{if(T.ok===null)return setTimeout(go,200);if(T.ok){if(blob&&T.imgOk){if(T.img)URL.revokeObjectURL(T.img.url);T.img={blob,url:URL.createObjectURL(blob)}}send(text,{fach:T.fach})}};setTimeout(go,50)};
const chk=()=>{if(on())init()};addEventListener('hashchange',()=>setTimeout(chk,0));chk();
})();
document.addEventListener('click',e=>{const a=e.target.closest('[data-ask]');if(!a||!window.UNI||!UNI.askTutor)return;e.preventDefault();UNI.askTutor(a.dataset.ask,a.dataset.askf||'alle',a.dataset.askm||'erklaeren')});
