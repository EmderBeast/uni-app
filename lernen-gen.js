/* Verständnis-Check der Lernsitzung: Zufallsaufgaben je Lernplan-Thema (gleiche Art, neue Zahlen).
   Jede Aufgabe: {q, f:[{l,t:'num'|'set'|'mc',a,o}], sol (Lösungsweg mit genau diesen Zahlen), alt (anders erklärt), mg (passender Trainer-Generator)} */
window.LGEN=(function(){
'use strict';
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const nz=(a,b)=>{let x;do x=R(a,b);while(!x);return x};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const fr=(p,q)=>{if(q<0){p=-p;q=-q}const g=gcd(p,q);p/=g;q/=g;return q===1?String(p):(p<0?'-':'')+'\\frac{'+Math.abs(p)+'}{'+q+'}'};
const setS=a=>a.length?'\\{'+a.join(', ')+'\\}':'\\emptyset';
const xm=(a,v='x')=>a===0?v:a<0?v+' + '+(-a):v+' - '+a;           // x − a
const pm=a=>a<0?'- '+(-a):'+ '+a;                                   // „+ a“ bzw. „− a“
const par=a=>a<0?'('+a+')':String(a);
function poly(cs,v='x'){let s='';const n=cs.length-1;cs.forEach((c,i)=>{const p=n-i;if(!c)return;const a=Math.abs(c);const co=(a===1&&p>0)?'':String(a);const vv=p===0?'':p===1?v:v+'^{'+p+'}';s+=(c<0?(s?' - ':'-'):(s?' + ':''))+co+vv});return s||'0'}
const vec=v=>'\\begin{pmatrix}'+v.join('\\\\')+'\\end{pmatrix}';
const mat=M=>'\\begin{pmatrix}'+M.map(r=>r.join(' & ')).join('\\\\')+'\\end{pmatrix}';
const det2=M=>M[0][0]*M[1][1]-M[0][1]*M[1][0];
const det3=M=>M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
const N=(l,a)=>({l,t:'num',a});
// Farben im Lösungsweg: Zahlen, die verrechnet werden, und ihr Ergebnis haben dieselbe Farbe (KaTeX-Makros \ca … \cd in index.html)
const KF=['\\ca','\\cb','\\cc','\\cd'];const cl=(i,x)=>KF[i%4]+'{'+x+'}';
const ca=x=>cl(0,x),cb=x=>cl(1,x),cc=x=>cl(2,x),cd=x=>cl(3,x);

const G={
/* ---------- Teil 1 ---------- */
mengen(){const U=[1,2,3,4,5,6,7,8,9];let A,B,r,op;
 do{A=shuf(U).slice(0,R(3,5)).sort((a,b)=>a-b);B=shuf(U).slice(0,R(3,5)).sort((a,b)=>a-b);
  op=pick([['\\cap','Schnitt',x=>A.includes(x)&&B.includes(x),'in beiden Mengen'],['\\cup','Vereinigung',x=>A.includes(x)||B.includes(x),'in mindestens einer der beiden Mengen'],['\\setminus','Differenz',x=>A.includes(x)&&!B.includes(x),'in A, aber nicht in B'],['\\setminus','Differenz',x=>B.includes(x)&&!A.includes(x),'in B, aber nicht in A',1]]);
  r=U.filter(op[2])}while(op[0]==='\\cap'&&!r.length&&Math.random()<.7);
 const L=op[4]?'B':'A',Rr=op[4]?'A':'B';
 return{q:`Gegeben sind $A=${setS(A)}$ und $B=${setS(B)}$. Bestimme $${L} ${op[0]} ${Rr}$.`,f:[{l:`$${L} ${op[0]} ${Rr}=$`,t:'set',a:r}],
  sol:`**${op[1]}:** gesucht sind alle Zahlen, die ${op[3]} liegen. Geh die Zahlen der Reihe nach durch und hake ab. Ergebnis: $${L} ${op[0]} ${Rr}=${setS(r)}$.`,
  alt:`Stell dir zwei Kreise vor, die sich überlappen. Im linken Kreis liegen die Zahlen von $A$, im rechten die von $B$, in der Überlappung die, die in beiden stehen (hier $${setS(A.filter(x=>B.includes(x)))}$). **Schnitt** = nur die Überlappung. **Vereinigung** = alles, was in irgendeinem Kreis liegt. **Differenz** $A\\setminus B$ = linker Kreis, aber ohne die Überlappung.`}},
mengenB(){const a=R(-3,2),b=a+R(2,4);const lo=pick(['<','\\le']),hi=pick(['<','\\le']);const r=[];
 for(let x=a;x<=b;x++)if((lo==='<'?x>a:x>=a)&&(hi==='<'?x<b:x<=b))r.push(x);
 return{q:`Schreibe die Menge $M=\\{x\\in\\mathbb{Z}\\mid ${a} ${lo} x ${hi} ${b}\\}$ aufzählend hin.`,f:[{l:'$M=$',t:'set',a:r}],
  sol:`Gesucht sind die **ganzen** Zahlen zwischen ${a} und ${b}. „$<$“ heißt: die Randzahl gehört nicht dazu, „$\\le$“ heißt: sie gehört dazu. Also $M=${setS(r)}$.`,
  alt:`Mal einen Zahlenstrahl und markiere ${a} und ${b}. Ein ausgemalter Punkt ($\\le$) gehört dazu, ein leerer Kreis ($<$) nicht. Dann zählst du die ganzen Zahlen dazwischen ab, wie Stufen auf einer Treppe.`}},
potenz(){const b=pick([2,3,5,10]);const m=R(2,6),n=R(1,5),k=R(1,4);const e=m+n-k;
 return{q:`Schreibe als eine einzige Potenz von ${b}: $\\dfrac{${b}^{${m}}\\cdot ${b}^{${n}}}{${b}^{${k}}}=${b}^{\\,?}$`,f:[N('Exponent',e)],
  sol:`Gleiche Basis: beim Multiplizieren werden Exponenten **addiert**, beim Teilen **abgezogen**. Schritt 1: $${ca(m)}+${ca(n)}=${ca(m+n)}$. Schritt 2: $${ca(m+n)}-${cb(k)}=${cb(e)}$. Also $${b}^{${cb(e)}}$.`,
  alt:`$${b}^{${m}}$ heißt nur: ${m}-mal der Faktor ${b}. Oben stehen also ${m}+${n}=${m+n} Faktoren ${b}, unten ${k}. ${k} davon kürzen sich weg, übrig bleiben ${e}.`}},
log(){const b=pick([2,3,5,10]);let k=R(-2,4);if(b===10&&k>3)k=3;const xs=k<0?`\\frac{1}{${b**-k}}`:String(b**k);
 return{q:`Berechne $\\log_{${b}}\\left(${xs}\\right)$.`,f:[N('Ergebnis',k)],
  sol:`Frage dich: ${b} hoch **wie viel** ergibt $${xs}$? Es ist $${b}^{${k}}=${xs}$, also $\\log_{${b}}(${xs})=${k}$.`,
  alt:`Der Logarithmus ist einfach die Frage nach dem Exponenten: $\\log_{${b}}(y)=k$ bedeutet dasselbe wie $${b}^{k}=y$. Dabei gilt $${b}^0=1$ und negative Exponenten bedeuten Kehrwert, zum Beispiel $${b}^{-1}=\\frac{1}{${b}}$.`}},
betrag(){const a=R(-5,5),r=R(1,6);
 if(Math.random()<.5)return{q:`Löse $|${xm(a)}| = ${r}$. Gib alle Lösungen an.`,f:[{l:'Lösungsmenge',t:'set',a:[a-r,a+r]}],
  sol:`$|${xm(a)}|$ ist der **Abstand** von $x$ zu ${a}. Abstand ${r} heißt: $x=${ca(a)}-${ca(r)}=${ca(a-r)}$ oder $x=${cb(a)}+${cb(r)}=${cb(a+r)}$. $L=\\{${ca(a-r)},\\,${cb(a+r)}\\}$.`,
  alt:`Stell dich auf dem Zahlenstrahl auf die ${a} und geh ${r} Schritte nach links und ${r} nach rechts. Wo du landest, sind die Lösungen. Rechnerisch: $${xm(a)}=${r}$ oder $${xm(a)}=-${r}$.`,mg:null};
 return{q:`Für welche $x$ gilt $|${xm(a)}| < ${r}$? Es ergibt sich ein Intervall $(u, v)$.`,f:[N('linke Grenze $u$',a-r),N('rechte Grenze $v$',a+r)],
  sol:`$|${xm(a)}|<${r}$ heißt: $x$ ist weniger als ${r} von ${a} entfernt, also $${ca(a)}-${ca(r)}<x<${cb(a)}+${cb(r)}$, das ist $(${ca(a-r)},\\,${cb(a+r)})$.`,
  alt:`Denk an einen Hund an einer ${r} m langen Leine, die bei ${a} festgemacht ist. Er kommt nach links bis ${a-r} und nach rechts bis ${a+r}, aber wegen „$<$“ nicht ganz bis an die Enden.`}},
ungl(){const a=nz(-4,4),g=R(-5,5),b=R(-6,6),c=a*g+b;const rel=a>0?0:1;
 return{q:`Löse die Ungleichung $${poly([a,b])} < ${c}$ nach $x$ auf.`,f:[{l:'Relation',t:'mc',o:['$x < '+g+'$','$x > '+g+'$'],a:rel}],
  sol:`$${poly([a,b])}<${c}$. ${b?`Auf beiden Seiten $${par(b)}$ abziehen: $${ca(c)}-${ca(par(b))}=${ca(c-b)}$, also `:''}$${a===1?'':a===-1?'-':cb(a)}x<${ca(c-b)}$. Jetzt durch $${cb(a)}$ teilen${a<0?': **negativ**, also dreht sich das Zeichen um':''}: $${ca(c-b)}:${cb(par(a))}=${cb(g)}$, also $x ${a<0?'>':'<'} ${cb(g)}$.`,
  alt:`Eine Ungleichung behandelst du wie eine Gleichung, mit einer Ausnahme: Multiplizierst oder teilst du durch eine **negative** Zahl, kippt das Zeichen. Probe mit einer Zahl: setz z. B. $x=${a>0?g-1:g+1}$ ein, dann kommt $${a*(a>0?g-1:g+1)+b}<${c}$ heraus, das stimmt.`}},
summe(){const n=R(3,6),p=R(1,3),q=R(-2,3);const v=p*n*(n+1)/2+q*n;
 return{q:`Berechne $\\displaystyle\\sum_{k=1}^{${n}} (${poly([p,q],'k')})$.`,f:[N('Summe',v)],
  sol:`Einsetzen und addieren: ${Array.from({length:n},(_,i)=>p*(i+1)+q).join(' + ')} $=${v}$. Schneller mit $\\sum_{k=1}^{n}k=\\frac{n(n+1)}{2}$: $\\frac{${ca(n)}\\cdot${ca(n+1)}}{2}=${ca(n*(n+1)/2)}$, dann $${cb(p)}\\cdot${ca(n*(n+1)/2)}=${cb(p*n*(n+1)/2)}$${q?`, dazu ${n}-mal $${par(q)}$: $${cb(p*n*(n+1)/2)}${q*n<0?'-':'+'}${cc(Math.abs(q*n))}=${cc(v)}$`:''}.`,
  alt:`Das Summenzeichen ist eine Schleife: $k$ läuft von 1 bis ${n}, für jedes $k$ rechnest du $${poly([p,q],'k')}$ aus und zählst alles zusammen. Für $k=1$ ist das ${p+q}, für $k=2$ ist es ${2*p+q} und so weiter.`}},
/* Funktionen */
defb(){const a=R(-4,5);const t=pick(['sqrt','ln','frac']);
 if(t==='frac'){const b=R(1,5);return{q:`Welche Zahlen gehören **nicht** zum maximalen Definitionsbereich von $f(x)=\\dfrac{1}{x^2-${b*b}}$?`,f:[{l:'Definitionslücken',t:'set',a:[-b,b]}],
  sol:`Durch 0 darf man nicht teilen: $x^2-${b*b}=0 \\Rightarrow x=\\pm${b}$. Also $D=\\mathbb{R}\\setminus\\{-${b},${b}\\}$.`,alt:`Frag dich bei jedem Bruch zuerst: Wann wird der Nenner null? Genau diese Stellen fliegen aus $D$ raus, wie Schlaglöcher auf der Straße, über die die Funktion nicht fahren kann.`,mg:'domain'}}
 const o=t==='sqrt'?['$['+a+',\\infty)$','$('+a+',\\infty)$','$(-\\infty,'+a+']$','$\\mathbb{R}$']:['$('+a+',\\infty)$','$['+a+',\\infty)$','$(-\\infty,'+a+')$','$\\mathbb{R}$'];
 return{q:`Was ist der maximale Definitionsbereich von $f(x)=${t==='sqrt'?'\\sqrt{'+xm(a)+'}':'\\ln('+xm(a)+')'}$?`,f:[{l:'$D=$',t:'mc',o,a:0}],
  sol:t==='sqrt'?`Unter der Wurzel darf nichts Negatives stehen: $${xm(a)}\\ge0\\Rightarrow x\\ge${a}$, also $D=[${a},\\infty)$; die ${a} selbst ist erlaubt ($\\sqrt0=0$).`:`Der Logarithmus braucht ein **positives** Argument: $${xm(a)}>0\\Rightarrow x>${a}$, also $D=(${a},\\infty)$; $\\ln 0$ gibt es nicht.`,
  alt:t==='sqrt'?`Die Wurzel ist eine Maschine, die nur nicht-negative Zahlen schluckt. Frag also: Ab welchem $x$ ist $${xm(a)}$ mindestens 0? Eckige Klammer heißt „Rand gehört dazu“.`:`$\\ln$ fragt: $e$ hoch wie viel ergibt das Argument? $e^{\\text{irgendwas}}$ ist immer positiv, darum geht nur ein Argument größer 0. Runde Klammer heißt „Rand nicht dabei“.`,mg:'domain'}},
wertb(){const p=R(-4,4),q=R(-3,8);const c=q-p*p;
 return{q:`Welches ist der kleinste Funktionswert von $f(x)=${poly([1,2*p,q])}$? (Dann ist $W=[\\text{dieser Wert},\\infty)$.)`,f:[N('kleinster Wert',c)],
  sol:`Quadratische Ergänzung: Die Hälfte von $${2*p}$ ist $${ca(p)}$, und $${ca(par(p))}^2=${ca(p*p)}$. Also $${poly([1,2*p,q])}=(${xm(-p)})^2+${cb(q)}-${ca(p*p)}$, und $${cb(q)}-${ca(p*p)}=${cb(c)}$. Das Quadrat ist mindestens 0, am kleinsten bei $x=${-p}$, also ist der kleinste Wert $${cb(c)}$.`,
  alt:`Der Graph ist eine nach oben offene Parabel. Ihr tiefster Punkt (Scheitel) liegt bei $x=-\\frac{b}{2}=${-p}$. Setz das ein: $f(${-p})=${c}$. Tiefer kommt die Parabel nie.`,mg:'mono'}},
mono(){const k=pick(['lin','lin','exp','par']);
 if(k==='lin'){const m=nz(-4,4),b=R(-5,5);return{q:`Wie verhält sich $f(x)=${poly([m,b])}$ auf $\\mathbb{R}$?`,f:[{l:'Verhalten',t:'mc',o:['streng monoton steigend','streng monoton fallend','weder noch'],a:m>0?0:1}],
  sol:`Gerade mit Steigung $${m}$. ${m>0?'Positiv, also geht es nach rechts immer bergauf: streng monoton steigend.':'Negativ, also geht es nach rechts immer bergab: streng monoton fallend.'}`,alt:`Setz zwei Werte ein: $f(0)=${b}$ und $f(1)=${m+b}$. ${m>0?'Größer geworden':'Kleiner geworden'}, und bei einer Geraden bleibt das überall so.`,mg:'mono'}}
 if(k==='exp'){const a=nz(-3,3);return{q:`Wie verhält sich $f(x)=${a===1?'':a===-1?'-':a}e^{x}$ auf $\\mathbb{R}$?`,f:[{l:'Verhalten',t:'mc',o:['streng monoton steigend','streng monoton fallend','weder noch'],a:a>0?0:1}],
  sol:`$e^x$ wächst streng. Der Faktor ${a} ${a>0?'ist positiv und ändert daran nichts':'ist negativ und spiegelt den Graphen an der x-Achse, also fällt er'}.`,alt:`Ableitung: $f'(x)=${a===1?'':a===-1?'-':a}e^x$, und $e^x>0$. Das Vorzeichen von $f'$ hängt also nur an ${a}: ${a>0?'positiv, steigend':'negativ, fallend'}.`,mg:'mono'}}
 const h=R(-3,3),a=nz(-2,2);return{q:`Wie verhält sich $f(x)=${a===1?'':a===-1?'-':a}(${xm(h)})^2$ auf ganz $\\mathbb{R}$?`,f:[{l:'Verhalten',t:'mc',o:['streng monoton steigend','streng monoton fallend','weder noch'],a:2}],
  sol:`Eine Parabel mit Scheitel bei $x=${h}$: auf der einen Seite fällt sie, auf der anderen steigt sie. Auf ganz $\\mathbb{R}$ also **weder noch**.`,alt:`Teste drei Werte: $f(${h-1})=${a}$, $f(${h})=0$, $f(${h+1})=${a}$. Erst ${a>0?'runter, dann wieder hoch':'hoch, dann wieder runter'}, also nicht monoton.`,mg:'mono'}},
sym(){const ty=R(0,2);let cs;
 if(ty===0)cs=[nz(-3,3),0,nz(-4,4),0,R(-5,5)];else if(ty===1)cs=[nz(-3,3),0,nz(-4,4),0,nz(-5,5),0];else cs=[nz(-3,3),nz(-3,3),0,nz(-4,4)];
 const f=poly(cs);
 return{q:`Ist $f(x)=${f}$ gerade, ungerade oder keins von beiden?`,f:[{l:'Symmetrie',t:'mc',o:['gerade (achsensymmetrisch)','ungerade (punktsymmetrisch)','keins von beiden'],a:ty}],
  sol:ty===0?'Nur **gerade** Exponenten (auch $x^0$ für die Konstante): $f(-x)=f(x)$, achsensymmetrisch zur y-Achse.':ty===1?'Nur **ungerade** Exponenten und keine Konstante: $f(-x)=-f(x)$, punktsymmetrisch zum Ursprung.':'Gerade und ungerade Exponenten gemischt: weder $f(-x)=f(x)$ noch $f(-x)=-f(x)$.',
  alt:'Setz $-x$ ein und schau, was passiert: $(-x)^2=x^2$ bleibt gleich, $(-x)^3=-x^3$ dreht das Vorzeichen. Bleibt alles gleich: gerade. Dreht sich alles: ungerade. Mischung: keins.',mg:'props'}},
/* Elementare Funktionen */
expgl(){const b=pick([2,3,5]),k=R(-1,5),c=R(-3,3);const x=k-c;const rhs=k<0?`\\frac1{${b**-k}}`:String(b**k);
 return{q:`Löse $${b}^{${xm(-c)}} = ${rhs}$.`,f:[N('$x=$',x)],
  sol:`Rechts als Potenz von ${b} schreiben: $${rhs}=${b}^{${ca(k)}}$. Gleiche Basis, also gleiche Exponenten: $${xm(-c)}=${ca(k)}$, also $x=${ca(k)}-${ca(par(c))}=${ca(x)}$.`,
  alt:`Exponentialfunktionen sind umkehrbar: Aus $${b}^u=${b}^v$ folgt $u=v$. Alternativ beide Seiten mit $\\log_{${b}}$ „auspacken“: $\\log_{${b}}(${rhs})=${k}$.`}},
lngl(){const a=R(2,6),m=R(2,6);const b=a*m;
 return{q:`Löse $\\ln(x)+\\ln(${a})=\\ln(${b})$ für $x>0$.`,f:[N('$x=$',m)],
  sol:`Logarithmengesetz: $\\ln x+\\ln ${a}=\\ln(${a}x)$. Also $${ca(a)}x=${ca(b)}$, und damit $x=${ca(b)}:${ca(a)}=${ca(m)}$.`,
  alt:`Der Logarithmus macht aus Malnehmen ein Plus. Rückwärts gelesen: Zwei Logarithmen addieren heißt, die Zahlen darin zu multiplizieren. Dann bleibt $${a}\\cdot x=${b}$.`,mg:'expo'}},
trig(){const T=[['\\sin(0)','0'],['\\cos(0)','1'],['\\sin\\left(\\frac{\\pi}{2}\\right)','1'],['\\cos\\left(\\frac{\\pi}{2}\\right)','0'],['\\sin(\\pi)','0'],['\\cos(\\pi)','-1'],['\\sin\\left(\\frac{\\pi}{6}\\right)','\\frac12'],['\\cos\\left(\\frac{\\pi}{3}\\right)','\\frac12'],['\\cos\\left(\\frac{\\pi}{6}\\right)','\\frac{\\sqrt3}{2}'],['\\sin\\left(\\frac{\\pi}{4}\\right)','\\frac{\\sqrt2}{2}'],['\\sin\\left(\\frac{3\\pi}{2}\\right)','-1']];
 const t=pick(T);const vals=['0','1','-1','\\frac12','\\frac{\\sqrt2}{2}','\\frac{\\sqrt3}{2}'];const o=shuf([t[1],...shuf(vals.filter(v=>v!==t[1])).slice(0,3)]);
 return{q:`Welchen Wert hat $${t[0]}$?`,f:[{l:'Wert',t:'mc',o:o.map(v=>'$'+v+'$'),a:o.indexOf(t[1])}],
  sol:`$${t[0]}=${t[1]}$. Am Einheitskreis: der Winkel zeigt auf einen Punkt, $\\cos$ ist dessen x-Wert, $\\sin$ der y-Wert.`,
  alt:`Lauf auf dem Einheitskreis gegen den Uhrzeigersinn: $\\frac{\\pi}{2}$ ist eine Vierteldrehung (Punkt oben, $(0,1)$), $\\pi$ eine halbe (links, $(-1,0)$), $\\frac{3\\pi}{2}$ unten $(0,-1)$. Für $\\frac{\\pi}{6}$ (30°) gilt $\\sin=\\frac12$, das kommt vom halbierten gleichseitigen Dreieck.`,mg:'graphs'}},
/* Polynome */
horner(){const cs=[nz(-2,3),R(-4,4),R(-5,5),R(-6,6)];const x0=nz(-3,3);let s=cs[0];const st=[s];for(let i=1;i<cs.length;i++){s=s*x0+cs[i];st.push(s)}
 return{q:`Berechne $p(${x0})$ für $p(x)=${poly(cs)}$ (am besten mit dem Horner-Schema).`,f:[N(`$p(${x0})=$`,s)],
  sol:`Horner: mit dem ersten Koeffizienten starten, dann immer „mal ${x0}, plus nächster Koeffizient“: ${st.map((v,i)=>i?`$${cl(i-1,st[i-1])}\\cdot${par(x0)}${cl(i,pm(cs[i]))}=${cl(i,v)}$`:`$${cl(0,v)}$`).join(', ')}. Also $p(${x0})=${cl(st.length-1,s)}$.`,
  alt:`Horner ist nur geschicktes Ausklammern: $p(x)=((${cs[0]}x${pm(cs[1])})x${pm(cs[2])})x${pm(cs[3])}$. Von innen nach außen gerechnet brauchst du keine Potenzen, nur Malnehmen und Plus.`,mg:'horner'}},
nullst(){let r;do r=[nz(-4,4),nz(-4,4),nz(-4,4)];while(new Set(r).size<3);const [a,b,c]=r;
 const cs=[1,-(a+b+c),a*b+a*c+b*c,-a*b*c];
 return{q:`$p(x)=${poly(cs)}$ hat die Nullstelle $x_1=${a}$. Bestimme die beiden anderen Nullstellen.`,f:[{l:'weitere Nullstellen',t:'set',a:[b,c]}],
  sol:`Polynomdivision (oder Horner) durch $(${xm(a)})$ ergibt $${poly([1,-(b+c),b*c])}$. Dessen Nullstellen (Vieta: zwei Zahlen mit Summe $${ca(b+c)}$ und Produkt $${cb(b*c)}$; probier $${b}$ und $${c}$: $${ca(b)}+${ca(par(c))}=${ca(b+c)}$, $${cb(b)}\\cdot${cb(par(c))}=${cb(b*c)}$) sind $${b}$ und $${c}$. Also $p(x)=(${xm(a)})(${xm(b)})(${xm(c)})$.`,
  alt:`Kennt man eine Nullstelle, kann man den Faktor $(${xm(a)})$ „abspalten“ wie bei einer Zahl, die man durch einen bekannten Teiler teilt. Übrig bleibt ein quadratisches Polynom, und das kannst du mit der p-q-Formel lösen.`,mg:'introot'}},
/* Komplexe Zahlen */
cmul(){const a=nz(-4,4),b=nz(-4,4),c=nz(-4,4),d=nz(-4,4);const re=a*c-b*d,im=a*d+b*c;const z=(x,y)=>`${x}${y<0?' - ':' + '}${Math.abs(y)===1?'':Math.abs(y)}i`;
 return{q:`Berechne $(${z(a,b)})\\cdot(${z(c,d)})$ und gib Real- und Imaginärteil an.`,f:[N('Realteil',re),N('Imaginärteil',im)],
  sol:`Jede Zahl der ersten Klammer mal jede der zweiten, dabei $i^2=-1$: $${a}\\cdot${par(c)}=${ca(a*c)}$, $${a}\\cdot${par(d)}i=${cb(a*d)}i$, $${b}i\\cdot${par(c)}=${cb(b*c)}i$, $${b}i\\cdot${par(d)}i=${b*d}i^2=${ca(-b*d)}$. Ohne $i$ (Realteil): $${ca(a*c)}${-b*d<0?'-':'+'}${ca(Math.abs(b*d))}=${ca(re)}$. Mit $i$ (Imaginärteil): $${cb(a*d)}${b*c<0?'-':'+'}${cb(Math.abs(b*c))}=${cb(im)}$. Ergebnis $${ca(re)}${im<0?'-':'+'}${cb(Math.abs(im))}i$.`,
  alt:`Rechne genau wie mit $(a+b\\cdot x)(c+d\\cdot x)$ und ersetze am Ende $x^2$ durch $-1$. Der Realteil sammelt alles ohne $i$ (hier $${a*c}$ und $${-b*d}$), der Imaginärteil alles mit $i$.`,mg:'cexpr'}},
cbet(){const P=pick([[3,4,5],[6,8,10],[5,12,13],[8,6,10],[4,3,5],[12,5,13]]);const sa=pick([1,-1]),sb=pick([1,-1]);const a=sa*P[0],b=sb*P[1];
 return{q:`Berechne den Betrag $|${a}${b<0?' - ':' + '}${Math.abs(b)}i|$.`,f:[N('Betrag',P[2])],
  sol:`$|a+bi|=\\sqrt{a^2+b^2}$. $${par(a)}^2=${ca(a*a)}$, $${par(b)}^2=${ca(b*b)}$, zusammen $${ca(a*a)}+${ca(b*b)}=${ca(P[2]*P[2])}$, und $\\sqrt{${ca(P[2]*P[2])}}=${cb(P[2])}$.`,
  alt:`Zeichne die Zahl in die Gaußsche Ebene: ${a} nach ${a>0?'rechts':'links'}, ${Math.abs(b)} nach ${b>0?'oben':'unten'}. Der Betrag ist die Länge des Pfeils vom Ursprung, also Pythagoras im rechtwinkligen Dreieck.`,mg:'cexpr'}},
cquad(){const a=nz(-3,3),b=nz(-3,3);const re=a*a-b*b,im=2*a*b;
 return{q:`Berechne $(${a}${b<0?' - ':' + '}${Math.abs(b)===1?'':Math.abs(b)}i)^2$.`,f:[N('Realteil',re),N('Imaginärteil',im)],
  sol:`Binomische Formel: $(a+bi)^2=a^2+2abi+b^2i^2=a^2-b^2+2abi$. Hier $a^2=${ca(a*a)}$, $b^2=${ca(b*b)}$, $2ab=2\\cdot${par(a)}\\cdot${par(b)}=${cb(im)}$. Realteil $${ca(a*a)}-${ca(b*b)}=${ca(re)}$, Imaginärteil $${cb(im)}$.`,
  alt:`Quadrieren heißt in Polarform: Länge quadrieren, Winkel verdoppeln. Rechnerisch reicht die binomische Formel, nur dass $i^2=-1$ das Vorzeichen von $b^2$ umdreht.`,mg:'cexpr'}},
/* ---------- Teil 2 ---------- */
skalar(){const a=[R(-4,4),R(-4,4),R(-4,4)],b=[R(-4,4),R(-4,4),R(-4,4)];const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 return{q:`Berechne das Skalarprodukt $${vec(a)}\\cdot${vec(b)}$.`,f:[N('Ergebnis',s)],
  sol:`Komponentenweise multiplizieren und addieren: $${a.map((x,i)=>cl(i,par(x)+'\\cdot'+par(b[i]))).join('+')}=${a.map((x,i)=>cl(i,par(x*b[i]))).join('+')}=${cd(s)}$.`,
  alt:`Das Skalarprodukt misst, wie sehr zwei Pfeile in dieselbe Richtung zeigen: positiv = eher gleiche Richtung, 0 = senkrecht, negativ = eher entgegen. Gerechnet wird immer „oben mal oben plus Mitte mal Mitte plus unten mal unten“.`,mg:'cross'}},
vbet(){const P=pick([[1,2,2,3],[2,3,6,7],[1,4,8,9],[2,6,9,11],[4,4,7,9],[2,1,2,3]]);const v=shuf(P.slice(0,3)).map(x=>x*pick([1,-1]));
 return{q:`Berechne die Länge $|\\vec a|$ von $\\vec a=${vec(v)}$.`,f:[N('$|\\vec a|=$',P[3])],
  sol:`$|\\vec a|=\\sqrt{${v.map(x=>par(x)+'^2').join('+')}}=\\sqrt{${P[3]*P[3]}}=${P[3]}$.`,
  alt:`Pythagoras zweimal: erst die Diagonale am Boden aus x und y, dann mit der Höhe z die Raumdiagonale. Zusammen: Wurzel aus der Summe der Quadrate.`,mg:'triarea'}},
senk(){const a1=nz(-3,3),a2=nz(-3,3),b1=nz(-3,3),b2=nz(-3,3),b3=pick([1,-1]);const t=-(a1*b1+a2*b2)/b3;
 return{q:`Für welches $t$ stehen $\\vec a=${vec([a1,a2,'t'])}$ und $\\vec b=${vec([b1,b2,b3])}$ senkrecht aufeinander?`,f:[N('$t=$',t)],
  sol:`Senkrecht heißt Skalarprodukt 0: $${par(a1)}\\cdot${par(b1)}+${par(a2)}\\cdot${par(b2)}+t\\cdot${par(b3)}=0 \\Rightarrow ${a1*b1+a2*b2}${b3>0?'+':'-'}t=0\\Rightarrow t=${t}$.`,
  alt:`Das Skalarprodukt ist 0 genau dann, wenn die Pfeile einen rechten Winkel bilden (weil $\\cos 90°=0$). Also: Skalarprodukt mit $t$ hinschreiben, gleich 0 setzen, nach $t$ auflösen.`,mg:'lindep'}},
kreuz(){const a=[R(-3,3),R(-3,3),R(-3,3)],b=[R(-3,3),R(-3,3),R(-3,3)];const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 return{q:`Berechne $${vec(a)}\\times${vec(b)}$.`,f:[N('1. Komponente',c[0]),N('2. Komponente',c[1]),N('3. Komponente',c[2])],
  sol:`$\\vec a\\times\\vec b=${vec([`${par(a[1])}\\cdot${par(b[2])}-${par(a[2])}\\cdot${par(b[1])}`,`${par(a[2])}\\cdot${par(b[0])}-${par(a[0])}\\cdot${par(b[2])}`,`${par(a[0])}\\cdot${par(b[1])}-${par(a[1])}\\cdot${par(b[0])}`])}=${vec(c)}$.`,
  alt:`Merkhilfe: Für die 1. Komponente die 1. Zeile zuhalten und mit dem Rest „über Kreuz“ rechnen (unten-links mal ... minus ...); für die 2. Komponente geht es zyklisch weiter (3. und 1. Zeile), für die 3. Komponente 1. und 2. Zeile. Das Ergebnis steht senkrecht auf beiden Vektoren; Probe mit dem Skalarprodukt: $\\vec a\\cdot(\\vec a\\times\\vec b)=0$.`,mg:'cross'}},
spat(){let M;do M=[[R(-2,3),R(-2,2),R(-2,2)],[R(-2,2),R(-2,3),R(-2,2)],[R(-2,2),R(-2,2),R(-2,3)]];while(!det3(M));const d=det3(M);
 return{q:`Berechne das Spatprodukt $(\\vec a\\times\\vec b)\\cdot\\vec c$ für $\\vec a=${vec(M[0])}$, $\\vec b=${vec(M[1])}$, $\\vec c=${vec(M[2])}$.`,f:[N('Spatprodukt',d)],
  sol:`Das Spatprodukt ist die Determinante der drei Vektoren: $\\det${mat(M)}=${d}$ (Sarrus oder Kreuzprodukt ausrechnen, dann Skalarprodukt mit $\\vec c$).`,
  alt:`Der Betrag des Spatprodukts ist das Volumen des schiefen Quaders, den die drei Pfeile aufspannen. Erst $\\vec a\\times\\vec b$ (Grundfläche als Pfeil), dann mal $\\vec c$ (Höhe in diese Richtung).`,mg:'cross'}},
folge(){const a=nz(-5,5),b=R(-6,6),c=nz(1,5),d=R(1,7);const k=pick([2,2,1]);const mode=R(0,2);
 if(mode===2){return{q:`Bestimme $\\displaystyle\\lim_{n\\to\\infty}\\frac{${poly([a,b],'n')}}{${poly([c,0,d],'n')}}$.`,f:[N('Grenzwert',0)],
  sol:`Höchste Potenz im Nenner ($n^2$) ist größer als im Zähler ($n$). Durch $n^2$ teilen: Zähler $\\to0$, Nenner $\\to${c}$. Grenzwert $0$.`,alt:`Für große $n$ zählen nur die höchsten Potenzen: ungefähr $\\frac{${a}n}{${c}n^2}=\\frac{${a}}{${c}n}$, und das wird beliebig klein.`,mg:'ratlim'}}
 return{q:`Bestimme $\\displaystyle\\lim_{n\\to\\infty}\\frac{${k===2?poly([a,b,0],'n'):poly([a,b],'n')}}{${k===2?poly([c,0,d],'n'):poly([c,d],'n')}}$ (als Bruch, z. B. 3/2).`,f:[N('Grenzwert',a/c)],
  sol:`Gleiche höchste Potenz ($n^{${k}}$) oben und unten: Grenzwert = Verhältnis der Leitkoeffizienten $=${fr(a,c)}$. (Durch $n^{${k}}$ teilen, alle anderen Terme gehen gegen 0.)`,
  alt:`Setz gedanklich $n=1000$ ein: Die Terme mit der höchsten Potenz sind riesig, der Rest fällt kaum ins Gewicht. Übrig bleibt $\\frac{${a}n^{${k}}}{${c}n^{${k}}}=${fr(a,c)}$.`,mg:'ratlim'}},
stetig(){const a=nz(-4,4),c=nz(-3,3),x0=nz(-2,2);const b=c*x0*x0-a*x0;
 return{q:`Für welches $b$ ist $f(x)=\\begin{cases}${a}x+b, & x<${x0}\\\\ ${c===1?'':c===-1?'-':c}x^2, & x\\ge ${x0}\\end{cases}$ stetig?`,f:[N('$b=$',b)],
  sol:`An der Nahtstelle $x=${x0}$ müssen beide Teile denselben Wert haben: $${a}\\cdot${par(x0)}+b=${c}\\cdot${par(x0)}^2\\Rightarrow ${a*x0}+b=${c*x0*x0}\\Rightarrow b=${b}$.`,
  alt:`Stetig heißt anschaulich: Du kannst den Graphen zeichnen, ohne den Stift abzusetzen. Die Gerade muss also genau dort ankommen, wo die Parabel bei $x=${x0}$ startet (${c*x0*x0}).`,mg:'contint'}},
ableit(){const mode=R(0,2);const x0=R(-2,2);
 if(mode===0){const a=nz(-4,4),n=R(2,4),b=nz(-5,5),m=R(1,2);const v=a*n*x0**(n-1)+b*m*x0**(m-1);
  return{q:`$f(x)=${a}x^{${n}}${pm(b)}x${m>1?'^{'+m+'}':''}$. Berechne $f'(${x0})$.`,f:[N(`$f'(${x0})=$`,v)],
  sol:`Potenzregel $(x^n)'=n x^{n-1}$: $f'(x)=${a*n}x^{${n-1}}${pm(b*m)}${m>1?'x':''}$, also $f'(${x0})=${v}$.`,alt:`Bei jeder Potenz wandert der Exponent als Faktor nach vorn und wird oben um 1 kleiner. Konstante Faktoren bleiben einfach stehen.`,mg:'derivpt'}}
 if(mode===1){const a=nz(-3,3),b=R(-3,3),n=R(2,4);const v=n*a*(a*x0+b)**(n-1);
  return{q:`$f(x)=(${poly([a,b])})^{${n}}$. Berechne $f'(${x0})$ mit der Kettenregel.`,f:[N(`$f'(${x0})=$`,v)],
  sol:`Äußere Ableitung mal innere Ableitung: $f'(x)=${n}(${poly([a,b])})^{${n-1}}\\cdot ${par(a)}$. Bei $x=${x0}$: $${n}\\cdot${par(a*x0+b)}^{${n-1}}\\cdot${par(a)}=${v}$.`,alt:`Kettenregel wie bei Zahnrädern: Dreht sich das innere Rad ${a}-mal so schnell, multipliziert sich das mit der Übersetzung des äußeren. Innen: $(${poly([a,b])})'=${a}$.`,mg:'derivpt'}}
 const a=nz(-3,3),b=R(-3,3);const v=3*a*x0*x0+2*b*x0;// x^2 (a x + b)
 return{q:`$f(x)=x^2\\cdot(${poly([a,b])})$. Berechne $f'(${x0})$ mit der Produktregel.`,f:[N(`$f'(${x0})=$`,v)],
  sol:`$(uv)'=u'v+uv'$ mit $u=x^2$, $v=${poly([a,b])}$: $f'(x)=2x(${poly([a,b])})+x^2\\cdot${par(a)}$. Bei $x=${x0}$: $${2*x0}\\cdot${par(a*x0+b)}+${x0*x0}\\cdot${par(a)}=${v}$.`,alt:`Produktregel: „Erster abgeleitet mal zweiter, plus erster mal zweiter abgeleitet.“ Probe: ausmultiplizieren zu $${poly([a,b,0,0])}$ und normal ableiten gibt dasselbe.`,mg:'derivpt'}},
tang(){const p=R(-4,4),q=R(-5,5),x0=nz(-3,3);const m=2*x0+p,fx=x0*x0+p*x0+q,t=fx-m*x0;
 return{q:`Bestimme die Tangente $y=mx+t$ an $f(x)=${poly([1,p,q])}$ im Punkt $x_0=${x0}$.`,f:[N('Steigung $m$',m),N('Achsenabschnitt $t$',t)],
  sol:`$f'(x)=${poly([2,p])}$, also $m=f'(${x0})=${ca(m)}$. Punkt: $f(${x0})=${cb(fx)}$. Einsetzen in $y=mx+t$: $${cb(fx)}=${ca(m)}\\cdot${par(x0)}+t$, also $${cb(fx)}=${cc(m*x0)}+t$ und $t=${cb(fx)}-${cc(par(m*x0))}=${cd(t)}$.`,
  alt:`Die Tangente ist die Gerade, die den Graphen bei $x_0$ nur berührt und dort dieselbe Steigung hat. Du brauchst also zwei Dinge: die Steigung $f'(x_0)$ und einen Punkt $(x_0, f(x_0))$. Dann ist es eine ganz normale Geradengleichung.`,mg:'tangent'}},
extr(){const a=R(1,3),c=R(-5,5);
 return{q:`$f(x)=x^3-${3*a*a}x${pm(c)}$. An welchen Stellen liegen das lokale Maximum und das lokale Minimum?`,f:[N('$x$ des Maximums',-a),N('$x$ des Minimums',a)],
  sol:`$f'(x)=3x^2-${3*a*a}=0\\Rightarrow x^2=${a*a}\\Rightarrow x=\\pm${a}$. $f''(x)=6x$: $f''(-${a})<0$ ist ein Maximum, $f''(${a})>0$ ist ein Minimum.`,
  alt:`Am Gipfel und im Tal ist der Graph kurz waagrecht, die Steigung $f'$ also 0. Ob Gipfel oder Tal, verrät die Krümmung $f''$: negativ heißt „Kappe“ (Maximum), positiv heißt „Schale“ (Minimum).`,mg:'cubic'}},
wende(){const p=3*nz(-2,2),q=R(-5,5),r=R(-5,5);const xw=-p/3;
 return{q:`Wo liegt der Wendepunkt von $f(x)=${poly([1,p,q,r])}$? Gib die $x$-Stelle an.`,f:[N('$x_W=$',xw)],
  sol:`$f''(x)=6x${pm(2*p)}=0\\Rightarrow x=${xw}$. (Bei einer kubischen Funktion wechselt $f''$ dort immer das Vorzeichen.)`,
  alt:`Am Wendepunkt kippt die Kurve von einer Links- in eine Rechtskurve, wie beim Autofahren, wenn du das Lenkrad durch die Mitte drehst. Dort ist die Krümmung $f''$ gleich 0.`,mg:'cubic'}},
taylor(){const k=nz(-3,3);const t=pick(['exp','cos']);
 if(t==='exp')return{q:`Das Taylorpolynom 2. Grades von $f(x)=e^{${k}x}$ um $x_0=0$ ist $T_2(x)=1+a_1x+a_2x^2$. Bestimme $a_1$ und $a_2$.`,f:[N('$a_1$',k),N('$a_2$',k*k/2)],
  sol:`$a_n=\\frac{f^{(n)}(0)}{n!}$. $f'(x)=${k}e^{${k}x}$, $f''(x)=${k*k}e^{${k}x}$. Also $a_1=${k}$, $a_2=\\frac{${k*k}}{2}=${fr(k*k,2)}$.`,
  alt:`Einfacher Trick: In $e^u=1+u+\\frac{u^2}{2}+\\dots$ setzt du $u=${k}x$ ein: $1+${par(k)}x+\\frac{${k*k}x^2}{2}$. Taylor ist die beste Parabel, die sich bei 0 an die Kurve schmiegt.`,mg:'taylorpoly'};
 const kk=Math.abs(k);return{q:`Das Taylorpolynom 2. Grades von $f(x)=\\cos(${kk}x)$ um $x_0=0$ ist $T_2(x)=a_0+a_1x+a_2x^2$. Bestimme $a_0$, $a_1$ und $a_2$.`,f:[N('$a_0$',1),N('$a_1$',0),N('$a_2$',-kk*kk/2)],
  sol:`$f(0)=1$, $f'(x)=-${kk}\\sin(${kk}x)$ also $f'(0)=0$, $f''(x)=-${kk*kk}\\cos(${kk}x)$ also $f''(0)=-${kk*kk}$. $a_2=\\frac{-${kk*kk}}{2}=${fr(-kk*kk,2)}$.`,
  alt:`$\\cos u\\approx1-\\frac{u^2}{2}$, mit $u=${kk}x$: $1-\\frac{${kk*kk}x^2}{2}$. Der Kosinus ist gerade, darum gibt es keinen $x$-Term.`,mg:'taylorpoly'}},
/* ---------- Teil 3 ---------- */
stamm(){const n=R(1,5),a=(n+1)*nz(-3,3)*pick([1,1,2]);const c=a/(n+1);
 return{q:`Eine Stammfunktion von $f(x)=${a}x^{${n}}$ ist $F(x)=c\\,x^{k}$. Bestimme $c$ und $k$.`,f:[N('$c$',c),N('$k$',n+1)],
  sol:`Exponent um 1 erhöhen und durch den neuen Exponenten teilen: $\\int ${a}x^{${n}}dx=\\frac{${a}}{${n+1}}x^{${n+1}}=${fr(a,n+1)}x^{${n+1}}$ (plus Konstante).`,
  alt:`Integrieren ist Rückwärts-Ableiten. Probe: $(${fr(a,n+1)}x^{${n+1}})'=${fr(a,n+1)}\\cdot${n+1}x^{${n}}=${a}x^{${n}}$ stimmt.`,mg:'antider'}},
bestint(){const p=nz(-3,3)*2,q=R(-4,4),a=R(-2,1),b=a+R(1,3);const F=x=>p/2*x*x+q*x;const v=F(b)-F(a);
 return{q:`Berechne $\\displaystyle\\int_{${a}}^{${b}} (${poly([p,q])})\\,dx$.`,f:[N('Wert',v)],
  sol:`Stammfunktion $F(x)=${poly([p/2,q,0])}$. $F(${b})=${ca(F(b))}$, $F(${a})=${cb(F(a))}$, oben minus unten: $${ca(F(b))}-${cb(par(F(a)))}=${cc(v)}$.`,
  alt:`Hauptsatz: Statt Flächen zu zerlegen, nimmst du eine Stammfunktion und bildest „oben minus unten“. Anschaulich ist das die Fläche unter der Geraden (Teile unter der x-Achse zählen negativ).`,mg:'defint'}},
subst(){const b=pick([1,1,2]),n=R(1,3);const v=((b*b+1)**(n+1)-1)/(n+1);
 return{q:`Berechne mit Substitution $\\displaystyle\\int_0^{${b}} 2x\\,(x^2+1)^{${n}}\\,dx$ (als Bruch, z. B. 15/4).`,f:[N('Wert',v)],
  sol:`$u=x^2+1$, $du=2x\\,dx$, Grenzen: $u(0)=1$, $u(${b})=${b*b+1}$. $\\int_1^{${b*b+1}}u^{${n}}du=\\left[\\frac{u^{${n+1}}}{${n+1}}\\right]_1^{${b*b+1}}=\\frac{${(b*b+1)**(n+1)}-1}{${n+1}}=${fr((b*b+1)**(n+1)-1,n+1)}$.`,
  alt:`Substitution ist die Kettenregel rückwärts. Erkennungszeichen: Die Ableitung der inneren Funktion ($2x$ für $x^2+1$) steht schon als Faktor daneben. Dann ersetzt du das Innere durch $u$ und es bleibt ein einfaches Potenzintegral.`,mg:'defint'}},
partiell(){const a=pick([1,2,3,-1,-2]);
 return{q:`Partielle Integration: $\\displaystyle\\int x\\,e^{${a}x}dx = e^{${a}x}\\,(p\\,x+q)+C$. Bestimme $p$ und $q$.`,f:[N('$p$',1/a),N('$q$',-1/(a*a))],
  sol:`$u=x$, $v'=e^{${a}x}$, also $u'=1$, $v=${fr(1,a)}e^{${a}x}$. $\\int=x\\cdot${fr(1,a)}e^{${a}x}-\\int ${fr(1,a)}e^{${a}x}dx=e^{${a}x}\\left(${fr(1,a)}x${a*a===1?'-1':'-'+fr(1,a*a)}\\right)$. Also $p=${fr(1,a)}$, $q=${fr(-1,a*a)}$.`,
  alt:`Partielle Integration ist die Produktregel rückwärts: Den Faktor, der beim Ableiten einfacher wird ($x\\to1$), nimmst du als $u$. Probe durch Ableiten: $\\left(e^{${a}x}(px+q)\\right)'=e^{${a}x}(${a}px+${a}q+p)$ muss $x\\,e^{${a}x}$ sein, also ${a}p=1$ und ${a}q+p=0$.`,mg:'antider'}},
pbz(){let a,b;do{a=R(-4,4);b=R(-4,4)}while(a===b);const A=nz(-4,4),B=nz(-4,4);const n1=A+B,n0=-(A*b+B*a);
 return{q:`Zerlege $\\dfrac{${poly([n1,n0])}}{(${xm(a)})(${xm(b)})}=\\dfrac{A}{${xm(a)}}+\\dfrac{B}{${xm(b)}}$.`,f:[N('$A$',A),N('$B$',B)],
  sol:`Zuhaltemethode: Für $A$ setzt du $x=${a}$ in den Rest ein: $A=\\frac{${n1}\\cdot${par(a)}${pm(n0)}}{${a}${pm(-b)}}=${A}$. Für $B$ $x=${b}$: $B=\\frac{${n1}\\cdot${par(b)}${pm(n0)}}{${b}${pm(-a)}}=${B}$.`,
  alt:`Rückwärts gedacht: Bringst du $\\frac{A}{${xm(a)}}+\\frac{B}{${xm(b)}}$ auf einen Nenner, steht oben $A(${xm(b)})+B(${xm(a)})$. Setzt du $x=${a}$ ein, verschwindet der $B$-Teil und du kannst $A$ direkt ablesen, genauso umgekehrt.`,mg:'pbz'}},
/* ---------- Teil 4 ---------- */
madd(){const A=[[R(-3,3),R(-3,3)],[R(-3,3),R(-3,3)]],B=[[R(-3,3),R(-3,3)],[R(-3,3),R(-3,3)]];const k=pick([2,3,-1,-2]);const tr=Math.random()<.5;const Bt=tr?[[B[0][0],B[1][0]],[B[0][1],B[1][1]]]:B;const C=A.map((r,i)=>r.map((x,j)=>x+k*Bt[i][j]));
 return{q:`$A=${mat(A)}$, $B=${mat(B)}$. Berechne $C=A${k<0?'-':'+'}${Math.abs(k)===1?'':Math.abs(k)}B${tr?'^T':''}$.`,f:[N('$c_{11}$',C[0][0]),N('$c_{12}$',C[0][1]),N('$c_{21}$',C[1][0]),N('$c_{22}$',C[1][1])],
  sol:`${tr?`Erst transponieren (Zeilen werden Spalten): $B^T=${mat(Bt)}$. `:''}Dann eintragsweise: $c_{ij}=a_{ij}${pm(k).replace(' ','')}\\cdot b${tr?'^T':''}_{ij}$, also $C=${mat(C)}$.`,
  alt:`Addition und Vielfache gehen bei Matrizen Platz für Platz, wie zwei Tabellen, die man Feld für Feld zusammenzählt. ${tr?'$B^T$ ist $B$ an der Hauptdiagonale gespiegelt.':''}`,mg:'inv2'}},
mmul(){const A=[[R(-3,3),R(-3,3)],[R(-3,3),R(-3,3)]],B=[[R(-3,3),R(-3,3)],[R(-3,3),R(-3,3)]];const C=[[0,0],[0,0]];for(let i=0;i<2;i++)for(let j=0;j<2;j++)C[i][j]=A[i][0]*B[0][j]+A[i][1]*B[1][j];
 return{q:`Berechne $${mat(A)}\\cdot${mat(B)}$.`,f:[N('$c_{11}$',C[0][0]),N('$c_{12}$',C[0][1]),N('$c_{21}$',C[1][0]),N('$c_{22}$',C[1][1])],
  sol:`„Zeile mal Spalte“: $c_{11}=${ca(par(A[0][0])+'\\cdot'+par(B[0][0]))}+${cb(par(A[0][1])+'\\cdot'+par(B[1][0]))}=${ca(par(A[0][0]*B[0][0]))}+${cb(par(A[0][1]*B[1][0]))}=${cc(C[0][0])}$, $c_{12}=${ca(par(A[0][0])+'\\cdot'+par(B[0][1]))}+${cb(par(A[0][1])+'\\cdot'+par(B[1][1]))}=${ca(par(A[0][0]*B[0][1]))}+${cb(par(A[0][1]*B[1][1]))}=${cc(C[0][1])}$, $c_{21}=${C[1][0]}$, $c_{22}=${C[1][1]}$. Ergebnis $${mat(C)}$.`,
  alt:`Für den Eintrag in Zeile $i$, Spalte $j$ legst du die $i$-te Zeile der linken Matrix quer auf die $j$-te Spalte der rechten und rechnest ein Skalarprodukt. Mit den Fingern: links waagrecht fahren, rechts senkrecht.`,mg:'inv2'}},
det(){let M;do M=[[R(-3,3),R(-3,3),R(-3,3)],[R(-3,3),R(-3,3),R(-3,3)],[R(-3,3),R(-3,3),R(-3,3)]];while(Math.abs(det3(M))>40);const d=det3(M);
 return{q:`Berechne $\\det${mat(M)}$.`,f:[N('Determinante',d)],
  sol:`Sarrus: Hauptdiagonalen (plus) minus Nebendiagonalen. Plus-Teil: $${ca(M[0][0]*M[1][1]*M[2][2])}+${ca(par(M[0][1]*M[1][2]*M[2][0]))}+${ca(par(M[0][2]*M[1][0]*M[2][1]))}=${ca(M[0][0]*M[1][1]*M[2][2]+M[0][1]*M[1][2]*M[2][0]+M[0][2]*M[1][0]*M[2][1])}$. Minus-Teil: $${cb(par(M[0][2]*M[1][1]*M[2][0]))}+${cb(par(M[0][0]*M[1][2]*M[2][1]))}+${cb(par(M[0][1]*M[1][0]*M[2][2]))}=${cb(M[0][2]*M[1][1]*M[2][0]+M[0][0]*M[1][2]*M[2][1]+M[0][1]*M[1][0]*M[2][2])}$. Zusammen: $${ca(M[0][0]*M[1][1]*M[2][2]+M[0][1]*M[1][2]*M[2][0]+M[0][2]*M[1][0]*M[2][1])}-${cb(par(M[0][2]*M[1][1]*M[2][0]+M[0][0]*M[1][2]*M[2][1]+M[0][1]*M[1][0]*M[2][2]))}=${cc(d)}$.`,
  alt:`Schreib die ersten beiden Spalten rechts noch einmal daneben. Dann drei Diagonalen von links oben nach rechts unten (plus) und drei von rechts oben nach links unten (minus). Anschaulich ist die Determinante der Volumen-Faktor der Abbildung.`,mg:'det4'}},
inv(){let M;do M=[[R(-3,3),R(-3,3)],[R(-3,3),R(-3,3)]];while(Math.abs(det2(M))!==1);const d=det2(M);const I=[[M[1][1]/d,-M[0][1]/d],[-M[1][0]/d,M[0][0]/d]];
 return{q:`Berechne die Inverse von $A=${mat(M)}$.`,f:[N('Eintrag oben links',I[0][0]),N('oben rechts',I[0][1]),N('unten links',I[1][0]),N('unten rechts',I[1][1])],
  sol:`$\\det A=${M[0][0]}\\cdot${par(M[1][1])}-${par(M[0][1])}\\cdot${par(M[1][0])}=${d}$. Formel: Diagonale tauschen, Nebendiagonale mit Minus, durch $\\det$ teilen: $A^{-1}=\\frac1{${d}}${mat([[M[1][1],-M[0][1]],[-M[1][0],M[0][0]]])}=${mat(I)}$.`,
  alt:`Probe zeigt, ob es stimmt: $A\\cdot A^{-1}$ muss die Einheitsmatrix geben. Die Inverse macht die Abbildung rückgängig, so wie Teilen das Malnehmen.`,mg:'inv2'}},
rang(){const r=R(1,3);const u=[nz(-2,2),R(-2,2),R(-2,2)],v=[R(-2,2),nz(-2,2),R(-2,2)];let M;
 if(r===1){const k=[1,nz(-2,2),nz(-2,2)];M=k.map(x=>u.map(y=>x*y))}
 else if(r===2){const a=nz(-2,2),b=nz(-2,2);M=[u,v,u.map((x,i)=>a*x+b*v[i])];if(det3(M)!==0||(u[0]*v[1]-u[1]*v[0]===0&&u[0]*v[2]-u[2]*v[0]===0&&u[1]*v[2]-u[2]*v[1]===0))return G.rang()}
 else{do M=[[R(-2,2),R(-2,2),R(-2,2)],[R(-2,2),R(-2,2),R(-2,2)],[R(-2,2),R(-2,2),R(-2,2)]];while(!det3(M))}
 M=shuf(M);
 return{q:`Welchen Rang hat $${mat(M)}$?`,f:[N('Rang',r)],
  sol:r===1?'Alle Zeilen sind Vielfache derselben Zeile; nach Gauß bleibt eine Zeile ungleich 0: Rang 1.':r===2?'Eine Zeile ist eine Kombination der anderen beiden ($\\det=0$), die anderen beiden sind nicht parallel: Rang 2.':`$\\det=${det3(M)}\\ne0$, also sind alle drei Zeilen unabhängig: Rang 3.`,
  alt:'Der Rang zählt, wie viele Zeilen wirklich „neue Information“ bringen. Mit Gauß machst du unten Nullen; die Zeilen, die dann nicht komplett 0 sind, zählst du. Schneller Test für 3×3: Determinante ≠ 0 heißt Rang 3.',mg:'rank'}},
gauss(){let M;do M=[[R(-2,3),R(-2,2),R(-2,2)],[R(-2,2),R(-2,3),R(-2,2)],[R(-2,2),R(-2,2),R(-2,3)]];while(Math.abs(det3(M))<1);const s=[R(-3,3),R(-3,3),R(-3,3)];const b=M.map(r=>r[0]*s[0]+r[1]*s[1]+r[2]*s[2]);
 const eq=r=>{let t='';['x','y','z'].forEach((v,i)=>{const c=r[i];if(!c)return;t+=(c<0?(t?' - ':'-'):(t?' + ':''))+(Math.abs(c)===1?'':Math.abs(c))+v});return t||'0'};
 return{q:`Löse das LGS: $\\begin{aligned}${M.map((r,i)=>eq(r)+'&='+b[i]).join('\\\\')}\\end{aligned}$`,f:[N('$x$',s[0]),N('$y$',s[1]),N('$z$',s[2])],
  sol:`Gauß: Mit der ersten Gleichung $x$ aus den anderen beiden eliminieren, dann mit der neuen zweiten $y$ aus der dritten. Rückwärts einsetzen ergibt $x=${s[0]}$, $y=${s[1]}$, $z=${s[2]}$. Probe in Gleichung 1: $${M[0][0]*s[0]+M[0][1]*s[1]+M[0][2]*s[2]}=${b[0]}$ ✓.`,
  alt:'Gauß ist Aufräumen von oben nach unten: Jede Zeile darf man mit einer Zahl malnehmen und zu einer anderen addieren, ohne die Lösung zu ändern. Ziel ist eine Treppe (Dreiecksform); dann löst du die letzte Zeile und setzt nach oben ein. Tipp: Die Probe in allen drei Gleichungen deckt Rechenfehler sofort auf.',mg:'lgsparam'}},
anzahl(){const t=R(0,2);const a=nz(-3,3),b=nz(-3,3),k=nz(-2,2)*(Math.random()<.5?1:-1)||2;let M,r;
 if(t===0){do M=[[a,b],[R(-3,3),R(-3,3)]];while(!det2(M));r=[R(-3,3),R(-3,3)];r=M.map(z=>z[0]*r[0]+z[1]*r[1])}
 else{M=[[a,b],[k*a,k*b]];const c=R(-5,5);r=t===2?[c,k*c]:[c,k*c+nz(-3,3)]}
 const eq=(z,c)=>`${z[0]===1?'':z[0]===-1?'-':z[0]}x${z[1]<0?' - ':' + '}${Math.abs(z[1])===1?'':Math.abs(z[1])}y&=${c}`;
 return{q:`Wie viele Lösungen hat $\\begin{aligned}${eq(M[0],r[0])}\\\\${eq(M[1],r[1])}\\end{aligned}$?`,f:[{l:'Anzahl',t:'mc',o:['genau eine','keine','unendlich viele'],a:t}],
  sol:t===0?`$\\det=${det2(M)}\\ne0$: Die Geraden schneiden sich in genau einem Punkt.`:t===1?`Die zweite Zeile links ist das ${k}-Fache der ersten, rechts aber nicht (${k}·${r[0]}=${k*r[0]}≠${r[1]}): Widerspruch, **keine** Lösung (parallele Geraden).`:`Die zweite Gleichung ist komplett das ${k}-Fache der ersten: dieselbe Gerade, **unendlich viele** Lösungen.`,
  alt:'Jede Gleichung mit zwei Unbekannten ist eine Gerade. Zwei Geraden schneiden sich in einem Punkt, sind parallel (keine Lösung) oder liegen aufeinander (unendlich viele). Rechnerisch: Rang der Koeffizientenmatrix mit dem Rang der erweiterten Matrix vergleichen.',mg:'lgsparam'}},
param(){const a=nz(-3,3),b=nz(-3,3);const t=a*b;
 return{q:`Für welchen Wert von $t$ ist das LGS mit Koeffizientenmatrix $${mat([[1,a],[b,'t']])}$ **nicht** eindeutig lösbar?`,f:[N('$t=$',t)],
  sol:`Eindeutig lösbar genau dann, wenn $\\det\\ne0$. $\\det=1\\cdot t-${par(a)}\\cdot${par(b)}=t${pm(-a*b)}=0\\Rightarrow t=${t}$.`,
  alt:`Bei $t=${t}$ ist die zweite Zeile genau das ${b}-Fache der ersten. Die beiden Gleichungen sagen dann (links) dasselbe, und es gibt je nach rechter Seite keine oder unendlich viele Lösungen.`,mg:'lgsparam'}},
cramer(){let M;do M=[[nz(-3,3),R(-3,3)],[R(-3,3),nz(-3,3)]];while(!det2(M));const s=[R(-3,3),R(-3,3)];const b=M.map(r=>r[0]*s[0]+r[1]*s[1]);const D=det2(M);
 const Dx=det2([[b[0],M[0][1]],[b[1],M[1][1]]]),Dy=det2([[M[0][0],b[0]],[M[1][0],b[1]]]);
 const eq=(z,c)=>`${z[0]===1?'':z[0]===-1?'-':z[0]}x${z[1]<0?' - ':' + '}${Math.abs(z[1])===1?'':Math.abs(z[1])}y&=${c}`;
 return{q:`Löse mit der Cramer'schen Regel: $\\begin{aligned}${eq(M[0],b[0])}\\\\${eq(M[1],b[1])}\\end{aligned}$`,f:[N('$x$',s[0]),N('$y$',s[1])],
  sol:`$D=\\det${mat(M)}=${D}$. Für $x$ die erste Spalte durch die rechte Seite ersetzen: $D_x=${Dx}$, für $y$ die zweite: $D_y=${Dy}$. $x=\\frac{${Dx}}{${D}}=${s[0]}$, $y=\\frac{${Dy}}{${D}}=${s[1]}$.`,
  alt:'Cramer: Jede Unbekannte ist ein Bruch aus zwei Determinanten. Unten steht immer $\\det A$, oben dieselbe Matrix, nur dass die Spalte der gesuchten Unbekannten durch die rechte Seite ersetzt wird.',mg:'lgsparam'}}
};
/* Lernplan-Thema -> [Generatoren, Lernpfad-Abschnitte für die Verständnisfrage] */
const TOP={
 'Mengen, Zahlbereiche, Potenz- und Logarithmenregeln':[['mengen','mengenB','potenz','log'],'T1',['a-mengen','a-zahlenmengen','c-logarithmus','c-wurzel-allgemeine-potenzen']],
 'Gleichungen, Ungleichungen, Beträge, Summenzeichen':[['betrag','ungl','summe'],'T1',['a-betrag','a-intervalle','a-summe-produkt']],
 'Funktionen: Definitions-/Wertebereich, Monotonie, Beschränktheit':[['defb','wertb','mono','sym'],'T1',['b-funktionsbegriff','b-definitionsbereich','b-monotonie','b-extrema','b-symmetrie']],
 'Elementare Funktionen und ihre Graphen':[['expgl','lngl','trig'],'T1',['c-potenzfunktionen','c-exponentialfunktionen','c-logarithmus','c-exp-log-gleichungen','d-trigonometrische-funktionen','d-periodisch-bogenmass']],
 'Polynome: Horner-Schema, Nullstellen, Linearfaktoren':[['horner','nullst'],'T1',['c-polynome','c-polynomdivision','c-horner-schema','c-zerlegungssatz','c-nullstellen-linearfaktoren']],
 'Komplexe Zahlen: Rechnen, Polarform, Wurzelziehen':[['cmul','cbet','cquad'],'T1',['a-komplex','e-euler-exponentialform','e-rechnen-polarform','e-komplexe-wurzeln']],
 'Vektoren: Betrag, Skalarprodukt, Winkel':[['skalar','vbet','senk'],'T2',['t1','t2']],
 'Kreuz- und Spatprodukt':[['kreuz','spat'],'T2',['t3','t4']],
 'Folgen, Grenzwerte und Stetigkeit':[['folge','stetig'],'T2',['t5','t6']],
 'Ableitungsregeln (Produkt, Quotient, Kette)':[['ableit'],'T2',['t7','t8','t9']],
 'Tangenten und Kurvendiskussion':[['tang','extr','wende'],'T2',['t7','t13','t14']],
 'Extremwerte, Wendepunkte, Anwendungsaufgaben':[['extr','wende'],'T2',['t10','t13','t14','t15']],
 'Taylor-Polynome':[['taylor'],'T2',['t11','t12']],
 'Stammfunktionen und Grundintegrale':[['stamm'],'T3',['integral','flaeche']],
 'Bestimmtes Integral und Flächen':[['bestint'],'T3',['flaeche','hauptsatz']],
 'Substitution':[['subst'],'T3',['substitution']],
 'Partielle Integration':[['partiell'],'T3',['partiell']],
 'Partialbruchzerlegung':[['pbz'],'T3',['pbz']],
 'Integral-Mix im Klausurtrainer':[['stamm','bestint','subst','partiell','pbz'],'T3',['flaeche','integral','hauptsatz','partiell','substitution','pbz']],
 'Matrizen: Rechenregeln, Transponierte':[['madd'],'T4',['grundlagen','spezial']],
 'Matrixmultiplikation':[['mmul'],'T4',['rechnen']],
 'Determinanten':[['det'],'T4',['det']],
 'Inverse Matrix':[['inv'],'T4',['inverse']],
 'Rang einer Matrix':[['rang'],'T4',['rang']],
 'LGS: Gauß-Verfahren':[['gauss'],'T4',['gauss','lgs']],
 'LGS homogen/inhomogen, Lösbarkeit':[['anzahl','gauss'],'T4',['lgs','gauss']],
 'LGS mit Parameter':[['param','anzahl'],'T4',['lgs','rang']],
 "Cramer'sche Regel, kurz Vektorraum/Basis":[['cramer'],'T4',['cramer']],
 '_warmup':[['mengen','mengenB','potenz','betrag'],'T1',['a-mengen','a-zahlenmengen','a-betrag']]
};
function make(k){for(let i=0;i<20;i++){try{const o=G[k]();if(o&&o.f&&o.f.length){o.g=k;return o}}catch(e){}}return null}
return{G,TOP,make};
})();
