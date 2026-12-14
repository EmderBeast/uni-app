/* Mathe-1-Aufgabengeneratoren (aus trainer.html kopiert, ohne Oberfläche). Bei Änderungen am Trainer neu erzeugen. */
window.MGEN=(function(){
/* ===== Mathe-1-Klausurtrainer: Kern (Generatoren, Parser, Bewertung) ===== */
const LINKS={T1:'https://claude.ai/artifact/DEkjoJza5P8kf74ETttTcY',T2:'https://claude.ai/artifact/BhmQjuQbA2GXyfJespUzTs',T3:'https://claude.ai/artifact/TmDC5VpVAJ21wiv6dtBYeg',T4:'https://claude.ai/artifact/KW168haZVVD9xMMfFsC3FK'};
const TOPICS={
 fkt:{name:'Funktionen & Polynome',page:'T1',lab:'Teil 1: Grundlagen und Funktionen'},
 kz:{name:'Komplexe Zahlen',page:'T1',lab:'Teil 1: Grundlagen und Funktionen'},
 gw:{name:'Grenzwerte & Stetigkeit',page:'T2',lab:'Teil 2: Vektoren, Grenzwerte, Ableitung'},
 abl:{name:'Ableitung & Taylor',page:'T2',lab:'Teil 2: Vektoren, Grenzwerte, Ableitung'},
 int:{name:'Integral & Partialbrüche',page:'T3',lab:'Teil 3: Integralrechnung'},
 vek:{name:'Vektoren',page:'T2',lab:'Teil 2: Vektoren, Grenzwerte, Ableitung'},
 la:{name:'Matrizen, LGS & Vektorräume',page:'T4',lab:'Teil 4: Matrizen und LGS'}
};
const EXAM_MIX={la:6,abl:7,fkt:6,gw:4,int:3,vek:2,kz:2};

/* --- Zufall & Zahlen --- */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const nz=(a,b)=>{let x;do x=R(a,b);while(x===0);return x};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
const fact=n=>n<2?1:n*fact(n-1);
class Q{constructor(n,d=1){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;this.n=n/g;this.d=d/g}
 static of(x){return x instanceof Q?x:new Q(x,1)}
 add(o){o=Q.of(o);return new Q(this.n*o.d+o.n*this.d,this.d*o.d)}
 sub(o){return this.add(Q.of(o).neg())}
 mul(o){o=Q.of(o);return new Q(this.n*o.n,this.d*o.d)}
 div(o){o=Q.of(o);return new Q(this.n*o.d,this.d*o.n)}
 neg(){return new Q(-this.n,this.d)} abs(){return new Q(Math.abs(this.n),this.d)}
 val(){return this.n/this.d} isInt(){return this.d===1}
 tex(){return this.d===1?String(this.n):(this.n<0?'-':'')+`\\frac{${Math.abs(this.n)}}{${this.d}}`}
 txt(){return this.d===1?String(this.n):`${this.n}/${this.d}`}}
const T=x=>Q.of(x).tex();
/* Term (x - a) */
const xm=(a,v='x')=>{a=Q.of(a);return a.n===0?v:a.n>0?`${v} - ${a.tex()}`:`${v} + ${a.neg().tex()}`};
const pc=b=>{b=Q.of(b);return b.n===0?'':b.n>0?` + ${b.tex()}`:` - ${b.neg().tex()}`};
/* Polynom aus Koeffizienten (höchster Grad zuerst) */
function poly(cs,v='x'){const g=cs.length-1;let o='';cs.forEach((c,i)=>{c=Q.of(c);if(c.n===0)return;const p=g-i,neg=c.n<0,a=neg?c.neg():c;
 const co=(a.n===1&&a.d===1&&p>0)?'':a.tex();const vp=p===0?'':p===1?v:`${v}^{${p}}`;o+=(o?(neg?' - ':' + '):(neg?'-':''))+co+vp});return o||'0'}
const pev=(cs,x)=>cs.reduce((s,c)=>s*x+Q.of(c).val(),0);
function pder(cs){const g=cs.length-1;return cs.slice(0,-1).map((c,i)=>Q.of(c).mul(g-i))}
function horner(cs,x0){cs=cs.map(Q.of);const rows=[],res=[];let cur=cs.slice();
 while(cur.length){const out=[cur[0]];for(let i=1;i<cur.length;i++)out.push(cur[i].add(out[i-1].mul(x0)));rows.push({inp:cur.slice(),out});res.push(out[out.length-1]);cur=out.slice(0,-1)}
 return{rows,coef:res}} // coef[k] = Koeffizient von (x-x0)^k
const mat=(M,br='pmatrix')=>`\\begin{${br}}${M.map(r=>r.map(T).join('&')).join('\\\\')}\\end{${br}}`;
const vec=v=>`\\begin{pmatrix}${v.map(T).join('\\\\')}\\end{pmatrix}`;
function det(M){const n=M.length;if(n===1)return M[0][0];if(n===2)return M[0][0]*M[1][1]-M[0][1]*M[1][0];let s=0;for(let j=0;j<n;j++){if(!M[0][j])continue;s+=(j%2?-1:1)*M[0][j]*det(minor(M,0,j))}return s}
const minor=(M,i,j)=>M.filter((_,r)=>r!==i).map(r=>r.filter((_,c)=>c!==j));
function rank(M){const A=M.map(r=>r.map(Q.of));let rk=0;const m=A.length,n=A[0].length;
 for(let c=0;c<n&&rk<m;c++){let p=-1;for(let r=rk;r<m;r++)if(A[r][c].n!==0){p=r;break}if(p<0)continue;[A[rk],A[p]]=[A[p],A[rk]];
  for(let r=0;r<m;r++)if(r!==rk&&A[r][c].n!==0){const f=A[r][c].div(A[rk][c]);A[r]=A[r].map((x,k)=>x.sub(f.mul(A[rk][k])))}rk++}
 return{rk,E:A}}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
/* komplexe Zahlen (ganzzahlig / rational) */
const C=(re,im)=>({re:Q.of(re),im:Q.of(im)});
const cmul=(a,b)=>C(a.re.mul(b.re).sub(a.im.mul(b.im)),a.re.mul(b.im).add(a.im.mul(b.re)));
const cadd=(a,b)=>C(a.re.add(b.re),a.im.add(b.im));
const csub=(a,b)=>C(a.re.sub(b.re),a.im.sub(b.im));
const cdiv=(a,b)=>{const n=b.re.mul(b.re).add(b.im.mul(b.im));const p=cmul(a,C(b.re,b.im.neg()));return C(p.re.div(n),p.im.div(n))};
function ctex(z){const a=z.re,b=z.im;if(b.n===0)return a.tex();const bi=(b.abs().n===1&&b.d===1)?'i':b.abs().tex()+'i';
 if(a.n===0)return(b.n<0?'-':'')+bi;return `${a.tex()} ${b.n<0?'-':'+'} ${bi}`}
const cpar=z=>(z.re.n!==0&&z.im.n!==0)?`(${ctex(z)})`:z.im.n!==0&&z.re.n===0&&z.im.n<0?`(${ctex(z)})`:ctex(z);

/* ===== Eingabe-Parser: 3/4, -1,5, sqrt(2), 1/2sqrt(6), pi, e^2, ln(3), inf ===== */
function parseNum(s){s=String(s).trim().toLowerCase().replace(/\s+/g,'').replace(/,/g,'.').replace(/−/g,'-').replace(/·|×/g,'*').replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/∞|unendlich/g,'inf');
 if(!s)return NaN;const tk=s.match(/\d*\.?\d+|[a-z]+|[-+*/^()]/g);if(!tk||tk.join('')!==s)return NaN;let i=0;
 const F={sqrt:Math.sqrt,wurzel:Math.sqrt,ln:Math.log,log:Math.log,exp:Math.exp,sin:Math.sin,cos:Math.cos,tan:Math.tan,abs:Math.abs};
 const K={pi:Math.PI,e:Math.E,inf:Infinity};
 const peek=()=>tk[i];const startAtom=t=>t!==undefined&&(/^[\d.]/.test(t)||/^[a-z]/.test(t)||t==='(');
 function expr(){let v=term();while(peek()==='+'||peek()==='-'){const o=tk[i++];const w=term();v=o==='+'?v+w:v-w}return v}
 function term(){let v=unary();for(;;){if(peek()==='*'||peek()==='/'){const o=tk[i++];const w=unary();v=o==='*'?v*w:v/w}else if(startAtom(peek()))v*=unary();else break}return v}
 function unary(){if(peek()==='-'){i++;return -unary()}if(peek()==='+'){i++;return unary()}return power()}
 function power(){const b=atom();if(peek()==='^'){i++;const ex=unary();return Math.pow(b,ex)}return b}
 function atom(){const t=tk[i++];if(t===undefined)throw 0;if(/^[\d.]/.test(t))return parseFloat(t);
  if(t==='('){const v=expr();if(tk[i++]!==')')throw 0;return v}
  if(t in F){return F[t](power())}if(t in K)return K[t];throw 0}
 try{const v=expr();if(i!==tk.length)return NaN;return v}catch(e){return NaN}}
function numOK(inp,ans){const v=parseNum(inp);if(Number.isNaN(v))return false;if(!isFinite(ans))return v===ans;return Math.abs(v-ans)<=1e-6*Math.max(1,Math.abs(ans))}
/* Feld bewerten; liefert Anzahl richtiger Teile und Gesamtteile */
function grade(q,ans){let ok=0,tot=0;const marks=q.fields.map((f,i)=>{const a=ans[i];
 if(f.k==='yn'){const r=f.rows.map((row,j)=>a&&a[j]===(row.ans?'ja':'nein'));tot+=r.length;ok+=r.filter(Boolean).length;return r}
 tot++;let good=false;
 if(f.k==='num')good=a!=null&&numOK(a,f.ans);
 else if(f.k==='sel'||f.k==='tile')good=a!=null&&String(a)===String(f.ans);
 else if(f.k==='mc'){const sel=new Set(a||[]);good=f.opts.every((o,j)=>!!o.ok===sel.has(j))}
 if(good)ok++;return good});
 return{ok,tot,score:tot?ok/tot:0,marks}}

/* ================== Generatoren ================== */
const G={};
const num=(ans,tex)=>({k:'num',ans:Q.of(ans).val?Q.of(ans).val():ans,tex:tex||(ans instanceof Q?ans.tex():String(ans))});
const numv=(v,tex)=>({k:'num',ans:v,tex});
const sel=(opts,ans)=>({k:'sel',opts,ans});

/* ---------- Funktionen & Polynome ---------- */
G.horner={topic:'fkt',title:'Polynom nach Potenzen von (x − x₀) umordnen',make(){
 const x0=pick([-2,-1,-1,1,1,2]);const cs=[R(1,4),nz(-9,9),R(-9,9),R(-9,9)];const h=horner(cs,x0);const c=h.coef;const v=`(${xm(x0)})`;
 const q=`<p>Ordnen Sie das Polynom $$P(x)=${poly(cs)}$$ nach Potenzen von $${xm(x0)}$ um und tragen Sie die Koeffizienten des umgeordneten Polynoms in die Lücken ein.</p>
 <p class="line">$P(x)=$ [[0]] $${v}^3\\;+$ [[1]] $${v}^2\\;+$ [[2]] $${v}\\;+$ [[3]]</p>`;
 const tab=h.rows.map((r,k)=>`$$\\begin{array}{c|${'r'.repeat(r.inp.length)}} & ${r.inp.map(T).join('&')}\\\\ x_0=${x0} & ${r.out.map((o,j)=>j?T(o.sub(r.inp[j])):'').join('&')}\\\\\\hline & ${r.out.map((o,j)=>j===r.out.length-1?`\\boxed{${T(o)}}`:T(o)).join('&')}\\end{array}$$`).join('');
 return{q,fields:[num(c[3]),num(c[2]),num(c[1]),num(c[0])],
 idee:`Das Polynom bleibt dieselbe Kurve, du misst nur von $x_0=${x0}$ aus statt von $0$ aus. Jeder Horner-Durchlauf teilt durch $${xm(x0)}$; der Rest ist der nächste Koeffizient, von unten nach oben ($c_0$ zuerst).`,
 sol:`<p>Horner-Schema wiederholt mit $x_0=${x0}$ (der jeweils letzte Wert ist der Rest):</p>${tab}<p>Reste von oben nach unten: $c_0=${T(c[0])},\\ c_1=${T(c[1])},\\ c_2=${T(c[2])},\\ c_3=${T(c[3])}$.</p>$$P(x)=${T(c[3])}${v}^3${pc(c[2])}${v}^2${pc(c[1])}${v}${pc(c[0])}$$<p>Probe: $P(${x0})=c_0=${T(c[0])}$.</p>`}}};

G.introot={topic:'fkt',title:'Ganzzahlige Nullstelle eines Polynoms 5. Grades',make(){
 const r=R(3,30),s=R(1,9),t=R(1,9);const cs=[1,-r,s,-r*s,t,-r*t];
 return{q:`<p>Das Polynom $$P(x)=${poly(cs)}$$ besitzt eine ganzzahlige Nullstelle $x_0>0$. Diese lautet:</p><p class="line">Antwort: [[0]]</p>`,fields:[num(r)],
 idee:`Schau auf Paare von Termen: Die Koeffizienten wiederholen sich jeweils mit dem Faktor $-${r}$. Das ist das Zeichen, dass man $(x-${r})$ ausklammern kann.`,
 sol:`<p>Gruppenweise ausklammern:</p>$$P(x)=x^4(x-${r})+${s}x^2(x-${r})+${t}(x-${r})=(x-${r})(x^4+${s}x^2+${t}).$$<p>Der zweite Faktor ist immer $\\ge ${t}>0$ (nur gerade Potenzen mit positiven Koeffizienten), hat also keine reelle Nullstelle. Also $x_0=${r}$.</p><p>Probe: Ganzzahlige Nullstellen müssen das absolute Glied $${-r*t}$ teilen, und $${r}$ tut das.</p>`}}};

const DRF=[
 (a,b)=>({f:`\\sqrt{${xm(a)}}${pc(b)}`,D:`[${a},\\infty)`,W:`[${b},\\infty)`,why:`Unter der Wurzel muss $${xm(a)}\\ge0$ sein; die Wurzel liefert alle Werte $\\ge0$, um $${b}$ verschoben.`}),
 (a,b)=>({f:`\\frac{1}{${xm(a)}}${pc(b)}`,D:`\\mathbb{R}\\setminus\\{${a}\\}`,W:`\\mathbb{R}\\setminus\\{${b}\\}`,why:`Nenner $\\neq0$ verbietet $x=${a}$; der Bruch $\\frac1{x-a}$ wird nie $0$, deshalb fehlt im Wertebereich genau $${b}$.`}),
 (a,b)=>({f:`\\ln(${xm(a)})${pc(b)}`,D:`(${a},\\infty)`,W:`\\mathbb{R}`,why:`Der Logarithmus braucht ein positives Argument: $${xm(a)}>0$. Er nimmt jeden reellen Wert an.`}),
 (a,b)=>{a=a||2;return{f:`\\frac{x^2-${a*a}}{${xm(a)}}`,D:`\\mathbb{R}\\setminus\\{${a}\\}`,W:`\\mathbb{R}\\setminus\\{${2*a}\\}`,why:`Kürzen: $\\frac{(x-${a})(x+${a})}{x-${a}}=${xm(-a)}$ für $x\\neq${a}$. Die Gerade hätte bei $x=${a}$ den Wert $${2*a}$, der fehlt jetzt.`}},
 (a,b)=>({f:`e^{x}${pc(b)}`,D:`\\mathbb{R}`,W:`(${b},\\infty)`,why:`$e^x$ ist überall definiert und immer $>0$ (kommt der $0$ nur beliebig nahe), um $${b}$ verschoben.`}),
 (a,b)=>{const c=Math.abs(b)+1;return{f:`\\frac{${c}}{1+${Math.abs(a)+1}x^2}`,D:`\\mathbb{R}`,W:`(0,${c}]`,why:`Der Nenner ist $\\ge1$, also nie $0$. Größter Wert bei $x=0$: $${c}$. Für $|x|\\to\\infty$ geht der Bruch gegen $0$, erreicht ihn aber nie.`}},
 (a,b)=>({f:`(${xm(a)})^2${pc(b)}`,D:`\\mathbb{R}`,W:`[${b},\\infty)`,why:`Parabel nach oben mit Scheitel $(${a}|${b})$; tiefster Wert ist $${b}$.`})];
const flipB=s=>s[0]==='['?'('+s.slice(1):s[0]==='('&&!s.startsWith('(0')?'['+s.slice(1):s;
G.domain={topic:'fkt',title:'Maximaler Definitions- und Wertebereich',make(){
 const fi=shuf([0,1,2,3,4,5,6]).slice(0,2);const F=fi.map(i=>DRF[i](nz(-3,3),nz(-3,3)));
 let tiles=new Set();F.forEach(x=>{tiles.add(x.D);tiles.add(x.W)});const right=[...tiles];
 right.forEach(t=>{const f=flipB(t);if(f!==t)tiles.add(f)});
 shuf([0,1,2,3,4,5,6]).slice(0,3).forEach(i=>{const x=DRF[i](nz(-3,3),nz(-3,3));tiles.add(x.D);tiles.add(x.W)});
 tiles=shuf([...tiles]).slice(0,12);right.forEach(t=>{if(!tiles.includes(t))tiles[R(0,tiles.length-1)]=t});tiles=[...new Set(tiles.concat(right))];
 return{q:`<p>Geben Sie den maximalen Definitionsbereich sowie den zugehörigen Wertebereich der folgenden Funktionen an (Kärtchen in die Felder ziehen bzw. anklicken):</p>
 <p class="line">$f(x)=${F[0].f}$: &nbsp;$D(f)=$ [[0]] , $W(f)=$ [[1]]</p><p class="line">$g(x)=${F[1].f}$: &nbsp;$D(g)=$ [[2]] , $W(g)=$ [[3]]</p>`,
 tiles,fields:[{k:'tile',ans:F[0].D},{k:'tile',ans:F[0].W},{k:'tile',ans:F[1].D},{k:'tile',ans:F[1].W}],
 idee:`Definitionsbereich: Welche $x$ darf ich überhaupt einsetzen? (Nenner $\\ne0$, Wurzel $\\ge0$, $\\ln$ nur $>0$.) Wertebereich: Welche Höhen erreicht der Graph? Stell dir den Graphen vor und lies ihn an der $y$-Achse ab.`,
 sol:`<p>$f$: $D=${F[0].D}$, $W=${F[0].W}$. ${F[0].why}</p><p>$g$: $D=${F[1].D}$, $W=${F[1].W}$. ${F[1].why}</p><p>Achte auf die Klammern: $[$ heißt „Wert gehört dazu“, $($ heißt „nur beliebig nahe“.</p>`}}};

const PROPS=c=>[
 {f:`e^{${c}+\\sin x}`,v:[0,0,1,1],w:`$\\sin$ ist weder gerade noch ungerade, also auch $f$ nicht. Periode $2\\pi$ wegen $\\sin$. Wegen $-1\\le\\sin x\\le1$ gilt $e^{${c-1}}\\le f(x)\\le e^{${c+1}}$, also beschränkt.`},
 {f:`x^2+\\cos x`,v:[1,0,0,0],w:`$f(-x)=x^2+\\cos x=f(x)$, also gerade. $x^2$ wächst unbeschränkt, darum weder periodisch noch beschränkt.`},
 {f:`x^3-${c}x`,v:[0,1,0,0],w:`Nur ungerade Potenzen, also $f(-x)=-f(x)$. Ein Polynom vom Grad 3 ist unbeschränkt und nicht periodisch.`},
 {f:`x\\sin x`,v:[1,0,0,0],w:`$(-x)\\sin(-x)=x\\sin x$: gerade. Die Ausschläge wachsen mit $|x|$: unbeschränkt, nicht periodisch.`},
 {f:`\\sin x\\cos x`,v:[0,1,1,1],w:`ungerade·gerade = ungerade. Periode $\\pi$ (es ist $\\tfrac12\\sin 2x$). Werte zwischen $-\\tfrac12$ und $\\tfrac12$: beschränkt.`},
 {f:`e^{-${c}x^2}`,v:[1,0,0,1],w:`Nur $x^2$ kommt vor: gerade. $0<f(x)\\le1$: beschränkt. Kein Muster wiederholt sich: nicht periodisch.`},
 {f:`\\cos(${c}x)+${c}`,v:[1,0,1,1],w:`$\\cos$ ist gerade, die Konstante stört das nicht. Periode $\\frac{2\\pi}{${c}}$. Werte zwischen $${c-1}$ und $${c+1}$.`},
 {f:`\\frac{x}{1+x^2}`,v:[0,1,0,1],w:`$f(-x)=-f(x)$: ungerade. $|f(x)|\\le\\tfrac12$ (Maximum bei $x=1$): beschränkt. Nicht periodisch.`},
 {f:`x+\\sin x`,v:[0,1,0,0],w:`Summe zweier ungerader Funktionen: ungerade. Wächst wie $x$: unbeschränkt, nicht periodisch.`},
 {f:`\\arctan x`,v:[0,1,0,1],w:`$\\arctan(-x)=-\\arctan x$: ungerade. Werte zwischen $-\\frac\\pi2$ und $\\frac\\pi2$: beschränkt. Nicht periodisch.`},
 {f:`e^{x}+${c}`,v:[0,0,0,0],w:`$f(-x)=e^{-x}+${c}$ ist weder $f(x)$ noch $-f(x)$. Wächst unbeschränkt, nicht periodisch.`},
 {f:`|\\sin x|`,v:[1,0,1,1],w:`$|\\sin(-x)|=|\\sin x|$: gerade. Periode $\\pi$. Werte zwischen $0$ und $1$.`}];
G.props={topic:'fkt',title:'Eigenschaften: gerade, ungerade, periodisch, beschränkt',make(){
 const P=pick(PROPS(R(2,5)));const names=['gerade','ungerade','periodisch','beschränkt'];const ord=shuf([0,1,2,3]);
 return{q:`<p>Entscheiden Sie, welche Eigenschaften die Funktion $$f(x)=${P.f}$$ hat. Es gilt der maximale Definitionsbereich. Klicken Sie jeweils „Ja“ oder „Nein“ an.</p>[[0]]`,
 fields:[{k:'yn',rows:ord.map(i=>({t:names[i],ans:!!P.v[i]}))}],
 idee:`Gerade = spiegelsymmetrisch zur $y$-Achse ($f(-x)=f(x)$), ungerade = punktsymmetrisch zum Ursprung ($f(-x)=-f(x)$). Periodisch = das Bild wiederholt sich nach fester Verschiebung. Beschränkt = der Graph passt zwischen zwei waagerechte Linien.`,
 sol:`<p>${P.w}</p><p>Ergebnis: ${names.map((n,i)=>`${n}: <b>${P.v[i]?'Ja':'Nein'}</b>`).join(', ')}.</p>`}}};

/* --- Verkettung & Monotonie (Übungsblatt 3) --- */
const VK=[
 c=>({t:A=>`\\left(${A}\\right)^2${pc(c)}`,b:`x^2${pc(c)}`,f:x=>x*x+c}),
 c=>({t:A=>`${c}\\left(${A}\\right)${pc(1-c)}`,b:`${c}x${pc(1-c)}`,f:x=>c*x+1-c}),
 c=>({t:A=>`\\sqrt{${A}}`,b:`\\sqrt{x}`,f:x=>Math.sqrt(x)}),
 c=>({t:A=>`e^{${A}}`,b:`e^{x}`,f:x=>Math.exp(x)}),
 c=>({t:A=>`\\frac{1}{${A}}`,b:`\\frac{1}{x}`,f:x=>1/x}),
 c=>({t:A=>`\\sin\\left(${A}\\right)`,b:`\\sin x`,f:x=>Math.sin(x)})];
G.verk={topic:'fkt',title:'Verkettung von Funktionen (f∘g und g∘f)',make(){
 const [i,j]=shuf([0,1,2,3,4,5]).slice(0,2);const F=VK[i](nz(2,4)),Gg=VK[j](nz(2,4));
 const h=F.t(Gg.b),k=Gg.t(F.b);
 const s=shuf([[`$h(x)=(f\\circ g)(x)=${h}$`,1],[`$k(x)=(g\\circ f)(x)=${k}$`,1],[`$h(x)=(f\\circ g)(x)=${k}$`,0],[`$k(x)=(g\\circ f)(x)=${h}$`,0]]);
 return{q:`<p>Gegeben sind $f(x)=${F.b}$ und $g(x)=${Gg.b}$. Klicken Sie genau die wahren Aussagen an.</p>[[0]]`,
 fields:[{k:'mc',opts:s.map(x=>({t:x[0],ok:!!x[1]}))}],
 idee:`$f\\circ g$ liest man „$f$ nach $g$“: zuerst $g$ anwenden, das Ergebnis in $f$ stecken. Also $(f\\circ g)(x)=f(g(x))$: überall, wo in $f$ ein $x$ steht, setzt du den ganzen Term $g(x)$ ein. Die Reihenfolge ist wichtig, $f\\circ g\\neq g\\circ f$.`,
 sol:`<p>$h(x)=f(g(x))$: in $f(x)=${F.b}$ für $x$ den Term $g(x)=${Gg.b}$ einsetzen: $$h(x)=${h}$$</p><p>$k(x)=g(f(x))$: in $g(x)=${Gg.b}$ für $x$ den Term $f(x)=${F.b}$ einsetzen: $$k(x)=${k}$$</p><p>Wahr sind also genau die beiden Aussagen mit $h=${h}$ und $k=${k}$.</p>`}}};

const MONO=c=>[
 {f:`x^4-x`,v:[1,0,0,0],w:`Für große $|x|$ dominiert $x^4\\to\\infty$: nach unten beschränkt (Minimum bei $x=\\sqrt[3]{1/4}$), nach oben nicht. $f'(x)=4x^3-1$ wechselt das Vorzeichen: nicht monoton.`},
 {f:`2|x|${pc(c)}`,v:[1,0,0,0],w:`$f(x)\\ge${c}$, kleinster Wert bei $x=0$. Nach oben unbeschränkt. Links fallend, rechts steigend: nicht monoton.`},
 {f:`\\frac{1}{x^2}`,v:[1,0,0,0],w:`$D=\\mathbb{R}\\setminus\\{0\\}$. Immer $>0$, also nach unten durch $0$ beschränkt; nahe $0$ beliebig groß. Für $x<0$ steigend, für $x>0$ fallend: nicht monoton.`},
 {f:`\\sin x+\\cos x`,v:[1,1,0,0],w:`$\\sin x+\\cos x=\\sqrt2\\sin(x+\\frac\\pi4)$, Werte in $[-\\sqrt2,\\sqrt2]$: beschränkt. Periodisch, also nicht monoton.`},
 {f:`e^{x}${pc(c)}`,v:[1,0,1,0],w:`$e^x>0$, also $f(x)>${c}$: nach unten beschränkt, nach oben nicht. $f'(x)=e^x>0$: streng monoton wachsend.`},
 {f:`-x^3${pc(c)}`,v:[0,0,0,1],w:`Für $x\\to\\pm\\infty$ geht $f\\to\\mp\\infty$: unbeschränkt. $x^3$ ist streng wachsend, also $-x^3$ streng fallend.`},
 {f:`\\arctan x`,v:[1,1,1,0],w:`Werte zwischen $-\\frac\\pi2$ und $\\frac\\pi2$: beschränkt. $f'(x)=\\frac1{1+x^2}>0$: streng monoton wachsend.`},
 {f:`e^{-x}`,v:[1,0,0,1],w:`Immer $>0$, für $x\\to-\\infty$ beliebig groß. $f'(x)=-e^{-x}<0$: streng monoton fallend.`},
 {f:`x^2${pc(-c)}`,v:[1,0,0,0],w:`Parabel nach oben: kleinster Wert $-${c}$ bei $x=0$, nach oben unbeschränkt. Erst fallend, dann steigend: nicht monoton.`},
 {f:`\\ln x`,v:[0,0,1,0],w:`$D=(0,\\infty)$. Für $x\\to0^+$ geht $\\ln x\\to-\\infty$, für $x\\to\\infty$ nach $+\\infty$: unbeschränkt. $f'(x)=\\frac1x>0$: streng wachsend.`},
 {f:`\\frac{1}{1+x^2}`,v:[1,1,0,0],w:`Werte in $(0,1]$: beschränkt. Für $x<0$ steigend, für $x>0$ fallend: nicht monoton.`},
 {f:`\\sqrt{x}${pc(c)}`,v:[1,0,1,0],w:`$D=[0,\\infty)$, $f(x)\\ge${c}$, nach oben unbeschränkt. $\\sqrt x$ ist streng monoton wachsend.`}];
G.mono={topic:'fkt',title:'Beschränktheit und Monotonie',make(){
 const P=pick(MONO(R(1,5)));const names=['nach unten beschränkt','nach oben beschränkt','streng monoton wachsend (auf ganz D)','streng monoton fallend (auf ganz D)'];const ord=shuf([0,1,2,3]);
 return{q:`<p>Untersuchen Sie $$f(x)=${P.f}$$ auf ihrem maximalen Definitionsbereich $D$. Klicken Sie jeweils „Ja“ oder „Nein“ an.</p>[[0]]`,
 fields:[{k:'yn',rows:ord.map(i=>({t:names[i],ans:!!P.v[i]}))}],
 idee:`Beschränkt heißt: der Graph passt zwischen waagerechte Linien (unten, oben oder beide). Prüfe dazu die Ränder von $D$ und Polstellen. Monoton heißt: der Graph geht überall nur bergauf (oder nur bergab). Ein Tal oder ein Gipfel, also ein Vorzeichenwechsel von $f'$, macht die Monotonie kaputt.`,
 sol:`<p>${P.w}</p><p>Ergebnis: ${names.map((n,i)=>`${n}: <b>${P.v[i]?'Ja':'Nein'}</b>`).join(', ')}.</p>`}}};

G.pointsym={topic:'fkt',title:'Punktsymmetrisches Polynom 5. Grades',make(){
 const [a,b]=shuf([1,2,3,4]).slice(0,2).sort((x,y)=>x-y);const cs=[1,0,-(a*a+b*b),0,a*a*b*b,0];
 return{q:`<p>Ein normiertes Polynom $P$ vom Grad fünf (d.&nbsp;h. $a_5=1$) ist punktsymmetrisch zum Ursprung und besitzt die Nullstellen $x_1=${a}$ und $x_2=${b}$. Das Polynom lautet:</p>
 <p class="line">$P(x)=$ [[0]]$x^5+$ [[1]]$x^4+$ [[2]]$x^3+$ [[3]]$x^2+$ [[4]]$x+$ [[5]]</p>`,fields:cs.map(c=>num(c)),
 idee:`Punktsymmetrie spiegelt jede Nullstelle am Ursprung: Mit $${a}$ ist auch $-${a}$ Nullstelle, mit $${b}$ auch $-${b}$, und $0$ selbst (denn $P(0)=-P(0)$). Das sind fünf Nullstellen, also ist $P$ komplett bestimmt.`,
 sol:`$$P(x)=x(x-${a})(x+${a})(x-${b})(x+${b})=x(x^2-${a*a})(x^2-${b*b})=${poly(cs)}$$<p>Nur ungerade Potenzen, wie es bei Punktsymmetrie sein muss.</p>`}}};

const GPOOL=[
 {t:'e^{\\frac12 x}\\sin(\\frac12\\pi x)',f:x=>Math.exp(x/2)*Math.sin(Math.PI*x/2),hint:'Schwingung, die nach rechts größer wird, Nullstellen bei allen geraden Zahlen'},
 {t:'e^{-\\frac12 x}\\sin(2x)',f:x=>Math.exp(-x/2)*Math.sin(2*x),hint:'Schwingung, nach rechts abklingend, Nullstellen im Abstand $\\pi/2$'},
 {t:'e^{-\\frac12 x}\\sin(\\pi x)',f:x=>Math.exp(-x/2)*Math.sin(Math.PI*x),hint:'nach rechts abklingend, Nullstellen bei allen ganzen Zahlen'},
 {t:'e^{\\frac12 x}\\sin(2x)',f:x=>Math.exp(x/2)*Math.sin(2*x),hint:'nach rechts wachsend, Nullstellen im Abstand $\\pi/2$'},
 {t:'\\tan x',f:Math.tan,hint:'Polstellen bei $\\pm\\pi/2$, durch den Ursprung'},
 {t:'\\tfrac12 x^2-2',f:x=>x*x/2-2,hint:'Parabel, $f(0)=-2$, Nullstellen $\\pm2$'},
 {t:'x^2-2',f:x=>x*x-2,hint:'Parabel, $f(0)=-2$, Nullstellen $\\pm\\sqrt2\\approx\\pm1{,}41$'},
 {t:'x^4-x^3-2x-4',f:x=>x**4-x**3-2*x-4,hint:'$f(0)=-4$, nicht symmetrisch, Nullstellen bei $-1$ und $2$'},
 {t:'-x^4+6x^2-4',f:x=>-(x**4)+6*x*x-4,hint:'W-förmig nach unten, $f(0)=-4$, Maxima bei $x=\\pm\\sqrt3$ mit Wert $5$'},
 {t:'-x^4+5x^2-4',f:x=>-(x**4)+5*x*x-4,hint:'$f(0)=-4$, Nullstellen genau bei $\\pm1$ und $\\pm2$'},
 {t:'x^4+5x^2-4',f:x=>x**4+5*x*x-4,hint:'U-förmig, $f(0)=-4$, nur zwei Nullstellen nahe $\\pm0{,}84$'},
 {t:'\\tfrac12 x^3-2',f:x=>x**3/2-2,hint:'kubisch steigend, $f(0)=-2$, Nullstelle bei $\\sqrt[3]4\\approx1{,}59$'},
 {t:'x^3',f:x=>x**3,hint:'kubisch durch den Ursprung, Sattelpunkt in $0$'},
 {t:'x^3+5x^2-4',f:x=>x**3+5*x*x-4,hint:'$f(0)=-4$, lokales Maximum links bei $x\\approx-3{,}3$'}];
function plot(fn){const W=220,H=220,x0=-3.5,x1=3.5,y0=-6,y1=6;const X=x=>(x-x0)/(x1-x0)*W,Y=y=>H-(y-y0)/(y1-y0)*H;
 let g='';for(let i=-3;i<=3;i++)g+=`<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${H}" class="gr"/>`;for(let j=-6;j<=6;j++)g+=`<line x1="0" y1="${Y(j)}" x2="${W}" y2="${Y(j)}" class="gr"/>`;
 g+=`<line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" class="ax"/><line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${H}" class="ax"/>`;
 for(const i of[-3,-2,-1,1,2,3])g+=`<text x="${X(i)}" y="${Y(0)+12}" class="tl">${i}</text>`;for(const j of[-4,-2,2,4])g+=`<text x="${X(0)-4}" y="${Y(j)+3}" class="tl" text-anchor="end">${j}</text>`;
 let d='',pen=false,prev=null;for(let k=0;k<=440;k++){const x=x0+(x1-x0)*k/440,y=fn(x);const ok=isFinite(y)&&Math.abs(y)<9&&!(prev!==null&&Math.abs(y-prev)>6);
  if(ok){d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true}else pen=false;prev=y}
 return `<svg viewBox="0 0 ${W} ${H}" class="plot" role="img"><g>${g}</g><path d="${d}" class="cv"/></svg>`}
G.graphs={topic:'fkt',title:'Funktionsgraphen zuordnen',make(){
 const ids=shuf(GPOOL.map((_,i)=>i)).slice(0,4);const opts=GPOOL.map((_,i)=>`(${i+1})`);
 const list=`<ol class="pool">${GPOOL.map(p=>`<li>$f(x)=${p.t}$</li>`).join('')}</ol>`;
 return{q:`<p>Ordnen Sie den vier Funktionsgraphen die richtige Funktionsvorschrift aus der Liste zu. Alle Funktionen sind auf dem gezeigten Bereich definiert; Nullstellen, Extrema und $f(0)$ helfen beim Erkennen.</p>
 <div class="graphs">${ids.map((id,k)=>`<figure>${plot(GPOOL[id].f)}<figcaption>[[${k}]]</figcaption></figure>`).join('')}</div>${list}`,
 fields:ids.map(id=>sel(opts,id)),
 idee:`Nicht raten, sondern Merkmale abhaken: 1. Wo schneidet der Graph die $y$-Achse? ($f(0)$ einsetzen.) 2. Wo sind die Nullstellen? 3. Symmetrie und Verhalten für große $|x|$. Meist reichen zwei Merkmale, um zwischen ähnlichen Formeln zu unterscheiden.`,
 sol:`<ul>${ids.map((id,k)=>`<li>Graph ${k+1}: <b>(${id+1})</b> $${GPOOL[id].t}$, ${GPOOL[id].hint}.</li>`).join('')}</ul><p>Typischer Fehler aus den Altklausuren: nur auf $f(0)$ schauen. Bei $-x^4+6x^2-4$ und $-x^4+5x^2-4$ ist $f(0)$ gleich, erst die Nullstellen unterscheiden sie.</p>`}}};

G.expo={topic:'fkt',title:'Exponentielles Wachstum',make(){
 let N0,q,k,res;do{N0=pick([500,1000,2000,4000]);q=pick([new Q(3,2),new Q(2),new Q(5,2),new Q(3)]);k=pick([2,3]);res=Q.of(N0);for(let i=0;i<k;i++)res=res.mul(q)}while(!res.isInt()||!Q.of(N0).mul(q).isInt());
 const N1=Q.of(N0).mul(q).n;
 return{q:`<p>Eine Bakterienkultur wächst exponentiell. Zu Beginn (Tag 0) zählt man $${N0}$ Bakterien, einen Tag später bereits $${N1}$.</p><p>Wie viele Bakterien sind es an Tag ${k}?</p><p class="line">Antwort: [[0]]</p>`,fields:[num(res)],
 idee:`Exponentiell heißt: Jeden Tag wird mit demselben Faktor multipliziert (nicht dieselbe Zahl addiert). Der Faktor ist das Verhältnis zweier aufeinanderfolgender Tage.`,
 sol:`$$N(t)=N_0\\cdot q^t,\\quad q=\\frac{${N1}}{${N0}}=${q.tex()}$$$$N(${k})=${N0}\\cdot\\left(${q.tex()}\\right)^{${k}}=${res.tex()}$$<p>Falsch wäre linear: $${N0}+${k}\\cdot${N1-N0}=${N0+k*(N1-N0)}$.</p>`}}};

/* ---------- Komplexe Zahlen ---------- */
const ANG=[[1,6,[new Q(1,2),3],[new Q(1,2),1]],[1,4,[new Q(1,2),2],[new Q(1,2),2]],[1,3,[new Q(1,2),1],[new Q(1,2),3]],[1,2,[Q.of(0),1],[Q.of(1),1]],[2,3,[new Q(-1,2),1],[new Q(1,2),3]],[3,4,[new Q(-1,2),2],[new Q(1,2),2]],[5,6,[new Q(-1,2),3],[new Q(1,2),1]],[1,1,[Q.of(-1),1],[Q.of(0),1]],[4,3,[new Q(-1,2),1],[new Q(-1,2),3]],[3,2,[Q.of(0),1],[Q.of(-1),1]],[5,3,[new Q(1,2),1],[new Q(-1,2),3]],[7,4,[new Q(1,2),2],[new Q(-1,2),2]]];
const surd=(q,s)=>{if(q.n===0)return'0';if(s===1)return q.tex();const a=q.abs();return(q.n<0?'-':'')+(a.n===1&&a.d===1?'':a.tex())+`\\sqrt{${s}}`};
const surdv=(q,s)=>q.val()*Math.sqrt(s);
const angTeX=(n,d)=>`${n===1?'':n}\\pi${d===1?'':'/'+d}`;
G.cexpr={topic:'kz',title:'Komplexe Ausdrücke in Normalform',make(){
 let w,d;do{w=C(R(-4,4),R(-4,4));d=C(R(-3,3),nz(-3,3))}while(w.re.n===0&&w.im.n===0);const n1=cmul(w,d);
 const n=R(11,99);const ipow=[C(1,0),C(0,1),C(-1,0),C(0,-1)][n%4];
 const r=pick([1,2,4]);const A=pick(ANG);const re=A[2][0].mul(r),im=A[3][0].mul(r);
 const reT=surd(re,A[2][1]),imT=surd(im,A[3][1]);
 return{q:`<p>Berechnen Sie die folgenden komplexen Ausdrücke und stellen Sie diese in der Normalform $a+bi$ dar:</p>
 <p class="line">a) $\\dfrac{${ctex(n1)}}{${ctex(d)}}$: &nbsp;$a=$ [[0]], $b=$ [[1]]</p><p class="line">b) $i^{${n}}$: &nbsp;$a=$ [[2]], $b=$ [[3]]</p><p class="line">c) $${r===1?'':r}e^{i\\,${angTeX(A[0],A[1])}}$: &nbsp;$a=$ [[4]], $b=$ [[5]]</p>`,
 fields:[num(w.re),num(w.im),num(ipow.re),num(ipow.im),numv(surdv(re,A[2][1]),reT),numv(surdv(im,A[3][1]),imT)],
 idee:`Teilen heißt: mit dem konjugierten Nenner erweitern, dann wird der Nenner reell. Potenzen von $i$ laufen im Kreis $i,-1,-i,1$ (Vierer-Takt). $re^{i\\varphi}$ ist ein Pfeil der Länge $r$ unter dem Winkel $\\varphi$; Real- und Imaginärteil sind seine Schatten auf den Achsen.`,
 sol:`<p>a) $$\\frac{${ctex(n1)}}{${ctex(d)}}=\\frac{${cpar(n1)}\\,${cpar(C(d.re,d.im.neg()))}}{${T(d.re.mul(d.re).add(d.im.mul(d.im)))}}=${ctex(w)}$$</p>
 <p>b) $${n}=4\\cdot${Math.floor(n/4)}+${n%4}$, also $i^{${n}}=i^{${n%4}}=${ctex(ipow)}$. (Nur der Rest beim Teilen durch 4 zählt.)</p>
 <p>c) $${r===1?'':r}e^{i\\varphi}=${r===1?'':r}(\\cos\\varphi+i\\sin\\varphi)$ mit $\\varphi=${angTeX(A[0],A[1])}$: $a=${reT}$, $b=${imT}$.</p><p>Eingabe z.&nbsp;B. als <code>sqrt(3)/2</code> oder <code>-1/2</code>.</p>`}}};

G.csqrt={topic:'kz',title:'Komplexe Quadratwurzel',make(){
 const p=R(1,6),q=nz(-6,6);const w=C(p*p-q*q,2*p*q);const m=p*p+q*q;
 return{q:`<p>Bestimmen Sie die Lösung $z=x+iy$ der Gleichung $$z^2=${ctex(w)}$$ mit positivem Realteil $x>0$.</p><p class="line">$x=$ [[0]], &nbsp;$y=$ [[1]]</p>`,fields:[num(p),num(q)],
 idee:`Beim Quadrieren verdoppelt sich der Winkel und die Länge wird quadriert. Wurzelziehen macht es rückwärts: halber Winkel, Wurzel der Länge. Es gibt immer zwei Wurzeln, die sich genau gegenüberliegen ($z$ und $-z$).`,
 sol:`<p>Ansatz $(x+iy)^2=x^2-y^2+2xyi$. Vergleich mit $${ctex(w)}$ und den Beträgen $|z|^2=|w|$:</p>$$x^2-y^2=${w.re.tex()},\\quad 2xy=${w.im.tex()},\\quad x^2+y^2=\\sqrt{${T(w.re)}^2+${T(w.im)}^2}=${m}$$<p>Addieren: $2x^2=${m+w.re.val()}\\Rightarrow x=${p}$ (positiv gewählt). Dann $y=\\frac{${w.im.tex()}}{2\\cdot${p}}=${q}$.</p><p>Lösung $z=${ctex(C(p,q))}$, die zweite Wurzel ist $-z=${ctex(C(-p,-q))}$.</p>`}}};

G.clgs={topic:'kz',title:'Lineares Gleichungssystem mit komplexen Zahlen',make(){
 let A,z,D;do{A=[[C(R(-3,3),R(-3,3)),C(R(-3,3),R(-3,3))],[C(R(-3,3),R(-3,3)),C(R(-3,3),R(-3,3))]];D=csub(cmul(A[0][0],A[1][1]),cmul(A[0][1],A[1][0]))}while(D.re.n===0&&D.im.n===0);
 z=[C(R(-3,3),R(-3,3)),C(R(-3,3),R(-3,3))];const b=[cadd(cmul(A[0][0],z[0]),cmul(A[0][1],z[1])),cadd(cmul(A[1][0],z[0]),cmul(A[1][1],z[1]))];
 const D1=csub(cmul(b[0],A[1][1]),cmul(A[0][1],b[1])),D2=csub(cmul(A[0][0],b[1]),cmul(b[0],A[1][0]));
 const M=A.map(r=>r.map(ctex));
 return{q:`<p>Es gilt $\\det\\begin{pmatrix}${M[0][0]}&${M[0][1]}\\\\${M[1][0]}&${M[1][1]}\\end{pmatrix}=${ctex(D)}$.</p><p>Bestimmen Sie die komplexe Lösung des linearen Gleichungssystems</p>
 $$\\begin{aligned}${cpar(A[0][0])}z_1+${cpar(A[0][1])}z_2&=${ctex(b[0])}\\\\${cpar(A[1][0])}z_1+${cpar(A[1][1])}z_2&=${ctex(b[1])}\\end{aligned}$$
 <p class="line">$z_1=$ [[0]] $+$ [[1]]$\\,i$</p><p class="line">$z_2=$ [[2]] $+$ [[3]]$\\,i$</p>`,
 fields:[num(z[0].re),num(z[0].im),num(z[1].re),num(z[1].im)],
 idee:`Genau wie im Reellen: Die Cramersche Regel ersetzt eine Spalte durch die rechte Seite. Die Determinante ist schon gegeben; das ist der Hinweis, dass Cramer der kürzeste Weg ist.`,
 sol:`$$z_1=\\frac{\\det\\begin{pmatrix}${ctex(b[0])}&${M[0][1]}\\\\${ctex(b[1])}&${M[1][1]}\\end{pmatrix}}{${ctex(D)}}=\\frac{${ctex(D1)}}{${ctex(D)}}=${ctex(z[0])}$$$$z_2=\\frac{\\det\\begin{pmatrix}${M[0][0]}&${ctex(b[0])}\\\\${M[1][0]}&${ctex(b[1])}\\end{pmatrix}}{${ctex(D)}}=\\frac{${ctex(D2)}}{${ctex(D)}}=${ctex(z[1])}$$<p>Komplex teilen: mit dem Konjugierten des Nenners erweitern. Probe: Werte in die erste Zeile einsetzen.</p>`}}};

/* ---------- Grenzwerte & Stetigkeit ---------- */
G.ratlim={topic:'gw',title:'Grenzwert gebrochen-rationaler Funktionen',make(){
 const cs=pick(['eq','eq','eq','lt','gt']);const n=R(2,5);const m=cs==='eq'?n:cs==='lt'?R(n+1,6):R(1,n-1);const neg=Math.random()<.3;
 const mk=g=>{const t=[];t.push([nz(-9,9),g]);for(let p=g-1;p>=0;p--)if(Math.random()<.6)t.push([nz(-120,120)*(Math.random()<.5?1:0)||nz(-9,9),p]);return t};
 const Z=mk(n),N=mk(m);const show=t=>{const s=shuf(t);return s.map(([c,p],i)=>{const a=Math.abs(c);const co=a===1&&p>0?'':a;const v=p===0?'':p===1?'x':`x^{${p}}`;return(c<0?'-':i?'+':'')+co+v}).join('')};
 const an=Z[0][0],bm=N[0][0];let ans,tex;
 if(n===m){const q=new Q(an,bm);ans=q.val();tex=q.tex()}else if(n<m){ans=0;tex='0'}else{let s=Math.sign(an/bm)*((neg&&(n-m)%2)?-1:1);ans=s*Infinity;tex=s>0?'+\\infty':'-\\infty'}
 const pt=neg?'-\\infty':'\\infty';
 return{q:`<p>Berechnen Sie den folgenden Grenzwert mit Werten in $\\mathbb{R}\\cup\\{-\\infty,\\infty\\}$ (Eingabe für $\\pm\\infty$: <code>inf</code> bzw. <code>-inf</code>):</p>$$\\lim_{x\\to${pt}}\\frac{${show(Z)}}{${show(N)}}$$<p class="line">Antwort: [[0]]</p>`,
 fields:[numv(ans,tex)],
 idee:`Für riesige $|x|$ gewinnt in Zähler und Nenner nur die höchste Potenz, alles andere ist dagegen Kleingeld. Achtung: Die Terme stehen absichtlich durcheinander, also erst die höchste Potenz suchen.`,
 sol:`<p>Höchste Potenz im Zähler: $${an}x^{${n}}$, im Nenner: $${bm}x^{${m}}$. Durch $x^{${Math.max(n,m)}}$ kürzen bzw. nur diese Terme betrachten:</p>$$\\lim_{x\\to${pt}}\\frac{${an}x^{${n}}}{${bm}x^{${m}}}=${tex}$$<p>${n===m?'Gleicher Grad: Verhältnis der Leitkoeffizienten.':n<m?'Nennergrad größer: Grenzwert 0.':'Zählergrad größer: Grenzwert unendlich; das Vorzeichen ergibt sich aus Leitkoeffizienten und dem Vorzeichen von $x^{'+(n-m)+'}$.'}</p>`}}};

G.sqrtdiff={topic:'gw',title:'Grenzwert einer Wurzel-Differenz',make(){
 const s=pick([new Q(1,2),Q.of(1),Q.of(2),new Q(1,3)]);const al=s.mul(s);let b,c;do{b=R(1,12);c=R(0,12)}while(b===c);const ans=new Q(b-c,1).div(s.mul(2));
 const term=k=>`${al.n===1&&al.d===1?'':al.tex()}x^4${k?'+'+(k===1?'':k)+'x^2':''}`;
 return{q:`<p>Geben Sie den folgenden Grenzwert an:</p>$$\\lim_{x\\to\\infty}\\left(\\sqrt{${term(b)}}-\\sqrt{${term(c)}}\\right)$$<p class="line">Antwort: [[0]]</p>`,fields:[num(ans)],
 idee:`„Unendlich minus unendlich“ ist unbestimmt: Beide Wurzeln wachsen gleich schnell (wie $${s.tex()}x^2$), entscheidend ist der kleine Unterschied. Der dritte binomische Trick $(a-b)(a+b)=a^2-b^2$ macht diesen Unterschied sichtbar.`,
 sol:`<p>Mit der Summe der Wurzeln erweitern:</p>$$\\frac{(${term(b)})-(${term(c)})}{\\sqrt{${term(b)}}+\\sqrt{${term(c)}}}=\\frac{${b-c}x^2}{x^2\\left(\\sqrt{${al.tex()}+\\frac{${b}}{x^2}}+\\sqrt{${al.tex()}+\\frac{${c}}{x^2}}\\right)}\\to\\frac{${b-c}}{2\\cdot${s.tex()}}=${ans.tex()}$$<p>Merkregel: $\\frac{b-c}{2\\sqrt{\\alpha}}$ mit $\\alpha=${al.tex()}$.</p>`}}};

const L0=[
 k=>({t:`\\lim_{x\\to0}\\frac{\\sin(${k}x)}{x}`,v:k,e:`Für kleine $x$ ist $\\sin(${k}x)\\approx${k}x$ (Kurve ≈ Tangente). Also $\\to${k}$.`}),
 k=>({t:`\\lim_{x\\to0}\\frac{e^{${k}x}-1}{x}`,v:k,e:`Das ist die Steigung von $e^{${k}x}$ bei $0$, also $${k}e^0=${k}$ (oder l'Hospital).`}),
 k=>({t:`\\lim_{x\\to0}\\frac{1-\\cos(${k}x)}{x^2}`,v:new Q(k*k,2),e:`Taylor: $\\cos u\\approx1-\\frac{u^2}{2}$, also $1-\\cos(${k}x)\\approx\\frac{${k*k}x^2}{2}$. Ergebnis $${new Q(k*k,2).tex()}$.`}),
 k=>({t:`\\lim_{x\\to0}\\frac{\\ln(1+${k}x)}{x}`,v:k,e:`Für kleine $u$ ist $\\ln(1+u)\\approx u$. Also $\\to${k}$.`}),
 k=>({t:`\\lim_{x\\to0}\\left(e^{-x}\\sqrt{x}\\right)`,v:0,e:`Stetig einsetzen: $e^{0}\\cdot\\sqrt0=1\\cdot0=0$. Kein Trick nötig.`}),
 k=>({t:`\\lim_{x\\to0^+}x^{x}`,v:1,e:`$x^x=e^{x\\ln x}$ und $x\\ln x\\to0$ (das $x$ gewinnt gegen den Logarithmus). Also $e^0=1$.`}),
 k=>({t:`\\lim_{x\\to0^+}x\\ln x`,v:0,e:`Potenz schlägt Logarithmus: $x$ geht schneller gegen $0$, als $\\ln x$ gegen $-\\infty$ geht. Ergebnis $0$.`}),
 k=>({t:`\\lim_{x\\to${k}}\\frac{x^2-${k*k}}{x-${k}}`,v:2*k,e:`Kürzen: $\\frac{(x-${k})(x+${k})}{x-${k}}=x+${k}\\to${2*k}$.`}),
 k=>({t:`\\lim_{x\\to0}\\frac{\\tan(${k}x)}{x}`,v:k,e:`$\\tan u\\approx u$ für kleine $u$, also $\\to${k}$.`})];
G.lim0={topic:'gw',title:'Grenzwerte bei 0 und Standard-Grenzwerte',make(){
 const two=shuf(L0).slice(0,2).map(f=>f(R(2,5)));
 return{q:`<p>Geben Sie die folgenden Grenzwerte an:</p>${two.map((l,i)=>`<p class="line">$${l.t}=$ [[${i}]]</p>`).join('')}`,fields:two.map(l=>num(l.v)),
 idee:`Zuerst immer einsetzen. Kommt eine Zahl heraus, bist du fertig. Kommt „$0/0$“ heraus, ersetze die Funktion nahe $0$ durch ihre Tangente bzw. ihr Taylorpolynom: $\\sin u\\approx u$, $e^u\\approx1+u$, $\\ln(1+u)\\approx u$, $\\cos u\\approx1-\\frac{u^2}{2}$.`,
 sol:two.map((l,i)=>`<p>${i+1}) $${l.t}=${T(l.v)}$. ${l.e}</p>`).join('')}}};

const CI=[
 a=>({f:`\\sin(\\ln x)`,l:'(',lv:0,r:')',rv:Infinity,lt:'0',rt:'\\infty',w:`$\\ln x$ braucht $x>0$; $\\sin$ ist überall stetig, also stört nur der Logarithmus.`}),
 a=>({f:`\\ln(${xm(a)})`,l:'(',lv:a,r:')',rv:Infinity,lt:a,rt:'\\infty',w:`Argument des Logarithmus positiv: $${xm(a)}>0\\iff x>${a}$.`}),
 a=>({f:`\\sqrt{${a}-x}`,l:'(',lv:-Infinity,r:']',rv:a,lt:'-\\infty',rt:a,w:`Radikand $\\ge0$: $${a}-x\\ge0\\iff x\\le${a}$. Der Rand $${a}$ gehört dazu.`}),
 a=>{a=Math.abs(a)||2;return{f:`\\ln(${a*a}-x^2)`,l:'(',lv:-a,r:')',rv:a,lt:-a,rt:a,w:`$${a*a}-x^2>0\\iff|x|<${a}$. Die Ränder sind ausgeschlossen (dort wäre das Argument $0$).`}},
 a=>({f:`\\frac{1}{\\sqrt{${xm(a)}}}`,l:'(',lv:a,r:')',rv:Infinity,lt:a,rt:'\\infty',w:`Radikand $>0$ (nicht $\\ge$, weil die Wurzel im Nenner steht): $x>${a}$.`}),
 a=>({f:`\\sqrt{${xm(a)}}\\,\\cos x`,l:'[',lv:a,r:')',rv:Infinity,lt:a,rt:'\\infty',w:`$\\cos$ ist überall stetig; die Wurzel braucht $x\\ge${a}$, der Rand gehört dazu.`})];
G.contint={topic:'gw',title:'Maximales Stetigkeitsintervall',make(){
 const c=pick(CI)(nz(-3,4));
 return{q:`<p>Auf welchem maximal großen Intervall $I\\subseteq\\mathbb{R}$ ist die Funktion $$f(x)=${c.f}$$ stetig? (Eingabe für $\\pm\\infty$: <code>inf</code>, <code>-inf</code>)</p><p class="line">$I=$ [[0]] [[1]] $,$ [[2]] [[3]]</p>`,
 fields:[sel(['(','['],c.l==='('?0:1),numv(c.lv,String(c.lt)),numv(c.rv,String(c.rt)),sel([')',']'],c.r===')'?0:1)],
 idee:`Alle elementaren Funktionen sind auf ihrem Definitionsbereich stetig. Die Frage ist also eigentlich: Wo ist $f$ überhaupt definiert? Suche die „verbotenen“ Stellen (Logarithmus, Wurzel, Nenner).`,
 sol:`<p>${c.w}</p>$$I=${c.l}${c.lt},${c.rt}${c.r}$$<p>Bei $\\pm\\infty$ steht immer eine runde Klammer.</p>`}}};

const THA=[['Falls $f$ in $x_0$ differenzierbar ist, so ist $f$ in $x_0$ stetig.',1,'Ein Knick ist erlaubt bei stetig, ein Sprung nie bei differenzierbar: differenzierbar ⇒ stetig.'],
 ['Falls $f$ in $x_0$ stetig ist, so ist $f$ in $x_0$ differenzierbar.',0,'Gegenbeispiel $|x|$ in $0$: stetig, aber Knick.'],
 ['Falls $f$ in $x_0$ zweimal differenzierbar ist, so ist $f$ in $x_0$ stetig differenzierbar.',1,'$f\'$ ist dann differenzierbar, also stetig.'],
 ['Wenn $f$ in ganz $D$ streng monoton wachsend (und differenzierbar) ist, so folgt $f\'(x)\\ge0$ für alle $x\\in D$.',1,'Steigt der Graph, kann die Tangente nicht fallen.'],
 ['Wenn $f$ in ganz $D$ streng monoton wachsend ist, so folgt $f\'(x)>0$ für alle $x\\in D$.',0,'Gegenbeispiel $x^3$: streng wachsend, aber $f\'(0)=0$.'],
 ['Stetige Funktionen $f:[a,b]\\to\\mathbb{R}$ haben mindestens eine Nullstelle, wenn $f(a)\\cdot f(b)<0$ gilt.',1,'Zwischenwertsatz: Vorzeichenwechsel ⇒ der Graph muss die $x$-Achse kreuzen.'],
 ['Stetige Funktionen $f:[a,b]\\to\\mathbb{R}$ haben mindestens eine Nullstelle, wenn $f(a)\\cdot f(b)>0$ gilt.',0,'Gleiches Vorzeichen an beiden Rändern: z.&nbsp;B. $f(x)=1$ hat keine Nullstelle.'],
 ['Stetige Funktionen $f:[a,b]\\to\\mathbb{R}$ haben stets mindestens eine Nullstelle.',0,'$f(x)=1$ ist stetig ohne Nullstelle.'],
 ['Eine stetige Funktion auf $[a,b]$ nimmt dort ein Maximum und ein Minimum an.',1,'Satz vom Maximum und Minimum (abgeschlossenes, beschränktes Intervall).'],
 ['Aus $f\'(x_0)=0$ folgt, dass $f$ in $x_0$ ein lokales Extremum hat.',0,'Gegenbeispiel $x^3$ in $0$: Sattelpunkt.'],
 ['Aus $f\'(x_0)=0$ und $f\'\'(x_0)<0$ folgt, dass $f$ in $x_0$ ein lokales Maximum hat.',1,'Hinreichende Bedingung: waagerechte Tangente und rechtsgekrümmt.'],
 ['Aus $f\'\'(x_0)=0$ folgt, dass $f$ in $x_0$ einen Wendepunkt hat.',0,'Gegenbeispiel $x^4$ in $0$: kein Krümmungswechsel.'],
 ['$f(x)=|x|$ ist in $x_0=0$ differenzierbar.',0,'Links Steigung $-1$, rechts $+1$: Knick.']];
G.theory={topic:'gw',title:'Wahre Aussagen: Stetigkeit und Differenzierbarkeit',make(){
 let s;do s=shuf(THA).slice(0,4);while(!s.some(x=>x[1]));
 return{q:`<p>Sei $f:D\\to\\mathbb{R}$ eine Funktion. Klicken Sie genau die wahren Aussagen an.</p>[[0]]`,fields:[{k:'mc',opts:s.map(x=>({t:x[0],ok:!!x[1]}))}],
 idee:`Für jede „Wenn …, dann …“-Aussage: Kenne ich ein Gegenbeispiel? Die drei Standard-Gegenbeispiele lösen fast alles: $|x|$ (Knick), $x^3$ (Sattel), $x^4$ (flach, aber kein Wendepunkt).`,
 sol:`<ul>${s.map(x=>`<li><b>${x[1]?'Wahr':'Falsch'}:</b> ${x[0]} ${x[2]}</li>`).join('')}</ul>`}}};

const ND=[
 a=>({f:`f:\\mathbb{R}\\to\\mathbb{R},\\ f(x)=|${xm(a)}|`,v:a,t:a,w:`Knick dort, wo der Betrag umschaltet: $x=${a}$.`}),
 a=>({f:`f:[0,\\infty)\\to\\mathbb{R},\\ f(x)=|\\sqrt{x}|`,v:0,t:0,w:`$\\sqrt x$ hat bei $0$ eine senkrechte Tangente (Steigung $\\frac1{2\\sqrt x}\\to\\infty$). Der Betrag ändert nichts, da $\\sqrt x\\ge0$.`}),
 a=>({f:`f:\\mathbb{R}\\to\\mathbb{R},\\ f(x)=|x^3${pc(-a*a*a)}|`,v:a,t:a,w:`Knick an der Nullstelle von $x^3${pc(-a*a*a)}$, also bei $x=${a}$ (dort ist die Steigung des Inneren $\\neq0$).`}),
 a=>({f:`f:(0,2\\pi)\\to\\mathbb{R},\\ f(x)=|\\sin x|`,v:Math.PI,t:'\\pi',w:`$\\sin$ wechselt bei $\\pi$ das Vorzeichen, der Betrag klappt den Graphen hoch: Knick bei $\\pi$ (Eingabe <code>pi</code>).`}),
 a=>({f:`f:\\mathbb{R}\\to\\mathbb{R},\\ f(x)=\\sqrt[3]{${xm(a)}}`,v:a,t:a,w:`Die dritte Wurzel hat bei ihrer Nullstelle $x=${a}$ eine senkrechte Tangente.`})];
G.nondiff={topic:'gw',title:'Stellen, an denen eine Funktion nicht differenzierbar ist',make(){
 const two=shuf(ND).slice(0,2).map(f=>f(nz(-3,3)));
 return{q:`<p>Geben Sie für die folgenden Funktionen jeweils eine Abszisse ($x$-Koordinate) an, für die diese nicht differenzierbar sind:</p>${two.map((d,i)=>`<p class="line">$${d.f}$: [[${i}]]</p>`).join('')}`,fields:two.map(d=>numv(d.v,String(d.t))),
 idee:`Nicht differenzierbar heißt: keine eindeutige Tangente. Das passiert an einem Knick (Betrag) oder an einer senkrechten Tangente (Wurzel bei $0$). Die Stelle muss im Definitionsbereich liegen.`,
 sol:two.map((d,i)=>`<p>${i+1}) $x=${d.t}$. ${d.w}</p>`).join('')}}};

/* ---------- Ableitung & Taylor ---------- */
G.taylorpoly={topic:'abl',title:'Taylorentwicklung eines Polynoms',make(){
 const x0=pick([-1,1,2]);const cs=[R(1,4),R(-4,4),R(-5,5),R(-5,5),R(-5,5)];const d1=pder(cs),d2=pder(d1),d3=pder(d2);const h=horner(cs,x0).coef;const v=`(${xm(x0)})`;
 return{q:`<p>Bestimmen Sie zur Funktion $$f(x)=${poly(cs)}$$ die Taylorentwicklung im Entwicklungspunkt $x_0=${x0}$.</p>
 <p class="line">$f'(${x0})=$ [[0]], &nbsp;$f''(${x0})=$ [[1]], &nbsp;$f'''(${x0})=$ [[2]]</p>
 <p class="line">$f(x)=${T(h[0])}+$ [[3]]$${v}+$ [[4]]$${v}^2+$ [[5]]$${v}^3+$ [[6]]$${v}^4$</p>`,
 fields:[numv(pev(d1,x0),String(pev(d1,x0))),numv(pev(d2,x0),String(pev(d2,x0))),numv(pev(d3,x0),String(pev(d3,x0))),num(h[1]),num(h[2]),num(h[3]),num(h[4])],
 idee:`Der Taylor-Koeffizient $c_k$ ist $\\frac{f^{(k)}(x_0)}{k!}$: Ableitung an der Stelle, geteilt durch die Fakultät. Bei einem Polynom ist das Ergebnis exakt dasselbe Polynom, nur nach $${v}$ sortiert. Horner liefert dieselben Zahlen als Probe.`,
 sol:`$$f'(x)=${poly(d1)},\\quad f''(x)=${poly(d2)},\\quad f'''(x)=${poly(d3)},\\quad f^{(4)}=${T(cs[0]*24)}$$<p>Auswerten bei $x_0=${x0}$: $f=${T(h[0])}$, $f'=${pev(d1,x0)}$, $f''=${pev(d2,x0)}$, $f'''=${pev(d3,x0)}$.</p>$$c_1=${pev(d1,x0)},\\ c_2=\\tfrac{${pev(d2,x0)}}{2}=${T(h[2])},\\ c_3=\\tfrac{${pev(d3,x0)}}{6}=${T(h[3])},\\ c_4=\\tfrac{${cs[0]*24}}{24}=${T(h[4])}$$`}}};

const binomQ=(p,k)=>{let r=Q.of(1);for(let j=0;j<k;j++)r=r.mul(p.sub(j));return r.div(fact(k))};
const POW=[[new Q(1,2),'\\sqrt{1+x}'],[new Q(-1,2),'\\frac{1}{\\sqrt{1+x}}'],[new Q(1,3),'\\sqrt[3]{1+x}'],[new Q(3,2),'(1+x)^{3/2}'],[Q.of(-1),'\\frac{1}{1+x}'],[Q.of(-2),'\\frac{1}{(1+x)^2}']];
G.taylorderiv={topic:'abl',title:'Ableitung aus einem Taylorpolynom ablesen',make(){
 const [p]=pick(POW);const c=[0,1,2,3,4].map(k=>binomQ(p,k));const k=pick([2,3,4,4]);const ans=c[k].mul(fact(k));
 return{q:`<p>Das Taylorpolynom $T$ vierten Grades zum Entwicklungsmittelpunkt $x_0=0$ einer (unbekannten) Funktion $f$ laute $$T(x)=${poly(c.slice().reverse())}.$$ Welchen Wert besitzt die ${['','erste','zweite','dritte','vierte'][k]} Ableitung der Funktion $f$ an der Stelle $x=0$?</p><p class="line">$f^{(${k})}(0)=$ [[0]]</p>`,fields:[num(ans)],
 idee:`Im Taylorpolynom steht vor $x^k$ nicht die Ableitung selbst, sondern $\\frac{f^{(k)}(0)}{k!}$. Rückwärts heißt das: Koeffizient mal $k!$. Häufigster Fehler in den Altklausuren war, nur den Koeffizienten einzutragen.`,
 sol:`$$\\frac{f^{(${k})}(0)}{${k}!}=${c[k].tex()}\\quad\\Rightarrow\\quad f^{(${k})}(0)=${c[k].tex()}\\cdot${fact(k)}=${ans.tex()}$$`}}};

const POW1=[[Q.of(-1),'\\frac{1}{x}'],[new Q(-1,2),'\\frac{1}{\\sqrt{x}}'],[new Q(1,2),'\\sqrt{x}'],[Q.of(-2),'\\frac{1}{x^2}'],[new Q(3,2),'x^{3/2}'],[new Q(1,3),'\\sqrt[3]{x}']];
G.taylorpow={topic:'abl',title:'Taylorpolynom 3. Grades um x₀ = 1',make(){
 const [p,ft]=pick(POW1);const c=[0,1,2,3].map(k=>binomQ(p,k));const dv=[0,1,2,3].map(k=>c[k].mul(fact(k)));
 const xp=k=>{const e=p.sub(k);return e.n===0?'1':`x^{${e.tex()}}`};
 return{q:`<p>Gegeben ist $f(x)=${ft}=x^{${p.tex()}}$. Das Taylorpolynom dritten Grades zum Entwicklungsmittelpunkt $x_0=1$ lautet:</p><p class="line">$T_3(x)=$ [[0]] $+$ [[1]]$(x-1)+$ [[2]]$(x-1)^2+$ [[3]]$(x-1)^3$</p>`,fields:c.map(x=>num(x)),
 idee:`Bei $x_0=1$ ist jede Potenz von $1$ gleich $1$. Deshalb bleiben von den Ableitungen nur die Vorfaktoren übrig. Danach durch $k!$ teilen, das wird gern vergessen.`,
 sol:`$$f'(x)=${dv[1].tex()}${xp(1)},\\quad f''(x)=${dv[2].tex()}${xp(2)},\\quad f'''(x)=${dv[3].tex()}${xp(3)}$$<p>Bei $x=1$: $f(1)=1$, $f'(1)=${dv[1].tex()}$, $f''(1)=${dv[2].tex()}$, $f'''(1)=${dv[3].tex()}$.</p>$$c_0=1,\\ c_1=${c[1].tex()},\\ c_2=\\frac{${dv[2].tex()}}{2}=${c[2].tex()},\\ c_3=\\frac{${dv[3].tex()}}{6}=${c[3].tex()}$$`}}};

G.tangent={topic:'abl',title:'Tangente von einem Punkt außerhalb des Graphen',make(){
 const c=R(1,5),a=R(2,7);const q=c-a*a;
 return{q:`<p>Gegeben ist die Funktion $g(x)=x^2+${c}$, $x\\ge0$. Gesucht ist die Tangente $t$ an den Graphen von $g$, die den Punkt $P(0\\,|\\,${q})$ enthält. Bestimmen Sie die Abszisse $a$ des Berührpunkts $B(a\\,|\\,g(a))$ und die Tangente $t(x)=mx+b$.</p><p class="line">$a=$ [[0]], &nbsp;$m=$ [[1]], &nbsp;$b=$ [[2]]</p>`,fields:[num(a),num(2*a),num(q)],
 idee:`$P$ liegt nicht auf dem Graphen. Stell dir ein Lineal vor, das in $P$ festgehalten und so lange gedreht wird, bis es die Parabel gerade berührt. Rechnerisch: allgemeine Tangente in $a$ aufstellen und verlangen, dass $P$ darauf liegt.`,
 sol:`$$t(x)=g'(a)(x-a)+g(a)=2a(x-a)+a^2+${c}$$<p>$P$ einsetzen ($x=0$): $${q}=-2a^2+a^2+${c}=${c}-a^2\\Rightarrow a^2=${a*a}\\Rightarrow a=${a}$ (wegen $x\\ge0$).</p><p>$m=g'(${a})=${2*a}$, $b=${q}$, also $t(x)=${2*a}x${pc(q)}$.</p>`}}};

const DP=[
 ()=>{const n=R(1,3),k=nz(-2,3);return{f:`x^{${n}}e^{${k===1?'':k===-1?'-':k}x}`,x:1,v:(n+k)*Math.exp(k),t:`${n+k}e^{${k}}`,w:`Produktregel: $f'(x)=${n}x^{${n-1}}e^{${k}x}+${k}x^{${n}}e^{${k}x}=(${n}+${k}x)x^{${n-1}}e^{${k}x}$. Bei $x=1$: $${n+k}e^{${k}}$.`}},
 ()=>{const a=R(1,4),c=R(1,6);const r=new Q(2*a,a*a+c);return{f:`\\ln(x^2+${c})`,x:a,v:r.val(),t:r.tex(),w:`Kettenregel: $f'(x)=\\frac{2x}{x^2+${c}}$. Bei $x=${a}$: $\\frac{${2*a}}{${a*a+c}}=${r.tex()}$.`}},
 ()=>{const [a,c]=pick([[3,16],[4,9],[1,3],[2,5],[1,8],[2,12],[3,7]]);const r=new Q(a,Math.round(Math.sqrt(a*a+c)));return{f:`\\sqrt{x^2+${c}}`,x:a,v:r.val(),t:r.tex(),w:`Kettenregel: $f'(x)=\\frac{2x}{2\\sqrt{x^2+${c}}}=\\frac{x}{\\sqrt{x^2+${c}}}$. Bei $x=${a}$: $\\frac{${a}}{\\sqrt{${a*a+c}}}=${r.tex()}$.`}},
 ()=>{const k=nz(-3,3),m=nz(-3,3),n=R(2,4);const v=n*k*m**(n-1);return{f:`(${k}x${pc(m)})^{${n}}`,x:0,v,t:String(v),w:`Kettenregel: $f'(x)=${n}(${k}x${pc(m)})^{${n-1}}\\cdot${k}$. Bei $x=0$: $${n}\\cdot(${m})^{${n-1}}\\cdot${k}=${v}$.`}},
 ()=>{const k=R(2,4);return{f:`x^2\\sin(${k}x)`,x:0,v:0,t:'0',w:`Produktregel: $f'(x)=2x\\sin(${k}x)+${k}x^2\\cos(${k}x)$. Bei $x=0$ sind beide Summanden $0$.`}},
 ()=>{const k=R(1,4);const r=new Q(k-1,1);return{f:`\\frac{e^{${k}x}}{x+1}`,x:0,v:k-1,t:r.tex(),w:`Quotientenregel: $f'(x)=\\frac{${k}e^{${k}x}(x+1)-e^{${k}x}}{(x+1)^2}$. Bei $x=0$: $\\frac{${k}-1}{1}=${k-1}$.`}}];
G.derivpt={topic:'abl',title:'Ableitung an einer Stelle',make(){
 const d=pick(DP)();
 return{q:`<p>Berechnen Sie die Ableitung von $$f(x)=${d.f}$$ an der Stelle $x_0=${d.x}$. (Eingabe z.&nbsp;B. <code>3e^2</code> oder <code>2/5</code>.)</p><p class="line">$f'(${d.x})=$ [[0]]</p>`,fields:[numv(d.v,d.t)],
 idee:`Erst die Bauart erkennen: Produkt (Produktregel), Funktion in Funktion (Kettenregel: außen ableiten, innen nachdifferenzieren), Bruch (Quotientenregel). Dann erst die Zahl einsetzen.`,
 sol:`<p>${d.w}</p>`}}};

G.rect={topic:'abl',title:'Extremwertaufgabe: größtes Rechteck unter einer Geraden',make(){
 let m,h,X;do{m=pick([new Q(1,2),Q.of(1),Q.of(2),new Q(1,3),new Q(3,2)]);h=R(2,6);X=Q.of(h).div(m)}while(!X.isInt());
 const xs=X.div(2),A=Q.of(h).mul(h).div(m.mul(4));
 return{q:`<p>Die Gerade $y=-${m.n===1&&m.d===1?'':m.tex()}x+${h}$ bildet mit den Koordinatenachsen ein Dreieck. Darin soll ein achsenparalleles Rechteck mit möglichst großer Fläche liegen, dessen eine Ecke auf der Geraden liegt (die anderen drei liegen auf den Achsen bzw. im Ursprung).</p>
 <p class="line">Zielfunktion: $A(x)=$ [[0]]$\\,x^2+$ [[1]]$\\,x$, &nbsp;$D=[0,$ [[2]]$]$</p><p class="line">Maximum bei $x^*=$ [[3]], &nbsp;$A_{\\max}=$ [[4]]</p><p class="line">Die Zielfunktion besitzt ein [[5]].</p>`,
 fields:[num(m.neg()),num(h),num(X),num(xs),num(A),sel(['globales und lokales Maximum','lokales jedoch kein globales Maximum','globales jedoch kein lokales Maximum'],0)],
 idee:`Hauptbedingung $A=x\\cdot y$ (Fläche), Nebenbedingung $y=-${m.tex()}x+${h}$ (Ecke auf der Geraden). Einsetzen macht aus zwei Unbekannten eine. Die Fläche ist eine nach unten offene Parabel: am Rand $0$, in der Mitte am größten.`,
 sol:`$$A(x)=x\\left(-${m.tex()}x+${h}\\right)=${m.neg().tex()}x^2+${h}x$$<p>Definitionsbereich: $x$ von $0$ bis zur Nullstelle der Geraden $x=${X.tex()}$.</p>$$A'(x)=${m.neg().mul(2).tex()}x+${h}=0\\Rightarrow x^*=${xs.tex()},\\quad A_{\\max}=A(${xs.tex()})=${A.tex()}$$<p>$A''<0$ und $x^*$ liegt im Inneren von $D$, an den Rändern ist $A=0$: Das Maximum ist lokal <b>und</b> global.</p>`}}};

G.cubic={topic:'abl',title:'Extrema und Wendepunkt einer kubischen Funktion',make(){
 let p,q;do{p=R(-4,3);q=R(p+1,5)}while((p+q)%2);const d=R(-5,5);const cs=[1,-3*(p+q)/2,3*p*q,d];const w=(p+q)/2;
 return{q:`<p>Gegeben ist $f(x)=${poly(cs)}$. Bestimmen Sie die Abszissen des lokalen Maximums, des lokalen Minimums und des Wendepunkts.</p><p class="line">$x_{\\max}=$ [[0]], &nbsp;$x_{\\min}=$ [[1]], &nbsp;$x_W=$ [[2]]</p>`,fields:[num(p),num(q),num(w)],
 idee:`Extrema: waagerechte Tangente ($f'=0$). Wendepunkt: dort, wo sich die Krümmung umdreht ($f''=0$); bei einer kubischen Funktion liegt er genau in der Mitte zwischen den beiden Extrema.`,
 sol:`$$f'(x)=${poly(pder(cs))}=3(${xm(p)})(${xm(q)})\\Rightarrow x=${p},\\ x=${q}$$$$f''(x)=${poly(pder(pder(cs)))}$$<p>$f''(${p})=${pev(pder(pder(cs)),p)}<0$: Maximum bei $${p}$. $f''(${q})=${pev(pder(pder(cs)),q)}>0$: Minimum bei $${q}$. $f''(x)=0\\Rightarrow x_W=${w}$.</p>`}}};

/* ---------- Integral & Partialbrüche ---------- */
G.area={topic:'int',title:'Fläche zwischen zwei Funktionsgraphen',make(){
 let x1,x2,k,f2;do{x2=R(-3,2);x1=R(x2+1,4);k=pick([-2,-1,1,2,3]);f2=[R(-2,2),R(-4,4),R(-5,5)]}while(f2[0]+k===0&&false);
 const f1=[f2[0]+k,f2[1]-k*(x1+x2),f2[2]+k*x1*x2];const y1=pev(f2,x1),y2=pev(f2,x2);const F=new Q(Math.abs(k)*(x1-x2)**3,6);
 return{q:`<p>Der Graph der Funktion $f_1(x)=${poly(f1)}$ wird vom Graphen der Funktion $f_2(x)=${poly(f2)}$ geschnitten. Berechnen Sie die Fläche zwischen den beiden Funktionsgraphen.</p>
 <p class="line">Als erstes werden die [[0]] berechnet.</p><p class="line">Es gibt hier [[1]] Schnittpunkte.</p><p class="line">Schnittpunkte (Reihenfolge $x_1>x_2$): $S_1($[[2]]$\\,|\\,$[[3]]$)$, $S_2($[[4]]$\\,|\\,$[[5]]$)$</p><p class="line">Eingeschlossene Fläche: $F=$ [[6]]</p>`,
 fields:[sel(['Schnittpunkte','Nullstellen von f₁','Extrempunkte','Wendepunkte'],0),sel(['0','1','2','3'],2),num(x1),num(y1),num(x2),num(y2),num(F)],
 idee:`Die Fläche zwischen zwei Kurven ist das Integral über „oben minus unten“. Die Grenzen sind dort, wo sich die Kurven treffen. Trick: $f_1-f_2$ ist hier eine Parabel mit Nullstellen $x_1,x_2$; die Fläche unter so einem „Bogen“ ist $\\frac{|k|}{6}(x_1-x_2)^3$.`,
 sol:`$$f_1(x)-f_2(x)=${poly([k,-k*(x1+x2),k*x1*x2])}=${k===1?'':k===-1?'-':k}(${xm(x1)})(${xm(x2)})$$<p>Schnittstellen $x_1=${x1}$, $x_2=${x2}$; $y$-Werte durch Einsetzen in $f_2$: $S_1(${x1}|${y1})$, $S_2(${x2}|${y2})$.</p>$$F=\\left|\\int_{${x2}}^{${x1}}(f_1-f_2)\\,dx\\right|=\\left|\\Big[${poly([new Q(k,3),new Q(-k*(x1+x2),2),k*x1*x2,0])}\\Big]_{${x2}}^{${x1}}\\right|=${F.tex()}$$`}}};

G.pbz={topic:'int',title:'Partialbruchzerlegung',make(){
 if(Math.random()<.5){const a=nz(-3,3),al=R(1,3),be=R(-4,5);const B=al*a+be;
  return{q:`<p>Es soll eine Partialbruchzerlegung der gebrochen rationalen Funktion $$Q(x)=\\frac{${poly([al,be])}}{${poly([1,-2*a,a*a])}}$$ durchgeführt werden. Geben Sie die gesuchten reellen Parameter $A$ und $B$ an:</p><p class="line">$Q(x)=$ [[0]]$\\dfrac{1}{${xm(a)}}+$ [[1]]$\\dfrac{1}{(${xm(a)})^2}$</p>`,fields:[num(al),num(B)],
  idee:`Der Nenner ist ein Quadrat $(${xm(a)})^2$ (binomische Formel erkennen!). Bei doppelter Nullstelle braucht man zwei Brüche: einen mit $(${xm(a)})$ und einen mit $(${xm(a)})^2$.`,
  sol:`$$\\frac{${poly([al,be])}}{(${xm(a)})^2}=\\frac{A}{${xm(a)}}+\\frac{B}{(${xm(a)})^2}\\Rightarrow ${poly([al,be])}=A(${xm(a)})+B$$<p>Koeffizientenvergleich bei $x$: $A=${al}$. Einsetzen von $x=${a}$: $B=${al*a+be}$.</p>`}}
 let a,b;do{a=R(-3,3);b=R(-3,3)}while(a===b);const A=nz(-4,4),B=nz(-4,4);const num1=[A+B,-(A*b+B*a)];
 return{q:`<p>Es soll eine Partialbruchzerlegung der gebrochen rationalen Funktion $$Q(x)=\\frac{${poly(num1)}}{${poly([1,-(a+b),a*b])}}$$ durchgeführt werden. Geben Sie die gesuchten reellen Parameter an:</p><p class="line">$Q(x)=$ [[0]]$\\dfrac{1}{${xm(a)}}+$ [[1]]$\\dfrac{1}{${xm(b)}}$</p>`,fields:[num(A),num(B)],
 idee:`Ein komplizierter Bruch wird in zwei einfache zerlegt, die man sofort integrieren kann ($\\ln$). Die Nullstellen des Nenners sagen, welche Brüche entstehen.`,
 sol:`<p>Nenner faktorisieren: $${poly([1,-(a+b),a*b])}=(${xm(a)})(${xm(b)})$.</p>$$${poly(num1)}=A(${xm(b)})+B(${xm(a)})$$<p>Zuhaltemethode: $x=${a}$ einsetzen: $${pev(num1,a)}=A\\cdot${a-b}\\Rightarrow A=${A}$. $x=${b}$ einsetzen: $${pev(num1,b)}=B\\cdot${b-a}\\Rightarrow B=${B}$.</p>`}}};

const DI=[
 ()=>{const c=R(1,3),a=R(-3,3),b=R(-4,4),d=R(-4,4);const r=new Q(a*c**3,3).add(new Q(b*c*c,2)).add(d*c);return{i:`\\int_0^{${c}}\\left(${poly([a,b,d])}\\right)dx`,v:r.val(),t:r.tex(),w:`Stammfunktion $${poly([new Q(a,3),new Q(b,2),d,0])}$, bei $${c}$ ausgewertet minus $0$: $${r.tex()}$.`}},
 ()=>{const c=R(1,2);return{i:`\\int_0^{${c}}x\\,e^{x}\\,dx`,v:(c-1)*Math.exp(c)+1,t:`${c===1?'1':'e^{2}+1'}`,w:`Partielle Integration mit $u=x$, $v'=e^x$: $\\int xe^x\\,dx=(x-1)e^x$. Also $(${c}-1)e^{${c}}-(0-1)e^0=${c===1?'1':'e^2+1'}$.`}},
 ()=>{const c=R(1,2);return{i:`\\int_0^{${c}}2x\\,e^{x^2}\\,dx`,v:Math.exp(c*c)-1,t:`e^{${c*c}}-1`,w:`Substitution $u=x^2$, $du=2x\\,dx$: $\\int e^u\\,du=e^{x^2}$. Also $e^{${c*c}}-1$.`}},
 ()=>{const k=R(1,4);return{i:`\\int_0^{\\pi/${k===1?'1':k}}\\sin(${k===1?'':k}x)\\,dx`.replace('\\pi/1','\\pi'),v:2/k,t:new Q(2,k).tex(),w:`Stammfunktion $-\\frac{1}{${k}}\\cos(${k}x)$: $-\\frac1{${k}}(\\cos\\pi-\\cos0)=\\frac{2}{${k}}$.`}},
 ()=>({i:`\\int_1^{e}\\ln x\\,dx`,v:1,t:'1',w:`Partielle Integration mit $u=\\ln x$, $v'=1$: $\\int\\ln x\\,dx=x\\ln x-x$. $(e-e)-(0-1)=1$.`}),
 ()=>{const a=R(1,3),b=R(1,4);const fr=new Q(a+b,a);return{i:`\\int_0^{${b}}\\frac{1}{x+${a}}\\,dx`,v:Math.log((a+b)/a),t:`\\ln\\left(${fr.tex()}\\right)`,w:`Stammfunktion $\\ln|x+${a}|$: $\\ln ${a+b}-\\ln ${a}=\\ln\\frac{${a+b}}{${a}}$ (Eingabe z.&nbsp;B. <code>ln(${a+b}/${a})</code>).`}},
 ()=>{const k=R(1,3);return{i:`\\int_0^{\\pi/2}\\cos^2 x\\,dx`,v:Math.PI/4,t:'\\frac{\\pi}{4}',w:`$\\cos^2x=\\frac12(1+\\cos2x)$, Stammfunktion $\\frac12x+\\frac14\\sin2x$. Ergebnis $\\frac{\\pi}{4}$.`}}];
G.defint={topic:'int',title:'Bestimmtes Integral',make(){
 const d=pick(DI)();
 return{q:`<p>Berechnen Sie das bestimmte Integral (Eingabe exakt, z.&nbsp;B. <code>e^2+1</code>, <code>pi/4</code>, <code>ln(5/2)</code>):</p>$$${d.i}$$<p class="line">Antwort: [[0]]</p>`,fields:[numv(d.v,d.t)],
 idee:`Ein bestimmtes Integral ist die (vorzeichenbehaftete) Fläche unter der Kurve. Rechnerisch: Stammfunktion finden, obere Grenze einsetzen minus untere Grenze einsetzen. Bei Produkten partielle Integration, wenn die innere Ableitung danebensteht Substitution.`,
 sol:`<p>${d.w}</p>$$${d.i}=${d.t}$$`}}};

const AD=[
 ['x\\cos x',['x\\sin x+\\cos x+C','x\\sin x-\\cos x+C','-x\\sin x+\\cos x+C','\\tfrac12x^2\\sin x+C'],'Partielle Integration: $u=x$, $v\'=\\cos x$ ⇒ $x\\sin x-\\int\\sin x\\,dx=x\\sin x+\\cos x$.'],
 ['x\\,e^{x}',['(x-1)e^{x}+C','(x+1)e^{x}+C','x\\,e^{x}+C','\\tfrac12x^2e^{x}+C'],'Partielle Integration: $u=x$, $v\'=e^x$ ⇒ $xe^x-e^x$.'],
 ['\\ln x',['x\\ln x-x+C','\\frac{1}{x}+C','x\\ln x+C','x\\ln x+x+C'],'Trick $\\ln x=1\\cdot\\ln x$, $u=\\ln x$, $v\'=1$ ⇒ $x\\ln x-\\int1\\,dx$.'],
 ['\\frac{2x}{x^2+1}',['\\ln(x^2+1)+C','\\arctan x+C','2\\ln|x|+C','-\\frac{1}{x^2+1}+C'],'Im Zähler steht die Ableitung des Nenners: $\\int\\frac{g\'}{g}=\\ln|g|$.'],
 ['\\sin x\\cos x',['\\tfrac12\\sin^2x+C','\\sin x\\cos x+C','-\\cos^2 x+C','\\tfrac12\\cos^2x+C'],'Substitution $u=\\sin x$, $du=\\cos x\\,dx$ ⇒ $\\int u\\,du=\\frac{u^2}{2}$.'],
 ['\\cos^3(2x)',['\\tfrac12\\sin(2x)-\\tfrac16\\sin^3(2x)+C','\\tfrac14\\cos^4(2x)+C','\\tfrac16\\sin^3(2x)+C','\\tfrac12\\sin(2x)+\\tfrac16\\sin^3(2x)+C'],'$\\cos^3=\\cos\\cdot(1-\\sin^2)$, Substitution $u=\\sin(2x)$, $du=2\\cos(2x)\\,dx$ ⇒ $\\frac12\\int(1-u^2)\\,du$. (Aufgabe 12 der Beispielklausur.)']];
G.antider={topic:'int',title:'Stammfunktion erkennen',make(){
 const [f,o,w]=pick(AD);const opts=shuf(o.map((t,i)=>({t:`$${t}$`,ok:i===0})));
 return{q:`<p>Klicken Sie genau die Funktion(en) an, die eine Stammfunktion von $f(x)=${f}$ ist bzw. sind.</p>[[0]]`,fields:[{k:'mc',opts}],
 idee:`Eine Stammfunktion prüft man am schnellsten rückwärts: Ableiten muss wieder $f$ ergeben. Das geht in der Klausur in 30 Sekunden pro Kandidat.`,
 sol:`<p>Richtig: $${o[0]}$. ${w}</p><p>Probe durch Ableiten ergibt wieder $${f}$.</p>`}}};

/* ---------- Vektoren ---------- */
G.triarea={topic:'vek',title:'Flächeninhalt eines Dreiecks im Raum',make(){
 let A,B,Cp,n;do{A=[R(-2,3),R(-2,3),R(-2,3)];B=[R(-2,3),R(-2,3),R(-2,3)];Cp=[R(-2,3),R(-2,3),R(-2,3)];n=dot(cross(B.map((x,i)=>x-A[i]),Cp.map((x,i)=>x-A[i])),cross(B.map((x,i)=>x-A[i]),Cp.map((x,i)=>x-A[i])))}while(n===0||n>200);
 const AB=B.map((x,i)=>x-A[i]),AC=Cp.map((x,i)=>x-A[i]),cr=cross(AB,AC);const sq=Math.round(Math.sqrt(n));const right=sq*sq===n?new Q(sq,2).tex():`\\frac12\\sqrt{${n}}`;
 let tiles=new Set([right,`\\sqrt{${n}}`,`\\frac13\\sqrt{${n}}`]);while(tiles.size<9){const m=n+nz(-6,6);if(m>1)tiles.add(`\\frac12\\sqrt{${m}}`)}tiles=shuf([...tiles]);
 return{q:`<p>Die Punkte $A(${A}),\\ B(${B}),\\ C(${Cp})$ bilden die Eckpunkte eines Dreiecks. Berechnen Sie den Flächeninhalt $F_D$ des Dreiecks. Ziehen Sie die korrekte Lösung in das Feld.</p><p class="line">$F_D=$ [[0]]</p>`,tiles,fields:[{k:'tile',ans:right}],
 idee:`Das Kreuzprodukt $\\vec{AB}\\times\\vec{AC}$ ist ein Pfeil, dessen Länge genau die Fläche des Parallelogramms aus $\\vec{AB}$ und $\\vec{AC}$ ist. Das Dreieck ist die Hälfte davon.`,
 sol:`$$\\vec{AB}=${vec(AB)},\\ \\vec{AC}=${vec(AC)},\\ \\vec{AB}\\times\\vec{AC}=${vec(cr)}$$$$F_D=\\tfrac12\\left|\\vec{AB}\\times\\vec{AC}\\right|=\\tfrac12\\sqrt{${cr.map(x=>x<0?`(${x})^2`:`${x}^2`).join('+')}}=\\tfrac12\\sqrt{${n}}${sq*sq===n?'='+right:''}$$`}}};

G.cross={topic:'vek',title:'Kreuzprodukt und Spatprodukt',make(){
 let a,b,c,s;do{a=[R(-3,3),R(-3,3),R(-3,3)];b=[R(-3,3),R(-3,3),R(-3,3)];c=[R(-3,3),R(-3,3),R(-3,3)];s=dot(cross(a,b),c)}while(s===0);const cr=cross(a,b);
 return{q:`<p>Gegeben sind $\\vec a=${vec(a)},\\ \\vec b=${vec(b)},\\ \\vec c=${vec(c)}$.</p><p class="line">$\\vec a\\times\\vec b=\\big($[[0]], [[1]], [[2]]$\\big)^T$</p><p class="line">Volumen des von $\\vec a,\\vec b,\\vec c$ aufgespannten Spats: $V=$ [[3]]</p>`,fields:[num(cr[0]),num(cr[1]),num(cr[2]),num(Math.abs(s))],
 idee:`$\\vec a\\times\\vec b$ steht senkrecht auf beiden, seine Länge ist die Grundfläche. Das Skalarprodukt mit $\\vec c$ misst die Höhe in diese Richtung. Fläche mal Höhe = Volumen, deshalb $V=|(\\vec a\\times\\vec b)\\cdot\\vec c|$.`,
 sol:`$$\\vec a\\times\\vec b=${vec([`${T(a[1])}\\cdot${a[2]<0?`(${a[2]})`:a[2]}`,'',''].map((_,i)=>cr[i]))}$$<p>Komponenten: $a_2b_3-a_3b_2=${cr[0]}$, $a_3b_1-a_1b_3=${cr[1]}$, $a_1b_2-a_2b_1=${cr[2]}$.</p>$$(\\vec a\\times\\vec b)\\cdot\\vec c=${cr.map((x,i)=>`${x<0?`(${x})`:x}\\cdot${c[i]<0?`(${c[i]})`:c[i]}`).join('+')}=${s}\\Rightarrow V=${Math.abs(s)}$$`}}};

G.lindep={topic:'vek',title:'Parameter für lineare Abhängigkeit',make(){
 let v2,v3,y,z,Cc,D0,a;do{v2=[R(-3,5),R(-3,5),R(-3,5)];v3=[R(-3,5),R(-3,5),R(-3,5)];y=R(-3,4);z=R(-3,4);Cc=v2[1]*v3[2]-v2[2]*v3[1];D0=det([[0,v2[0],v3[0]],[y,v2[1],v3[1]],[z,v2[2],v3[2]]]);}while(Cc===0||D0%Cc!==0||Math.abs(D0/Cc)>9);a=-D0/Cc;
 return{q:`<p>Gegeben seien die Vektoren $\\vec v_1=(a,${y},${z})^T$, $\\vec v_2=(${v2})^T$ und $\\vec v_3=(${v3})^T$ mit $a\\in\\mathbb{R}$. Bestimmen Sie $a$ so, dass die drei Vektoren linear abhängig sind.</p><p class="line">$a=$ [[0]]</p>`,fields:[num(a)],
 idee:`Drei Vektoren im Raum sind linear abhängig, wenn sie flach in einer Ebene liegen. Dann hat der aufgespannte Spat das Volumen $0$, also ist die Determinante $0$.`,
 sol:`$$\\det\\begin{pmatrix}a&${v2[0]}&${v3[0]}\\\\${y}&${v2[1]}&${v3[1]}\\\\${z}&${v2[2]}&${v3[2]}\\end{pmatrix}=${Cc}a${pc(D0)}=0\\Rightarrow a=${a}$$<p>(Entwicklung nach der ersten Spalte; der Faktor vor $a$ ist die Unterdeterminante $${v2[1]}\\cdot${v3[2]<0?`(${v3[2]})`:v3[2]}-${v2[2]<0?`(${v2[2]})`:v2[2]}\\cdot${v3[1]<0?`(${v3[1]})`:v3[1]}=${Cc}$.)</p>`}}};

/* ---------- Lineare Algebra ---------- */
G.det4={topic:'la',title:'Determinante einer 4×4-Matrix',make(){
 let M,d;do{M=[0,1,2,3].map(()=>[0,1,2,3].map(()=>Math.random()<.55?0:nz(-3,4)));d=det(M)}while(d===0||Math.abs(d)>60);
 const zr=M.map(r=>r.filter(x=>!x).length),zc=[0,1,2,3].map(j=>M.filter(r=>!r[j]).length);const br=zr.indexOf(Math.max(...zr)),bc=zc.indexOf(Math.max(...zc));
 const useRow=zr[br]>=zc[bc];const terms=[];for(let k=0;k<4;k++){const i=useRow?br:k,j=useRow?k:bc;if(!M[i][j])continue;const md=det(minor(M,i,j));terms.push(`${(i+j)%2?'-':'+'}${M[i][j]<0?`(${M[i][j]})`:M[i][j]}\\cdot\\det${mat(minor(M,i,j),'pmatrix')}\\,[=${md}]`)}
 return{q:`<p>Berechnen Sie die folgende Determinante:</p>$$\\det${mat(M,'bmatrix')}$$<p class="line">Antwort: [[0]]</p>`,fields:[num(d)],
 idee:`Die Determinante misst, wie stark die Matrix Volumen streckt (mit Vorzeichen für Spiegelung). Rechnen: nach der Zeile oder Spalte mit den meisten Nullen entwickeln, denn jede Null spart einen ganzen Unterdeterminanten-Term. Vorzeichen nach dem Schachbrett $\\begin{smallmatrix}+&-\\\\-&+\\end{smallmatrix}$.`,
 sol:`<p>Entwicklung nach der ${useRow?(br+1)+'. Zeile':(bc+1)+'. Spalte'} (${useRow?zr[br]:zc[bc]} Nullen):</p>$$\\begin{gathered}${terms.join('\\\\')}\\end{gathered}$$<p>Summe: $\\det=${d}$.</p>`}}};

G.inv2={topic:'la',title:'Inverse einer 2×2-Matrix',make(){
 let a,b,c,d,D;do{a=R(-4,10);b=R(-4,10);c=R(-4,6);d=R(-4,6);D=a*d-b*c}while(D===0||Math.abs(D)>6);
 return{q:`<p>Bestimmen Sie die folgende inverse Matrix:</p>$$\\begin{bmatrix}${a}&${b}\\\\${c}&${d}\\end{bmatrix}^{-1}=\\frac{1}{${D}}\\begin{bmatrix}x_{11}&x_{12}\\\\x_{21}&x_{22}\\end{bmatrix}$$<p class="line">$x_{11}=$ [[0]], &nbsp;$x_{12}=$ [[1]]</p><p class="line">$x_{21}=$ [[2]], &nbsp;$x_{22}=$ [[3]]</p>`,fields:[num(d),num(-b),num(-c),num(a)],
 idee:`Merkregel für $2\\times2$: Hauptdiagonale tauschen, Nebendiagonale Vorzeichen wechseln, durch die Determinante teilen. Der Faktor $\\frac1{${D}}$ steht schon davor, also kommt in die Matrix nur „getauscht und umgedreht“.`,
 sol:`$$\\det=${a}\\cdot${d<0?`(${d})`:d}-${b<0?`(${b})`:b}\\cdot${c<0?`(${c})`:c}=${D},\\qquad A^{-1}=\\frac1{${D}}\\begin{bmatrix}${d}&${-b}\\\\${-c}&${a}\\end{bmatrix}$$<p>Probe: $A\\cdot A^{-1}=E$.</p>`}}};

G.rank={topic:'la',title:'Rang einer Matrix',make(){
 const M=[0,1,2,3].map(()=>[0,1,2,3].map(()=>R(0,2)?R(0,2):0));const t=Math.random();
 if(t<.35)M[3]=M[0].map((x,j)=>x+M[1][j]);else if(t<.55)M[3]=[0,0,0,0];else if(t<.7){M[2]=M[0].map(x=>2*x);}
 const {rk,E}=rank(M);
 return{q:`<p>Bestimmen Sie den Rang $r$ der folgenden Matrix:</p>$$${mat(M,'bmatrix')}$$<p class="line">Es ist $r=$ [[0]]</p>`,fields:[num(rk)],
 idee:`Der Rang zählt, wie viele Zeilen wirklich „neue Richtungen“ bringen. Eine Nullzeile oder eine Zeile, die Summe/Vielfaches anderer ist, zählt nicht. Gauß bringt die Matrix auf Stufenform; die Zahl der Nicht-Null-Zeilen ist der Rang.`,
 sol:`<p>Gauß-Elimination (bis zur reduzierten Stufenform):</p>$$${mat(E,'bmatrix')}$$<p>Nicht-Null-Zeilen: $r=${rk}$.</p>`}}};

G.dims={topic:'la',title:'Dimensionen von Vektorräumen',make(){
 let V1;if(Math.random()<.3){const b=[nz(-2,3),R(-2,3)];V1=[b,b.map(x=>2*x),b.map(x=>-x)]}else V1=[[R(-2,3),R(-2,3)],[R(-2,3),R(-2,3)],[R(-2,3),R(-2,3)]];
 let d1=rank(V1).rk;if(d1===0){V1[0]=[1,2];d1=rank(V1).rk}
 let V2=Math.random()<.4?(()=>{const b=[R(1,3),R(-2,3),R(1,3)];return[b,b.map(x=>-2*x)]})():[[R(-2,3),R(-2,3),R(1,3)],[R(-2,3),R(1,3),R(-2,3)]];const d2=rank(V2).rk;
 const P=pick([['\\{a+bx^2\\mid a,b\\in\\mathbb{R}\\}',2,'Basis $1, x^2$'],['\\{a+bx+cx^2\\mid a,b,c\\in\\mathbb{R}\\}',3,'Basis $1,x,x^2$'],['\\{ax+bx^3\\mid a,b\\in\\mathbb{R}\\}',2,'Basis $x,x^3$'],['\\{a(x+1)+b(2x+2)\\mid a,b\\in\\mathbb{R}\\}',1,'$2x+2=2(x+1)$, also nur eine Richtung: Basis $x+1$']]);
 const sp=(vs,s)=>`\\left\\{${vs.map((v,i)=>`${s[i]}${vec(v)}`).join('+')}\\,\\middle|\\,${s.slice(0,vs.length).join(',')}\\in\\mathbb{R}\\right\\}`;
 return{q:`<p>Geben Sie die Dimensionen der folgenden Vektorräume an:</p><p class="line">$V_1=${sp(V1,['a','b','c'])}$: &nbsp;$\\dim(V_1)=$ [[0]]</p><p class="line">$V_2=${sp(V2,['a','b'])}$: &nbsp;$\\dim(V_2)=$ [[1]]</p><p class="line">$V_3=${P[0]}$: &nbsp;$\\dim(V_3)=$ [[2]]</p>`,fields:[num(d1),num(d2),num(P[1])],
 idee:`Dimension = Anzahl unabhängiger Richtungen. Im $\\mathbb{R}^2$ gibt es höchstens 2, egal wie viele Vektoren man hinschreibt. Parallele Vektoren zählen nur einmal.`,
 sol:`<p>$V_1$: Rang der Vektoren $${vec(V1[0])},${vec(V1[1])},${vec(V1[2])}$ ist $${d1}$${d1===1?' (alle parallel)':' (im $\\mathbb{R}^2$ höchstens 2)'}.</p><p>$V_2$: ${d2===1?'die beiden Vektoren sind Vielfache voneinander, also $1$':'zwei nicht parallele Vektoren, also $2$'}.</p><p>$V_3$: ${P[2]}, also $${P[1]}$.</p>`}}};

G.lgsparam={topic:'la',title:'Lineares Gleichungssystem mit Parameter',make(){
 const k=R(1,5),al=R(1,3),be=R(1,3),p=R(-3,4),q=R(-3,4);let m;do m=nz(-6,6);while(Math.abs(m)===k);const vals=shuf([k,-k,m]).map(String);const geo=['einen Punkt','eine Gerade','eine Ebene','die leere Menge'];
 return{q:`<p>Gegeben sei das lineare Gleichungssystem (LGS) $$\\begin{aligned}x+${al===1?'':al}y+z&=${p}\\\\y+${be===1?'':be}z&=${q}\\\\(a^2-${k*k})z&=a-${k}\\end{aligned}$$ mit dem Parameter $a\\in\\mathbb{R}$.</p>
 <p class="line">Das LGS besitzt unendlich viele Lösungen für $a=$ [[0]]. In diesem Fall stellt die Lösung [[1]] dar.</p><p class="line">Das LGS besitzt keine Lösung für $a=$ [[2]]. In diesem Fall stellt die Lösung [[3]] dar.</p><p class="line">Das LGS besitzt genau eine Lösung für $a=$ [[4]]. In diesem Fall stellt die Lösung [[5]] dar.</p>`,
 fields:[sel(vals,vals.indexOf(String(k))),sel(geo,1),sel(vals,vals.indexOf(String(-k))),sel(geo,3),sel(vals,vals.indexOf(String(m))),sel(geo,0)],
 idee:`Alles hängt an der letzten Zeile $(a-${k})(a+${k})z=a-${k}$. Steht dort $0=0$, ist $z$ frei: eine Unbekannte frei heißt im Raum eine Gerade. Steht dort $0=\\text{Zahl}\\neq0$, ist das ein Widerspruch: leere Menge. Sonst ist $z$ eindeutig und damit alles: ein Punkt.`,
 sol:`<p>Letzte Zeile: $(a-${k})(a+${k})z=a-${k}$.</p><ul><li>$a=${k}$: $0\\cdot z=0$, $z$ frei ⇒ unendlich viele Lösungen, <b>eine Gerade</b> (ein freier Parameter).</li><li>$a=${-k}$: $0\\cdot z=${-2*k}$ ⇒ Widerspruch, <b>die leere Menge</b>.</li><li>sonst (z.&nbsp;B. $a=${m}$): $z=\\frac{1}{a+${k}}$ eindeutig ⇒ <b>ein Punkt</b>.</li></ul>`}}};

G.pumps={topic:'la',title:'Lineares Gleichungssystem aufstellen (Pumpen)',make(){
 let p,V,r1,r2,T1,T2,t1,t3,g,ok=false;
 while(!ok){p=[R(2,15),R(2,15),R(2,15)];r1=pick([[0,1],[1,2]]);r2=pick([[0,2],[1,2]]);if(r1[0]===1&&r2[0]===1)continue;t1=6*R(1,8);t3=6*R(1,8);if(t1===t3)continue;V=t1*p[0]+t3*p[2];
  const s1=p[r1[0]]+p[r1[1]],s2=p[r2[0]]+p[r2[1]];if(V%s1||V%s2||V>800)continue;T1=V/s1;T2=V/s2;g=gcd(gcd(t1,t3),V);ok=true}
 const nm=i=>['eins','zwei','drei'][i];const row1=[0,1,2].map(i=>r1.includes(i)?1:0),row2=[0,1,2].map(i=>r2.includes(i)?1:0),row3=[t1/g,0,t3/g];
 return{q:`<p>Ein Wasserbehälter mit einem Volumen von $${V}$ Litern kann durch drei Pumpen gefüllt werden. Die Befüllung dauert $${T1}$ Minuten, wenn Pumpe ${nm(r1[0])} und Pumpe ${nm(r1[1])} gleichzeitig laufen, und $${T2}$ Minuten, wenn Pumpe ${nm(r2[0])} und Pumpe ${nm(r2[1])} gleichzeitig laufen. Die Befüllung kann auch dadurch erreicht werden, dass die erste Pumpe $${t1}$ Minuten und gleichzeitig die dritte Pumpe $${t3}$ Minuten läuft. Wie viele Liter pro Minute fördert jede einzelne Pumpe?</p>
 <p>Vervollständigen Sie das lineare Gleichungssystem mit den Pumpleistungen $p_1,p_2,p_3$ (Liter pro Minute) mit ganzen Zahlen $a,\\dots,f$. Die Lösung des Systems ist <b>nicht</b> erforderlich.</p>
 $$\\begin{pmatrix}a&1&b\\\\c&d&1\\\\e&0&f\\end{pmatrix}\\begin{pmatrix}p_1\\\\p_2\\\\p_3\\end{pmatrix}=\\begin{pmatrix}${V/T1}\\\\${V/T2}\\\\${V/g}\\end{pmatrix}$$
 <p class="line">$a=$ [[0]] $b=$ [[1]] $c=$ [[2]] $d=$ [[3]] $e=$ [[4]] $f=$ [[5]]</p>`,
 fields:[num(row1[0]),num(row1[2]),num(row2[0]),num(row2[1]),num(row3[0]),num(row3[2])],
 idee:`Leistung mal Zeit = Volumen. Laufen zwei Pumpen $T$ Minuten zusammen: $T(p_i+p_j)=V$, also $p_i+p_j=V/T$. In jeder Zeile steht $1$ bei den beteiligten Pumpen und $0$ bei der unbeteiligten. Die rechte Seite verrät, durch welche Zahl die Zeile geteilt wurde.`,
 sol:`$$\\begin{aligned}${T1}(p_${r1[0]+1}+p_${r1[1]+1})&=${V}\\ \\Rightarrow\\ p_${r1[0]+1}+p_${r1[1]+1}=${V/T1}\\\\${T2}(p_${r2[0]+1}+p_${r2[1]+1})&=${V}\\ \\Rightarrow\\ p_${r2[0]+1}+p_${r2[1]+1}=${V/T2}\\\\${t1}p_1+${t3}p_3&=${V}\\ \\Rightarrow\\ ${row3[0]}p_1+${row3[2]}p_3=${V/g}\\ (\\text{durch }${g})\\end{aligned}$$<p>Also $a=${row1[0]},\\ b=${row1[2]},\\ c=${row2[0]},\\ d=${row2[1]},\\ e=${row3[0]},\\ f=${row3[2]}$. (Zur Kontrolle: $p=(${p})$ L/min.)</p>`}}};

G.uvr={topic:'la',title:'Untervektorräume des ℝ²',make(){
 const m=nz(-4,4),b=nz(-3,3);const pool=[[`\\{(x,y)\\mid y=${m}x${pc(b)},\\ x,y\\in\\mathbb{R}\\}`,0,`Gerade, die nicht durch den Ursprung geht: $(0,0)$ fehlt.`],[`\\{(x,y)\\mid y=${m}x,\\ x,y\\in\\mathbb{R}\\}`,1,`Ursprungsgerade: abgeschlossen unter Addition und Vervielfachung.`],
 [`\\{(x,y)\\mid y=x^2,\\ x,y\\in\\mathbb{R}\\}`,0,`$(1,1)$ liegt drin, $2\\cdot(1,1)=(2,2)$ nicht ($4\\neq2$).`],[`\\{(x,y)\\mid x\\ge0,\\ x,y\\in\\mathbb{R}\\}`,0,`$(1,0)$ liegt drin, $-1\\cdot(1,0)$ nicht.`],[`\\{(x,y)\\mid x=0,\\ y\\in\\mathbb{R}\\}`,1,`Die $y$-Achse ist eine Ursprungsgerade.`],[`\\{(x,y)\\mid x\\cdot y=0\\}`,0,`$(1,0)+(0,1)=(1,1)$ liegt nicht drin (Achsenkreuz ist nicht additiv abgeschlossen).`],[`\\{(0,0)\\}`,1,`Der Nullraum ist immer ein Untervektorraum.`]];
 let s;do s=shuf(pool).slice(0,3);while(!s.some(x=>x[1]));
 return{q:`<p>Klicken Sie genau die wahren Aussagen an. Die Menge …</p>[[0]]`,fields:[{k:'mc',opts:s.map(x=>({t:`$${x[0]}$ ist ein Untervektorraum des $\\mathbb{R}^2$.`,ok:!!x[1]}))}],
 idee:`Im $\\mathbb{R}^2$ gibt es nur drei Sorten Untervektorräume: den Nullpunkt allein, Geraden durch den Ursprung und die ganze Ebene. Schnelltest: Liegt $(0,0)$ drin? Wenn nein, sofort fertig.`,
 sol:`<ul>${s.map(x=>`<li>$${x[0]}$: <b>${x[1]?'ja':'nein'}</b>. ${x[2]}</li>`).join('')}</ul>`}}};

G.basis={topic:'la',title:'Basis eines Vektorraums',make(){
 const mk3=()=>{let v,r;const dep=Math.random()<.45;do{v=[[R(-3,3),R(-3,3),R(-3,3)],[R(-3,3),R(-3,3),R(-3,3)]];v.push(dep?v[0].map((x,i)=>x+R(1,2)*v[1][i]):[R(-3,3),R(-3,3),R(-3,3)]);r=rank(v).rk}while(dep?r!==2:false);return{v,ok:rank(v).rk===3,w:'$\\mathbb{R}^3$'}};
 const mk2=()=>{const n=pick([2,3]);let v=[...Array(n)].map(()=>[R(-3,3),R(-3,3)]);if(n===2&&Math.random()<.4)v[1]=v[0].map(x=>-2*x);return{v,ok:n===2&&rank(v).rk===2,w:'$\\mathbb{R}^2$'}};
 const s=[mk3(),mk2()];const none=!s.some(x=>x.ok);const items=shuf(s.map(x=>({t:`${x.v.map(vec).map(t=>`$${t}$`).join(', ')} bilden eine Basis des ${x.w}.`,ok:x.ok,x})));items.splice(R(0,2),0,{t:'Keine der anderen Aussagen ist wahr.',ok:none});
 return{q:`<p>Klicken Sie genau die wahren Aussagen an:</p>[[0]]`,fields:[{k:'mc',opts:items.map(i=>({t:i.t,ok:i.ok}))}],
 idee:`Eine Basis des $\\mathbb{R}^n$ hat genau $n$ Vektoren, die nicht in einer gemeinsamen kleineren Ebene/Gerade liegen. Erst zählen (3 Vektoren im $\\mathbb{R}^2$: nie Basis), dann Unabhängigkeit prüfen (Determinante $\\neq0$).`,
 sol:`<ul>${s.map(x=>`<li>${x.v.map(vec).map(t=>`$${t}$`).join(', ')}: ${x.v.length!==x.v[0].length?`${x.v.length} Vektoren im ${x.w}, also keine Basis.`:`Determinante $${det(x.v)}$, also ${x.ok?'<b>Basis</b>':'linear abhängig, <b>keine</b> Basis'}.`}</li>`).join('')}<li>„Keine der anderen Aussagen ist wahr“: <b>${none?'wahr':'falsch'}</b>.</li></ul>`}}};

/* ===== Ziehen ===== */
function makeQ(id){const g=G[id];const o=g.make();o.id=id;o.topic=g.topic;o.title=g.title;return o}
function examSet(){const out=[];for(const [t,n] of Object.entries(EXAM_MIX)){const ids=shuf(Object.keys(G).filter(k=>G[k].topic===t));for(let i=0;i<n;i++)out.push(ids[i%ids.length])}return shuf(out).map(makeQ)}
return {G,makeQ,examSet,TOPICS,LINKS,EXAM_MIX};})();
