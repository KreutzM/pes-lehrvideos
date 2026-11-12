# Episode 01: Wie erzeugt ein STM32-Timer ein PWM-Signal?

Zielgruppe: PES-Studierende mit C- und GPIO-Grundlagen. Lernziele: Timer als MCU-Peripherie und Taktweg einordnen; PSC, CNT, ARR und CCR erklären; Referenzverlauf über einen vollständigen Zyklus verfolgen; interne Referenz, Kanalausgang und Boardwirkung unterscheiden.

## Storyboard und Timeline

Die Audiofassung nutzt sechs tatsächlich gemessene Passagen und je eine Sekunde Pause. Bei 30 fps ist die Dauer 6303 Frames (210,1 s); die Abschnittsgrenzen folgen den Startframes im vorbereiteten Manifest. Die 240 s der stummen Vorschau sind nur ein Fallback ohne Audio. Es gibt keine geschätzten Satz- oder Wortzeitmarken; innerhalb der Abschnitte laufen die erklärenden Animationen wiederholt. Die genaue Sprech-/Bildwirkung muss menschlich geprüft werden.

| Start Audiofassung | Abschnitt und Bildidee | Passage / Audio-Dauer |
| --- | --- | --- |
| 00:00,000 | MCU mit getrennten CPU-/Timerblöcken, symbolische LED | motivation / 31,24 s |
| 00:32,233 | RCC/HCLK, APB2 und Timer-Takterzeugung; TIMPRE und APB-Teiler als Konfiguration | clock / 28,36 s |
| 01:01,600 | 10 Eingangsflanken pro CNT-Inkrement, Zeitlupe, ARR und Periodenrechnung | counter / 33,36 s |
| 01:35,967 | CNT/CCR-Vergleich, synchroner Cursor und OC1REF-Verlauf; 0 % und 90 % | pwm / 36,84 s |
| 02:13,800 | Konzeptmodell OC2REF, CC2E, MOE und Polarität; PE11, DOT und SDRAM-Konflikt | board / 39,76 s |
| 02:54,567 | PSC/ARR, CCR und Ausgangsvoraussetzungen; zwei offene Transferfragen | transfer / 34,52 s |

Sprechertext: [`sprecher.json`](sprecher.json), sechs zusammenhängende Passagen mit stabilen IDs. Die reguläre kostengünstige TTS-Produktion mit Gemini 3.8 Flash TTS / Charon ist gemäß Projektauftrag vom 12.11.2026 freigegeben. Der Cache liegt unter `out/tts-timer-pwm-01/`, das Manifest unter `out/tts-timer-pwm-01/manifest.json`; vorbereitete Props stehen in `out/tts-prepared/timer-pwm-01.json`, kopierte Remotion-Assets in `public/tts-generated/timer-pwm-01/`. Das vollständige MP4 liegt lokal unter `out/timer-pwm-01-charon.mp4`. Diese generierten Dateien sind ignoriert und nicht versioniert.

Für diese Generation lauten die WAV-Dateien im Cache:

| Passage | WAV-Datei |
| --- | --- |
| motivation | `out/tts-timer-pwm-01/423130129e722f519e41bb59f91989b7f484b120f29cb4a827d9620cc0ae10e2.wav` |
| clock | `out/tts-timer-pwm-01/57d325a98eb1fddbf2bcbfea27fd3f4ace3ad9a528bba83caf03e0817d8aac11.wav` |
| counter | `out/tts-timer-pwm-01/f44c8cd36db8eef6ad5cd1422bfe8f37b2ff3d49b1c7ecae370d2c7a2a3d9207.wav` |
| pwm | `out/tts-timer-pwm-01/6319f24c8000c11e65ba3efb246076d10c9500a399a9a6994a097fe09833ca6e.wav` |
| board | `out/tts-timer-pwm-01/d2e25add0b844a763de5ae39e02147de7b4ffe277545ed593bef1c28b3b8fbea.wav` |
| transfer | `out/tts-timer-pwm-01/ccbabb4a1b47177c245de4ab7755d898c46822f5abc934e3e3e29ad8c7d9fc39.wav` |

## Modell und Grenzen

