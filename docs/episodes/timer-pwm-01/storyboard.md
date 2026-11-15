# Episode 01: Wie erzeugt ein STM32-Timer ein PWM-Signal?

Zielgruppe: PES-Studierende mit C- und GPIO-Grundlagen. Lernziele: Timer als MCU-Peripherie und Taktweg einordnen; PSC, CNT, ARR und CCR erklären; Referenzverlauf über einen vollständigen Zyklus verfolgen; interne Referenz, Kanalausgang und Boardwirkung unterscheiden.

## Storyboard und Timeline

Die Audiofassung nutzt sieben tatsächlich gemessene Charon-Passagen und je eine Sekunde Pause. Bei 30 fps ergeben sich 8489 Frames (282,967 s); die Abschnittsgrenzen folgen den Startframes im vorbereiteten Manifest. Die stumme Vorschau mit 8400 Frames ist ein Fallback ohne Audio. Es gibt keine geschätzten Satz- oder Wortzeitmarken; innerhalb der Abschnitte laufen die erklärenden Animationen unabhängig von Satzgrenzen. Die genaue Sprech-/Bildwirkung muss menschlich geprüft werden.

| Start Audiofassung | Abschnitt und Bildidee | Passage / Audio-Dauer |
| --- | --- | --- |
| 00:00.000 | PWM-Grundlagen: 20/50/80 %, feste Periode, LED/Motor/Heizung | pwm-einfuehrung / 52.96 s |
| 00:53.967 | MCU mit getrennten CPU-/Timerblöcken, Übergang vom Pulssignal | motivation / 27.64 s |
| 01:22.600 | RCC/HCLK, APB2 und Timer-Takterzeugung; 168-MHz-Kursbeispiel getrennt von 1-MHz-Modell | clock / 35.32 s |
| 01:58.933 | Zehn Eingangsflanken, Teilerzustände 0–9, Denkpause vor Flanke 10 und CNT-Schritt | counter / 44.76 s |
| 02:44.667 | Gemeinsame SVG-Zeitskala: CNT-Blöcke, CNT-Treppe, CCR1-Flanke und OC1REF; Denkpausen vor 3→4 und 9→0 | pwm / 36.84 s |
| 03:22.533 | Konzeptmodell OC2REF, CC2E, MOE und Polarität; PE11, DOT und SDRAM-Konflikt | board / 39.76 s |
| 04:03.267 | Transfer: ARR 9→19 bei unverändertem CCR1, Fragen | transfer / 38.68 s |

Die Einführung dauert 52,96 s und liegt damit leicht über dem gewünschten Richtwert von 35–50 s; sie bewahrt die Unterscheidung zwischen Wahrnehmung und elektrischer Leistung sowie den Hinweis auf reale Nichtlinearität. Der Cursor in der PWM-Einführung ist eine Zeitlupensimulation; drei Kurven teilen feste Periodengrenzen. Für eine ideale Widerstandslast mit festem Einschaltpegel und verschwindender Ausschaltleistung gilt P_mittel = D · P_ein. Es werden weder lineare Motor-/LED-Kennlinien noch ein PC-Lüfter-Steuereingang als Versorgungschopper behauptet. Bei realen Motoren beeinflussen Induktivität, Gegen-EMK, Treiber und Last den Strom; mechanische und thermische Trägheit sowie visuelle Integration sind unterschiedliche Vorgänge.

Sprechertext: [`sprecher.json`](sprecher.json), sieben zusammenhängende Passagen. Der Cache liegt unter `out/tts-timer-pwm-01/`, das Manifest unter `out/tts-timer-pwm-01/manifest.json`; vorbereitete Props stehen in `out/tts-prepared/timer-pwm-01.json`, kopierte Remotion-Assets in `public/tts-generated/timer-pwm-01/`. Das vollständige MP4 liegt lokal unter `out/timer-pwm-01-charon-review.mp4`. Diese generierten Dateien sind ignoriert und nicht versioniert.

