# STM32 Timer – Grundlagen

Test-Storyboard: TIM1 aufwärts in PWM-Modus 1; Register und Ausgang werden gemeinsam gezeigt. Der Zählertakt wird zur Lesbarkeit stark verlangsamt. Es gibt noch keinen Sprechertext und keine Tonspur.

Beispielannahmen: TIM1-Eingangstakt 1 MHz, PSC=9, ARR=9, CCR1=4. Daraus folgen 100 kHz Zählertakt, 10 kHz PWM und 40 % Tastgrad. Gezeigt ist OC1REF bei aktivierter, nicht invertierter Ausgabe; für ein reales Pin-Signal sind zusätzlich GPIO-Alternate-Function, Kanal- und beim Advanced-Timer TIM1 Main-Output-Enable sowie Clock-Konfiguration erforderlich.

Quelle: [ST RM0090, TIM1/TIM8](https://www.st.com/resource/en/reference_manual/dm00031020-stm32f405-415-stm32f407-417-stm32f427-437-and-stm32f429-439-advanced-arm-based-32-bit-mcus-stmicroelectronics.pdf), Abschnitte zu Prescaler, Upcounting und PWM mode 1. Der Eingangstakt ist eine Beispielannahme, kein Reset- oder Standardwert.
