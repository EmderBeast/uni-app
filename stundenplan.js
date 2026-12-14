/* Stundenplan (14.12.): Ansicht #stundenplan (Woche Mo–Fr, Woche vor/zurück, Eintrag anlegen/ändern,
   Einlesen aus Screenshot über Claude) und Karte „Heute an der Uni“ oben auf Heute.
   Daten: settings/main.sp = {ev:[{id,d,a,b,f,k,t,r,p,w,g,n,von,bis}], frei:[[von,bis,text]], at}
   d = 1 (Mo) … 5 (Fr), a/b = "08:15", t = V/Ü/VÜ/P/T/S, w = ''|'g'|'u' (gerade/ungerade KW), von/bis = Zeitraum.
   Einmalige Änderungen: sp.ae = [{id,datum,kurs|ev,zeit_alt?,raum_neu?,zeit_neu?("10:00-12:00"),ausfall?,neu?,t?,notiz?,quelle?}]
   (kurs = Teil des Fachnamens, ev = Eintrags-id, zeit_alt wählt bei mehreren Terminen am Tag; neu:true = Zusatztermin mit kurs/zeit_neu/raum_neu).
   Liegt in settings/main, damit es über db und den Abgleich-Knopf (sync.js) aufs iPhone kommt. */
(function(){
'use strict';
const U=window.UNI;if(!U)return;
const st=U.st,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const host=document.getElementById('v-stundenplan');
const TAGE=['Mo','Di','Mi','Do','Fr'],TAGL=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag'];
const ART={V:'Vorlesung',Ü:'Übung',VÜ:'Vorlesung + Übung',P:'Praktikum',T:'Tutorium',S:'Seminar'};
const EXTRA=[['Werkstofftechnik','#7c8a99'],['Statik','#b08a2e']];
const sp=()=>{const s=(st.set&&st.set.sp)||{};return{ev:Array.isArray(s.ev)?s.ev:[],frei:Array.isArray(s.frei)?s.frei:[],ae:Array.isArray(s.ae)?s.ae:[],at:s.at||0}};
const save=o=>{const n={...sp(),...o,at:Date.now()};st.set={...st.set,sp:n};U.write('settings/main',st.set);renderAll()};
const toMin=s=>{const m=/^(\d{1,2})[:.](\d{2})$/.exec(String(s||'').trim());return m?(+m[1])*60+(+m[2]):null};
const hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const monday=s=>{const d=pd(s);return addD(s,-((d.getDay()+6)%7))};
const kw=s=>{const d=pd(s);d.setDate(d.getDate()+3-((d.getDay()+6)%7));const j=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-j)/864e5-3+((j.getDay()+6)%7))/7)};
const fmtD=s=>{const d=pd(s);return d.getDate()+'.'+(d.getMonth()+1)+'.'};
function colorOf(e){const s=U.SUBJ.find(x=>x.k===e.k)||U.SUBJ.find(x=>e.f&&(x.n.toLowerCase().includes(e.f.toLowerCase())||e.f.toLowerCase().includes(x.n.toLowerCase().split(' ')[0])));
 if(s)return s.hex;const x=EXTRA.find(x=>e.f&&e.f.toLowerCase().includes(x[0].toLowerCase()));return x?x[1]:'#71717a'}
function freiAm(s){return sp().frei.find(f=>f&&f[0]&&s>=f[0]&&s<=(f[1]||f[0]))}
// Veranstaltungen an einem Datum (gerade/ungerade KW, Zeitraum, freie Tage, einmalige Änderungen)
const zz=z=>{const m=String(z||'').split(/\s*[-–]\s*/);return m.length===2&&toMin(m[0])!=null&&toMin(m[1])!=null?[hhmm(toMin(m[0])),hhmm(toMin(m[1]))]:null};
const passt=(x,e)=>{if(x.ev)return x.ev===e.id;const k=String(x.kurs||'').toLowerCase().trim(),f=String(e.f||'').toLowerCase();if(!k)return false;
 return (f.includes(k)||k.includes(f)||k.split(/\s+/).some(w=>w.length>3&&f.includes(w)))&&(!x.zeit_alt||x.zeit_alt===e.a)};
function evAm(s){const d=(pd(s).getDay()+6)%7+1;if(d>5)return[];if(freiAm(s))return[];const k=kw(s),S=sp(),A=S.ae.filter(x=>x&&x.datum===s);
 const L=S.ev.filter(e=>+e.d===d&&(!e.w||(e.w==='g'?k%2===0:k%2===1))&&(!e.von||s>=e.von)&&(!e.bis||s<=e.bis)).map(e=>{
  const x=A.find(x=>!x.neu&&passt(x,e));if(!x)return e;const z=zz(x.zeit_neu);
  return{...e,a:z?z[0]:e.a,b:z?z[1]:e.b,r:x.raum_neu||e.r,chg:x,aus:!!x.ausfall,altR:x.raum_neu&&x.raum_neu!==e.r?e.r:'',altZ:z&&(z[0]!==e.a||z[1]!==e.b)?e.a+'–'+e.b:''}});
 A.filter(x=>x.neu).forEach(x=>{const z=zz(x.zeit_neu);if(!z)return;const s2=U.SUBJ.find(y=>passt({kurs:y.n},{f:x.kurs||''})||passt(x,{f:y.n}));
  L.push({id:'ae_'+(x.id||''),f:x.kurs||'Zusatztermin',k:s2?s2.k:'',t:x.t||'V',a:z[0],b:z[1],r:x.raum_neu||'',chg:x,extra:true})});
 return L.sort((a,b)=>(toMin(a.a)||0)-(toMin(b.a)||0))}