| Passage | WAV-Datei im Cache |
| --- | --- |
| pwm-einfuehrung | `out/tts-timer-pwm-01/8419748151efbde0358c464260356f80c5fc80e33fd00a3dd75539d070f560c4.wav` |
| motivation | `out/tts-timer-pwm-01/9554ee4b2359c15258ac8daa5e6d545a3394a5546a2cb7d3186d62b4416e1493.wav` |
| clock | `out/tts-timer-pwm-01/0f6e37289d043242c690ace4dcd997b2f6639d8756acacf4a30b4fc6a19366e8.wav` |
| counter | `out/tts-timer-pwm-01/5bf71af608ee80764a422846df03d5f8a553a142bfeb744de3194596b7da0b42.wav` |
| pwm | `out/tts-timer-pwm-01/6319f24c8000c11e65ba3efb246076d10c9500a399a9a6994a097fe09833ca6e.wav` |
| board | `out/tts-timer-pwm-01/d2e25add0b844a763de5ae39e02147de7b4ffe277545ed593bef1c28b3b8fbea.wav` |
| transfer | `out/tts-timer-pwm-01/8d681adcf443f59b920237019a266cfc2d38874d8f85b5e044f14ebcf14bfe29.wav` |

## Modell und Grenzen

Angenommen f_TIM = 1 MHz; Upcounting, edge-aligned, PWM Mode 1; PSC=9, ARR=9, CCR1=4. f_CNT=100 kHz, f_PWM=10 kHz, T=100 µs, 4/10=40 % interner HIGH-Anteil. CNT 0–3 HIGH, 4–9 LOW; nach 9 folgt 0. CCR1=0 ergibt 0 %, CCR1=ARR=9 ergibt 90 %; CCR1>ARR ergibt im Modell 100 %, soweit der Compare-Wert im Register darstellbar ist. ARR=0 blockiert den TIM1-Zähler laut RM0090 und wird vom periodischen Modell abgewiesen. Keine Aussage über reale Firmware oder Änderung während eines Zyklus; Preload/Update und besondere Betriebsarten sind nicht modelliert. Darstellung ist Zeitlupe und Simulation, keine Messung.

Das Boardbild ist ein Prinzip: CCR2/TIM1_CH2 an PE11/AF1, CC2E und MOE erforderlich; Ausgangspolarität, Ziffernwahl und aktive Firmware gesondert prüfen. PE11 ist auch SDRAM-D8; keine gleichzeitige aktive Nutzung als FMC-SDRAM und TIM1-AF. Kein tatsächlicher Boardpegel oder Leuchtzustand wird als verifiziert dargestellt.

## Didaktische Referenz

