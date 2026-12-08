# Numerisches Lehrmodell – Builder-Handoff #22

**Illustratives Lehrmodell, keine Messung, kein Moodle-Modell, keine realen Tuningparameter.** 
Fachvertrag unverändert: [modell-spezifikation.md](modell-spezifikation.md), Freigabe A in #21/PR #27, Re-Review 6240164111. Base: cbc0c9ed1b26b7a5f4833c131792e7dd05fa0d9b. M7/T09 nicht beauftragt. Keine Visualisierung, keine Firmware, keine Abhängigkeit von Filmzeit oder Host.

## API für #20 und #23

Import aus `src/models/fan-control/index.ts` (TypeScript, ohne React/DOM/Remotion). Alle Zeiten in **globalen Sekunden T**. Relative Plotzeit = T−eventTime. Der Modellzustand enthält MODEL_VERSION und scenarioId, MODEL_UNITS und scenarios stellen Einheitenschema und die unveränderlichen Parameter bereit. Varianten sind getrennte IDs, keine versteckten Resets.

| IDs | Globaler Horizont inkl. Ende | Versuchszeit |
| --- | ---: | --- |
| M1 | 5 s | Duty .4 → .6, T_E=1 |
| M2-open, M2-P, M2-PI | 11 s | gleiche Last, T_E=1 |
| M3-zero, M3-small, M3-medium, M3-large | 11 s | P-Gains 0, 1/6000, 1/3000, 1/1500 |
| M3-H-stable, M3-H-unstable | 11 s | .008/.012, 100 rpm Last |
| M4-small, M4-medium, M4-large | 21 s | Ki 1/12000, 1/1200, 1/300 |
| M4-R-1900, M4-R-2000 | 5 s | Sollwertvergleich |
| M5-noAW, M5-AW | 13 s | zweiter Sprung bei T=5 |
| M6 | .1 s | ohne Vorlauf, T_E=0, 1200 rpm |

```ts
import { modelState, leftLimit, freeze, replay, seek, plotData, signalWindow, eventWindow, scenarios } from './src/models/fan-control/index.ts';
const before = leftLimit('M2-PI', 1); // d=0; n=1800; theta=60*pi
const after = modelState('M2-PI', 1); // d=600; n, theta stetig
const open = modelState('M2-open', 2); // t=1: n≈1371.90288
const pi = modelState('M2-PI', 2); // t=1: n≈1630.86855, u≈.7856046
const held = freeze('M2-PI', 1, 'left');
const same = replay(held); // identischer Gesamtzustand
const backward = seek('M2-PI', .7);
const past = plotData('M2-PI', 1, 2); // keine Zustände nach T=2
const pwm = signalWindow('M1', 1, 1.00008); // Flanken 24/40/64/80 µs relativ zu T=1
const tacho = eventWindow('M6', 0, .05); // beide Flankenrichtungen
const measurement = modelState('M6', .05).currentMeasurement; // 25000 ticks, partial, 1200 rpm
const parameters = scenarios['M2-PI'];
```