const chgTxt=e=>{if(!e.chg)return'';const x=e.chg,p=[];if(e.aus)p.push('fällt aus');else{if(e.extra)p.push('Zusatztermin');if(e.altZ)p.push('neue Zeit (sonst '+e.altZ+')');if(e.altR)p.push('neuer Raum (sonst '+e.altR+')')}
 if(x.notiz)p.push(x.notiz);if(x.quelle)p.push('Quelle: '+x.quelle);return p.join(' · ')};
const chgTag=e=>!e.chg?'':e.aus?'<span class="sp-tag aus">fällt aus</span>':`<span class="sp-tag chg">${e.extra?'Zusatztermin':'geändert'}</span>`;

/* ---------- Stil ---------- */
const css=`
#v-stundenplan{padding-bottom:40px}
.sp-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px}
.sp-head h2{margin:0}
.sp-wk{display:flex;align-items:center;gap:6px;font-weight:600;font-size:14.5px}
.sp-wk .ib{width:36px;height:36px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:18px;cursor:pointer}
.sp-grid{display:grid;grid-template-columns:44px repeat(5,minmax(0,1fr));gap:0 6px;position:relative}
.sp-dh{font-size:13px;font-weight:650;padding:4px 6px 8px;color:var(--mute)}
.sp-dh.today{color:var(--ink)}.sp-dh.today span{background:var(--ink);color:var(--card);border-radius:6px;padding:1px 6px}
.sp-dh small{display:block;font-weight:500}
.sp-col{position:relative;border-left:1px solid var(--line);background:repeating-linear-gradient(to bottom,transparent 0,transparent calc(var(--hpx) - 1px),var(--line) calc(var(--hpx) - 1px),var(--line) var(--hpx))}
.sp-col.today{background-color:color-mix(in srgb,var(--soft) 70%,transparent)}
.sp-col.frei{background:repeating-linear-gradient(45deg,var(--soft) 0 8px,transparent 8px 16px)}
.sp-col .fr{position:absolute;inset:8px 6px auto;font-size:12.5px;color:var(--mute);text-align:center}
.sp-hrs{position:relative}
.sp-hrs span{position:absolute;right:6px;font-size:11.5px;color:var(--mute);transform:translateY(-50%);font-variant-numeric:tabular-nums}
.sp-ev{position:absolute;left:3px;right:3px;display:flex;flex-direction:column;justify-content:flex-start;border-radius:8px;padding:5px 7px;font-size:12.5px;line-height:1.3;overflow:hidden;cursor:pointer;border:0;text-align:left;color:var(--ink);
 background:color-mix(in srgb,var(--c) 16%,var(--card));border-left:3px solid var(--c);font-family:inherit}
.sp-ev:hover{background:color-mix(in srgb,var(--c) 24%,var(--card))}
.sp-ev b{display:block;font-weight:650;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp-ev i{font-style:normal;color:var(--mute);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp-ev .t{font-variant-numeric:tabular-nums}
.sp-now{position:absolute;left:0;right:0;height:0;border-top:2px solid #e11d48;z-index:2}
.sp-now:before{content:"";position:absolute;left:-5px;top:-6px;width:10px;height:10px;border-radius:50%;background:#e11d48}
.sp-days{display:none;gap:6px;margin-bottom:10px;overflow-x:auto}
.sp-days button{flex:1;min-width:52px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:6px 4px;font:600 14px/1.2 inherit;cursor:pointer}
.sp-days button small{display:block;font-weight:500;color:var(--mute);font-size:11.5px}
.sp-days button[aria-pressed=true]{background:var(--ink);color:var(--card)}.sp-days button[aria-pressed=true] small{color:inherit;opacity:.75}
.sp-list{display:none}
.sp-li{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px;padding:10px 0;border-top:1px solid var(--line);cursor:pointer}
.sp-li:first-child{border-top:0}
.sp-li .tm{font-variant-numeric:tabular-nums;font-weight:650;font-size:14px;line-height:1.25}.sp-li .tm small{display:block;color:var(--mute);font-weight:500}
.sp-li .bx{border-left:3px solid var(--c);padding-left:10px}
.sp-li .bx b{display:block}.sp-li .bx span{color:var(--mute);font-size:14px}
.sp-tag{display:inline-block;font-size:11.5px;font-weight:650;border-radius:6px;padding:0 6px;margin-left:6px;background:var(--soft);color:var(--mute);vertical-align:1px}
.sp-tag.live{background:#e11d48;color:#fff}
.sp-tag.chg{background:#f59e0b;color:#111}.sp-tag.aus{background:#71717a;color:#fff}
.sp-x{text-decoration:line-through;opacity:.6}
.sp-ev.aus{opacity:.55;background:repeating-linear-gradient(45deg,var(--soft) 0 6px,var(--card) 6px 12px)}.sp-ev.aus b{text-decoration:line-through}
.sp-ev.chg{box-shadow:inset 0 0 0 2px #f59e0b}
.sp-chgt{font-size:12.5px;color:#b45309}
@media(max-width:760px){.sp-grid{display:none}.sp-days{display:flex}.sp-list{display:block}}
.sp-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}
.sp-form label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;color:var(--mute)}
.sp-form label.w{grid-column:1/-1}
.sp-form input,.sp-form select{font:inherit;color:var(--ink);border:1px solid var(--line);background:var(--card);border-radius:8px;min-height:40px;padding:6px 10px}
.sp-form .two{display:flex;gap:8px}.sp-form .two input{flex:1;min-width:0}
@media(max-width:560px){.sp-form{grid-template-columns:1fr}}
.sp-imp{border:1.5px dashed var(--line);border-radius:12px;padding:14px;display:flex;align-items:center;gap:10px;cursor:pointer;font-weight:600}
.sp-prev{width:100%;border-collapse:collapse;font-size:13.5px;margin-top:8px}
.sp-prev td,.sp-prev th{padding:6px 5px;border-top:1px solid var(--line);text-align:left;vertical-align:top}
.sp-prev th{color:var(--mute);font-weight:600;border-top:0}
.sp-frei li{display:flex;justify-content:space-between;gap:8px;padding:4px 0}
#sph .sp-hl{display:flex;flex-direction:column;gap:2px}
#sph .sp-hi{display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;padding:8px 0;border-top:1px solid var(--line);align-items:start}
#sph .sp-hi:first-child{border-top:0}
#sph .sp-hi.past{opacity:.5}
#sph .sp-hi .tm{font-variant-numeric:tabular-nums;font-weight:650;font-size:14px}
#sph .sp-hi .bx{border-left:3px solid var(--c);padding-left:10px}#sph .sp-hi .bx span{color:var(--mute);font-size:14px}
#sph h2{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}
#sph h2 a{font-size:14px;font-weight:600}
`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));