[PES-Demos](https://github.com/KreutzM/PES-Demos/tree/e65b21981433a80df07ef0c79d46776fc0a27cc2), Stand `e65b21981433a80df07ef0c79d46776fc0a27cc2`: `Waveform.tsx`, `PrescalerPipeline.tsx`, `GuidedTimerLesson.tsx`, `ClockTree.tsx`, `DotSignalPath.tsx` und deren Modelle. Die gemeinsame Zeitskala und Denkpausen sind eigenständig für das Video umgesetzt; die Website verwendet teilweise CCR2/OC2REF, die Modellanimation hier CCR1/OC1REF. Die Website ist eine didaktische Sekundärreferenz, kein Ersatz für RM0090 und Boarddokumente.

## Primärquellen und Prüfstand

Materialstand: [`thm-pes/materialien@12546f264bcb6344c556079c9c6b95085731464f`](https://github.com/thm-pes/materialien/tree/12546f264bcb6344c556079c9c6b95085731464f), am 12.11.2026 über `main` ermittelt.

- [Praktikumsanleitung v1.6](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Praktikumsanleitung-PES.pdf), Kap. 7.6, gedruckte S. 46–53 (PDF 49–56): Timer, Beispiel-Clock, PSC/ARR, OC und PE11; S. 28–29 für Anzeige. Die Formulierung „Cortex-M4 verfügt … über Timer“ auf S. 46 wird hier durch die MCU-/Kern-Unterscheidung präzisiert; die SystemCoreClock-Formel auf S. 47 gilt nicht pauschal für beliebige RCC-Konfigurationen.
- [Aufgabenblatt 3](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Aufgabenblaetter/abgabe3.pdf), beide Seiten gelesen; keine Aufgabenlösung übernommen.
- [RM0090 Rev. 5](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Resourcen/STM32F4-Reference-Manual.pdf), Clock Tree S. 150–151 und TIMPRE in RCC_DCKCFGR; TIM1/TIM8 PWM mode 1 und Abbildung 118; TIMx_CCMR1 OC1M, TIMx_CCER CC2E und TIMx_BDTR MOE. TIMPRE=0: APB-Teiler 1 → PCLK, sonst 2×PCLK; TIMPRE=1: APB-Teiler 1/2/4 → HCLK, sonst 4×PCLK.
- [TI, PWM-Dimmung von LEDs](https://www.ti.com/lit/an/slyt238/slyt238.pdf), S. 1–2; [TI, Motorwicklungsstrom](https://www.ti.com/document-viewer/lit/html/SSZTBP2/GUID-E16F6FD4-B74F-4AB0-990E-C89D493A2398): Ansteuerung und Rolle von Induktivität/Gegen-EMK. Die lineare ideale Widerstandsleistung folgt aus zeitlicher Mittelung bei konstantem Einschaltpegel; subjektive Helligkeit ist keine pauschal lineare elektrische Kennlinie.
- [STM32F429-Datenblatt](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Resourcen/STM32F429-Datasheet.pdf), Pin-/AF-Tabellen: PE11 TIM1_CH2 und FMC_D8; AF1 zusätzlich in P S. 52.
- [UM1670 Rev. 3](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Resourcen/discovery-kit_user-manual.pdf), Tabelle 6: Boardfunktionen; [8-SEG-Schaltplan](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Resourcen/8-SEG-LED-Board-Schematic.pdf). **Offen:** automatische Textextraktion dieser grafischen Tabellen/Schaltpläne ist unvollständig; der vollständige Leitungs- und elektrische Nachweis sowie die konkrete Firmware sind vor realer Hardwarefreigabe visuell nachzuprüfen. Das Video zeigt deshalb nur das gekennzeichnete Prinzipbild.

## Offene Abnahme

Menschliche Hörprüfung auf Aussprache und Vollständigkeit sowie gemeinsame Sicht-/Hörprüfung auf Didaktik, statische Phasen und zeitliche Passung stehen aus. Reale RCC-/TIMPRE-, FMC-, Pin- und Polaritätskonfiguration am jeweiligen Aufbau prüfen. Das Konzeptmodell des Kanalausgangs setzt normalen aktiven Betrieb ohne Break voraus und modelliert weder Idle-/Break-Pegel noch tatsächliche Boardspannung.

## Automatisches Alignment (15.11.2026)

Der Sync-Plan [`sync.json`](sync.json) enthält 28 eindeutige Textanker. Die vorhandenen sieben Charon-Aufnahmen werden unverändert durch WhisperX 3.8.6 gegen den Originaltext aligniert; keine satzweise Neugenerierung. Renderbare Props: `out/tts-aligned/timer-pwm-01.json`, Ablauf siehe [`audio-alignment.md`](../../audio-alignment.md).

Taktweg, Prescaler, Zählerstände, Compare-/Rücksprung und Kanalfreigaben folgen Sprachankern. Die Drei-Sekunden-Denkpause zwischen den Transferfragen entsteht durch eine Lücke zwischen zwei Quellabschnitten derselben Aufnahme; Schnitt nur in automatisch nachgewiesener Stille. Die Gesamtlänge steigt auf 8579 Frames / 285,967 s. Die historischen MP4-Dateien und die oben dokumentierten Startzeiten gelten weiterhin für die alte Fassung ohne diese Pause. Die vollständige neue Review-Fassung liegt unter `out/timer-pwm-01-aligned-review.mp4`; Prüfprotokoll: [`render-review.md`](render-review.md). Die genaue Aussprache sowie die Schnittstelle müssen abschließend gehört werden; Wortzeitstempel sind keine zugesicherte Framegenauigkeit.

Technischer Prüfstand: Typecheck und Lint erfolgreich; 23 Tests erfolgreich. 17 PNG-Stills gerendert und als Kontaktbogen betrachtet: Frames 0, 2689, 3322, 3848, 3914, 4638, 5325, 5359, 5398/5399, 5466/5467, 6338, 6558, 7690, 8310, 8578. Compare 3→4 und Rücksprung 9→0 stimmen zwischen CNT, Cursor und Referenz überein; keine erkannten Beschneidungen. Kurzer MP4-Test `out/pwm-alignment-pause-check.mp4` (Frames 8240–8410): H.264/AAC, 1920×1080, 30 fps; FFmpeg erkennt rund 4,06 s Stille (bestehende ca. 1,06 s plus 3 s zusätzlich). Erste strenge Pauseprüfung anhand reiner Wortlücken schlug fehl und wurde durch die zusätzliche Analyse tatsächlicher Stille ersetzt. Keine Hörprüfung und keine vollständige audiovisuelle Endabnahme behauptet.

## Gezielte Reviewer-Korrekturen (15.11.2026)

Die Einführung behält die drei PWM-Kurven 20/50/80 % mit gleicher Periode. Ab dem gemessenen Textanker „Anwendungen sind“ (Frame 600) erscheint die Lastdarstellung; der gewählte Tastgrad wechselt alle sechs Darstellungssekunden von 20 über 50 auf 80 %. Die aktive Kurve, ihr Cursor und die momentane LED-Ansteuerung verwenden dieselbe Phase (vier Darstellungssekunden pro Periode, ausdrücklich Zeitlupe). Der ruhige Seheindruck daneben ist eine schematische Darstellung bei schnellem PWM, keine Behauptung über Flimmerfreiheit bei der gezeichneten Zeitlupenfrequenz und keine psychophysikalische Kennlinie. Motor und Heizung werden an den Sprachankern `intro-motor` (Frame 1073) und `intro-heat` (1146) hervorgehoben.

`src/models/load-response.ts` ist ein reines deterministisches Darstellungsmodell: dimensionslose, bewusst frei gewählte Zielwerte 0,30/0,58/0,82, pro Frame angenähert mit Faktoren 0,035 (Bewegung) bzw. 0,004 (Wärme), stellen nur unterschiedlich langsame Reaktionen auf einen gemittelten Ansteuerungswechsel dar. Das Modell berechnet weder Wicklungsstrom noch Drehzahl in U/min, reale Temperatur oder Leuchtdichte. Die Seheindruck-Stufen 0,30/0,60/0,85 sind Grafik-Deckkräfte, keine gemessenen Wahrnehmungswerte. Die Mittelwertformel wird ausschließlich für eine ideale Widerstandslast mit konstantem Einschaltpegel, konstantem Widerstand und verschwindender Ausschaltleistung angezeigt. Eine reale LED benötigt einen geeigneten Treiber; ein Motor reagiert zusätzlich elektrisch (Induktivität/Gegen-EMK) und mechanisch. Reale Lastkennlinien werden nicht behauptet. Die gewählte langsamere thermische Reaktion ist ein qualitatives Anschauungsbeispiel, kein universeller Vergleich beliebiger Motoren und Heizungen.

Die Zählergrafik zeigt eine vollständige Periode und die erste Zelle der zweiten Periode bei gleicher Zellenbreite. `periodTrace` leitet Treppe, Compare-Flanke und Periodengrenze aus derselben Geometrie ab. Am rechten Ende der Zelle 9 fallen CNT auf 0 und steigt OC1REF für CCR1=4 auf HIGH; der Cursor wechselt beim gesprochenen Rücksprung in die rechts fortgesetzte Zelle 0. Es gibt keine gezeichnete Rückwärtsverbindung zum linken Diagrammanfang. CCR=0 und CCR>ARR bleiben durchgehend LOW bzw. HIGH.

Primärquellen erneut geprüft: aktuelle `abgabe3.pdf` vollständig und RM0090 Rev. 5, S. 529–530, insbesondere Abbildung 118, gegen Material-Commit `12546f264bcb6344c556079c9c6b95085731464f` (main am 15.11.2026 unverändert). Die pauschale Aussage zur zeitlichen Auflösung des Auges im Aufgabenblatt wird nicht übernommen. TI SLYT238 (PDF S. 1–2, Artikel S. 10–11) für PWM-Dimmung sowie TI SSZTBP2, Abschnitt zum Motorwicklungsmodell, für die Grenzen einer Übertragung des Tastgrads auf reale Motoren. Die qualitativen Grafikparameter stammen ausdrücklich nicht aus diesen Quellen.

Die sieben Charon-Passagen, Sprechertexte, Taktannahmen und Boardabstraktion sind unverändert. Es erfolgte keine neue TTS-Generierung. Der vollständige neue Export heißt `out/timer-pwm-01-final-review.mp4`.

## Natürliche Pause zwischen den Transferfragen

Auf Nutzerwunsch ist `pauseAfterSeconds: 3` aus dem Sync-Plan entfernt. Die zusammenhängende Charon-Aufnahme bleibt unverändert; zwischen Frage 1 und Frage 2 steht nur ihre natürliche Pause von ca. 1,06 s. Der Transfer wird wieder als ein durchgehender Audioabschnitt abgespielt. Die zweite Frage und nachfolgende Anker rücken automatisch um 90 Frames vor. Aktueller Stand: 8489 Frames / 282,967 s; aktueller Export `out/timer-pwm-01-natural-pause-review.mp4`. Angaben zu längeren Exporten oben dokumentieren die früheren Review-Stände.
