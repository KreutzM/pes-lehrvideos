# Abgabe 3 – Timer, PWM, NVIC und EXTI

**Primärquellen:** [Aufgabenblatt 3](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe3.pdf), [Praktikumsanleitung P](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf) Kap. 7.6–7.7 (S. 46–65), [RM0090](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F4-Reference-Manual.pdf), [DS](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F429-Datasheet.pdf).

## Architektur – fachlich exakt

**TIM1, TIM2 und andere Timer sind Peripherie des STM32F429, nicht Timer des Cortex-M4-Kerns.** Der NVIC ist Teil des Cortex-M-Exception-Systems; EXTI ist eine STM32-Peripherie.

Taktquelle `f_TIM` → Prescaler `PSC` → Zähler `CNT` → `ARR` (Überlauf/Update) und `CCR` (Compare) → OC/PWM → ggf. GPIO-AF und externer Ausgang. Parallel sind IRQs/Triggers möglich.

Für einen **aufwärtszählenden**, internen Timer mit definierter PWM-Mode-1-Polariät und Standardzählweise:
```text
f_CNT = f_TIM / (PSC + 1)
f_PWM = f_TIM / ((PSC + 1) * (ARR + 1))
D_OC1REF = CCR / (ARR + 1)        [idealer Modus, nicht alle Grenzfälle]
```
Diese Formel für das Tastverhältnis und die gezeichnete HIGH-Phase sind **modus-/polaritätsabhängig**; `CCR=0`, `CCR>ARR`, preload/update und invertierte Ausgangspolarität separat prüfen. **Center-Aligned-Mode** erfordert wegen der Auf-/Abzählweise eine andere Ableitung der PWM-Periode. **TIM1_RCR** beeinflusst vor allem Update-Ereignisse und Preload-Übernahmen; es ist **kein allgemeiner zusätzlicher Faktor `(RCR+1)` im PWM-Frequenznenner**. Sonderfälle anhand RM0090 gesondert prüfen.

## Timer-Takt: wichtigster Prüfpunkt

Die Praktikumsanleitung erläutert als **konkrete Beispielkonfiguration** `SystemCoreClock=168 MHz`, APB1 = 42 MHz, APB2 = 84 MHz und typisches Verdoppeln der Timer-Clock bei APB-Prescaler > 1 (P S. 47). **Nicht als feste Board-Wahrheit ausgeben.** Für jede reale Episode: RCC PLL/AHB/APB, TIMPRE, Timer-Zuordnung und konkrete Firmware nachweisen. Insbesondere können TIM1 (APB2) und TIM2 (APB1) unterschiedliche Eingangstakte erhalten.

## Praktikumsbezug – DOT-Segment

Der in P S. 51–52 beschriebene Pfad ist `TIM1_CH2` über **PE11, AF1**, mit **CCR2** für Compare. Das DOT-Segment der 8-Segment-Anzeige ist jedoch **aktiv-low**, dazu kommt die Ziffernwahl. Ein intern HIGH-aktives PWM-Modell ist **nicht direkt** der sichtbar helle Anteil des DOTs. Für einen tatsächlich aktiven TIM1_CH2-Pinausgang müssen **`TIM1_BDTR.MOE=1` und `TIM1_CCER.CC2E=1`** gelten (ggf. durch HAL aktiviert); AF, Clock und Polarität zusätzlich prüfen. **PE11 ist zugleich SDRAM-D8** (Discovery UM1670 Rev. 3, Tabelle 6): aktive FMC-SDRAM-Nutzung und PWM-AF-Belegung schließen sich aus. Vorhandene Remotion-Grundlagen-Demo `Stm32TimerGrundlagen` nutzt dagegen bewusst ein **idealisertes CCR1-Modell** mit angenommenem `f_TIM=1 MHz, PSC=9, ARR=9, CCR1=4` (100 kHz Zähltakt, 10 kHz PWM, 40 % interner HIGH-Anteil). **Nicht mit der Praktikumsverdrahtung verwechseln.**

## NVIC/EXTI

- Ereignisquelle und Freigaben unterscheiden: Peripherie-Interrupt-Enable, Pending-Flag, NVIC Enable und Vektoreintrag.
- ISR möglichst kurz; Interruptursache quittieren. HAL-IRQ-Handler und Callback sind unterschiedliche Ebenen.
- EXTI ist Flankenerkennung mit Interrupt- oder Event-Weg; CPU-Unterbrechung ist nicht automatisch bei jedem EXTI-Ereignis gegeben.
- Prioritätsgruppen, Preemption, gemeinsam genutzte Daten, `volatile` vs. atomare Synchronisation anhand der **tatsächlichen Konfiguration** erklären.

## Prüfbare Visualisierungen

- Getakteter Zähler mit explizitem Bereich `0..ARR`, Compare-Marker und Overflow; HIGH/LOW aus **derselben** Modellfunktion.
- Clock Tree vor dem Timer: zwei verschiedene APB-Zweige und Prescaler.
- Zwei synchronisierte Ebenen: interner `OCxREF`-Zustand und Pin-/LED-Zustand mit Polarität und Ziffernwahl.
- NVIC-Sequenz: Edge/Flag → NVIC Pending → Handler → Flagbearbeitung → Rückkehr.

**Animationstests:** `PSC=0`, `ARR=0` (Modusgrenzen), `CCR=0`, `CCR=ARR`, kompletter Überlauf, Frequenzwechsel nach Update und richtige Timereinheit. Vor der Videoproduktion Referenzhandbuch mit Registern und Clock-Tree bestätigen.
