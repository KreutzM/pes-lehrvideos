# Modellvertrag für #22 (keine Implementierung)

## 1. Größen, Gültigkeit und Zeit

Alle nachfolgenden Zahlen **Illustration, keine Messung, kein Moodle-Modell und keine Empfehlung für reale Reglerparameter**. Positive Drehrichtung; n in rpm, θ unwrapped in rad, t in s, u∈[0,1]. r und y in rpm, e=r−y in rpm; d≥0 in rpm als äquivalente Laststörung. K=3000 rpm pro Einheit Duty, τ=0,8 s, u0=0,6, r0=n0=1800 rpm, I0=0; Kp=1/3000 (Duty/rpm), Ki=1/1200 (Duty/(rpm s)); Ta=0,05 s, f_pwm=25000 Hz, Messzähltakt 1 MHz (alle Lehrannahmen außer nominaler PWM-Frequenz). Dimensionen explizit: τ·dn/dt, n, Ku, d sind rpm. I und Kp e sind dimensionslos. Prozentanzeige multipliziert mit 100, keine zweite interne Konvention.

Effektive PT1-Strecke: τ·dn/dt = N−n, N=max(0,Ku−d). Für analytische lineare Fälle N=Ku−d≥0. max verhindert negative Zielwerte, ist keine Stillstandskennlinie. Keine modellierten elektrischen Zeitkonstanten, interne Motorregelung, Startreibung, nichtlineare Lüfterkennlinie, Strom, Druck, Luftmenge oder Drehmoment; insbesondere K und τ sind frei gewählte Beispielparameter. Rotor: dθ/dt=2πn/60. Winkel nie aus separater Frame-Rotation integrieren.

## 2. Kontinuierliche Referenzfälle (ideal, ungesättigt, y=n, N>0)

Konstantes u,d: n(t)=N+(n(0)−N) exp(−t/τ). Nach τ sind 1−exp(−1)≈63,212 % einer Sprungänderung erreicht. θ(t)=θ0+(2π/60)[Nt+τ(n0−N)(1−exp(−t/τ))]. Beispiel S02 u: 0,4→0,6, d=0, n0=1200: bei t=τ n=1579,27 rpm, Ziel 1800. Keine instantane Drehzahl.

P mit Bias u0: u*=u0+Kp(r−n). Für konstantes r,d:
n∞=(Ku0+KKp r−d)/(1+KKp), e∞=(r−Ku0+d)/(1+KKp).
Für r=Ku0 und d=600 rpm: e∞=600/2=300 rpm, n∞=1500, u∞=0,7. Offene Steuerung u=u0: n∞=1200, e∞=600. P-Zeitkonstante τ/(1+KKp)=0,4 s; Pol −(1+KKp)/τ. Für Kp≥0 bleibt der lineare kontinuierliche P-Kreis stabil und monoton bei Sprung: keine angebliche P-Instabilität daraus ableiten. Höhere Verstärkung kann reale Verzögerungen, Abtastung, Rauschen und nichtmodellierte Dynamik relevant machen.

PI: u*=u0+Kp e+I, I'=Ki e. Für r,d konstant ist charakteristisches Polynom τs²+(1+KKp)s+KKi. Positive τ,K,Ki und 1+KKp>0 ⇒ beide Pole links (nur idealer linearer Kreis). Bei Kp=1/3000, Ki=1/1200: .8s²+2s+2.5=0, Pole −1,25±1,25i s⁻¹. Für d-Sprung 0→600 bei r=1800: e(0)=0, e'(0)=750 rpm/s, e(t)=600 exp(−1,25t) sin(1,25t) rpm; I∞=d/K=0,2, u∞=.8, e∞=0. I kann bei e=0 ungleich null sein. Kleines Ki ist z.B. 1/12000, reelle Pole; großes Ki 1/300 im kontinuierlichen linearen Modell ist weiterhin stabil, aber stärker unterdämpft. Keine allgemeine Aussage über reales Überschwingen/Instabilität. Diese Polbeispiele sind linear-analytische Referenzen; große Sprünge können clippen und erfordern nichtlineare Simulation. Für reine lineare Polgrafik infinitesimale Störung bzw. nachweislich ungesättigte Trajektorie verwenden.

