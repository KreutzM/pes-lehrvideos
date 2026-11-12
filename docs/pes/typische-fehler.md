# PES – Typische fachliche und methodische Stolperfallen

**Hinweis:** Diese Liste ist ein **präventiver Lehrvideo-Prüfkatalog** aus öffentlich belegten Anforderungen, kein Bericht über tatsächliche Fehler von Studierenden oder vertrauliche Korrekturen. Quellen: [P](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf), Kap. 1.3, 2 und 7–9; [RM0090](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F4-Reference-Manual.pdf); [DS](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F429-Datasheet.pdf).

| Stolperfalle | Worauf bei einem Lehrvideo zu achten ist |
| --- | --- |
| Cortex-M4-Kern mit STM32-Peripherie gleichsetzen | GPIO, ADC, TIM, DMA als MCU-Bausteine zeigen; NVIC als kernnahes System |
| GPIO-AF allein als vollständige Peripheriekonfiguration darstellen | RCC-Takte, AF-Auswahl, Kanal-/Timerstart und bei TIM1 ggf. MOE mitdenken |
| `PSC`, `ARR`, `CCR` ohne Off-by-one erklären | Für Upcounting explizit `PSC+1`, `ARR+1` sowie Modus-/Polaritätsannahmen nennen |
| `SystemCoreClock` blind als Timer-Eingangstakt verwenden | APB1/APB2-Prescaler und TIMPRE sowie Clock Tree dokumentieren |
| PWM-HIGH mit LED-AN gleichsetzen | OC-Polarität, aktiv-low-Segment, Digit-Select und reale Verdrahtung unterscheiden |
| Verschiedene Zahlen auf gemeinsamer Segmentleitung gleichzeitig anzeigen | 8-Segment-Multiplexing und aktive Ziffernwahl modellieren |
| ADC-Ergebnis ohne Referenz/Quantisierung erklären | Auflösung, Referenzspannung, Sample Time und passende Kanal-/Pinzuordnung prüfen |
| DMA-Buffer als atomaren unveränderlichen Schnappschuss behandeln | Circular Mode, Transfer-Länge, Größe/Alignment und konkurrierende Lese-/Schreibzugriffe beachten |
| ISR mit länger laufender Arbeit belegen | Kurz halten, Interruptursachen und Flags korrekt behandeln, Datenübergabe bewusst gestalten |
| `volatile` mit Thread-Sicherheit gleichsetzen | Sichtbarkeit ≠ Synchronisation/Atomizität |
| I²C wie einen Push-Pull-Bus zeichnen | Open-Drain und Pull-up, Start/Stop und SCL/SDA exakt kennzeichnen |
| CAN wie eine adressierte Punkt-zu-Punkt-Verbindung erklären | CAN-Identifier/Arbitration, Broadcast, Transceiver und Filter unterscheiden |
| Lüfterdrehzahl ohne Pulszahl pro Umdrehung berechnen | Im beschriebenen Aufbau laut P zwei Tachoimpulse/Umdrehung; RPM-Formel mit Einheiten herleiten |
| Demo-Frame als echte Messung kennzeichnen | Modellannahmen und simulierte Signale sichtbar deklarieren |
| Kurscode-Stil mit Video-Code-Stil vermischen | C-/Doxygen-/Modulvorgaben von React-/TypeScript-Architektur trennen |

## Offene Verifikationspunkte vor einer neuen Episode

Die tatsächliche Pinzuordnung weiterer Module, genaue Verdrahtung am verwendeten Steckplatz, reale PLL/APB/TIMPRE-Einstellungen, DMA-Stream/Channel-Mapping und CAN-/I²C-Alternate-Functions sind **nicht allgemeingültig**. Vor direkter Hardwarevisualisierung bei DS/RM/Schaltplan bzw. der tatsächlichen Firmware prüfen. Fehlende Quellen nicht durch plausible Zahlen ersetzen.
