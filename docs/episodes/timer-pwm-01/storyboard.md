# Episode 01: Wie erzeugt ein STM32-Timer ein PWM-Signal?

Zielgruppe: PES-Studierende mit C- und GPIO-Grundlagen. Lernziele: Timer als MCU-Peripherie und Taktweg einordnen; PSC, CNT, ARR und CCR erklären; Referenzverlauf über einen vollständigen Zyklus verfolgen; interne Referenz, Kanalausgang und Boardwirkung unterscheiden.

## Storyboard und Timeline

Die stumme Vorschau dauert 240 s, sechs Abschnitte zu je 40 s bei 30 fps. Das ist ein vorläufiges visuelles Timing, keine geschätzte Sprach-Synchronisation. Mit sechs anhand `sprecher.json` erzeugten Passagen bestimmt das vorhandene Manifest die Abschnittsgrenzen; Pausen bleiben beim vorhergehenden Abschnitt. Animationen verwenden keine geschätzten Satzmarken. Nach TTS-Erzeugung ist die Timeline fachlich und akustisch erneut zu prüfen.

| Zeit Vorschau | Abschnitt und Bildidee | Sprecherpassage |
| --- | --- | --- |
| 00:00–00:40 | MCU mit getrennten CPU-/Timerblöcken, symbolische LED | motivation |
| 00:40–01:20 | RCC → APB2 → TIMPRE-Abhängigkeit → TIM1 → PSC, angenommener Beispielwert | clock |
| 01:20–02:00 | Zeitlupen-CNT läuft 0 bis 9 und springt zurück; Teiler und Periodenrechnung | counter |
| 02:00–02:40 | Gleicher Zustand als CNT/CCR-Vergleich, synchroner Cursor und OC1REF-Verlauf; 0 % und 90 % | pwm |
| 02:40–03:20 | Konzeptkette OC2REF → CC2E/MOE → PE11/AF1 → aktiv-low DOT; Ziffernwahl und SDRAM-Konflikt | board |
| 03:20–04:00 | PSC/ARR, CCR und Ausgangsvoraussetzungen; zwei offene Transferfragen | transfer |

Sprechertext: [`sprecher.json`](sprecher.json), sechs zusammenhängende Passagen mit stabilen IDs. Beispiel zum Vorbereiten ohne Anfrage: `npm run tts:sample -- --input docs/episodes/timer-pwm-01/sprecher.json`. Erst nach separater Kostenfreigabe mit `--generate` erzeugen, anschließend `npm run tts:prepare -- out/tts-timer-pwm-01/manifest.json timer-pwm-01` und die ausgegebenen Props für `Stm32TimerPwm01` verwenden. Die Audiodauern und Pausen stammen dann aus der vorhandenen Pipeline. Charon/Kore, Aussprache und Vollständigkeit menschlich prüfen.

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

Keine neuen TTS-Dateien; menschliche Hörprüfung und fachliche Freigabe stehen aus. Reale RCC-/TIMPRE-, FMC-, Pin- und Polaritätskonfiguration am jeweiligen Aufbau prüfen. Kein finales Video mit echtem Audio vor Kostenfreigabe und Hörabnahme.
