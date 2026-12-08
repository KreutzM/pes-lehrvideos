# Builder-Fachprüfung · 08.12.2026 (Erstentwurf und F1–F4-Nacharbeit)

**Kein unabhängiges Review und keine Freigabe A.** Prüfung des Dokumententwurfs: algebraische Ableitung, numerische Stichprobe im Web-Chat, Quellen-/Scope-Abgleich. Kein produktives Modell, keine Hardwaremessung, keine audiovisuelle Sichtung.

| Prüfung | Ergebnis / Evidenz |
| --- | --- |
| Einheiten | τ n' und Ku−d−n in rpm, θ'=2πn/60 rad/s, Kp in Duty/rpm, Ki in Duty/(rpm s); Tacho 25 ms →1200 rpm, PWM 25 kHz →40 µs. Herleitungen im Modellvertrag. |
| Kontinuierliche P-Grenze | n∞ und τ_cl aus Einsetzen der P-Gleichung abgeleitet. Für positive Kp kein instabiler kontinuierlicher PT1-Kreis; keine pauschale Behauptung. |
| PI-Polynom | .8s²+2s+2.5, Pole −1.25±1.25i. Störantwort e=600 e^(−1.25t)sin(1.25t), e'(0)=750; I∞=.2 und u∞=.8. |
| ZOH/PI-Konvention | a=0.9394130628134758, b=181.76081155957257, P-Pol .8788261256269516. PI Spur 1.8788261256269516, det .8863994927752672, komplexer Betrag .9414879143012231. Rechnungen im Chat ausgewertet, nicht als Repo-Tests. |
| M2 | 201 Tickzustände (0..200; Schritt .05 s) mit elementarer Rekursion numerisch ausgewertet; n/u/I-Referenzen im Modellvertrag. max u_PI=.816681418550784, min n_PI=1598.05803555343, keine Sättigung. Offene Steuerung und P ebenfalls berechnet. |
| M5 | 241 Tickzustände (0..240) mit/ohne bedingter Integration gerechnet. Bei t=4 ohne AW I=2.81970, v=3.02240, u=1; mit AW I=.21884, u=.42157. Bei t=6 ohne AW weiter u=1, mit AW u=.59701. Referenzzahlen gerundet. |
| Messung | Modulo-/Flanken-/Timeout-/Quantisierungsregeln analytisch plausibilisiert; noch kein numerischer Ereignis-/Median- oder Wrap-Test. #22 T05–T08 offen, T09 nur bei M7. |
| Hardware | P-Text und N-Seitenbilder bestätigen Pulse, Frequenz und Kursversorgung. N nennt 3.3/5-V-Pull-up; konkreter Typ, Leitungen, Pegel und Clock offen. Kein Pin-/Realanschlussbild. RM Rev.21 Capture-Text geprüft, Screenshot nicht zugänglich. |
| Kohärenz | S01/S04–06 M2, S05 M3/M3-H, S06 M4, S02 M1, S03 M6, S07 Zeitdiskretisierung, S08 M5, S09 M4-R; #22 prüft alle Pflichtreferenzen vor Render, M7 optional. |
| Laufzeit | Erstentwurf 665 s; Nacharbeit 50+65+90+75+95+110+90+80+65=720 s (+55 s); 15 s Titel/Quellen ⇒ Fachmaster 735 s=12:15. Separater Branding-Offset offen. Redaktionelle Schätzung; keine künstlichen Satzmarken. |
| Didaktik / Design | vier Lernziele mit Transfer, POE, Segmentierung, visuelle Wiedererkennung, aktuelle Zahlen statt Ziele. Stil und technische Machbarkeit anhand Dokument-/Codeausschnitten, nicht eigener Medienprüfung. |
| Vertraulichkeit | nur öffentliches Aufgabenblatt/Anleitung, Hersteller/STM32-/Fachliteratur sowie eigenständiges Lehrmodell; keine internen Musterlösungen, Bewertungsraster, studentische Daten oder vollständige C-Lösung. |

