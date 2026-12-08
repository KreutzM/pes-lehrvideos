# Modellvertrag für #22 (keine Implementierung)

## 1. Größen, Gültigkeit und Zeit

Alle nachfolgenden Zahlen **Illustration, keine Messung, kein Moodle-Modell und keine Empfehlung für reale Reglerparameter**. Positive Drehrichtung; n in rpm, θ unwrapped in rad, globale Modellzeit T in s (T≥0), relative Versuchszeit t=T−T_E in s, u∈[0,1]. r und y in rpm, e=r−y in rpm; d≥0 in rpm als äquivalente Laststörung. K=3000 rpm pro Einheit Duty, τ=0,8 s, u0=0,6, r0=n0=1800 rpm, I0=0; Kp=1/3000 (Duty/rpm), Ki=1/1200 (Duty/(rpm s)); Ta=0,05 s, f_pwm=25000 Hz, Messzähltakt 1 MHz (alle Lehrannahmen außer nominaler PWM-Frequenz). Dimensionen explizit: τ·dn/dt, n, Ku, d sind rpm. I und Kp e sind dimensionslos. Prozentanzeige multipliziert mit 100, keine zweite interne Konvention.

Effektive PT1-Strecke: τ·dn/dt = N−n, N=max(0,Ku−d). Für analytische lineare Fälle N=Ku−d≥0. max verhindert negative Zielwerte, ist keine Stillstandskennlinie. Keine modellierten elektrischen Zeitkonstanten, interne Motorregelung, Startreibung, nichtlineare Lüfterkennlinie, Strom, Druck, Luftmenge oder Drehmoment; insbesondere K und τ sind frei gewählte Beispielparameter. Rotor: dθ/dt=2πn/60. Winkel nie aus separater Frame-Rotation integrieren.

## 2. Kontinuierliche Referenzfälle (ideal, ungesättigt, y=n, N>0)

Konstantes u,d: n(t)=N+(n(0)−N) exp(−t/τ). Nach τ sind 1−exp(−1)≈63,212 % einer Sprungänderung erreicht. θ(t)=θ0+(2π/60)[Nt+τ(n0−N)(1−exp(−t/τ))]. Die analytische Formel verwendet relative Zeit seit dem betrachteten Sprung; θ0 ist der Winkel am Sprung, nicht am Beginn des globalen Vorlaufs. Beispiel S02 u: 0,4→0,6, d=0, n0=1200: bei t=τ n=1579,27 rpm, Ziel 1800. Keine instantane Drehzahl.

P mit Bias u0: u*=u0+Kp(r−n). Für konstantes r,d:
n∞=(Ku0+KKp r−d)/(1+KKp), e∞=(r−Ku0+d)/(1+KKp).
Für r=Ku0 und d=600 rpm: e∞=600/2=300 rpm, n∞=1500, u∞=0,7. Offene Steuerung u=u0: n∞=1200, e∞=600. P-Zeitkonstante τ/(1+KKp)=0,4 s; Pol −(1+KKp)/τ. Für Kp≥0 bleibt der lineare kontinuierliche P-Kreis stabil und monoton bei Sprung: keine angebliche P-Instabilität daraus ableiten. Höhere Verstärkung kann reale Verzögerungen, Abtastung, Rauschen und nichtmodellierte Dynamik relevant machen.

PI: u*=u0+Kp e+I, I'=Ki e. Für r,d konstant ist charakteristisches Polynom τs²+(1+KKp)s+KKi. Positive τ,K,Ki und 1+KKp>0 ⇒ beide Pole links (nur idealer linearer Kreis). Bei Kp=1/3000, Ki=1/1200: .8s²+2s+2.5=0, Pole −1,25±1,25i s⁻¹. Für d-Sprung 0→600 bei r=1800: e(0)=0, e'(0)=750 rpm/s, e(t)=600 exp(−1,25t) sin(1,25t) rpm; I∞=d/K=0,2, u∞=.8, e∞=0. I kann bei e=0 ungleich null sein. Kleines Ki ist z.B. 1/12000, reelle Pole; großes Ki 1/300 im kontinuierlichen linearen Modell ist weiterhin stabil, aber stärker unterdämpft. Keine allgemeine Aussage über reales Überschwingen/Instabilität. Diese Polbeispiele sind linear-analytische Referenzen; große Sprünge können clippen und erfordern nichtlineare Simulation. Für reine lineare Polgrafik infinitesimale Störung bzw. nachweislich ungesättigte Trajektorie verwenden.