## 3. Digitaler Hauptdatensatz (idealisiertes Feedback)

Reglerzeit t_k=k Ta. Zu t_k zuerst externe r,d-Änderung anwenden (n,θ stetig), dann gültige Messereignisse bis einschließlich t_k erfassen, y_k lesen, e_k bilden, v_k=u0+Kp e_k+I_k, u_k=clip(v_k,0,1). Für P I≡0; für Steuerung u≡u0. PI: I_{k+1}=I_k+Ki Ta e_k (linke Rechteckregel über [t_k,t_{k+1})); v_k benutzt **I_k**, nicht bereits I_{k+1}. I im Bild bis zum nächsten Tick halten, Fehlerfläche für abgeschlossenen Schritt erst bei Tick k+1 zum Speicher addieren. Optional bedingtes Integrieren: I halten falls v_k≥1 und e_k>0 oder v_k≤0 und e_k<0, sonst aktualisieren. Dies verhindert weiteres Aufladen nach außen, garantiert keine globale Stabilität. Grenzen hier 0/1, echte Mindestansteuerung nicht übernommen. Kein Firmwarecode.

Stellgröße u_k per Zero Order Hold. Für h∈[0,Ta] und N_k=max(0,K u_k−d_k):
n(t_k+h)=N_k+(n_k−N_k)e^(−h/τ)
θ(t_k+h)=θ_k+(2π/60)[N_k h+τ(n_k−N_k)(1−e^(−h/τ))].
n_{k+1}=a n_k+(1−a) N_k, a=e^(−Ta/τ)=0,9394130628134758. Keine Euler-Integrationsinstabilität durch ungeeigneten Simulationsschritt. Modellereignisse r,d nur auf Ta-Raster; bei künftigen asynchronen externen Ereignissen Intervalle exakt teilen, nicht vorwegnehmen. Bei d-Sprung bleibt n stetig. Modellzeit unabhängig von Filmzeit.

Linear, ideal y=n, ungesättigt: b=K(1−a)=181,7608115596 rpm, P-Pol z=a−bKp=0,8788261256. Stabil genau |z|<1; für nichtnegative Kp: Kp<(1+a)/b≈0,01067014 Duty/rpm. Beispiel Kp=0,012 ergibt z≈−1,2417; **nur** lokale lineare Abtastinstabilität, nicht kontinuierlicher P-Kreis und nicht unbegrenzt wachsende gesättigte Antwort. Nicht im Hauptfilm notwendig. PI-Abweichungszustand [δn,δI] hat Matrix [[a−bKp,b],[−Ki Ta,1]]. Spur 1,8788261256, Determinante 0,8863994928, komplexes Polpaar mit Betrag 0,9414879143. Für andere Parameter Jury bzw. Eigenwerte prüfen. Mit Tacho-ZOH/Median/Timeout, Latenz, Sättigung gelten diese linearen Pole nicht. Keine Hardware-Tuning-Anweisung.

## 4. Szenariovertrag und Referenzen

Zeit in Tabellen relativ zum Stör-/Sollwertsprung, für S01/S04–06 vorgelagert 1 s ungestörter stationärer Zustand. Reset bei neuem Versuch explizit beschriften. Alle Kurven aus identischem K,τ,n0,θ0,r,d,Ta; nur Reglerart anders.