Numerische Stichproben waren unabhängige Web-Chat-Rechenoperationen mit exp und der dokumentierten diskreten Rekursion, keine produktive Implementierung oder automatisierte Test-Suite. Nicht ausgeführt: npm run typecheck, npm run lint, npm test, npm run compositions (kein Checkout/Codeänderung; Web-Chat), PNG-/MP4-/TTS-/WhisperX-/GPU-/Hardwareprüfung. Diese sind nicht bestanden gemeldet. Keine Quellen-/Wortzeiten geraten.

## Reviewer-Auftrag

1. Prüfe Modellherleitung, insbesondere Offset mit Bias, d-Dimension, PI-Pole, ZOH und Reihenfolge I_k/u_k, Tacho-Intervalle sowie AW-Randfall. Rechne unabhängig M2/M5 nach. Kritische Befunde mit Datei/Zeile.
2. Prüfe public A4, P und Noctua; kläre Hardwaretyp und ggf. reale Pins vor realer Hardwaredarstellung. Prüfe Quellen-/Vertraulichkeitsgrenze, Moodle-Skripte nur intern, kein Aufgabenlösungsabfluss.
3. Prüfe S01–09 inklusive vollständigem Sprechertext, Lernzielen, Laufzeit (ggf. zweiteilig), 75-s-Demo und Visualisierungs-/Lesbarkeitsvertrag. Kritisch: idealisierte Messung in M2 nicht mit M6-Tacho verwechseln.
4. Prüfe Scope: nur neue Dokumente; #18 geschlossen, PR #26 in main 8bd4526; Scope und Diff gegen aktuellen main prüfen, kein Infrastruktur-Merge. A bleibt menschliche Entscheidung; #22 erst danach, B erst mit tatsächlichen Medien.

## F1–F4 · gezielte Nacharbeit zu Review 6239627431