## 3. Digitaler Hauptdatensatz (idealisiertes Feedback)

Reglerzeit T_k=k Ta (k≥0, ganzzahlig). Am Tick k>0 zuerst Strecke und I-Zustand des vorherigen Intervalls bis T_k abschließen (I_k aus e_{k−1}); dann externe r,d-Änderung anwenden (n,θ stetig), Messereignisse bis einschließlich T_k genau einmal verarbeiten (§5), y_k lesen, e_k bilden, v_k=u0+Kp e_k+I_k, u_k=clip(v_k,0,1). Für P I≡0; für Steuerung u≡u0. PI: I_{k+1}=I_k+Ki Ta e_k (linke Rechteckregel über [T_k,T_{k+1})); v_k benutzt **I_k**, nicht bereits I_{k+1}. I im Bild bis zum nächsten Tick halten, Fehlerfläche für abgeschlossenen Schritt erst bei Tick k+1 zum Speicher addieren. Optional bedingtes Integrieren: I halten falls v_k≥1 und e_k>0 oder v_k≤0 und e_k<0, sonst aktualisieren. Dies verhindert weiteres Aufladen nach außen, garantiert keine globale Stabilität. Grenzen hier 0/1, echte Mindestansteuerung nicht übernommen. Kein Firmwarecode.

Stellgröße u_k per Zero Order Hold. Für h∈[0,Ta] und N_k=max(0,K u_k−d_k):
n(T_k+h)=N_k+(n_k−N_k)e^(−h/τ)
θ(T_k+h)=θ_k+(2π/60)[N_k h+τ(n_k−N_k)(1−e^(−h/τ))].
n_{k+1}=a n_k+(1−a) N_k, a=e^(−Ta/τ)=0,9394130628134758. Keine Euler-Integrationsinstabilität durch ungeeigneten Simulationsschritt. Modellereignisse r,d nur auf Ta-Raster; bei künftigen asynchronen externen Ereignissen Intervalle exakt teilen, nicht vorwegnehmen. Bei d-Sprung bleibt n stetig. Modellzeit unabhängig von Filmzeit.

Linear, ideal y=n, ungesättigt: b=K(1−a)=181,7608115596 rpm, P-Pol z=a−bKp=0,8788261256. Stabil genau |z|<1; für nichtnegative Kp: Kp<(1+a)/b≈0,01067014 Duty/rpm. Kp=.008 ergibt z=−.5146734297, Kp=.012 ergibt z=−1.2417166759. Für δn_k=n_k−n∞ gilt linear ungesättigt δn_{k+1}=z δn_k: negatives z wechselt das Vorzeichen, |z|<1 dämpft, |z|>1 verstärkt. **Nur** lokale lineare Abtastinstabilität, nicht kontinuierlicher P-Kreis und nicht unbegrenzt wachsende gesättigte Antwort. M3-H ist verbindlicher S05-Kontrast; ab erster Sättigung nur nichtlineare, geclippte Rekursion verwenden. PI-Abweichungszustand [δn,δI] hat Matrix [[a−bKp,b],[−Ki Ta,1]]. Spur 1,8788261256, Determinante 0,8863994928, komplexes Polpaar mit Betrag 0,9414879143. Für andere Parameter Jury bzw. Eigenwerte prüfen. Mit Tacho-ZOH/Median/Timeout, Latenz, Sättigung gelten diese linearen Pole nicht. Keine Hardware-Tuning-Anweisung.

## 4. Szenariovertrag und Referenzen

