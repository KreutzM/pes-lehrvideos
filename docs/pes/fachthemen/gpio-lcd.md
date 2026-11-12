# Abgabe 1 – Einführung, GPIO und LCD

**Primärquellen:** [Aufgabenblatt 1](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe1.pdf), [Praktikumsanleitung](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf) Kap. 5–7.3 (insb. S. 23–36); [STM32F4 Reference Manual](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F4-Reference-Manual.pdf), GPIO/RCC; [Discovery-Manual](https://github.com/thm-pes/materialien/blob/main/Resourcen/discovery-kit_user-manual.pdf), [Open429Z-D-Schaltplan](https://github.com/thm-pes/materialien/blob/main/Resourcen/Open429Z-D-Schematic.pdf), [8-SEG-Schaltplan](https://github.com/thm-pes/materialien/blob/main/Resourcen/8-SEG-LED-Board-Schematic.pdf).

## Didaktischer Kern

- Vom **Pin als elektrischem Signal** zu Mode, Pull-up/down, Output-Type, Alternate Function und RCC-Clock; HAL stellt eine Abstraktion dar, ersetzt aber nicht die Hardwarelogik.
- **Digitale Ausgabe:** Discovery-LD3 an PG13 und LD4 an PG14 (Discovery-Manual); Ausgabeverhalten über Datenregister bzw. HAL erklären.
- **Digitale Eingabe:** Joystick des Open429Z-D mit unabhängigen Richtungsleitungen. Diagonalen können zwei aktive Richtungen gleichzeitig bedeuten (P S. 30–31). Passive Pegel ohne Pull-up/down können undefiniert sein; Taster-Polarität am konkreten Aufbau klären.
- **8-Segment-Anzeige:** Vier Ziffern teilen die Segmente a–g/dot; `CNTL1–CNTL4` wählen Ziffern. Segmente sind **aktiv-low**, Ziffernwahl beim beschriebenen Aufbau **aktiv-high** (P S. 28–29). Für unterschiedliche Ziffernbilder ist **Multiplexing** erforderlich – keine gleichzeitig unabhängigen Segmentleitungen vorgeben.
- **LCD:** Auf dem Discovery-Kit ist ein TFT integriert. Die Praktikumsanleitung nutzt eine bereitgestellte `lcd.h`-Abstraktion; konkrete API nur nach Sichtung der tatsächlichen Projektversion darstellen.

## Geeignete Visualisierungen

1. Strompfad/Pegel an LED, Taster und aktiv-low-Anzeige – Ein/Aus hängt von Polarität ab.
2. Matrix aus gemeinsamem Segment-Bus und vier aktivierten Ziffern; Zeitmultiplexing in stark verlangsamter, klar gekennzeichneter Darstellung.
3. Header `.h` als Schnittstelle und `.c` als Implementation; Main als Ablaufsteuerung.
4. Debugger: Breakpoint, Step, Variable und Peripherieregister (keine frei erfundenen Live-Registerwerte).

## Prüfungen vor Veröffentlichung

Pin-Mapping für tatsächlich verwendete Stecker **durch beide Schaltpläne** verfolgen (P weist auf spiegelverkehrte 20-Pin-Headerdarstellung hin). Nicht jede GPIO-/LCD-Verbindung aus einem generischen Pinout ableiten. Vokabeln: Push-Pull, Open-Drain, Input, Output, Pull-up, Pull-down, Multiplexing, Register, HAL, Debugger.

**Nicht übernehmen:** fertige Ansteuerungsbibliothek oder vollständige Lösungen aus internen Musterlösungen. Verbindliche Einzelaufgaben ausschließlich im öffentlichen Aufgabenblatt.