- `n` rpm, `theta` unwrapped rad, `targetN` rpm: aktueller physikalischer Zustand bzw. aktuell gehaltenes Streckenziel. Winkel ausschließlich analytisch integriert.
- `r,d,bias,y,e,P,I,v,u`: gehaltene Größen des aktuellen (bzw. linksseitig vorherigen) Ticks, n getrennt von heldN und y; r/d/y/e in rpm, bias/P/I/v/u dimensionslos. `v` mathematische Forderung; `u` einzige physische PWM-Ansteuerung. `flags.saturation` kennzeichnet tatsächliches Clipping (strict v>1/v<0), `atLimit` u=0/1 auch ohne Clip; `integrationHeld` bedingtes AW in diesem Intervall. I ist Speicher **vor** der nächsten Integration.
- `currentMeasurement`: tatsächliche modellierte Tacho-Beobachtung, unabhängig vom idealen Feedback. `y,raw,deltaTicks,referenceTime,valueTime,age,referenceAge,window,status`. Age = Zeit seit letzter gültiger Schätzung, referenceAge = Zeit seit letzter Referenz, null wenn nicht verfügbar. Status awaiting-first/awaiting-second/partial/valid/invalid/stale; bei ungültig kein numerischer Ersatz. Median über 1–3 gültige Werte, Reset bei Timeout/invalid. Timeout zuerst bei gleichzeitiger steigender Flanke. Keine künstliche Referenz T=0.
- `yStatus,yAge` beschreiben den **gehaltenen** Istwert; bei idealem y ist Status ideal-held, age=T−lastSampleTime. `heldMeasurement` nur M6, Snapshot am Sample inklusive damaliger Ages; yAge des gehaltenen Werts wächst bis zum nächsten Sample. M6 beobachtet Tacho, keine geschlossene Regelung. M1 r=1800 als nominale Referenz, nicht als wirksame Sollwertregelung; M6 r=1200. Open-Varianten P=I=0; e ist ggf. nur Vergleichsgröße.
- `sampleIndex,lastSampleTime,nextSampleTime`: globaler Tick; nextSampleTime ist lediglich planmäßiger nächster Zeitpunkt (null am Endtick), kein künftiger Zustand. `relativeSeconds` kann im Vorlauf negativ sein, API-Eingabe nie.
- `pwmPhase` in Periodenbruchteilen, `pwmLevel,tachoLevel` 0/1, `tachoPhase` rad mod π; linksseitig an Wrap sind 1 bzw. π Grenzwerte. `recentEdges` letzte maximal acht Tacho-Flanken (beide Richtungen), `edgeTimes,quantizedTicks` parallele Arrays, letzteres modulo 2^32 oder null; ausführlicher Zeitstempel in edge.timestamp.unwrapped/counter. Eindeutige rising/falling Art und ganzzahliger thresholdIndex. Drehzahlschätzung nur aus rising.
- `leftLimit` an definierten Ereignissen: Sample-Ticks (auch wenn held-Werte gleich bleiben), Tacho-Flanken, Messereignisse, PWM-Phasenreset bzw. Duty-Flanke. T=0 und andere Zeitpunkte abgelehnt. Linksseitige physikalische n/θ sind stetig, alle anderen Felder aus der linken Seite; rechtsseitige Abfrage Standard. Rastergleichheit ≤1e−12 s kanonisiert auf k-Ta, PWM-/sonstige Flankengleichheit nur auf binäres Rundungsniveau; zurückgeliefertes globalSeconds ist die kanonische Zeit. Timeout-Gleichheit mit steigender Flanke ≤1e−12 s wird in der Ereignisliste vor der Flanke am selben kanonischen Zeitpunkt verarbeitet. Keine Epsilon-Subtraktion für Freeze benutzen.
- `plotData(start, through, side)` liefert beide Seiten jedes inneren Ticks sowie Start- und Endzustand aus derselben API. Für physikalisch dichtere Kurven weitere exakte state-Abfragen einfügen, nicht Euler oder unabhängige Interpolation über Sprünge. `eventWindow` und `signalWindow` liefern Ereignisse in (start,through], bei side=left (start,through); start/end-Zustand explizit in signalWindow. PWM on demand, max. 10000 Perioden pro Fenster (Zoom statt Vollhorizont). S04 nur past plot bis Cursor, keine Endwerte vorweg. Bei Freeze vor Störsprung plotData(0,1,'left') bzw. plotData(1,1,'left').
- `freeze` speichert unveränderlich (ID,T,Seite); `replay` und `seek` fragen pure Zustände ab. #23 mappt Film→T stückweise affin; Freeze hält Cursor und Seite, Reset ist expliziter Szenariowechsel. 30 fps/Audio niemals in dieses Modell einführen. Rundung nur in UI. #20 bleibt modellagnostisch.

## Implementierung und Grenzen