Basis des Reviews: 081cfbfb66d984d986083d656af5882d0bf09e26. [Unabhängige Referenzrechnung und Findings](https://github.com/KreutzM/pes-lehrvideos/pull/27#pullrequestreview-6239627431). Main bei Nacharbeit: 8bd4526d0dd087c218a90b09139e45f0dae12960; PR #26 merged, #18 closed, #21 open. Material-main unverändert 12546f2. Neue Dokumentfassung zur erneuten unabhängigen Prüfung, keine eigene Freigabe.

| Finding | Korrektur / Nachweis | noch offen |
| --- | --- | --- |
| F1 (P1) | Modell §3/4/T03, S05/S06/S09, Lernziele, Asset-Plan: kontrollierte Kp-/Ki-Vergleiche verpflichtend, M3-H diskrete Pole/Clip, M4 20-s-Bandkennwerte, M4-R normierte Sollwertsprünge und M5-Grenze. Unten Rechenprotokoll. | Implementierungs-Regression #22, Sicht-/Hörprüfung, tatsächliche TTS-Laufzeit. |
| F2 (P2) | Modell §3–6, Demonstrator-Zeitvertrag: T≥0, T_E=1, linke/rechte Grenzabfrage, Halbintervall (T_k,T_{k+1}], Timeout vor gleichzeitiger Flanke, zwei neue Flanken, explizite Snap-Regel, held y/e, Freeze. T05/T06/T08 verpflichtend, M7/T09 optional. | Ereignis-/Zeit-/Wrap-Tests noch nicht implementiert; Reviewer prüft Konvention unabhängig. |
| F3 (P2) | Fachgrundlagen/Quellen: P AF_OD versus N S.8 CMOS-Empfehlung/OC-Flankenwarnung laut Reviewer; OD ≠ OC, reale Schaltung nicht freigegeben. A4 Median-Hinweis präzisiert; S07 Poti→ADC→r und experimentelle Abstimmung. | Typ, tatsächliche Pegel/Flanken, FT/Clock/Board und Moodle wie bisher offen; N S.8 in dieser Runde nicht erneut selbst visuell geprüft. |
| F4 (P2) | 720 s Fachteil, +15 s Titel/Quellen, 735 s Fachmaster; optionales Branding getrennt (historisches DE 5+38 s, FR 41 s Abspann; kein Freigabeanspruch). | konkrete Branding-Variante und TTS erst später. |

### Nachrechnung F1 (Web-Chat, keine produktive Implementierung)

Reproduzierbares Rechenverfahren: a=exp(−.05/.8), b=3000(1−a). Start am relativen Sprung n=1800, I=0; je k von 0 bis H/.05 inkl. Endtick: e=r−n, v=.6+Kp e+I, u=min(1,max(0,v)); Kennwerte vor Update erfassen; dann I←I+Ki·.05·e, n←a n+(1−a)max(0,3000u−d). P: Ki=0, I=0. Keine AW für M3/M4/M4-R; keine Sättigung M4/M4-R. Kein Repo-Code geschrieben oder ausgeführt.

- M3: Kp=0,1/6000,1/3000,1/1500: z=.9394130628/.9091195942/.8788261256/.8182391884; n∞=1200/1400/1500/1600. M3-H bei d=100: z=−.5146734296631048/−1.2417166759013951 (Reviewer bestätigt); erster Clip .012 bei k_rel=13, v=1.1735257854290775, u=1, n=1752.20618455; .008 kein Clip. Tabelle der fünf Ticks im Modellvertrag. 201 Tickzustände pro Variante über 10 s.
- M4: drei mal 401 Tickzustände bis 20 s. Reproduziert Reviewerwerte: min n=1530.78932655/1598.05803555/1650.69414221; max n=1800/1811.65916436/1862.69449925; max u=.79295629849/.81668141855/.88687601297; letzter Tick außerhalb ±36 rpm 16.85/1.85/1.55 s; Folgetick 16.90/1.90/1.60 s. Alle u im Bereich, kein Clip. Keine kontinuierliche oder unendliche Einschwingzeit behauptet.
- M4-R: 81 Ticks je r=1900/2000, d=0, Standard-PI. Bei t=1 n=1892.80231439/1985.60462878; t=2 n=1907.92968565/2015.85937129; max u=.64526082229/.69052164459, kein Clip. LTI-Skalierung analytisch aus linearer Rekursion um Arbeitspunkt, zusätzlicher Tickabgleich über 81 Ticks: max. absolute Differenz der normierten Antworten 5.773160e-15 (≤1e−8); M5 r=3600 initial v=1.2, u=1, keine Skalierungsbehauptung.
- Zeit-/Ereignisvertrag F2 als Spezifikation und Grenzfall-Review, nicht als bestandene Implementierungstests. M2 und M5 Originaldaten, S04 75 s und Narration unverändert. Keine Änderung der neun Szenen-IDs oder der Grundkonzeption.

**Handoff:** Reviewer bitte F1–F4 am neuen Head nachvollziehen, insbesondere Zahlen und Kennwertdefinitionen, konsistente globale/relative Zeit und Grenzereignisse, A4-/Noctua-Quellenabgrenzung, Laufzeitbudget und S04-Invarianz prüfen. Freigabe A bleibt Projektleitungsentscheidung.

**Redaktionelle Nachprüfung:** Erstfassung der erweiterten Sprecherpassagen S05/S06/S09 umfasste 266/278/160 gesprochene Wörter. Straffung auf 211/222/114 Wörter (Leerraumzählung ohne Regiehinweise), Budgets 95/110/65 s und Denkpausen 3/3/9 s bleiben. Keine tatsächliche Sprechdauer ermittelt. Storyboard S04 und Sprecherpassage S04 sind gegenüber 081cfbf wortgleich; Demonstrator nur globale/relative Zeitnotation und spätere Alignment-Prüfung präzisiert. T06 enthält zusätzlich eine konkrete synthetische Timeout-Grenzfixture (.025/.050/.300/.325 s), nicht als Rotor-Messung oder ausgeführter Test bezeichnet.