**Zeitvertrag F2:** API ausschließlich globale Modellzeit T≥0 bis einschließlich des jeweiligen Szenarioendes. Für M1–M5, M3-H und M4-R: T_E=1 s (20 Ticks), stationärer Vorlauf T∈[0,1), erster Sprung bei T=1; M1 vor dem Sprung u=.4, n=1200, übrige Versuche r=n=1800, u=.6, d=0, I=0. θ(0)=0; kein Reset am Sprung. Tabellen/Plots verwenden relative Zeit t=T−1 s, t=0 bezeichnet den rechtsseitigen Zustand. T=1− bezeichnet nur den expliziten linken Grenzzustand (leftLimit am Ereignis, keine negative API-Zeit und keine epsilon-Abfrage); T=1 ist rechtsseitig. M2: n(1−)=n(1)=1800, θ=60π rad, d:0→600, u=.6; M4-R: n und θ stetig, r springt, e/u springen; M5 zweiter Sprung bei T=5 s. M6 startet bei T=0 ohne Vorlauf, T_E=0; regulärer Horizont .1 s, separat definierte Test-Fixtures für Timeout/Flankenfehler mit Horizont .6 s. M1 Versuchshorizont 4 s (5τ). M7 falls beauftragt analog M2 mit tatsächlich im Vorlauf erzeugten Flanken. Globale Endzeit T_E+Versuchshorizont. Kein Reset innerhalb eines Vergleichs, neuer Versuch explizit beschriftet. Nur der jeweils untersuchte Parameter bzw. Regler unterscheidet sich; alle anderen Größen identisch. Freeze speichert (Szenario, T, Seite), alle Zustände bleiben konstant. Filmzeit darf nicht in Modellabfragen eingehen.

| ID | Versuchsablauf | erwartetes Ergebnis |
| --- | --- | --- |
| M1 | offener Duty-Sprung 0,4→0,6, n0=1200, d=0, t=0..4 s | 1579,27 rpm nach τ, monotone Antwort; analytisch |
| M2 | konstantes r=1800, d=0→600 bei t=0, Dauer 10 s; Open/P/PI mit idealem y | Tabelle unten, PI erreicht r näherungsweise; alle u bleiben im zulässigen Bereich |
| M3 | P-Gain-Vergleich Ki=0, Kp=0, 1/6000, 1/3000, 1/1500, d=600, t=0..10 s | e∞=600,400,300,200 rpm; stärkerer P reduziert Offset hier. S05 zeigt die drei nichtnull Gains, Open als Referenz. |
| M3-H | diskreter P-Hochgain-Vergleich Ki=0, Kp=.008/.012, d=100, t=0..10 s; eigener Reset | alternierende Abweichung vom jeweiligen Gleichgewicht; .008 klingt ab, .012 wächst zunächst und clippt; Pflicht in S05. |
| M4 | PI-Gain-Vergleich Ki=1/12000,1/1200,1/300 bei identischem Kp=1/3000, d=600, t=0..20 s, ±36 rpm | Pflicht in S06; drei Kurven und Kennwerte unten. |
| M4-R | Sollwertvergleich r=1900/2000 ab t=0, d=0, Standard-PI, t=0..4 s; identische Vorgeschichte | normierte Antwort (n−1800)/(r−1800) im ungesättigten LTI-Fall deckungsgleich; M5 zeigt Grenze bei großem Sprung. |
| M5 | r=3600 für 4 s, dann r=1800, d=0, n0=1800; PI mit/ohne bedingte Integration, 12 s | unzulässiger Sollwert demonstriert Sättigung, nicht Hardware-Grenzdrehzahl; Referenzen unten |
| M6 | Tacho-Lupe n=1200 konstant, θ0=0, 1 MHz Tick; danach separater Test Stillstand/Flankenfehler | 25 ms, 25000 Ticks, 1200 rpm; Medianbeispiel, Timeout; kein Regelkreis mit gefiltertem y behauptet. |
| M7 | nur optional, falls #22 ausdrücklich benötigt: M2 mit Tacho-y statt n; init aus gültiger Vorgeschichte; Median optional | falls umgesetzt, Stabilität/Abweichung eigenständig numerisch prüfen; nicht in S04 austauschen. T05/T06 bleiben verpflichtend. |

Diskrete M2 Referenzen (t in s, n in rpm; u dimensionslos), berechnet mit obiger Rekursion, ungesättigt:

| t | n_open | n_P | n_PI | u_PI | I_PI |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 1800 | 1800 | 1800 | .60000 | 0 |
| 1 | 1371.90288 | 1522.65585 | 1630.86855 | .78560 | .12923 |
| 2 | 1249.25100 | 1501.71096 | 1775.65290 | .81586 | .20774 |
| 3 | 1214.11065 | 1500.12921 | 1811.65916 | .80357 | .20746 |
| 5 | 1201.15827 | 1500.00074 | 1799.51051 | .79955 | .19939 |
| 10 | 1200.00224 | 1500.00000 | 1799.99779 | .80000 | .20000 |