Angenommen f_TIM = 1 MHz; Upcounting, edge-aligned, PWM Mode 1; PSC=9, ARR=9, CCR1=4. f_CNT=100 kHz, f_PWM=10 kHz, T=100 µs, 4/10=40 % interner HIGH-Anteil. CNT 0–3 HIGH, 4–9 LOW; nach 9 folgt 0. CCR1=0 ergibt 0 %, CCR1=ARR=9 ergibt 90 %; CCR1>ARR ergibt im Modell 100 %, soweit der Compare-Wert im Register darstellbar ist. ARR=0 blockiert den TIM1-Zähler laut RM0090 und wird vom periodischen Modell abgewiesen. Keine Aussage über reale Firmware oder Änderung während eines Zyklus; Preload/Update und besondere Betriebsarten sind nicht modelliert. Darstellung ist Zeitlupe und Simulation, keine Messung.

Das Boardbild ist ein Prinzip: CCR2/TIM1_CH2 an PE11/AF1, CC2E und MOE erforderlich; Ausgangspolarität, Ziffernwahl und aktive Firmware gesondert prüfen. PE11 ist auch SDRAM-D8; keine gleichzeitige aktive Nutzung als FMC-SDRAM und TIM1-AF. Kein tatsächlicher Boardpegel oder Leuchtzustand wird als verifiziert dargestellt.

## Primärquellen und Prüfstand

Materialstand: [`thm-pes/materialien@12546f264bcb6344c556079c9c6b95085731464f`](https://github.com/thm-pes/materialien/tree/12546f264bcb6344c556079c9c6b95085731464f), am 12.11.2026 über `main` ermittelt.

- [Praktikumsanleitung v1.6](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Praktikumsanleitung-PES.pdf), Kap. 7.6, gedruckte S. 46–53 (PDF 49–56): Timer, Beispiel-Clock, PSC/ARR, OC und PE11; S. 28–29 für Anzeige. Die Formulierung „Cortex-M4 verfügt … über Timer“ auf S. 46 wird hier durch die MCU-/Kern-Unterscheidung präzisiert; die SystemCoreClock-Formel auf S. 47 gilt nicht pauschal für beliebige RCC-Konfigurationen.
- [Aufgabenblatt 3](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Aufgabenblaetter/abgabe3.pdf), beide Seiten gelesen; keine Aufgabenlösung übernommen.
- [RM0090 Rev. 5](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Resourcen/STM32F4-Reference-Manual.pdf), Clock Tree S. 150–151 und TIMPRE in RCC_DCKCFGR; TIM1/TIM8 PWM mode 1 und Abbildung 118; TIMx_CCMR1 OC1M, TIMx_CCER CC2E und TIMx_BDTR MOE. TIMPRE=0: APB-Teiler 1 → PCLK, sonst 2×PCLK; TIMPRE=1: APB-Teiler 1/2/4 → HCLK, sonst 4×PCLK.
- [STM32F429-Datenblatt](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Resourcen/STM32F429-Datasheet.pdf), Pin-/AF-Tabellen: PE11 TIM1_CH2 und FMC_D8; AF1 zusätzlich in P S. 52.
- [UM1670 Rev. 3](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Resourcen/discovery-kit_user-manual.pdf), Tabelle 6: Boardfunktionen; [8-SEG-Schaltplan](https://github.com/thm-pes/materialien/blob/12546f264bcb6344c556079c9c6b95085731464f/Resourcen/8-SEG-LED-Board-Schematic.pdf). **Offen:** automatische Textextraktion dieser grafischen Tabellen/Schaltpläne ist unvollständig; der vollständige Leitungs- und elektrische Nachweis sowie die konkrete Firmware sind vor realer Hardwarefreigabe visuell nachzuprüfen. Das Video zeigt deshalb nur das gekennzeichnete Prinzipbild.

## Offene Abnahme

Menschliche Hörprüfung auf Aussprache und Vollständigkeit sowie gemeinsame Sicht-/Hörprüfung auf Didaktik, statische Phasen und zeitliche Passung stehen aus. Reale RCC-/TIMPRE-, FMC-, Pin- und Polaritätskonfiguration am jeweiligen Aufbau prüfen. Das Konzeptmodell des Kanalausgangs setzt normalen aktiven Betrieb ohne Break voraus und modelliert weder Idle-/Break-Pegel noch tatsächliche Boardspannung.
