# PES – Hardware, Boards, Pinbelegung und Verifikationsregeln

**Quellen:** [P](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf), Kap. 3, 7.1 und 7.6; [Discovery User Manual D](https://github.com/thm-pes/materialien/blob/main/Resourcen/discovery-kit_user-manual.pdf), **UM1670 Rev. 3, Tabelle 6 („STM32 pin description versus board functions“)**; [Open429Z-D Manual W](https://github.com/thm-pes/materialien/blob/main/Resourcen/Open429Z-D-UserManual.pdf), [Schaltplan WS](https://github.com/thm-pes/materialien/blob/main/Resourcen/Open429Z-D-Schematic.pdf); [STM32F429 Datasheet DS](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F429-Datasheet.pdf); [8-Segment-Schaltplan 8S](https://github.com/thm-pes/materialien/blob/main/Resourcen/8-SEG-LED-Board-Schematic.pdf).

## Drei Ebenen unbedingt trennen

1. **Mikrocontroller:** STM32F429ZIT6 auf dem STM32F429I-Discovery-Kit; Cortex-M4 ist **nur der CPU-Kern**. Takte, GPIO, Timer, ADC und DMA sind STM32-MCU-Peripherie.
2. **Discovery-Kit:** MCU-Platine mit ST-LINK, TFT/LCD und weiteren fest verdrahteten Komponenten; belegte Pins aus **UM1670 Rev. 3, Tabelle 6** prüfen (dieselbe Matrix steht in Rev. 6 unter Tabelle 7).
3. **Open429Z-D Basis-/Erweiterungsboard:** Jumper, Steckplätze, Joystick und zusätzliche Anschlüsse. Die tatsächliche Signalkette ist **MCU-Pin → Discovery-Header → Basisboard-Netz → Zusatzmodul**. Ein Steckername allein beweist keinen MCU-Pin.

## Öffentlich belegte Eckdaten

| Element | Zuordnung/Aussage | Quelle / Einschränkung |
| --- | --- | --- |
| MCU | STM32F429ZIT6, ARM Cortex-M4, bis 180 MHz; 2 MiB Flash, 256 KiB SRAM (zusätzlich Backup-Bereich) | P S. 12; DS für genaue Varianten und Limits |
| Grüne User-LED | **PG13**, LD3 | D: LED-/I/O-Beschreibung |
| Rote User-LED | **PG14**, LD4 | D: LED-/I/O-Beschreibung |
| User-Button | **PA0** | D: Button-Beschreibung |
| Display | TFT mit ILI9341 auf Discovery; vorhandene Projektbibliothek `lcd.h` | P Kap. 3 und 7.3; Board-Manual für Leitungen |
| Externer Joystick | Open429Z-D, mehrere GPIO-Eingänge, diagonale Richtungen durch gleichzeitig aktive Richtungskontakte | P S. 30–31; W für Jumper/Schaltplan |
| 8-Segment-Modul | Gemeinsame Segmentleitungen a–g/dot, getrennte Ziffernwahl `CNTL1..4`; **Segmentleitungen aktiv-low**, Ziffernwahl laut P auf High aktiv | P S. 28–29; 8S + WS zum Prüfen des Anschlusses |
| Timer → DOT | **PE11 = TIM1_CH2 / AF1** beim beschriebenen Praktikumsaufbau; P erwähnt GPIO `GPIO_MODE_AF_PP` | P S. 51–52; DS AF-Tabelle. **Discovery-UM1670 Rev. 3, Tabelle 6: PE11 ist auch SDRAM-D8.** Aktive FMC-SDRAM-D8-Nutzung und TIM1_CH2-PWM-Ausgabe sind nicht gleichzeitig möglich. |
| Potentiometer / Analog-Test-Board | Analoge Eingänge müssen gegen **AS, WS, DS** auf konkrete Pins/ADC-Kanäle geprüft werden | Keine pauschale Zuordnung aus dem Stand dieses Dokuments ableiten |

## Besonderheiten des 8-Segment-Moduls

- Die Ziffern **teilen sich** die Segmentleitungen; verschiedene Zahlen auf mehreren Positionen erfordern zeitliches Multiplexing. Ein statisches Bild mit gleichzeitig verschiedenen Segmentmustern auf gemeinsam geführten Leitungen wäre physikalisch falsch.
- Ein sichtbares eingeschaltetes Segment bedeutet bei aktiv-low-Verdrahtung einen **Low-Pegel** der Segmentleitung **und** aktivierte Ziffernwahl. Das interne PWM-Referenzsignal ist nicht automatisch gleich dem sichtbaren Leuchtzustand.
- Für den praktischen DOT-Einsatz wird **PE11** mit TIM1_CH2 statt normalem GPIO-Ausgang betrieben; die frühere GPIO-Konfiguration des Anzeige-Moduls wird dadurch überschrieben (P S. 52).
- **TIM1 ist ein Advanced-Control-Timer:** Für einen tatsächlich aktiven **TIM1_CH2-Pinausgang** müssen **`TIM1_CCER.CC2E=1` und `TIM1_BDTR.MOE=1`** gelten (die HAL kann beide aktivieren). Ohne diese Freigaben garantiert `OC2REF` keinen Ausgangspegel. Dazu Clock, AF, CC-Polarität und Strompfad prüfen. **PE11 = SDRAM-D8** auf dem Discovery-Kit: Vor einer realen DOT-Animation die aktive Firmware, FMC-/SDRAM-Initialisierung und Pin-Ressourcennutzung prüfen.

## Konflikte und reservierte Ressourcen

Vor jeder Pinempfehlung ein kleines Nachweisblatt anfertigen:

| Ressource | Prüfpunkt |
| --- | --- |
| Gewünschtes Signal | z. B. `TIM1_CH2`, `ADC1_INx`, `I2C1_SCL` |
| MCU-Pin / AF | exakt in DS/Alternate-Function-Tabelle nachschlagen |
| Board-Verdrahtung | D UM1670 **Rev. 3, Tabelle 6** (Rev. 6: Tabelle 7) und WS/8S/AS/Modulschaltplan vergleichen |
| Elektrik | 3,3 V/5 V, Open-Drain, Pull-up/-down, aktiv-low, Pin-Belastbarkeit |
| Gleichzeitige Nutzung | LCD, SDRAM, Joystick, Segmentanzeige, Onboard-Sensoren etc. |
| Status | **BESTÄTIGT** mit Quelle oder **OFFEN**, niemals geraten |

**Wichtig:** Das Video-Repository ersetzt kein Pinout und keine Prüfung realer Spannungspegel. Wo genaue Board-Verbindungen nicht verifiziert sind, nur abstrakte Signalketten zeigen oder als Modellannahme deklarieren.