M2 min n_PI über Regler-Ticks ≈1598,058 rpm, max u_PI≈0,8166814. Keine clipping im Beispiel. Endwertlabels mit ≈ bzw. als theoretische Grenzwerte gekennzeichnet. Bei Toleranzband ±36 rpm (2 % von 1800) Einschwingen anhand *aller* nachfolgenden Zustände prüfen, nicht erste Kreuzung. Endliche Simulation kann nur Horizont-Nachweis liefern; #22 berichtet Definition und Horizont.

### Verbindliche Gain- und Sollwertexperimente (F1)

Referenz: [unabhängiger Review](https://github.com/KreutzM/pes-lehrvideos/pull/27#pullrequestreview-6239627431); Builder hat dessen vorgeschlagene Varianten mit der obigen ZOH-Rekursion erneut gerechnet. Zeiten relativ zu T_E, keine Moodle-Ergebnisse. Kp in Duty/rpm, Ki in Duty/(rpm·s); keine realen Tuningwerte.

**M3:** für Kp=0, 1/6000, 1/3000, 1/1500: z=.93941306/.90911959/.87882613/.81823919; n∞=1200/1400/1500/1600 rpm. Drei positive Gains gemeinsam bei d=600; e∞=400/300/200 rpm. Danach separater, klar markierter Reset M3-H auf kleinere Störung.

**M3-H:** d=100, r=1800, u0=.6, I=0. Lineare Gleichgewichte n∞=1796 bzw. 1797.297297 rpm (zweites instabil; kein versprochener Endwert). Erste Samples (t in s, n in rpm, u dimensionslos):

| t | n (.008) | n (.012) | u (.008) | u (.012) |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 1800 | 1800 | .60000 | .60000 |
| .05 | 1793.94131 | 1793.94131 | .64847 | .67270 |
| .10 | 1797.05955 | 1801.46449 | .62352 | .58243 |
| .15 | 1795.45468 | 1792.12283 | .63636 | .69453 |
| .20 | 1796.28066 | 1803.72252 | .62975 | .55533 |

Bei .012 erster Clip k_rel=13 (t=.65 s): n=1752.20618, v=1.17352579, u=1. Bei .008 kein Clip, n_min=1793.94131, n_max=1800. Bei .012 über 0..10 s n_min=1750.12012, n_max=1835.29081 (Tickwerte); u∈[0,1]. Kein behaupteter exakter Grenzzyklus. Zeige bis .20 s δn relativ zum jeweiligen linearen Gleichgewicht auf gleicher Skala mit Nullachse, danach gemeinsame physikalische n-Skala mit Duty-Clip und gleichem Horizont (0..2 s Detail; Daten bis 10 s). Beschriftung „diskret, Ta=50 ms, idealer Istwert“; im Film Polfaktor als anschauliche Multiplikation, keine Poltheorie-Vorlesung. Keine unbegrenzte lineare Kurve über Clip hinaus zeichnen.

**M4:** 401 Ticks je Fall, t=0..20 s inklusive Endtick, gleiche Laststörung 600 rpm wie M2 (bewusst nicht 100 rpm: ±36-rpm-Band wäre zu wenig diskriminierend). |n−1800|≤36 rpm inkl. Rand gilt als innerhalb. Minimum/Maximum und max u über alle Ticks, n_max enthält Anfangszustand; Überschwingen max(0,n_max−1800). Letzter Tick außerhalb und der direkt folgende Tick sind **diskrete Horizontkennwerte**, keine exakt kontinuierliche oder unendlich-horizontige Einschwingzeit. Zwischen Ticks ist die ZOH-Strecke hier monoton, dennoch im Film keine kontinuierliche Zeit interpolieren.

| Ki | min n [rpm] | max n [rpm] | Überschwingen [rpm] | max u | letzter Tick außerhalb [s] | ab Tick im Band bis 20 s [s] |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1/12000 | 1530.789 | 1800.000 | 0.000 | .792956 | 16.85 | 16.90 |
| 1/1200 | 1598.058 | 1811.659 | 11.659 | .816681 | 1.85 | 1.90 |
| 1/300 | 1650.694 | 1862.694 | 62.694 | .886876 | 1.55 | 1.60 |

Alle drei ohne Sättigung, min u=.6; n(20)≈1776.281/1800.000/1800.000 rpm. Das größere Ki reagiert hier schneller und überschwingt stärker; der mittlere Fall ist ein begründetes **Beispiel für einen Kompromiss**, kein globales Optimum. Langsamer Fall innerhalb Band, aber noch nicht am exakten Grenzwert. Grafik: gemeinsame Achsen 0..20 s, n=1500..1900 rpm (Achsenstartwert klar beschriften), Band 1764..1836 rpm, gleiche Skala und Beschriftung aller Fälle; zusätzlich identischer 0..3 s Zoom für schnellen/mittleren Fall und markierte Band-Eintrittsticks. u_max als %-Kachel.

**M4-R:** r=1900 bzw. 2000, d=0, gleiche Standard-PI-Gains. Linearer Zustand mit Bias um 1800, keine Sättigung über 0..4 s. Lineare Skalierung der Sollwertsprünge um Faktor 2: Δn_200(t)=2 Δn_100(t), normierte Kurven identisch (nicht absolute Drehzahlen oder Duty). Bei t=1 s n≈1892.80231/1985.60463 rpm; normiert .92802314; bei t=2 s n≈1907.92969/2015.85937 rpm, normiert 1.07929686. max u≈.64526082/.69052164. Abgleich M5: r=3600 liefert schon bei t=0 v=1.2, u=1 und ist im Modell nicht erreichbar; Überlagerung normierter LTI-Kurven gilt dann nicht. Realer Lüfter kann zusätzlich arbeitspunktabhängige Dynamik besitzen; keine Behauptung über konkrete A4-Sollwerte/Experimente.

M5 bei t=4 s (r gerade zurückgesetzt, I vor Update), ohne AW: n≈2991,91446; I≈2,81970; v≈3,02240; u=1. Mit AW: n≈2991,81611; I≈.21884; v=u≈.42157. Bei t=6 s ohne AW u=1, mit AW n≈1683,77147 und u≈.59701. Nicht behaupten, AW beseitige jedes Über-/Unterschwingen. Plot v und u getrennt, wenn v>1 als mathematische Forderung und nicht als physische PWM labeln. I-Zustand kann >1 sein, u nie.

## 5. Tacho, PWM und Ereignisse

Modell-Tachogeber mit Periode π rad, 50 %-Winkel-Duty rein illustrativ; HIGH für θ mod π ∈[0,π/2), sonst LOW. Steigende Flanken bei θ=mπ; fallende bei θ=mπ+π/2. Ereignisbesitz F2: Für jede Streckenperiode (T_k,T_{k+1}] alle neu überschrittenen Winkelschwellen θ(T_k)<Schwelle≤θ(T_{k+1}) durch monotone Nullstellensuche in der analytischen Winkelentwicklung erfassen, chronologisch sortieren; bei stillstehendem Rotor auf einer Schwelle keine erneute Flanke. Keine künstliche Flanke bei T=0 (initialer Pegel HIGH, keine Zeitreferenz). Eine Flanke genau bei T_k gehört dem vorangegangenen Intervall und wird vor dem Sample k genau einmal verarbeitet; im Folgeintervall nicht nochmals. Zwischen Ticks nur bis zur Abfragezeit sichtbare Ereignisse. Ereigniszeit global, Tabellenzeit relativ.

Zeitstempel: x=f_cnt·T_edge in Ticks; mathematisch floor(x), für reproduzierbare numerische Grenzfälle |x−round(x)|≤10⁻⁶ Tick zuerst auf round(x) kanonisieren, sonst floor. Dieselbe Zeittoleranz für Raster-/Timeout-Gleichheit verwenden (ε_T=10⁻⁶/f_cnt=10⁻¹² s bei 1 MHz; Abstand ≤ε_T gilt als gleich). Exakte Rastergrenzen als Ganzzahlindex k erzeugen, Wurzelzeit bis ≤ε_T/4 eingrenzen; bei uneindeutiger Schwellen-/Grenzentscheidung weiter eingrenzen bzw. exakt bekannten Rand kanonisieren; kein pauschales Addieren von epsilon vor floor. Nahe einer Ganzzahl kann die Snap-Regel bewusst vom idealen floor abweichen; Testwerte unmittelbar innerhalb/außerhalb der Toleranz dokumentieren. Unwrapped Tick muss als sichere Ganzzahl darstellbar sein; sonst Fehlerstatus. modulo M=ARR+1 (32-bit M=2^32 oder Testmodulus). Gültig nur bei bekanntem tatsächlichem Abstand < M Ticks und Δticks>0. Mehrfachüberlauf nicht allein aus zwei Zählerständen erkennbar; unbekannte Wrap-Lage/Δ=0 invalid, kein Median-Update.

Timeout und Wiederanlauf: Lehrtimeout .25 s ab Start ohne Flanke bzw. ab letzter beobachteter steigender Flanke. Chronologisch verarbeiten, bei gleichem Zeitpunkt zuerst Timeout (Abstand ≥.25 s mit obiger Gleichheitskonvention), dann neue Flanke. Timeout löscht vorige Zeitreferenz, letzten gültigen Wert und Medianfenster; Status stale, n unverändert. Eine genau am Timeout eintreffende Flanke ist nur neue erste Referenz (Status awaiting-second), kein aus der alten Lücke berechneter Wert. Erst die zweite neue Flanke mit gültigem Abstand liefert wieder y; Medianfenster beginnt neu (partial solange <3 gültige Werte; Median der vorhandenen gültigen Werte, bei gerader Zahl Mittel der beiden mittleren). Ungültiger Abstand: Status invalid, Fenster leeren, aktuelle Flanke als neue Referenz; nächster gültiger Abstand liefert neuen Wert. Keine Flanke = nicht automatisch Stillstand; 120 rpm nur ungefähre Grenze bei stationärer Rotation, an exakter Timeout-Grenze hier kein gültiges Intervall. M6 erste Beobachtungsflanke bei T=.025 s, zweite bei .050 s, erst dann 1200 rpm. Separate synthetische Messketten-Fixture (kein physikalischer Rotorverlauf): Flanken .025/.050 s, keine bis .300 s, dann .300/.325 s. Bei .300 s zunächst Timeout, dann neue Referenz, y=null; bei .325 s 1200 rpm, partial. Variante .300 s−2ε_T: Intervall <Timeout, gültig sofern Δticks/Wrap gültig; Variante .300 s+2ε_T: stale vor neuer Referenz. T06 testet alle drei, bei gleicher Toleranz auch Flanke auf Reglertick. Optionaler M7: bei invalid/stale/awaiting-second an einem Reglertick e_k=null, u_k letztes u (initial u0), I_{k+1}=I_k; keine reale Sicherheitsstrategie behaupten. EXTI-Jitter nur optional deterministisch injiziert und gekennzeichnet.

PWM: idealer logischer Pegel HIGH, wenn fractional part(T f_pwm)<u_k; Ta ist ein ganzzahliges Vielfaches der PWM-Periode (1250); Sprung auf Rasterbeginn ist Modellannahme. 0/1 konstante LOW/HIGH. Kein frameweises Sampling der hochfrequenten PWM oder Tacho zur Darstellung; SVG-Zoom zeigt echte Flanken, Achse in µs bzw. ms, getrennte lokale Sichtfenster mit Cursor/Anker auf derselben Modellzeit. Für mechanische Übersicht nicht alle Flanken zeichnen; Pulse verdichten/Zoom. Keine scheinbare Rückwärtsrotation durch 30-fps-Aliasing; Hauptansicht zeigt analytischen Winkel nur bei Zeitlupe oder richtungsneutrale prozedurale Rotationsunschärfe; S03 echte Phase mit explizitem Zeitmaßstab, Ziel max. 15° Rotorschritt pro Videoframe bei markierter Welle.

## 6. Datenvertrag, numerische Tests, Abnahme

Reine Funktionen, keine Remotion/Three/DOM-Abhängigkeit. Konfigurations-/Szenario-ID, Einheitenschema und Modellversion speichern. Abfrage modelState(scenarioId,globalSeconds) liefert n, θ, r, d, y/status/age, e, I_k, P_k, v_k, u_k, sampleIndex, lastSampleTime, nextSampleTime, pwmPhase/level, tachoPhase/level, edgeTimes/quantizedTicks (Fenster), flags (saturation, integrationHeld). Bei ungültigem y/e keine NaN in UI; null plus Status. Ideal y=n für M2–5 einschließlich M3-H/M4-R: beim Reglertick y_k=n_k, zwischen Ticks gehaltenes y_k und e_k, P_k, I_k, v_k, u_k; separat n(T) physikalisch. Bei Tacho separat aktueller Messstatus/age und letzter am Tick übernommener held y_k/e_k; asynchrone Messung verändert den gehaltenen Reglerzustand erst am nächsten Tick. sampleIndex=k global; k_rel=k−20 bei Vorlauf. Expliziter leftLimit(scenarioId,eventGlobalSeconds) nur an definierten Sprüngen liefert linksseitige r,d,Regler-/Signalwerte und stetige n,θ; normale Abfrage am Sprung rechtsseitig. Ungültige, nichtendliche, negative oder über den Szenariohorizont hinausgehende globale Zeit sowie linke Grenzabfrage an Nicht-Ereignis ablehnen. Zustandsfelder als current/held/target explizit unterscheiden. Plotabfrage dieselbe Datenquelle, keine eigene Kurveninterpolation über Sprünge. Replay/seek identisch; Zeitmapping Film→Modell stückweise affin mit Freeze/Reset, keine zeitunabhängige Rotorbewegung. Exakte Gleichzeitigkeit innerhalb eines Reglerticks nach Reihenfolge oben.

| Test | Kriterium |
| --- | --- |
| T01 | M1 exakte n,θ gegen analytische Lösung an 0,τ,2τ,5τ; n abs ≤1e−6 rpm, θ ≤1e−6 rad |
| T02 | M2 Tabellenwerte abs ≤0,02 rpm und 2e−5 Duty/I (gerundete Referenz), Grenzwerte innerhalb .01 rpm bei ausreichend langem Horizont |
| T03 | Pole ≤1e−8; M3 Grenzwerte, M3-H erste fünf Tickwerte ±0,02 rpm und ±2e−5 u; erster Clip exakt k_rel=13, danach begrenztes u; M4 Min/Max ±0,02 rpm, max u ±2e−5, keine Sättigung, letzter Außentick/erster dauerhafter Bandtick exakt wie Tabelle bis 20 s; M4-R Normkurven über alle Ticks ≤1e−8 Differenz, Referenzwerte ±0,02 rpm/2e−5 u, M5 initialer Clip. Pflicht, kein optionaler qualitativer Ersatz. |
| T04 | M5 Referenzen bei 4/6 s abs ≤0,03 rpm bzw. 2e−5 u,I; clamp invariant, AW-Außenrichtung, Entladung in Innenrichtung, Gleichheit am Rand, keine unbeabsichtigte I-Aktualisierung |
| T05 | θ monoton, dθ/dT=2πn/60; Flanken-Winkelrest ≤1e−7 rad, Root-Toleranz gemäß §5; T=0 keine künstliche Flanke, Rastergrenze einmal im vorigen Intervall, mehrere Flanken pro Sample, Stillstand auf Schwelle, Abfrage vor/nach Ereignis und genaue Gleichheit. |
| T06 | M6 .025/.050 s, 25000 Ticks, 1200 rpm; first-edge invalid, Δ=0 invalid, floor/Snap bei j−2ε, j−ε/2, j, j+ε/2, j+2ε (Erwartung j−1,j,j,j,j; ε=10⁻⁶ Tick); Timeout vor, genau mit und nach Flanke, alte Referenz/Fenster invalidiert; erste neue Flanke nur Referenz, zweite neuer Wert/partial; Wrap M=65536: c1=65000,c2=24464 ⇒25000 Ticks, unbekannte Mehrfachwrap invalid; Median 1199/1200/2400. |
| T07 | PWM 0/1, .6 HIGH-Anteil mit 24 µs innerhalb 40 µs; Pegel an Flanken testweise ±ε; sample hold und Duty-Sprung auf periodengleichem Raster |
| T08 | Replay/Seek in umgekehrter/zufälliger Reihenfolge identisch; T=0, T_E− (leftLimit), T_E+ (normale Abfrage), T=5 bei M5, globaler Endtick, negative/NaN/außerhalb liegende Zeiten ablehnen. Freeze identischer Gesamtzustand; zwischen Ticks held y_k/e_k vs. n(T) und aktueller Tacho-Status; keine Zukunftswerte, keine nichtendlichen UI-Werte; Ta≤0, τ≤0, ungültige d ablehnen. |
| T09 | ausschließlich falls M7 beauftragt/umgesetzt: Tacho vs. Median/Quantisierung separat, Messalter, stationäre Abweichung und transienter Verlauf dokumentieren; T05/T06 in jedem Fall Pflicht. |

Vor visueller Produktion #22 Rechenprotokoll, Tests und Datensatz-Herkunft; #23 erst danach. Keine Produktionsmodelle in #21.
