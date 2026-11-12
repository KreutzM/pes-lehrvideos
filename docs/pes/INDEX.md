# PES Knowledge Pack – Einstieg für Codex

**Status:** Arbeitsgrundlage für die Lehrvideo-Produktion, Stand 12.11.2026. **Keine Musterlösung** und keine Ersatzfassung der Originaldokumente. Fachliche Freigabe durch Lehrverantwortliche steht für neue Episoden weiterhin aus.

## Verbindlicher Leseweg

1. Lies zuerst diese Datei und [quellenregister.md](quellenregister.md).
2. Kläre Thema und Zielgruppe anhand von [praktikum-und-lernziele.md](praktikum-und-lernziele.md) und dem **aktuellen Original-Aufgabenblatt**.
3. Bei Hardware immer [hardware-und-pinbelegung.md](hardware-und-pinbelegung.md) **und** die dort verlinkten Originalschaltpläne/Datenblätter verwenden.
4. Lies die passende Fachdatei in [fachthemen/](fachthemen/). Prüfe Rechenbeispiele und Pin-/Kanalzuordnungen zusätzlich im STM32-Reference-Manual und Datenblatt.
5. Wende [coderichtlinien.md](coderichtlinien.md), [didaktik-und-videokonzept.md](didaktik-und-videokonzept.md) und [typische-fehler.md](typische-fehler.md) an.
6. Halte für **jede Episode** Lernziel, Quellen, technische Randbedingungen, Annahmen, Sprechertext, Animationslogik und offene Prüfungen in einer gesonderten Episode-Datei fest. Fachlich strittige Punkte vor der Produktion markieren.

## Themen und Quellen

| Themenblock | Fachdatei | Öffentliche Aufgabenstellung |
| --- | --- | --- |
| Abgabe 1: Einführung, GPIO, LCD | [gpio-lcd.md](fachthemen/gpio-lcd.md) | [abgabe1.pdf](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe1.pdf) |
| Abgabe 2: ADC, DMA | [adc-dma.md](fachthemen/adc-dma.md) | [abgabe2.pdf](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe2.pdf) |
| Abgabe 3: Timer, NVIC, EXTI | [timer-pwm-nvic.md](fachthemen/timer-pwm-nvic.md) | [abgabe3.pdf](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe3.pdf) |
| Abgabe 4: Lüfterregelung | [luefterregelung.md](fachthemen/luefterregelung.md) | [abgabe4.pdf](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe4.pdf) |
| Abgabe 5: Wetterstation | [wetterstation.md](fachthemen/wetterstation.md) | [abgabe5.pdf](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe5.pdf) |

## Nicht verwechseln

- **Cortex-M4** = Prozessorkern; GPIO, ADC, DMA, TIM, RCC, I²C und CAN sind **STM32-MCU-Peripherie**, nicht Bestandteile des Cortex-M4-Kerns. Der NVIC gehört zum Kern.
- **STM32F429I-Discovery** = Board mit STM32F429ZIT6; **Open429Z-D** = separates Erweiterungs-/Basisboard.
- Ein **logischer PWM-Referenzausgang** (OCxREF), ein **konfigurierter Timer-Kanalausgang** und der **tatsächliche externe Pegel an einem aktiv-low angeschlossenen Segment** sind drei verschiedene Ebenen.
- **Demotakt** (z. B. 1 MHz) ist nicht automatisch der echte TIM1-Takt der Praktikumshardware.
- Ein gezeichnetes Signal ist eine **Simulation**, solange kein realer Messaufbau und reale Messdaten belegt sind.

## Quellen- und Vertraulichkeitsregel

Die öffentliche, maßgebliche Sammlung ist **[thm-pes/materialien](https://github.com/thm-pes/materialien)**. PDFs im Video-Repository nicht erneut einchecken, sondern verlinken. Für Termine/aktuelle Organisation ist laut Material-README Moodle maßgeblich. Quellen können sich ändern; bei einer Episode relevante Dokumentfassung und Abruf-/Commitstand notieren.

**Nicht in dieses Repository übertragen:** interne Musterlösungen, Bewertungsraster, Korrekturhinweise zu einzelnen Abgaben, Gruppendaten oder unveröffentlichte Prüfungsunterlagen. Das gilt trotz privater Sichtbarkeit von `pes-lehrvideos`. Die Fachdateien formulieren nur öffentlich erklärbare Grundlagen und Visualisierungshinweise. Fehlende Details explizit kennzeichnen; nicht aus vermeintlicher Erinnerung ergänzen.

## Quellenverantwortung

Die Wissensdateien sind ein **Navigations- und Prüfraster**, keine eigenständige normative Quelle. Vorrang haben: aktuelle Aufgabenstellung (für den Arbeitsauftrag), gültige Praktikumsanleitung (für Ablauf und Codekonvention), Originalschaltplan + MCU-Datenblatt (für Verdrahtung und AF), STM32-Reference-Manual (für Register/Timing), Bauteildatenblatt (für externe Komponenten). Bei Widersprüchen Quelle und Konflikt konkret benennen.