| ID | Versuchsablauf | erwartetes Ergebnis |
| --- | --- | --- |
| M1 | offener Duty-Sprung 0,4→0,6, n0=1200, d=0 | 1579,27 rpm nach τ, monotone Antwort; analytisch |
| M2 | konstantes r=1800, d=0→600 bei t=0, Dauer 10 s; Open/P/PI mit idealem y | Tabelle unten, PI erreicht r näherungsweise; alle u bleiben im zulässigen Bereich |
| M3 | P-Gain-Vergleich Kp=0, 1/6000, 1/3000, 1/1500, gleiche Störung und Bias | e∞=600,400,300,200 rpm; stärkerer P reduziert Offset hier. Keine Instabilitätsanimation nötig. |
| M4 | PI-Gain-Vergleich Ki=1/12000,1/1200,1/300 bei identischem Kp; kleine d-Störung, z.B. 100 rpm | #22 prüft Pole, Sättigung und Kurven; keine pauschal behauptete Reihenfolge der Einschwingzeiten. |
| M5 | r=3600 für 4 s, dann r=1800, d=0, n0=1800; PI mit/ohne bedingte Integration, 12 s | unzulässiger Sollwert demonstriert Sättigung, nicht Hardware-Grenzdrehzahl; Referenzen unten |
| M6 | Tacho-Lupe n=1200 konstant, θ0=0, 1 MHz Tick; danach separater Test Stillstand/Flankenfehler | 25 ms, 25000 Ticks, 1200 rpm; Medianbeispiel, Timeout; kein Regelkreis mit gefiltertem y behauptet. |
| M7 | optionaler Integrationsfall: M2 mit Tacho-y statt n; init aus gültiger Vorgeschichte; Median optional | #22 muss Stabilität/Abweichung eigenständig numerisch prüfen; nicht in S04 austauschen. |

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

M5 bei t=4 s (r gerade zurückgesetzt, I vor Update), ohne AW: n≈2991,91446; I≈2,81970; v≈3,02240; u=1. Mit AW: n≈2991,81611; I≈.21884; v=u≈.42157. Bei t=6 s ohne AW u=1, mit AW n≈1683,77147 und u≈.59701. Nicht behaupten, AW beseitige jedes Über-/Unterschwingen. Plot v und u getrennt, wenn v>1 als mathematische Forderung und nicht als physische PWM labeln. I-Zustand kann >1 sein, u nie.

## 5. Tacho, PWM und Ereignisse

Modell-Tachogeber mit Periode π rad, 50 %-Winkel-Duty rein illustrativ; HIGH für θ mod π ∈[0,π/2), sonst LOW. Gleichgerichtete steigende Flanken bei θ=mπ, m ganzzahlig; Zeitpunkte durch monotone Nullstellensuche in der analytischen Winkelentwicklung, **alle** Schwellen eines Intervalls erfassen (auch mehrere pro Frame/Tick). θ0=0 initial HIGH ohne erfundene Vorgängerflanke; in M6 erste Beobachtungsflanke bei θ=π nach 25 ms. Bei exakt stillstehendem Rotor keine neuen Flanken, Pegel bleibt wie zuletzt. S03 kann Ereignis bei Beginn markieren, aber erst zwei reale Beobachtungsflanken liefern Messwert. Zeiten mit floor(f_cnt t) quantisieren (Grenze numerical epsilon konsistent definieren); modulo M=ARR+1, 32-bit-Beispiel M=2^32 oder kleiner Testmodulus. Gültig bei tatsächlichem Abstand < M Ticks und Δticks>0. Mehrfachüberlauf nicht allein erkennbar aus zwei Zählerständen, separater Zeit-/Overflowstatus notwendig. Bei unbekannter Mehrfachwrap-Lage Wert invalid. Median nur auf gültigen frischen Werten, Testfenster 3, während Füllung Status partial, beim Timeout Historie leeren. Lehrtimeout .25 s: nach letzter Flanke (oder Start ohne Flanke) ab ≥.25 s invalid/stale, Anzeige 'kein frisches Tacho', nicht physikalisches n=0. Bei stationärer Rotation entspricht das 120 rpm als ungefähre Grenze, nicht exakter Stillstandsnachweis. M7 Regler bei invalid hält letztes u, friert I ein, Status anzeigen; keine reale Sicherheitsstrategie behaupten. Wiederanlauf nach zwei gültigen Flanken; Medianstatus sichtbar. EXTI-Jitter nur optional deterministisch injiziert und gekennzeichnet.