/* ---------- Ansicht ---------- */
let wk=null,mday=null,edit=null,IMP={imgs:[],prev:[],msg:'',busy:null};
const HPX=48; // Pixel pro Stunde
function renderView(){if(!host)return;const t=U.todayS();if(!wk)wk=monday(t);
 const S=sp(),days=[0,1,2,3,4].map(i=>addD(wk,i));
 if(mday===null){const i=days.indexOf(t);mday=i>=0?i:0}
 const all=days.map(evAm);const flat=all.flat();
 let lo=8*60,hi=18*60;S.ev.forEach(e=>{const a=toMin(e.a),b=toMin(e.b);if(a!=null)lo=Math.min(lo,Math.floor(a/60)*60);if(b!=null)hi=Math.max(hi,Math.ceil(b/60)*60)});
 const H=(hi-lo)/60*HPX,y=m=>(m-lo)/60*HPX;
 const now=new Date(),nm=now.getHours()*60+now.getMinutes();
 const evBtn=(e,i)=>{const a=toMin(e.a)||lo,b=toMin(e.b)||a+90;return `<button class="sp-ev${e.aus?' aus':e.chg?' chg':''}" data-ed="${esc(e.id)}" style="--c:${colorOf(e)};top:${y(a)+1}px;height:${Math.max(22,y(b)-y(a)-2)}px" title="${esc(e.f)} · ${esc(ART[e.t]||e.t||'')} · ${esc(e.a)}–${esc(e.b)}${e.r?' · '+esc(e.r):''}${e.p?' · '+esc(e.p):''}${e.chg?' · '+esc(chgTxt(e)):''}"><b>${esc(e.f||'?')}</b>${e.chg?`<i style="color:#b45309">${e.aus?'fällt aus':e.extra?'Zusatztermin':'geändert'}</i>`:''}<i class="t">${esc(e.a)}–${esc(e.b)} · ${esc(ART[e.t]||e.t||'')}</i>${e.r?`<i>${esc(e.r)}</i>`:''}${e.p?`<i>${esc(e.p)}</i>`:''}</button>`};
 const hrs=[];for(let m=lo;m<=hi;m+=60)hrs.push(`<span style="top:${y(m)}px">${hhmm(m)}</span>`);
 const grid=`<div class="sp-grid" style="--hpx:${HPX}px"><div></div>${days.map((s,i)=>`<div class="sp-dh${s===t?' today':''}"><span>${TAGE[i]}</span><small>${fmtD(s)}</small></div>`).join('')}
  <div class="sp-hrs" style="height:${H}px">${hrs.join('')}</div>
  ${days.map((s,i)=>{const fr=freiAm(s);return `<div class="sp-col${s===t?' today':''}${fr?' frei':''}" style="height:${H}px">${fr?`<div class="fr">${esc(fr[2]||'frei')}</div>`:''}${all[i].map(evBtn).join('')}${s===t&&nm>=lo&&nm<=hi?`<div class="sp-now" style="top:${y(nm)}px"></div>`:''}</div>`}).join('')}</div>`;
 const md=days[mday],fr=freiAm(md);
 const list=`<div class="sp-days">${days.map((s,i)=>`<button type="button" data-md="${i}" aria-pressed="${i===mday}">${TAGE[i]}<small>${fmtD(s)}${all[i].length?' · '+all[i].length:''}</small></button>`).join('')}</div>
  <div class="sp-list">${fr?`<p class="muted">${esc(fr[2]||'Vorlesungsfrei')}</p>`:all[mday].length?all[mday].map(e=>{const live=md===t&&nm>=toMin(e.a)&&nm<toMin(e.b);return `<div class="sp-li" data-ed="${esc(e.id)}" style="--c:${colorOf(e)}"><div class="tm">${esc(e.a)}<small>${esc(e.b)}</small></div><div class="bx"><b${e.aus?' class="sp-x"':''}>${esc(e.f)}<span class="sp-tag">${esc(ART[e.t]||e.t||'')}</span>${live&&!e.aus?'<span class="sp-tag live">läuft</span>':''}</b>${chgTag(e)}<span>${[e.r,e.p,e.g,e.w?(e.w==='g'?'gerade KW':'ungerade KW'):''].filter(Boolean).map(esc).join(' · ')}</span>${e.chg?`<div class="sp-chgt">${esc(chgTxt(e))}</div>`:''}${e.n?`<div class="small muted">${esc(e.n)}</div>`:''}</div></div>`}).join(''):'<p class="muted">Keine Veranstaltungen.</p>'}</div>`;
 const empty=!S.ev.length;
 host.innerHTML=`<div class="card" style="margin-bottom:16px">
  <div class="sp-head"><h2>Stundenplan</h2>
   <div class="sp-wk"><button class="ib" id="spP" aria-label="Woche zurück">‹</button><span>KW ${kw(wk)} · ${fmtD(wk)}–${fmtD(addD(wk,4))}${kw(wk)%2?' (ungerade)':' (gerade)'}</span><button class="ib" id="spN" aria-label="Woche vor">›</button>${wk!==monday(t)?'<button class="btn ghost sm" id="spT">Diese Woche</button>':''}</div></div>
  ${empty?`<p class="muted" style="margin-top:0">Noch keine Veranstaltungen eingetragen. Am schnellsten: unten einen Screenshot deines Stundenplans aus dem Portal einlesen lassen, oder einzeln eintragen.</p>`:''}
  ${grid}${list}
  <div class="row" style="margin-top:14px"><button class="btn" id="spAdd">+ Veranstaltung</button><span class="small muted">${flat.length} Termine diese Woche${S.at?' · zuletzt geändert '+new Date(S.at).toLocaleDateString('de-DE'):''}</span></div>
 </div>
 <div id="spEd"></div>
 <div class="card" id="spImp" style="margin-bottom:16px"></div>
 <div class="card" id="spAe" style="margin-bottom:16px"></div>
 <div class="card" id="spFrei"></div>`;
 host.querySelector('#spP').onclick=()=>{wk=addD(wk,-7);renderView()};
 host.querySelector('#spN').onclick=()=>{wk=addD(wk,7);renderView()};
 const tt=host.querySelector('#spT');if(tt)tt.onclick=()=>{wk=monday(t);mday=null;renderView()};
 host.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{mday=+b.dataset.md;renderView()});
 host.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{const e=S.ev.find(e=>e.id===b.dataset.ed);if(!e){U.toast('Einmalige Änderung: unten unter „Änderungen“ bearbeiten');host.querySelector('#spAe').scrollIntoView({behavior:'smooth'});return}edit=e;renderEd(true)});
 host.querySelector('#spAdd').onclick=()=>{edit={id:'',d:mday+1,a:'08:15',b:'09:45',f:'',t:'V',r:'',p:'',w:'',g:'',n:''};renderEd(true)};
 renderEd();renderImp();renderAe();renderFrei()}