physics.ts: exakter PT1-ZOH, integrierter Winkel mit expm1 und stabiler Kleinargumentreihe, getrenntes PI-Update, AW und lineare diskrete Polrechnung. signals.ts: monotone Schwellenwurzeln bis binary64-Auflösung, Rasterkanonisierung, PWM-Pegel mit integerbasierten Periodengrenzen, floor/Snap, Timer-Modulo und Messzustandsautomat. scenarios.ts: eingefrorene Modellvarianten. state.ts: einmalige Vorberechnung je Szenario, ausschließlich Zustands-/Ereignisabfragen danach. `createModel` akzeptiert auch synthetische Fixtures; finite nichtnegative Eingaben, positives K/τ/Ta, konstantes PWM-ausgerichtetes Ta (auch andere Werte), Rasterhorizont, begrenzte 100000 Ticks/200000 geschätzte Flanken. Ta/Horizont werden aus ganzzahligen PWM-Periodenindizes erzeugt; nur binäre Darstellungsrundung beim Konfigurationsinput wird auf den exakten Rasterwert kanonisiert, physisch nicht PWM-ausgerichtetes Ta abgelehnt. Variable/asynchrone Eingangsereignisse außerhalb Ta-Raster sind bewusst nicht angeboten. Tacho-feedback PI (M7) bewusst abgelehnt. Keine Mutation der übergebenen Konfiguration, Rückgabe-Snapshots und Listen sind Kopien, kein Zugriff auf den Cache.

Speicher O(S+E) je Modell (Samples + Tacho-/Messereignisse), Initialisierung O(S+E·B) mit B≤80 Bisektionsschritten pro nichtkonstanter Wurzel; danach O(log S+log E) je Zustand plus konstante Historie. Plot O(P·(log S+log E)); Signalwindow O(W·(log S+log E)+E_window), W Anzahl angefragter PWM-Perioden. Kein vollständiger PWM-Datensatz. Für extreme, nicht beauftragte Parameter (winzige Duty-Pulse nahe binary64-Zeitauflösung, sehr lange Horizonte/geringe Winkelgeschwindigkeit) keine universelle Auflösungs- oder Echtzeitgarantie; Reviewer prüft robuste Grenzen für alle vertraglichen Fälle. Timestamps außerhalb safe-integer ergeben null, nicht stilles Wrap. Near-time tolerances dienen der ausdrücklich spezifizierten Gleichheit, nicht einer Zeitinterpolation.

## Unabhängige numerische Evidenz (Builder)

Separate affine Rekurrenz im Web-Chat tatsächlich ausgewertet, kein Import des Produktivcodes: a=exp(-.05/.8), n_{k+1}=a*n_k+(1-a)*max(0,3000*u_k-d); I separat nach alter e-Rechteckregel. Reproduzierbar mit `node --experimental-strip-types fixtures/fan-control/reference.ts` (das entsprechende JavaScript wurde im Web-Chat ausgeführt, nicht als Node-Prozess). Tests verwenden feste Zahlen aus dem freigegebenen Vertrag und unabhängige analytische M1/M2-Formeln, nicht die Modellfunktion zur Erwartungsberechnung.

| Fall | unabhängige Gegenrechnung (gerundet) |
| --- | --- |
| a, b, z_P | .9394130628134758; 181.76081155957257; .8788261256269516 |
| Kp-Grenze, det PI, Betrag | .010670138662853781; .8863994927752672; .9414879143012231 |
| M2 PI t=0/1/2/3/5/10 n | 1800 / 1630.8685534 / 1775.6529004 / 1811.6591644 / 1799.5105084 / 1799.9977922 |
| M3-H | z=-.514673429663/-1.241716675901; erster Clip .012 k_rel=13, n=1752.20618455, v=1.17352578543; min/max 1750.12011749/1835.29081122 |
| M4 small | min/max 1530.78932655/1800, max u=.79295629849, letzter außerhalb 337, danach 338 |
| M4 medium | min/max 1598.05803555/1811.65916436, max u=.81668141855, 37 → 38 |
| M4 large | min/max 1650.69414221/1862.69449925, max u=.88687601297, 31 → 32 |
| M4-R | n(1)=1892.80231439/1985.60462878; n(2)=1907.92968565/2015.85937129; max u=.64526082229/.69052164459; max Normdifferenz 5.77316e-15 |
| M5 noAW t=4/6 | n=2991.91446360/2999.33629876, I=2.81969983888/.82480396109, u=1/1 |
| M5 AW t=4/6 | n=2991.81610789/1683.77146547, I=.21884204595/−.04173264908, u=.42157000999/.59701019576 |

