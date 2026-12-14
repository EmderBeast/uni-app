/* Erklärungen für die Karteikarten (13.12.2026): Zeichen-Lexikon und „In einfachen Worten“ je Mathe-Thema.
   Farben: \ca \cb \cc \cd (KaTeX-Makros in index.html). Zahlen, die verrechnet werden, und ihr Ergebnis haben dieselbe Farbe.
   p = Titel des Lernplan-Tags (WEEKS in index.html), an dem das Thema erklärt wird. Neue Karten kommen erst ab diesem Tag
   (oder früher, wenn Emre die Erklärung selbst geöffnet hat). */
window.KERKL=(function(){
const S=String.raw;
// [Erkennung (RegExp auf dem TeX-Text der Karte), Zeichen (TeX), Name, Erklärung mit Beispiel]
const SYM=[
 [/\\in(?![a-zA-Z])/,S`\in`,'ist Element von',S`„liegt drin“. $2\in\{1,2,3\}$ heißt: Die 2 steht in der Menge.`],
 [/\\notin/,S`\notin`,'ist kein Element von',S`„liegt nicht drin“. $5\notin\{1,2,3\}$.`],
 [/\\cup/,S`\cup`,'vereinigt mit',S`Alles, was in $A$ **oder** in $B$ liegt (auch in beiden), jede Zahl nur einmal. $\{\ca{1},\ca{2},\ca{3}\}\cup\{\cb{2},\cb{4}\}=\{\ca{1},\ca{2},\ca{3},\cb{4}\}$.`],
 [/\\cap/,S`\cap`,'geschnitten mit',S`Nur das, was in $A$ **und** in $B$ liegt. $\{1,\cc{2},3\}\cap\{\cc{2},4\}=\{\cc{2}\}$.`],
 [/\\setminus/,S`\setminus`,'ohne',S`Was in $A$ liegt, aber nicht in $B$. $\{\ca{1},2,\ca{3}\}\setminus\{2,4\}=\{\ca{1},\ca{3}\}$.`],
 [/\\lor/,S`\lor`,'oder',S`Mindestens eine der beiden Aussagen stimmt. „$x\in A \lor x\in B$“: $x$ liegt in $A$ oder in $B$.`],
 [/\\land/,S`\land`,'und',S`Beide Aussagen müssen stimmen. „$x\in A \land x\in B$“: $x$ liegt in $A$ und in $B$.`],
 [/\\mid/,S`\{x\mid\dots\}`,'die Menge aller x, für die gilt …',S`Der senkrechte Strich heißt „für die gilt“. $\{x\in\mathbb{N}\mid x<4\}=\{1,2,3\}$.`],
 [/\\subset/,S`\subset`,'ist Teilmenge von',S`Alles aus der linken Menge steckt auch in der rechten. $\{1,2\}\subset\{1,2,3\}$.`],
 [/\\emptyset/,S`\emptyset`,'leere Menge',S`Eine Menge ohne Inhalt. $\{1,2\}\cap\{3,4\}=\emptyset$.`],
 [/\\mathbb\{N\}/,S`\mathbb{N}`,'natürliche Zahlen',S`$1,2,3,4,\dots$ (in dieser Vorlesung ohne die 0). Mit der 0: $\mathbb{N}_0$.`],
 [/\\mathbb\{Z\}/,S`\mathbb{Z}`,'ganze Zahlen',S`$\dots,-2,-1,0,1,2,\dots$, also auch die negativen.`],
 [/\\mathbb\{Q\}/,S`\mathbb{Q}`,'rationale Zahlen',S`Alle Brüche, z. B. $\tfrac12$, $-\tfrac34$, $0{,}\overline{3}=\tfrac13$.`],
 [/\\mathbb\{R\}/,S`\mathbb{R}`,'reelle Zahlen',S`Alle Zahlen auf dem Zahlenstrahl, auch $\sqrt2\approx1{,}414$ und $\pi\approx3{,}14$.`],
 [/\\mathbb\{C\}/,S`\mathbb{C}`,'komplexe Zahlen',S`Zahlen der Form $a+bi$ mit $i^2=-1$, z. B. $3+4i$.`],
 [/\\le(?![a-zA-Z])|\\leq/,S`\le`,'kleiner oder gleich',S`$3\le3$ stimmt, $3<3$ nicht. Bei $\ge$ genauso: größer oder gleich.`],
 [/\\ge(?![a-zA-Z])|\\geq/,S`\ge`,'größer oder gleich',S`$5\ge2$ und $2\ge2$ stimmen beide.`],
 [/\\infty/,S`\infty`,'unendlich',S`Keine Zahl, sondern „immer weiter“. $[2,\infty)$: alle Zahlen ab 2.`],
 [/[[(]\s*-?\d+(\{,\}\d+)?\s*,\s*-?(\d|\\infty)/,S`[a,b]`,'Intervall',S`Alle Zahlen von $a$ bis $b$. Eckige Klammer: Randzahl gehört dazu, runde: nicht. $[1,3)$ enthält $1$ und $2{,}9$, aber nicht $3$.`],
 [/\\sum/,S`\sum`,'Summe',S`„Zähle zusammen“. $\sum_{k=1}^{3}k=\ca{1}+\ca{2}+\ca{3}=\ca{6}$: $k$ läuft von 1 bis 3.`],
 [/\\prod/,S`\prod`,'Produkt',S`„Multipliziere“. $\prod_{k=1}^{3}k=\ca{1}\cdot\ca{2}\cdot\ca{3}=\ca{6}$.`],
 [/\\Rightarrow|\\implies/,S`\Rightarrow`,'daraus folgt',S`Links steht der Grund, rechts die Folgerung. $x=2\Rightarrow x^2=4$.`],
 [/\\Leftrightarrow|\\iff/,S`\Leftrightarrow`,'genau dann, wenn',S`Beide Seiten sagen dasselbe. $x+1=3\Leftrightarrow x=2$.`],
 [/\\circ/,S`g\circ f`,'verkettet',S`Erst $f$ rechnen, das Ergebnis in $g$ stecken. $f(x)=x+1$, $g(x)=x^2$: $(g\circ f)(2)=g(\ca{3})=\ca{9}$.`],
 [/\\to(?![a-zA-Z])|\\rightarrow/,S`\to`,'geht nach / bildet ab auf',S`$f:D\to B$: $f$ nimmt Zahlen aus $D$ und liefert Zahlen in $B$. Bei Grenzwerten: $x\to2$ heißt „$x$ kommt der 2 beliebig nahe“.`],
 [/\|[^|]+\|/,S`|x|`,'Betrag',S`Abstand zur Null, immer $\ge0$. $|-3|=3$, $|3|=3$. $|x-5|$ ist der Abstand von $x$ zur 5.`],
 [/\\bar\s*z|\\overline\{?\d*\s*[+-]/,S`\bar z`,'konjugiert komplex',S`Vorzeichen vor dem $i$ umdrehen. $\overline{3+4i}=3-4i$.`],
 [/(^|[^a-z\\])i\^2|\\operatorname\{Im\}|\d\s*i\b|[+-]\s*i\b/,S`i`,'imaginäre Einheit',S`Eine neue Zahl mit $i^2=-1$. Damit geht $\sqrt{-9}=3i$.`],
 [/\\sqrt/,S`\sqrt{\;}`,'Wurzel',S`Welche nicht-negative Zahl ergibt mal sich selbst das? $\sqrt{9}=3$, weil $3\cdot3=9$.`],
 [/\\log|\\lg/,S`\log_a`,'Logarithmus',S`Frage nach dem Exponenten: $\log_2 8=3$, weil $2^3=8$. $\lg$ ist $\log_{10}$.`],
 [/\\ln/,S`\ln`,'natürlicher Logarithmus',S`Logarithmus zur Basis $e\approx2{,}718$. $\ln e=1$, $\ln1=0$.`],
 [/\\lim/,S`\lim`,'Grenzwert',S`Wohin läuft der Wert, wenn $x$ immer näher an eine Stelle kommt? $\lim_{x\to2}(x+1)=3$.`],
 [/\\int/,S`\int`,'Integral',S`Fläche unter dem Graphen (bzw. Stammfunktion). $\int_0^2 3\,dx=3\cdot2=6$: Rechteck 3 hoch, 2 breit.`],
 [/\\vec/,S`\vec a`,'Vektor',S`Ein Pfeil mit Richtung und Länge, z. B. $\vec a=(3,4)^T$: 3 nach rechts, 4 nach oben.`],
 [/\\times/,S`\times`,'Kreuzprodukt',S`Aus zwei Pfeilen im Raum wird ein neuer Pfeil, der auf beiden senkrecht steht.`],
 [/\\varphi|\\alpha/,S`\varphi,\ \alpha`,'Winkel',S`Griechische Buchstaben für Winkel, z. B. $\varphi=90^\circ$.`],
 [/\\pi/,S`\pi`,'Pi',S`$\pi\approx3{,}14$; im Bogenmaß ist $\pi$ eine halbe Drehung ($180^\circ$).`],
 [/\\pm/,S`\pm`,'plus oder minus',S`$x=\pm2$ heißt: $x=2$ oder $x=-2$.`],
 [/\\approx/,S`\approx`,'ungefähr',S`$\sqrt2\approx1{,}41$.`],
 [/\\neq?(?![a-zA-Z])/,S`\ne`,'ungleich',S`$3\ne4$.`],
 [/f'|f''|\\prime/,S`f'(x)`,'Ableitung',S`Die Steigung des Graphen an der Stelle $x$. $f(x)=x^2\Rightarrow f'(x)=2x$, bei $x=3$ also Steigung $6$.`],
 [/\\det/,S`\det`,'Determinante',S`Eine Zahl, die man aus einer quadratischen Matrix ausrechnet. $\det\begin{pmatrix}2&1\\3&4\end{pmatrix}=\ca{2\cdot4}-\cb{1\cdot3}=\ca{8}-\cb{3}=5$.`],
 [/\^T|\^\{T\}/,S`A^T`,'transponiert',S`Zeilen werden zu Spalten. $\begin{pmatrix}1&2\\3&4\end{pmatrix}^T=\begin{pmatrix}1&3\\2&4\end{pmatrix}$.`],
 [/\^\{-1\}/,S`A^{-1},\ f^{-1}`,'Inverse / Umkehrfunktion',S`Macht die Operation rückgängig. $f(x)=2x\Rightarrow f^{-1}(x)=\tfrac x2$.`],
 [/\\forall/,S`\forall`,'für alle',S`$\forall x\in\mathbb{R}: x^2\ge0$: Für jede reelle Zahl gilt das.`],
 [/\\exists/,S`\exists`,'es gibt',S`$\exists x: x^2=4$: Mindestens ein $x$ erfüllt das (hier $2$ und $-2$).`],
 [/\\partial/,S`\partial`,'partielle Ableitung',S`Ableiten nach einer Variablen, die anderen bleiben fest.`]
];
// Themen: Schlüssel = Teil|Kartenthema
const T={
'T1|Mengen':{p:'Mengen, Zahlbereiche, Potenz- und Logarithmenregeln',e:S`Eine **Menge** ist ein Sack mit Dingen, meistens Zahlen, z. B. $A=\{\ca{1},\ca{2},\ca{3}\}$ und $B=\{\cb{2},\cb{4}\}$. Mit zwei Mengen kann man drei Dinge tun (blau = aus $A$, rot = aus $B$):
**Vereinigung** $A\cup B$ (alles zusammenschütten): $\{\ca{1},\ca{2},\ca{3},\cb{4}\}$. Die 2 steht in beiden, kommt aber nur einmal rein.
**Schnitt** $A\cap B$ (nur, was in beiden liegt): $\{\cc{2}\}$.
**Differenz** $A\setminus B$ ($A$ ohne das, was auch in $B$ ist): $\{\ca{1},\ca{3}\}$.
Die Kurzschrift $\{x\mid x\in A\lor x\in B\}$ liest du so: „alle $x$, für die gilt: $x$ liegt in $A$ oder $x$ liegt in $B$“. Das ist genau die Vereinigung.`},
'T1|Zahlenmengen':{p:'Mengen, Zahlbereiche, Potenz- und Logarithmenregeln',e:S`Die Zahlenmengen sind wie Schachteln, jede passt in die nächste:
$\mathbb{N}$ (Zählzahlen $1,2,3,\dots$) $\subset\mathbb{Z}$ (dazu $0$ und negative) $\subset\mathbb{Q}$ (Brüche) $\subset\mathbb{R}$ (alle Zahlen auf dem Zahlenstrahl) $\subset\mathbb{C}$ (komplexe Zahlen).
Beispiel: $-3$ ist in $\mathbb{Z}$, aber nicht in $\mathbb{N}$. $\tfrac12$ ist in $\mathbb{Q}$, aber nicht in $\mathbb{Z}$. $\sqrt2$ ist in $\mathbb{R}$, aber kein Bruch.`},
'T1|Intervalle':{p:'Mengen, Zahlbereiche, Potenz- und Logarithmenregeln',e:S`Ein **Intervall** ist ein Stück vom Zahlenstrahl. $[1,4]$ heißt: alle Zahlen von 1 bis 4, beide Ränder dabei. $(1,4)$: ohne die Ränder. $[1,4)$: 1 dabei, 4 nicht.
Schnitt zweier Intervalle = das Stück, wo beide überlappen: $[1,4]\cap(2,6)=(2,4]$. Mal dir die beiden Stücke übereinander auf einen Zahlenstrahl, dann siehst du es sofort.`},
'T1|Betrag':{p:'Gleichungen, Ungleichungen, Beträge, Summenzeichen',e:S`Der **Betrag** $|x|$ ist der Abstand zur Null: $|-5|=5$. $|x-3|$ ist der Abstand von $x$ zur 3.
Beispiel $|x-3|\le2$: Abstand zur 3 höchstens 2, also von $\ca{3}-\ca{2}=\ca{1}$ bis $\cb{3}+\cb{2}=\cb{5}$. Lösung $[\ca{1},\cb{5}]$.
Rechnerisch macht man zwei Fälle: Inhalt positiv (Striche weglassen) und Inhalt negativ (mit $-1$ malnehmen).`},
'T1|Summen und Produkte':{p:'Gleichungen, Ungleichungen, Beträge, Summenzeichen',e:S`Das **Summenzeichen** $\sum$ ist eine Rechen-Schleife. $\sum_{i=1}^{4}(2i+1)$ heißt: Setz für $i$ nacheinander $1,2,3,4$ ein und zähle alles zusammen:
$\ca{3}+\ca{5}=\ca{8}$, $\ca{8}+\cb{7}=\cb{15}$, $\cb{15}+\cc{9}=\cc{24}$.
Das Produktzeichen $\prod$ funktioniert genauso, nur mit Malnehmen: $\prod_{i=2}^{4}i=\ca{2}\cdot\ca{3}\cdot\cb{4}=\ca{6}\cdot\cb{4}=\cb{24}$.`},
'T1|Funktionen':{p:'Funktionen: Definitions-/Wertebereich, Monotonie, Beschränktheit',e:S`Eine **Funktion** ist eine Maschine: Du steckst eine Zahl $x$ rein und bekommst **genau eine** Zahl $f(x)$ raus. $f(x)=x^2$: aus $3$ wird $9$.
**Injektiv** heißt: Verschiedene Eingaben geben nie dieselbe Ausgabe. $x^2$ ist auf ganz $\mathbb{R}$ nicht injektiv, denn $(-3)^2=9=3^2$.`},
'T1|Definitionsbereich':{p:'Funktionen: Definitions-/Wertebereich, Monotonie, Beschränktheit',e:S`Der **Definitionsbereich** $D$ sind alle $x$, die man einsetzen darf. Verboten: durch 0 teilen, Wurzel aus Negativem, $\ln$ von $0$ oder Negativem.
Beispiel $\sqrt{x-2}$: $x-2\ge0$, also $x\ge2$, $D=[2,\infty)$. Beispiel $\tfrac1{x-3}$: $x=3$ ist verboten, $D=\mathbb{R}\setminus\{3\}$ („alle Zahlen ohne die 3“).`},
'T1|Monotonie und Beschränktheit':{p:'Funktionen: Definitions-/Wertebereich, Monotonie, Beschränktheit',e:S`**Streng monoton wachsend**: Geht man nach rechts, geht es immer bergauf. $f(x)=2x$: $f(1)=2<f(3)=6$.
**Beschränkt**: Der Graph bleibt zwischen einer Decke und einem Boden. $\sin x$ bleibt zwischen $-1$ und $1$; $x^2$ hat einen Boden ($0$), aber keine Decke.`},
'T1|Extrema':{p:'Funktionen: Definitions-/Wertebereich, Monotonie, Beschränktheit',e:S`Ein **Maximum** ist der höchste Punkt, ein **Minimum** der tiefste. **Global** heißt: auf dem ganzen Definitionsbereich. **Lokal** heißt: nur in der Nähe, wie ein Hügel, neben dem es noch einen höheren Berg gibt.`},
'T1|Symmetrie':{p:'Funktionen: Definitions-/Wertebereich, Monotonie, Beschränktheit',e:S`**Gerade** Funktion: Der Graph ist an der $y$-Achse gespiegelt, $f(-x)=f(x)$. Beispiel $x^2$: $f(-2)=4=f(2)$.
**Ungerade**: punktsymmetrisch zum Ursprung, $f(-x)=-f(x)$. Beispiel $x^3$: $f(-2)=-8=-f(2)$.`},
'T1|Verkettung':{p:'Funktionen: Definitions-/Wertebereich, Monotonie, Beschränktheit',e:S`**Verkettung** $g\circ f$: zwei Maschinen hintereinander. Erst $f$ (innen), dann $g$ (außen).
$f(x)=x+1$, $g(u)=u^2$: $(g\circ f)(2)=g(f(2))=g(\ca{3})=\ca{9}$.`},
'T1|Umkehrfunktion':{p:'Funktionen: Definitions-/Wertebereich, Monotonie, Beschränktheit',e:S`Die **Umkehrfunktion** $f^{-1}$ macht $f$ rückgängig. $f(x)=3x+1$ macht aus $2$ die $7$; $f^{-1}$ macht aus $7$ wieder die $2$.
So findest du sie: $y=3x+1$ nach $x$ auflösen: $x=\tfrac{y-1}{3}$, dann $x$ und $y$ tauschen: $f^{-1}(x)=\tfrac{x-1}{3}$. Probe: $\tfrac{\ca{7}-\ca{1}}{3}=\tfrac{\ca{6}}{3}=2$.`},
'T1|Potenzfunktionen':{p:'Elementare Funktionen und ihre Graphen',e:S`Potenzen: $x^3=x\cdot x\cdot x$. Negative Hochzahl heißt Kehrwert: $x^{-2}=\tfrac1{x^2}$. Bruch als Hochzahl heißt Wurzel: $x^{1/2}=\sqrt x$, $x^{5/2}=\sqrt{x^5}$.
Beispiel: $4^{1/2}=\sqrt4=2$, $2^{-3}=\tfrac1{2^3}=\tfrac18$.`},
'T1|Exponentialfunktion':{p:'Elementare Funktionen und ihre Graphen',e:S`$a^x$: Die Hochzahl ist die Variable. $2^x$: $2^0=1$, $2^1=2$, $2^2=4$, $2^3=8$, jedes Mal verdoppelt. Das Ergebnis ist immer positiv, nie 0.`},
'T1|Logarithmus':{p:'Elementare Funktionen und ihre Graphen',e:S`Der **Logarithmus** fragt nach der Hochzahl: $\log_2 8=$ „2 hoch wie viel gibt 8?“ $=3$.
Regeln: Malnehmen wird zu Plus: $\log_2(\ca{4}\cdot\cb{8})=\log_2\ca{4}+\log_2\cb{8}=\ca{2}+\cb{3}=5$, und tatsächlich $2^5=32$.
$\ln$ ist der Logarithmus zur Basis $e\approx2{,}718$.`},
'T1|Exponentialgleichungen':{p:'Elementare Funktionen und ihre Graphen',e:S`Steht $x$ in der Hochzahl, holst du es mit dem Logarithmus herunter.
$e^{2x}=9$: beide Seiten $\ln$: $2x=\ln9$, also $x=\tfrac{\ln9}{2}\approx\tfrac{\ca{2{,}197}}{\ca{2}}=\ca{1{,}099}$.
Oder gleiche Basis: $2^{x}=8=2^3$, also $x=3$.`},
'T1|Bogenmaß':{p:'Elementare Funktionen und ihre Graphen',e:S`Winkel kann man in Grad oder im **Bogenmaß** angeben. Eine ganze Drehung ist $360^\circ=2\pi$, eine halbe $180^\circ=\pi$.
Umrechnen: $90^\circ\cdot\tfrac{\pi}{180^\circ}=\tfrac{\pi}{2}$.`},
'T1|Trigonometrie':{p:'Elementare Funktionen und ihre Graphen',e:S`Am Kreis mit Radius 1: Ein Winkel zeigt auf einen Punkt. $\cos$ ist dessen $x$-Wert (nach rechts), $\sin$ der $y$-Wert (nach oben). $\tan=\tfrac{\sin}{\cos}$.
Beispiel $90^\circ$: Punkt ganz oben $(0,1)$, also $\cos90^\circ=0$, $\sin90^\circ=1$.`},
'T1|Additionstheoreme':{p:'Elementare Funktionen und ihre Graphen',e:S`Formeln, um $\sin$ und $\cos$ von zusammengesetzten Winkeln auszurechnen, z. B. $\sin(2x)=2\sin x\cos x$. Wichtigste Regel: $\sin^2x+\cos^2x=1$. Bei $x=30^\circ$: $\ca{(\tfrac12)^2}+\cb{(\tfrac{\sqrt3}{2})^2}=\ca{\tfrac14}+\cb{\tfrac34}=1$.`},
'T1|Schwingung':{p:'Elementare Funktionen und ihre Graphen',e:S`$y=a\sin(\omega t+\varphi)$ ist eine Welle. $a$ = wie hoch sie ausschlägt (Amplitude), $\omega$ = wie schnell sie schwingt. Dauer einer Schwingung $T=\tfrac{2\pi}{\omega}$: bei $\omega=\ca{2}$ ist $T=\tfrac{2\pi}{\ca{2}}=\pi$.`},
'T1|Arcusfunktionen':{p:'Elementare Funktionen und ihre Graphen',e:S`$\arcsin$, $\arccos$, $\arctan$ sind die Umkehrungen: Sie geben dir zum Wert den Winkel zurück. $\sin30^\circ=\tfrac12$, also $\arcsin\tfrac12=30^\circ$. Weil sich $\sin$ wiederholt, gibt es meist mehrere Lösungen.`},
'T1|Hyperbelfunktionen':{p:'Elementare Funktionen und ihre Graphen',e:S`$\sinh$ und $\cosh$ sind aus $e^x$ gebaut: $\cosh x=\tfrac12(e^x+e^{-x})$. Bei $x=0$: $\tfrac12(\ca{1}+\ca{1})=\ca{1}$.`},
'T1|Polarkoordinaten':{p:'Elementare Funktionen und ihre Graphen',e:S`Statt „3 nach rechts, 4 nach oben“ $(x,y)=(3,4)$ sagst du „Länge $r$ in Richtung $\varphi$“. $r=\sqrt{\ca{3^2}+\cb{4^2}}=\sqrt{\ca{9}+\cb{16}}=\sqrt{25}=5$, $\varphi=\arctan\tfrac43\approx53^\circ$.`},
'T1|Polynome':{p:'Polynome: Horner-Schema, Nullstellen, Linearfaktoren',e:S`Ein **Polynom** ist eine Summe aus Potenzen von $x$ mit Zahlen davor, z. B. $p(x)=2x^3-x+5$. Der **Grad** ist die höchste Hochzahl, hier 3.`},
'T1|Polynomdivision':{p:'Polynome: Horner-Schema, Nullstellen, Linearfaktoren',e:S`Polynome teilen geht wie schriftliches Dividieren mit Zahlen. $(x^2-1):(x-1)=x+1$, denn $(x-1)(x+1)=x^2-1$. Geht es nicht auf, bleibt ein Rest.`},
'T1|Horner-Schema':{p:'Polynome: Horner-Schema, Nullstellen, Linearfaktoren',e:S`Das **Horner-Schema** rechnet $p(x_0)$ schnell aus, nur mit „mal $x_0$, plus nächste Zahl“.
$p(x)=2x^2+3x+1$ bei $x_0=2$: Start $\ca{2}$. $\ca{2}\cdot2\cb{+3}=\cb{7}$. $\cb{7}\cdot2\cc{+1}=\cc{15}$. Also $p(2)=\cc{15}$. (Probe: $8+6+1=15$.)`},
'T1|Nullstellen und Linearfaktoren':{p:'Polynome: Horner-Schema, Nullstellen, Linearfaktoren',e:S`Eine **Nullstelle** ist ein $x$ mit $p(x)=0$. Jede Nullstelle $x_0$ gibt einen Faktor $(x-x_0)$.
$x^2-5x+6$ hat die Nullstellen 2 und 3, also $x^2-5x+6=(x-2)(x-3)$. Probe: $\ca{-2}+\ca{-3}=\ca{-5}$ und $\cb{-2}\cdot\cb{-3}=\cb{6}$.`},
'T1|Fundamentalsatz':{p:'Polynome: Horner-Schema, Nullstellen, Linearfaktoren',e:S`Ein Polynom vom Grad $n$ hat in $\mathbb{C}$ genau $n$ Nullstellen. $x^2+4$ hat in $\mathbb{R}$ keine, in $\mathbb{C}$ zwei: $2i$ und $-2i$.`},
'T1|Komplexe Zahlen':{p:'Komplexe Zahlen: Rechnen, Polarform, Wurzelziehen',e:S`Man erfindet eine Zahl $i$ mit $i^2=-1$. Dann ist $z=a+bi$ eine **komplexe Zahl**: $a$ heißt Realteil, $b$ Imaginärteil. Bei $3+4i$: Realteil 3, Imaginärteil 4.
Rechnen wie mit Klammern, $i^2$ wird zu $-1$: $(1+2i)(3+i)=3+i+6i+2i^2=\ca{3}+\cb{7i}\ca{-2}=\ca{1}+\cb{7i}$.`},
'T1|Euler und Polarform':{p:'Komplexe Zahlen: Rechnen, Polarform, Wurzelziehen',e:S`Eine komplexe Zahl ist ein Punkt in der Ebene. Statt $a+bi$ kann man Länge $r$ und Winkel $\varphi$ angeben: $z=r\,e^{i\varphi}$. Beispiel $i$: Länge 1, Winkel $90^\circ$, also $i=e^{i\,90^\circ}$.`},
'T1|Rechnen in Polarform':{p:'Komplexe Zahlen: Rechnen, Polarform, Wurzelziehen',e:S`In Polarform ist Malnehmen einfach: Längen malnehmen, Winkel addieren. $2e^{i\,30^\circ}\cdot3e^{i\,60^\circ}=(\ca{2}\cdot\ca{3})e^{i(\cb{30^\circ}+\cb{60^\circ})}=\ca{6}e^{i\,\cb{90^\circ}}=6i$.`},
'T1|Komplexe Wurzeln':{p:'Komplexe Zahlen: Rechnen, Polarform, Wurzelziehen',e:S`$z^n=a$ hat in $\mathbb{C}$ immer genau $n$ Lösungen, gleichmäßig auf einem Kreis verteilt. $z^4=1$: $1, i, -1, -i$, also alle $\tfrac{360^\circ}{4}=90^\circ$ eine.`},
// Teil 2
'T2|Vektoren':{p:'Vektoren: Betrag, Skalarprodukt, Winkel',e:S`Ein **Vektor** ist ein Pfeil, z. B. $\vec a=(3,4)^T$: 3 nach rechts, 4 nach oben. Seine Länge (Betrag) ist $|\vec a|=\sqrt{\ca{9}+\ca{16}}=5$.`},
'T2|Skalarprodukt':{p:'Vektoren: Betrag, Skalarprodukt, Winkel',e:S`**Skalarprodukt**: Stelle für Stelle malnehmen, dann zusammenzählen. Ergebnis ist eine Zahl.
$(1,2,3)^T\cdot(4,0,1)^T=\ca{1\cdot4}+\cb{2\cdot0}+\cc{3\cdot1}=\ca{4}+\cb{0}+\cc{3}=7$. Ist es 0, stehen die Pfeile senkrecht.`},
'T2|Kreuzprodukt':{p:'Kreuz- und Spatprodukt',e:S`Das **Kreuzprodukt** $\vec a\times\vec b$ macht aus zwei Pfeilen im Raum einen dritten, der auf beiden senkrecht steht. Seine Länge ist die Fläche des Parallelogramms der beiden. Beispiel: $(1,0,0)^T\times(0,1,0)^T=(0,0,1)^T$.`},
'T2|Spatprodukt':{p:'Kreuz- und Spatprodukt',e:S`**Spatprodukt** $\vec a\cdot(\vec b\times\vec c)$: erst Kreuzprodukt, dann Skalarprodukt. Der Betrag ist das Volumen des schiefen Quaders aus den drei Pfeilen. Ist es 0, liegen die drei Pfeile in einer Ebene.`},
'T2|Lineare Abhängigkeit':{p:'Kreuz- und Spatprodukt',e:S`**Linear abhängig** heißt: Ein Pfeil lässt sich aus den anderen zusammenbauen. $(2,4)^T=2\cdot(1,2)^T$, also sind diese beiden abhängig.`},
'T2|Untervektorraum':{p:'Kreuz- und Spatprodukt',e:S`Ein **Untervektorraum** ist eine Teilmenge, aus der man durch Addieren und Strecken nie herausfällt, z. B. eine Gerade durch den Ursprung.`},
'T2|Grenzwerte':{p:'Folgen, Grenzwerte und Stetigkeit',e:S`Der **Grenzwert** fragt: Welchem Wert kommt $f(x)$ immer näher, wenn $x$ gegen eine Stelle läuft? $\lim_{x\to2}\tfrac{x^2-4}{x-2}$: kürzen zu $x+2$, dann $\ca{2}+\ca{2}=\ca{4}$.`},
'T2|Stetigkeit':{p:'Folgen, Grenzwerte und Stetigkeit',e:S`**Stetig** heißt: Man kann den Graphen zeichnen, ohne den Stift abzusetzen. Links-Grenzwert, rechts-Grenzwert und Funktionswert müssen gleich sein.`},
'T2|Ableitung':{p:'Ableitungsregeln (Produkt, Quotient, Kette)',e:S`Die **Ableitung** $f'(x)$ ist die Steigung des Graphen an der Stelle $x$. $f(x)=x^2$: $f'(x)=2x$, bei $x=3$ ist die Steigung $\ca{2}\cdot\ca{3}=\ca{6}$.`},
'T2|Ableitungsregeln':{p:'Ableitungsregeln (Produkt, Quotient, Kette)',e:S`Potenzregel: $(x^n)'=n\,x^{n-1}$, z. B. $(x^3)'=3x^2$. Produktregel $(uv)'=u'v+uv'$. Kettenregel: äußere Ableitung mal innere: $((2x+1)^3)'=3(2x+1)^2\cdot\ca{2}$.`},
'T2|Spezielle Verfahren':{p:'Ableitungsregeln (Produkt, Quotient, Kette)',e:S`Sonderfälle beim Ableiten, z. B. logarithmisches Ableiten bei $x^x$: erst $\ln$ nehmen, dann ableiten.`},
'T2|Mittelwertsatz':{p:'Tangenten und Kurvendiskussion',e:S`Zwischen zwei Punkten gibt es eine Stelle, an der die Tangente genauso steil ist wie die Verbindungsgerade.`},
'T2|Wendepunkte':{p:'Extremwerte, Wendepunkte, Anwendungsaufgaben',e:S`Am **Wendepunkt** wechselt die Kurve von Linkskurve zu Rechtskurve: $f''(x)=0$ und Vorzeichenwechsel. $x^3$ hat bei 0 einen Wendepunkt.`},
'T2|Extrema':{p:'Extremwerte, Wendepunkte, Anwendungsaufgaben',e:S`Hoch- oder Tiefpunkt: Dort ist die Steigung null, $f'(x)=0$. $f(x)=x^2-4x$: $f'(x)=2x-4=0$, also $x=2$, Tiefpunkt $f(2)=\ca{4}-\ca{8}=\ca{-4}$.`},
'T2|Extremwertaufgaben':{p:'Extremwerte, Wendepunkte, Anwendungsaufgaben',e:S`Textaufgabe: Größe als Funktion aufschreiben, ableiten, null setzen. Rechteck mit Umfang 20: Fläche $A=x(10-x)$, $A'=10-2x=0$, also $x=5$.`},
"T2|l'Hospital":{p:'Taylor-Polynome',e:S`Bei „$\tfrac00$“ darf man Zähler und Nenner getrennt ableiten. $\lim_{x\to0}\tfrac{\sin x}{x}=\lim\tfrac{\cos x}{1}=1$.`},
'T2|Taylor':{p:'Taylor-Polynome',e:S`Das **Taylor-Polynom** ersetzt eine schwierige Funktion in der Nähe einer Stelle durch ein einfaches Polynom. $e^x\approx1+x+\tfrac{x^2}{2}$; bei $x=0{,}1$: $\ca{1}+\ca{0{,}1}+\ca{0{,}005}=\ca{1{,}105}$ (echt: $1{,}10517$).`},
// Teil 3
'T3|Stammfunktionen':{p:'Stammfunktionen und Grundintegrale',e:S`Eine **Stammfunktion** $F$ ist rückwärts abgeleitet: $F'=f$. Zu $f(x)=3x^2$ ist $F(x)=x^3$, denn $(x^3)'=3x^2$. Regel: Hochzahl $+1$, durch die neue Hochzahl teilen.`},
'T3|Integral':{p:'Stammfunktionen und Grundintegrale',e:S`Das **Integral** $\int_a^b f(x)\,dx$ ist die Fläche zwischen Graph und $x$-Achse von $a$ bis $b$ (unter der Achse zählt negativ).`},
'T3|Ober-/Untersumme':{p:'Bestimmtes Integral und Flächen',e:S`Fläche annähern mit Rechtecken: Obersumme (Rechtecke ragen drüber), Untersumme (bleiben drunter). Je schmaler die Rechtecke, desto genauer.`},
'T3|Hauptsatz':{p:'Bestimmtes Integral und Flächen',e:S`**Hauptsatz**: $\int_a^b f(x)\,dx=F(b)-F(a)$. $\int_1^3 2x\,dx$: $F(x)=x^2$, also $\ca{9}-\cb{1}=8$.`},
'T3|Fläche':{p:'Bestimmtes Integral und Flächen',e:S`Fläche zwischen Graph und Achse: an den Nullstellen aufteilen und Beträge addieren, weil Teile unter der Achse sonst negativ zählen.`},
'T3|Substitution':{p:'Substitution',e:S`**Substitution**: Ein schwieriges Stück durch eine neue Variable $u$ ersetzen. $\int2x(x^2+1)^3dx$ mit $u=x^2+1$, $du=2x\,dx$: $\int u^3du=\tfrac{u^4}{4}$.`},
'T3|Partielle Integration':{p:'Partielle Integration',e:S`Für Produkte: $\int u'v=uv-\int uv'$. Bei $\int x\,e^x dx$: $v=x$ (wird beim Ableiten einfacher), Ergebnis $xe^x-e^x$.`},
'T3|Partialbruchzerlegung':{p:'Partialbruchzerlegung',e:S`Einen Bruch in einfache Brüche zerlegen, die man leicht integrieren kann: $\tfrac{2}{x^2-1}=\tfrac{1}{x-1}-\tfrac{1}{x+1}$.`},
// Teil 4
'T4|Matrix':{p:'Matrizen: Rechenregeln, Transponierte',e:S`Eine **Matrix** ist eine Zahlentabelle mit Zeilen und Spalten. $\begin{pmatrix}1&2\\3&4\end{pmatrix}$ ist $2\times2$: 2 Zeilen, 2 Spalten. $a_{12}$ ist Zeile 1, Spalte 2, hier $2$.`},
'T4|Rechnen':{p:'Matrizen: Rechenregeln, Transponierte',e:S`Plus geht Feld für Feld: $\begin{pmatrix}1&2\end{pmatrix}+\begin{pmatrix}3&5\end{pmatrix}=\begin{pmatrix}\ca{1+3}&\cb{2+5}\end{pmatrix}=\begin{pmatrix}\ca{4}&\cb{7}\end{pmatrix}$.`},
'T4|Transponierte':{p:'Matrizen: Rechenregeln, Transponierte',e:S`**Transponieren** $A^T$: Zeilen werden Spalten. $\begin{pmatrix}1&2\\3&4\end{pmatrix}^T=\begin{pmatrix}1&3\\2&4\end{pmatrix}$.`},
'T4|Spezielle Matrizen':{p:'Matrizen: Rechenregeln, Transponierte',e:S`Einheitsmatrix $E$: Einsen auf der Diagonale, sonst Nullen. Sie ändert beim Malnehmen nichts, wie die Zahl 1.`},
'T4|Produkt':{p:'Matrixmultiplikation',e:S`**Matrixprodukt**: Zeile mal Spalte. $\begin{pmatrix}1&2\end{pmatrix}\cdot\begin{pmatrix}3\\4\end{pmatrix}=\ca{1\cdot3}+\cb{2\cdot4}=\ca{3}+\cb{8}=11$.`},
'T4|Typische Fehler':{p:'Matrixmultiplikation',e:S`Bei Matrizen ist die Reihenfolge wichtig: $A\cdot B$ ist meist nicht $B\cdot A$. Und malnehmen geht nur, wenn die Spaltenzahl links gleich der Zeilenzahl rechts ist.`},
'T4|Determinante':{p:'Determinanten',e:S`Die **Determinante** ist eine Zahl aus einer quadratischen Matrix. Bei $2\times2$: Hauptdiagonale minus Nebendiagonale. $\det\begin{pmatrix}2&1\\3&4\end{pmatrix}=\ca{2\cdot4}-\cb{1\cdot3}=\ca{8}-\cb{3}=5$. Ist sie 0, gibt es keine Inverse.`},
'T4|Inverse':{p:'Inverse Matrix',e:S`Die **Inverse** $A^{-1}$ macht $A$ rückgängig: $A\cdot A^{-1}=E$. Wie bei Zahlen: $2\cdot\tfrac12=1$.`},
'T4|Elementarmatrizen':{p:'Inverse Matrix',e:S`Eine **Elementarmatrix** führt genau einen Gauß-Schritt aus, z. B. „Zeile 2 minus 3-mal Zeile 1“.`},
'T4|Rang':{p:'Rang einer Matrix',e:S`Der **Rang** ist die Anzahl der Zeilen, die nach dem Gauß-Verfahren nicht komplett null sind. Er zählt, wie viele „echt verschiedene“ Gleichungen drinstecken.`},
'T4|LGS':{p:'LGS: Gauß-Verfahren',e:S`Ein **LGS** (lineares Gleichungssystem) sind mehrere Gleichungen mit mehreren Unbekannten, z. B. $x+y=5$ und $x-y=1$. Lösung: $x=3$, $y=2$, denn $\ca{3}+\ca{2}=\ca{5}$ und $\cb{3}-\cb{2}=\cb{1}$.`},
'T4|Gauß':{p:'LGS: Gauß-Verfahren',e:S`**Gauß-Verfahren**: Gleichungen so voneinander abziehen, dass unten links Nullen entstehen. Dann von unten nach oben auflösen. $x+y=5$, $x-y=1$: Gleichung 1 minus Gleichung 2 gibt $2y=4$, also $y=2$.`},
'T4|Quadratische Systeme':{p:'LGS homogen/inhomogen, Lösbarkeit',e:S`Gleich viele Gleichungen wie Unbekannte: Ist die Determinante nicht 0, gibt es genau eine Lösung.`},
'T4|Cramer':{p:"Cramer'sche Regel, kurz Vektorraum/Basis",e:S`**Cramer**: Jede Unbekannte als Bruch aus zwei Determinanten. Für $x$ ersetzt man die $x$-Spalte durch die rechte Seite und teilt durch $\det A$.`}
};
return{SYM,T}})();