/* ---------- Eintrag bearbeiten ---------- */
function renderEd(scroll){const box=host&&host.querySelector('#spEd');if(!box)return;if(!edit){box.innerHTML='';return}
 const e=edit,names=[...U.SUBJ.map(s=>s.n),...EXTRA.map(x=>x[0])];
 box.innerHTML=`<div class="card" style="margin-bottom:16px"><h2 style="margin-top:0">${e.id?'Veranstaltung ändern':'Neue Veranstaltung'}</h2>
 <form class="sp-form" id="spF">
  <label class="w">Fach<input name="f" list="spFL" value="${esc(e.f)}" required placeholder="z. B. Mathe 1"></label><datalist id="spFL">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <label>Tag<select name="d">${TAGL.map((x,i)=>`<option value="${i+1}"${+e.d===i+1?' selected':''}>${x}</option>`).join('')}</select></label>
  <label>Zeit<div class="two"><input name="a" value="${esc(e.a)}" inputmode="numeric" placeholder="08:15" required><input name="b" value="${esc(e.b)}" inputmode="numeric" placeholder="09:45" required></div></label>
  <label>Art<select name="t">${Object.entries(ART).map(([k,v])=>`<option value="${k}"${e.t===k?' selected':''}>${v}</option>`).join('')}</select></label>
  <label>Rhythmus<select name="w"><option value=""${!e.w?' selected':''}>jede Woche</option><option value="g"${e.w==='g'?' selected':''}>nur gerade KW</option><option value="u"${e.w==='u'?' selected':''}>nur ungerade KW</option></select></label>
  <label>Raum<input name="r" value="${esc(e.r)}" placeholder="z. B. H9"></label>
  <label>Dozent/in<input name="p" value="${esc(e.p)}" placeholder="z. B. Prof. Gurris"></label>
  <label>Gruppe<input name="g" value="${esc(e.g)}" placeholder="z. B. Gruppe A"></label>
  <label>Notiz<input name="n" value="${esc(e.n)}"></label>
  <label>Ab (optional)<input name="von" type="date" value="${esc(e.von||'')}"></label>
  <label>Bis (optional)<input name="bis" type="date" value="${esc(e.bis||'')}"></label>
  <div class="row w" style="grid-column:1/-1"><button class="btn" type="submit">Speichern</button><button class="btn ghost" type="button" id="spX">Abbrechen</button>${e.id?'<button class="btn ghost" type="button" id="spDel" style="margin-left:auto">Löschen</button>':''}</div>
 </form></div>`;
 const f=box.querySelector('#spF');
 f.onsubmit=ev=>{ev.preventDefault();const fd=Object.fromEntries(new FormData(f));
  if(toMin(fd.a)==null||toMin(fd.b)==null||toMin(fd.b)<=toMin(fd.a)){U.toast('Zeit bitte als 08:15 bis 09:45 angeben');return}
  const s=U.SUBJ.find(x=>x.n.toLowerCase()===String(fd.f).trim().toLowerCase());
  const n={...e,...fd,f:String(fd.f).trim(),d:+fd.d,a:hhmm(toMin(fd.a)),b:hhmm(toMin(fd.b)),k:s?s.k:'',id:e.id||'v'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)};
  Object.keys(n).forEach(k=>{if(n[k]==='')delete n[k]});n.id=n.id||'v'+Date.now().toString(36);
  const ev2=sp().ev.filter(x=>x.id!==n.id).concat([n]);edit=null;save({ev:ev2});U.toast('Gespeichert')};
 box.querySelector('#spX').onclick=()=>{edit=null;renderEd()};
 const d=box.querySelector('#spDel');if(d)d.onclick=()=>{const old=sp().ev;const id=e.id;edit=null;save({ev:old.filter(x=>x.id!==id)});U.toast('Gelöscht')};
 if(scroll)box.scrollIntoView({behavior:'smooth',block:'start'})}

