# STM32F429 Timer und PWM: Einführung

Die wiederverwendbare Einführung nennt Prescaler, Output Compare und Clock Tree. Der gesprochene Text und die stabilen Segment-IDs stehen in `fixtures/tts-sample.json`. Die Darstellung hebt zu jedem Audiosegment das zugehörige Thema hervor. Sie zeigt keine simulierte Messung und behauptet keine konkreten Frequenzen, Kanäle oder Pinbelegungen.

Storyboard: Titel und Prescaler → Output Compare und Duty Cycle → Clock Tree und Timer-Takt. Die Sequenzgrenzen folgen den per ffprobe gemessenen Segmentdauern und den festgelegten Pausen; Frame-Rundung bei 30 fps. Quelle für Timer, Prescaler, PWM und den Taktbaum: [ST RM0090](https://www.st.com/resource/en/reference_manual/dm00031020-stm32f405-415-stm32f407-417-stm32f427-437-and-stm32f429-439-advanced-arm-based-32-bit-mcus-stmicroelectronics.pdf), Kapitel RCC und TIM. Timer sind MCU-Peripherie. Für konkrete TIM1-Ausgänge und Formeln gelten die Annahmen in `timer-grundlagen.md`.

Charon ist die vorläufige männliche Standardstimme; Kore ist die bevorzugte weibliche Alternative. Die Aussprache der englischen Begriffe muss menschlich beurteilt werden. Produktionsanleitung und Quellen zu Audioformaten stehen in der README.
