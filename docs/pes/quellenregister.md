# PES – Quellenregister und Zitierregeln

**Quellenstand beim Aufbau:** 12.11.2026; geprüfter Referenz-Commit der öffentlichen Sammlung: [`thm-pes/materialien@12546f264bcb6344c556079c9c6b95085731464f`](https://github.com/thm-pes/materialien/tree/12546f264bcb6344c556079c9c6b95085731464f). Keine Binärkopien im Lehrvideo-Repository. Für jede spätere Episode den tatsächlich genutzten Material-Commitstand festhalten.

## Studentisch zugängliche Originaldokumente

| Kürzel | Dokument | Relevanz |
| --- | --- | --- |
| M | [THM-PES Materialien](https://github.com/thm-pes/materialien), [README](https://github.com/thm-pes/materialien/blob/main/README.md) | Einstieg, Quellenwahl, Aufgabenübersicht und Moodle-Vorrang |
| P | [Praktikumsanleitung-PES.pdf](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf) | Beim vorliegenden Stand: **Version 1.6, 13.10.2026**, 79 nummerierte Inhaltsseiten; Datei hat weitere Vorsatzseiten |
| A1–A5 | [Aufgabenblatt 1](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe1.pdf), [2](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe2.pdf), [3](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe3.pdf), [4](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe4.pdf), [5](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe5.pdf) | Aktuelle Formulierungen und konkrete Anforderungen je Abgabe; **vollständig lesen**, nicht durch diese Zusammenfassung ersetzen |
| RM | [STM32F4 Reference Manual (RM0090)](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F4-Reference-Manual.pdf) | Register, Clock Tree, GPIO/ADC/DMA/TIM/NVIC-nahe STM32-Peripherie, I²C/CAN |
| DS | [STM32F429 Datasheet](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F429-Datasheet.pdf) | Gehäuse, Pinout, Alternate-Function-Tabelle, Grenzwerte |
| D | [STM32F429 Discovery Kit User Manual](https://github.com/thm-pes/materialien/blob/main/Resourcen/discovery-kit_user-manual.pdf) | Boardfunktionen und **bereits belegte MCU-Pins**, **UM1670 Rev. 3 (09/2017): Tabelle 6, „STM32 pin description versus board functions“**. ST Rev. 6 benennt die entsprechende Matrix Tabelle 7. |
| W | [Open429Z-D User Manual](https://github.com/thm-pes/materialien/blob/main/Resourcen/Open429Z-D-UserManual.pdf) | Basisboard, Stecker und Jumper |
| WS | [Open429Z-D Schaltplan](https://github.com/thm-pes/materialien/blob/main/Resourcen/Open429Z-D-Schematic.pdf) | Leitungsführung vom MCU-Anschluss zum Basisboard |
| 8S | [8-SEG-LED-Board Schaltplan](https://github.com/thm-pes/materialien/blob/main/Resourcen/8-SEG-LED-Board-Schematic.pdf) | Anschluss und Elektrik der Anzeige |
| AS | [Analog Test Board Schaltplan](https://github.com/thm-pes/materialien/blob/main/Resourcen/Analog-Test-Board-Schematic.pdf) | Analoge Eingänge und Anschlussdetails |
| HAL | [CubeHAL-Beschreibung](https://github.com/thm-pes/materialien/blob/main/Resourcen/CubeHAL-description.pdf) | HAL-API; immer gegen tatsächlich genutzte HAL-Version prüfen |
| CM4 | [STM32 Cortex-M4 Programming Manual](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32_Cortex-M4_MCUs_and_MPUs_programming_manual.pdf) | Kernarchitektur, Exceptions/NVIC-Umfeld |
| BME | [BME280 Datenblatt](https://github.com/thm-pes/materialien/blob/main/Resourcen/BME280_datenblatt.pdf) | Sensorchip: elektrische Grenzwerte, Register, Kompensation |
| BME-Board | [BME280-Environmental-Sensor-Schematic.pdf](https://github.com/thm-pes/materialien/blob/main/Resourcen/BME280-Environmental-Sensor-Schematic.pdf) | Breakoutplatine: Versorgung, Pull-ups, ggf. Pegelwandler und Jumper nachweisen |
| I2C | [Understanding the I²C Bus](https://github.com/thm-pes/materialien/blob/main/Resourcen/Understanding_the_I2C_bus.pdf) | Physikalische Signalübertragung, Pull-ups |

Weitere veröffentlichte Literatur und Schaltpläne: [Begleitende Literatur](https://github.com/thm-pes/materialien/tree/main/Begleitende_Literatur) bzw. [Resourcen](https://github.com/thm-pes/materialien/tree/main/Resourcen).

## Wegweiser in Praktikumsanleitung P

Die folgenden **Seiten sind die im PDF aufgedruckten Inhaltsseiten**, nicht die Seitenzählung des PDF-Viewers (für **P v1.6 vom 13.10.2026** anhand der Originaldatei geprüft: **82 PDF-Seiten**, nummerierter Inhalt **1–79 beginnt auf PDF-Seite 4**; daher **nur für diese Fassung** PDF-Seite = Druckseite + 3):

- S. **1–5**: Ablauf, Bewertung und Bewertungskriterien; **6–11**: Coderichtlinien.
- S. **12–15**: Entwicklungssystem / Boards und CMSIS; **16 ff.**: HAL.
- S. **28–35**: GPIO, 8-Segment, Joystick, Logikanalysator; **36**: LCD.
- S. **37–41**: ADC; **42–45**: DMA.
- S. **46–53**: Timer, PWM und Timer-GPIO; **53–65**: NVIC, ISR und EXTI.
- S. **66–68**: PC-Lüfterregelung; **69–76**: Wetterstation (BME280/I²C/CAN).

## Zitationskonvention für Episoden

Jede technische Aussage mit Konsequenz für die Visualisierung soll mindestens Folgendes nennen:

`Quelle: P, Kap. 7.6, S. 46–53; RM, TIM1/TIM8; DS, Alternate-Functions; geprüft gegen <Dokumentversion/Datum>.`

Verlinkte GitHub-Dateien können sich ändern. Für eine fertig produzierte Episode zusätzlich den konkreten Commit von `thm-pes/materialien` und die relevanten Seiten/Tabellen festhalten. Wo Pinbelegung, Timertakt oder HAL-Verhalten noch nicht anhand der passenden Primärquelle geprüft sind, ausdrücklich **OFFEN / ANNAHME** markieren.

**Quellenhierarchie:** Aufgabenblatt für Aufgabeninhalt; P für Kurskonvention; RM/DS/Schaltplan für technische Tatsachen; externe Datenblätter für Bauteilverhalten; diese Wissensdateien nur zur Navigation.

## Vertraulichkeitsgrenze

**Nichtöffentliche Lösungs-, Bewertungs- und Prüfungsunterlagen werden weder verwendet noch referenziert.** Das Knowledge Pack enthält öffentlich lehrbares Fachwissen und Verweise auf studentisch zugängliche Materialien; keine individuellen Korrekturdaten.