/* ---------- Aus Screenshot einlesen (Claude) ---------- */
let SMP=null,smpOk=null,imgOk=false;
async function getSample(){if(smpOk!==null)return SMP;try{SMP=await claude.use('sample')}catch(e){SMP=null}smpOk=!!SMP;
 if(SMP&&SMP.limits){try{const l=await SMP.limits();imgOk=!!(l&&l.images)}catch(e){}}return SMP}
function shrink(file){return new Promise(res=>{const url=URL.createObjectURL(file);const im=new Image();
 im.onload=()=>{const m=2000,r=Math.min(1,m/Math.max(im.width,im.height));if(r===1&&file.size<2e6){res({blob:file,url});return}
  const cv=document.createElement('canvas');cv.width=Math.round(im.width*r);cv.height=Math.round(im.height*r);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
  cv.toBlob(b=>{URL.revokeObjectURL(url);res({blob:b||file,url:URL.createObjectURL(b||file)})},'image/jpeg',.9)};
 im.onerror=()=>res({blob:file,url});im.src=url})}
function renderImp(){const box=host&&host.querySelector('#spImp');if(!box)return;
 if(window.UNI_HANDY||smpOk===false||(smpOk&&!imgOk)){box.innerHTML=`<h2 style="margin-top:0">Aus Screenshot einlesen</h2><p class="muted small" style="margin:0">Geht nur in der Claude-Fassung der App. Was du dort einträgst, kommt über den Abgleich-Knopf ⇄ hierher.</p>`;return}
 const P=IMP.prev;
 box.innerHTML=`<h2 style="margin-top:0">Aus Screenshot einlesen</h2>
 <p class="muted small" style="margin-top:0">Screenshot von „Mein Stundenplan“ im Studierendenportal (Wochenansicht) wählen. Claude liest Fach, Zeit, Raum, Dozent und Art heraus, du siehst alles vorher.</p>
 <label class="sp-imp" for="spI"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-8 8"/></svg>${IMP.imgs.length?IMP.imgs.length+' Bild(er) gewählt, weitere hinzufügen':'Screenshot(s) wählen'}</label><input type="file" id="spI" accept="image/*" multiple hidden>
 ${IMP.imgs.length?`<div class="row" style="margin-top:10px">${IMP.busy?'<button class="btn ghost" id="spStop">Abbrechen</button>':'<button class="btn" id="spGo">Einlesen</button><button class="btn ghost" id="spClr">Bilder entfernen</button>'}</div>`:''}
 ${IMP.msg?`<p class="small" style="margin:10px 0 0">${esc(IMP.msg)}</p>`:''}
 ${P.length?`<table class="sp-prev"><tr><th></th><th>Tag</th><th>Zeit</th><th>Fach</th><th>Art</th><th>Raum</th><th>Dozent</th></tr>${P.map((e,i)=>`<tr><td><input type="checkbox" data-pi="${i}"${e.on?' checked':''}></td><td>${TAGE[e.d-1]||'?'}</td><td>${esc(e.a)}–${esc(e.b)}${e.w?' ('+(e.w==='g'?'g':'u')+')':''}</td><td>${esc(e.f)}${e.g?' <span class="muted">'+esc(e.g)+'</span>':''}</td><td>${esc(ART[e.t]||e.t)}</td><td>${esc(e.r||'')}</td><td>${esc(e.p||'')}</td></tr>`).join('')}</table>
  <div class="row" style="margin-top:10px"><button class="btn" id="spAdd2">Ausgewählte hinzufügen</button><button class="btn ghost" id="spRep">Alles ersetzen</button></div>`:''}`;
 box.querySelector('#spI').onchange=async ev=>{const fs=[...ev.target.files].slice(0,4);for(const f of fs)IMP.imgs.push(await shrink(f));IMP.msg='';renderImp()};
 const go=box.querySelector('#spGo');if(go)go.onclick=readImg;
 const s=box.querySelector('#spStop');if(s)s.onclick=()=>IMP.busy&&IMP.busy.abort();
 const c=box.querySelector('#spClr');if(c)c.onclick=()=>{IMP.imgs.forEach(x=>URL.revokeObjectURL(x.url));IMP.imgs=[];IMP.prev=[];IMP.msg='';renderImp()};
 box.querySelectorAll('[data-pi]').forEach(x=>x.onchange=()=>{P[+x.dataset.pi].on=x.checked});
 const take=rep=>{const sel=P.filter(e=>e.on).map(({on,...e},i)=>{const s=U.SUBJ.find(x=>x.n.toLowerCase()===String(e.f).toLowerCase());return{...e,k:s?s.k:'',id:'v'+Date.now().toString(36)+i.toString(36)+Math.random().toString(36).slice(2,4)}});
  if(!sel.length){U.toast('Nichts ausgewählt');return}save({ev:(rep?[]:sp().ev).concat(sel)});IMP.prev=[];IMP.imgs=[];IMP.msg=sel.length+' Veranstaltungen übernommen.';renderAll()};
 const a=box.querySelector('#spAdd2');if(a)a.onclick=()=>take(false);
 const r=box.querySelector('#spRep');if(r)r.onclick=()=>take(true)}