Kein neuer mathematischer Widerspruch zur Freigabe. Builder-Finding N1: Die M6-Flanke bei .075 s kann als .07500000000000001 dargestellt werden, während die PWM-Periodengrenze .075 ist. Linkes Signalfenster muss beide als numerisch gleichzeitig behandeln; Fensterbesitz jetzt entsprechend der PWM-Pegel-Gleichheit (nur binary64-Rundung), Regression für beide Seiten. Kein pauschales Epsilon zu Zeitstempeln. Grenzfixture .300−2ε: tatsächlicher Abstand ist <.25 s; quantisierte Differenz jedoch **249999**, nicht 250000 Ticks, da floor außerhalb Snap-Bereich. Bei .300 und .300+2ε kein alter Wert. Das ist Anwendung von §5, keine Änderung der Spezifikation. M4-Bandzeiten sind Tick-/Horizontkennwerte (keine exakte kontinuierliche Einschwingzeit); M3-H nach Clip nicht linear fortsetzen. Modellabweichungen gegen diese festen Erwartungen werden durch Toleranzassertions und die CI-Diagnostik FAN_REF_RESIDUALS (max. Absolutabweichung je Prüfgruppe/Toleranz), FAN_M3H_METRICS und FAN_M4_METRICS belegt; konkrete Ergebnisse am Head im Draft-PR.

## Reproduzierbare QA / Abnahme

```sh
npm ci --no-audit --no-fund
npm run typecheck
npm run lint
npm test
node --experimental-strip-types --test tests/fan-control-*.test.ts
node --experimental-strip-types fixtures/fan-control/reference.ts
```

T01–T08: tests/fan-control-dynamics.test.ts, tests/fan-control-signals.test.ts, tests/fan-control-state.test.ts. Keine lokale Node-/Hostausführung im ausschließlich Web-Connector-Auftrag. Tatsächlicher CI-Status wird am PR-Head separat im PR dokumentiert; bis dort erfolgreicher Nachweis vorliegt, keine bestandenen Repo-Tests behaupten. Bestehende CI unverändert, ggf. automatisch alter PWM-Regressionstest (kein neuer Fan-Render). Keine TTS oder neue Medien.

## Reviewer-Auftrag / offene Risiken

Unabhängig prüfen: exakte ZOH-Winkelintegration insbesondere h≈0; binäre Raster-/PWM-Grenzen, Tacho-Root-Genauigkeit bei großer Phase und Besitz an Samplegrenzen; Timeout/Priorität/Median/Wiederanlauf, quantisierte Differenz und Mehrfachwrap, held/current und left/right; T01–T08 gegen Vertrag, M4 Tickzahlen/Intervalle, numerische Referenzen und CI am konkreten Head. Zusätzliche Fixtures bei tatsächlich gefundenen Grenzproblemen, keine willkürliche Toleranzänderung. Scope gegen aktuellen main prüfen, Regressionen und Integration mit #19/#20 erst vor Merge. #23 darf S04 erst nach unabhängiger #22-Abnahme und den weiteren Abhängigkeiten beginnen; hier nur API-Handoff. Hardware-SKU/Pin/Clock/Pegel, reale Messung und Moodle-Skripte weiterhin nicht freigegeben. Keine fachliche oder audiovisuelle Abnahme durch Builder.