PWM: idealer logischer Pegel HIGH, wenn fractional part(t f_pwm)<u_k; Ta ist ein ganzzahliges Vielfaches der PWM-Periode (1250); Sprung auf Rasterbeginn ist Modellannahme. 0/1 konstante LOW/HIGH. Kein frameweises Sampling der hochfrequenten PWM oder Tacho zur Darstellung; SVG-Zoom zeigt echte Flanken, Achse in µs bzw. ms, getrennte lokale Sichtfenster mit Cursor/Anker auf derselben Modellzeit. Für mechanische Übersicht nicht alle Flanken zeichnen; Pulse verdichten/Zoom. Keine scheinbare Rückwärtsrotation durch 30-fps-Aliasing; Hauptansicht zeigt analytischen Winkel nur bei Zeitlupe oder richtungsneutrale prozedurale Rotationsunschärfe; S03 echte Phase mit explizitem Zeitmaßstab, Ziel max. 15° Rotorschritt pro Videoframe bei markierter Welle.

## 6. Datenvertrag, numerische Tests, Abnahme

Reine Funktionen, keine Remotion/Three/DOM-Abhängigkeit. Konfigurations-/Szenario-ID, Einheitenschema und Modellversion speichern. Abfrage modelState(scenarioId,tSeconds) liefert n, θ, r, d, y/status/age, e, I_k, P_k, v_k, u_k, sampleIndex, lastSampleTime, nextSampleTime, pwmPhase/level, tachoPhase/level, edgeTimes/quantizedTicks (Fenster), flags (saturation, integrationHeld). Bei ungültigem y/e keine NaN in UI; null plus Status. Ideal y=n für M2–5: beim Reglertick y_k=n_k, zwischen Ticks **gehaltenes y_k** für Reglerzahlen; separat n(t) physikalisch, keine Messbehauptung. Zustandsfelder als current/held/target explizit unterscheiden. Plotabfrage dieselbe Datenquelle, keine eigene Kurveninterpolation über Sprünge. Replay/seek identisch; Zeitmapping Film→Modell stückweise affin mit Freeze/Reset, keine zeitunabhängige Rotorbewegung. Exakte Gleichzeitigkeit innerhalb eines Reglerticks nach Reihenfolge oben.

| Test | Kriterium |
| --- | --- |
| T01 | M1 exakte n,θ gegen analytische Lösung an 0,τ,2τ,5τ; n abs ≤1e−6 rpm, θ ≤1e−6 rad |
| T02 | M2 Tabellenwerte abs ≤0,02 rpm und 2e−5 Duty/I (gerundete Referenz), Grenzwerte innerhalb .01 rpm bei ausreichend langem Horizont |
| T03 | Stabilität P/PI gegen obige Pole ≤1e−8; kontinuierlichen und diskreten Fall getrennt; M4 tatsächlich bewerten |
| T04 | M5 Referenzen bei 4/6 s abs ≤0,03 rpm bzw. 2e−5 u,I; clamp invariant, AW-Außenrichtung, Entladung in Innenrichtung, Gleichheit am Rand, keine unbeabsichtigte I-Aktualisierung |
| T05 | θ monoton, dθ/dt=2πn/60; Flanken-Winkelrest ≤1e−7 rad, Ereigniszeit ≤1e−8 s; exakte Start-/Rastergrenze und mehrere Flanken pro Sample |
| T06 | M6 25 ms, 25000 Ticks, 1200 rpm; first-edge invalid, Δ=0 invalid, Timeout, restart, wrap M=65536: c1=65000,c2=24464 ⇒25000 Ticks, unbekannte Mehrfachwrap invalid; Median 1199/1200/2400; fehlerhafte Flanken sichtbar |
| T07 | PWM 0/1, .6 HIGH-Anteil mit 24 µs innerhalb 40 µs; Pegel an Flanken testweise ±ε; sample hold und Duty-Sprung auf periodengleichem Raster |
| T08 | Zustandsabfragen in umgekehrter/zufälliger Reihenfolge identisch; deterministische Kurven; keine Zukunftswerte vor Ereignis, keine nichtendlichen UI-Werte; kontrollierte Fehlereingaben (Ta≤0, τ≤0, ungültige d, t) ablehnen |
| T09 | M7 mit idealem Tacho vs. Median/Quantisierung separat, Messalter, stationäre Abweichung und transienter Verlauf dokumentieren; kein behaupteter Grenzwert ohne Test |

Vor visueller Produktion #22 Rechenprotokoll, Tests und Datensatz-Herkunft; #23 erst danach. Keine Produktionsmodelle in #21.