async function readImg(){const sm=await getSample();if(!sm||!imgOk){IMP.msg='Claude kann hier keine Bilder lesen.';renderImp();return}
 const subj=U.SUBJ.map(s=>s.n+' ('+s.prof+')').join(', ');
 const prompt=`Lies aus dem Bild/den Bildern einen Hochschul-Stundenplan (Hochschule Bochum, Wintersemester 2026/27, Studiengang Wirtschaftsingenieurwesen Maschinenbau, 1. Semester).
Gib jede regelmäßige Veranstaltung einmal aus (nicht jede Woche einzeln).
Felder: d = Wochentag 1 (Mo) bis 5 (Fr); a, b = Beginn und Ende "HH:MM"; f = Fach, möglichst mit diesen Namen: ${subj}, sonst wie im Bild (z. B. Werkstofftechnik, Statik); t = Art: V (Vorlesung), Ü (Übung), P (Praktikum/Labor), T (Tutorium), S (Seminar); r = Raum; p = Dozent/in; g = Gruppe (falls angegeben); w = "g" oder "u", wenn nur in geraden bzw. ungeraden Kalenderwochen, sonst ""; n = kurze Notiz (z. B. "14-täglich", "nur bis 20.11."), sonst "".
Leere Felder als "". Nichts erfinden, was nicht im Bild steht.
Antworte nur mit JSON: {"ev":[{"d":1,"a":"08:15","b":"09:45","f":"…","t":"V","r":"…","p":"…","g":"","w":"","n":""}]}`;
 const ac=new AbortController();IMP.busy=ac;IMP.msg='Claude liest den Stundenplan … (ca. 30–60 Sek.)';renderImp();
 try{const opt={signal:ac.signal,modelTier:'complex',images:IMP.imgs.map(x=>x.blob)};
  let v;if(typeof sm.json==='function')v=await sm.json(prompt,opt);else{const r=await sm(prompt,opt);const m=(r.text||'').match(/\{[\s\S]*\}/);v=m?JSON.parse(m[0]):null}
  const arr=(v&&Array.isArray(v.ev)?v.ev:[]).map(e=>({d:+e.d,a:toMin(e.a)!=null?hhmm(toMin(e.a)):'',b:toMin(e.b)!=null?hhmm(toMin(e.b)):'',f:String(e.f||'').trim(),t:ART[e.t]?e.t:'V',r:String(e.r||''),p:String(e.p||''),g:String(e.g||''),w:e.w==='g'||e.w==='u'?e.w:'',n:String(e.n||''),on:true}))
   .filter(e=>e.d>=1&&e.d<=5&&e.a&&e.b&&e.f).map(e=>{Object.keys(e).forEach(k=>{if(e[k]==='')delete e[k]});return e});
  IMP.prev=arr;IMP.msg=arr.length?arr.length+' Veranstaltungen erkannt. Kurz prüfen, dann übernehmen.':'Nichts erkannt. Probier einen schärferen Screenshot der Wochenansicht.'}
 catch(e){IMP.msg=ac.signal.aborted||(e&&e.name==='AbortError')?'Abgebrochen.':e&&e.code==='rate_limited'?'Gerade zu viele Anfragen, gleich nochmal versuchen.':e&&e.code==='not_granted'?'Keine Freigabe für Claude. Bitte den Zugriff erlauben.':'Das hat nicht geklappt'+(e&&e.message?': '+e.message:'')+'.'}
 IMP.busy=null;renderImp()}

/* ---------- Einmalige Änderungen (Raum, Zeit, Ausfall, Zusatztermin) ---------- */
function renderAe(){const box=host&&host.querySelector('#spAe');if(!box)return;const t=U.todayS(),A=sp().ae.slice().sort((a,b)=>a.datum<b.datum?-1:1);
 const kommend=A.filter(x=>x.datum>=t),alt=A.filter(x=>x.datum<t);const names=[...new Set(sp().ev.map(e=>e.f))];
 const li=x=>`<li><span><b>${fmtD(x.datum)}</b> ${esc(x.kurs||'')}${x.zeit_alt?' ('+esc(x.zeit_alt)+')':''}: ${x.ausfall?'fällt aus':[x.neu?'Zusatztermin':'',x.zeit_neu?'Zeit '+esc(x.zeit_neu):'',x.raum_neu?'Raum '+esc(x.raum_neu):''].filter(Boolean).join(', ')}${x.notiz?' · '+esc(x.notiz):''}${x.quelle?` <span class="muted small">(${esc(x.quelle)})</span>`:''}</span><button class="btn ghost sm" data-ad="${esc(x.id)}">Entfernen</button></li>`;
 box.innerHTML=`<h2 style="margin-top:0">Änderungen</h2><p class="muted small" style="margin-top:0">Einmalige Raum- oder Zeitänderungen, Ausfälle und Zusatztermine. Der Uni-Check trägt gefundene Änderungen hier automatisch ein.</p>
 ${kommend.length?`<ul class="sp-frei" style="list-style:none;padding:0;margin:0 0 10px">${kommend.map(li).join('')}</ul>`:'<p class="small muted">Keine anstehenden Änderungen.</p>'}
 ${alt.length?`<details class="small"><summary>${alt.length} vergangene</summary><ul class="sp-frei" style="list-style:none;padding:0">${alt.map(li).join('')}</ul></details>`:''}
 <details style="margin-top:8px"><summary class="small" style="cursor:pointer;font-weight:600">Änderung eintragen</summary>
 <form class="sp-form" id="spAF" style="margin-top:10px">
  <label>Datum<input type="date" name="datum" required></label>
  <label>Kurs<input name="kurs" list="spAL" required placeholder="z. B. Informatik"></label><datalist id="spAL">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <label>Was?<select name="was"><option value="raum">Anderer Raum</option><option value="zeit">Andere Zeit</option><option value="aus">Fällt aus</option><option value="neu">Zusatztermin</option></select></label>
  <label>Nur der Termin um (optional)<input name="zeit_alt" placeholder="z. B. 16:00"></label>
  <label>Neuer Raum<input name="raum_neu"></label>
  <label>Neue Zeit<input name="zeit_neu" placeholder="10:00-12:00"></label>
  <label class="w">Notiz<input name="notiz"></label>
  <div class="row" style="grid-column:1/-1"><button class="btn" type="submit">Eintragen</button></div></form></details>`;
 box.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>save({ae:sp().ae.filter(x=>x.id!==b.dataset.ad)}));
 const f=box.querySelector('#spAF');f.onsubmit=ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(f));
  const x={id:'a'+Date.now().toString(36),datum:d.datum,kurs:String(d.kurs).trim(),quelle:'selbst eingetragen'};
  if(d.zeit_alt&&toMin(d.zeit_alt)!=null)x.zeit_alt=hhmm(toMin(d.zeit_alt));
  if(d.was==='aus')x.ausfall=true;if(d.was==='neu')x.neu=true;if(d.raum_neu)x.raum_neu=d.raum_neu.trim();if(d.zeit_neu){if(!zz(d.zeit_neu)){U.toast('Zeit bitte als 10:00-12:00');return}x.zeit_neu=d.zeit_neu.trim()}
  if(d.notiz)x.notiz=d.notiz.trim();if(x.neu&&!x.zeit_neu){U.toast('Für einen Zusatztermin bitte die Zeit angeben');return}
  save({ae:sp().ae.concat([x])});U.toast('Änderung eingetragen')}}

/* ---------- Vorlesungsfreie Tage ---------- */
function renderFrei(){const box=host&&host.querySelector('#spFrei');if(!box)return;const F=sp().frei;
 box.innerHTML=`<h2 style="margin-top:0">Vorlesungsfreie Tage</h2><p class="muted small" style="margin-top:0">An diesen Tagen zeigt die App keine Veranstaltungen (z. B. Weihnachtspause, Feiertage, Ende der Vorlesungszeit).</p>
 ${F.length?`<ul class="sp-frei" style="list-style:none;padding:0;margin:0 0 10px">${F.map((f,i)=>`<li><span>${esc(f[2]||'frei')}: ${fmtD(f[0])}${f[1]&&f[1]!==f[0]?'–'+fmtD(f[1])+pd(f[1]).getFullYear():pd(f[0]).getFullYear()}</span><button class="btn ghost sm" data-fd="${i}">Entfernen</button></li>`).join('')}</ul>`:''}
 <form class="row" id="spFF"><input type="date" name="v" required aria-label="von"><input type="date" name="b" aria-label="bis"><input type="text" name="t" placeholder="z. B. Weihnachtspause" style="flex:1;min-width:140px"><button class="btn ghost" type="submit">Hinzufügen</button></form>`;
 box.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>save({frei:F.filter((_,i)=>i!==+b.dataset.fd)}));
 const f=box.querySelector('#spFF');f.onsubmit=ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(f));if(!d.v)return;save({frei:F.concat([[d.v,d.b&&d.b>=d.v?d.b:d.v,String(d.t||'').trim()]]).sort((a,b)=>a[0]<b[0]?-1:1)})}}

/* ---------- Karte „Heute an der Uni“ ---------- */
const hc=document.createElement('div');hc.className='card';hc.id='sph';
const vh=document.getElementById('v-heute');if(vh)vh.insertBefore(hc,vh.firstChild);
function renderHeute(){const t=U.todayS(),S=sp();
 if(!S.ev.length){hc.hidden=false;hc.innerHTML=`<h2 style="margin-top:0">Heute an der Uni <a href="#stundenplan">Stundenplan</a></h2><p class="muted small" style="margin:0">Dein Stundenplan ist noch leer. <a href="#stundenplan">Jetzt eintragen</a> (am schnellsten per Screenshot aus dem Portal).</p>`;return}
 const now=new Date(),nm=now.getHours()*60+now.getMinutes(),L=evAm(t);
 // nächster Uni-Tag, falls heute nichts (mehr) ist
 let nx=null;for(let i=1;i<=14&&!nx;i++){const s=addD(t,i),l=evAm(s).filter(e=>!e.aus);if(l.length)nx=[s,l]}
 const rest=L.filter(e=>!e.aus&&toMin(e.b)>nm);
 if(!L.length&&!nx){hc.hidden=true;return}hc.hidden=false;
 const row=(e,s)=>{const a=toMin(e.a),b=toMin(e.b),live=s===t&&nm>=a&&nm<b,past=s===t&&nm>=b,soon=s===t&&a>nm&&a-nm<=90;
  return `<div class="sp-hi${past?' past':''}" style="--c:${colorOf(e)}"><div class="tm">${esc(e.a)}–${esc(e.b)}</div><div class="bx"><b${e.aus?' class="sp-x"':''}>${esc(e.f)}</b><span class="sp-tag">${esc(ART[e.t]||e.t||'')}</span>${chgTag(e)}${e.aus?'':live?'<span class="sp-tag live">läuft</span>':soon?`<span class="sp-tag">in ${a-nm} Min.</span>`:''}<br><span>${[e.r,e.p,e.g].filter(Boolean).map(esc).join(' · ')}</span>${e.chg?`<div class="sp-chgt">${esc(chgTxt(e))}</div>`:''}</div></div>`};
 const fr=freiAm(t);
 let body;
 if(L.length)body=`<div class="sp-hl">${L.map(e=>row(e,t)).join('')}</div>${!rest.length&&nx?`<p class="small muted" style="margin:8px 0 0">Für heute geschafft. Nächster Uni-Tag: ${TAGL[(pd(nx[0]).getDay()+6)%7]} ${fmtD(nx[0])}, ab ${esc(nx[1][0].a)} ${esc(nx[1][0].f)}.</p>`:''}`;
 else body=`<p class="small muted" style="margin:0 0 6px">${fr?esc(fr[2]||'Vorlesungsfrei')+'. ':'Heute keine Veranstaltungen. '}Nächster Uni-Tag: <b>${TAGL[(pd(nx[0]).getDay()+6)%7]}, ${fmtD(nx[0])}</b></p><div class="sp-hl">${nx[1].map(e=>row(e,nx[0])).join('')}</div>`;
 hc.innerHTML=`<h2 style="margin-top:0">${L.length?'Heute an der Uni':'Uni'} <a href="#stundenplan">Woche ansehen →</a></h2>${body}`}

function renderAll(){renderHeute();if(host&&host.classList.contains('on')&&!(host.contains(document.activeElement)&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)))renderView()}
(U.onAll=U.onAll||[]).push(renderAll);
(U.onRoute=U.onRoute||[]).push(v=>{if(v==='stundenplan'){getSample().then(()=>renderImp());renderView()}if(v==='heute')renderHeute()});
setInterval(()=>{renderHeute();if(host&&host.classList.contains('on')&&!host.contains(document.activeElement))renderView()},60000);
U.stundenplan={evAm,sp};
renderHeute();if(location.hash.startsWith('#stundenplan')){getSample().then(()=>renderImp());renderView()}
})();
