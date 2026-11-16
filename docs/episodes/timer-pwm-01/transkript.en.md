# Timer & PWM — English transcript

[Intro: IncluLearn.ai and THM logos.]

[Diagram: three PWM signals with 20%, 50% and 80% duty cycles. LED, motor and heater models illustrate different responses.]

Pulse-width modulation, or PWM, switches between HIGH and LOW. Here, the period stays the same. The duty cycle is the fraction of time spent HIGH: for example twenty, fifty, or eighty percent. This changes the average drive without an intermediate analog level. Applications include dimming LEDs, DC motors, and heaters. For an ideal resistive load at a fixed on-state level, average power is proportional to duty cycle. The eye integrates light over time, but does not create electrical power. Mechanical inertia smooths motor speed, and thermal inertia smooths the heater response. Real effects are not generally linear. Frequencies that are too low can cause flicker or torque fluctuations. How can a microcontroller generate this signal without the CPU continuously switching it?

[Diagram: Cortex-M4 processor core and TIM1 peripheral within the microcontroller.]

A hardware timer can provide a regular time base and trigger repeated level changes while the CPU performs other tasks. In the STM32F429, timers are peripherals of the microcontroller. The Cortex-M4 is the processor core; these are different things. Let us follow the path from the timer input clock to the internal PWM reference.

[Diagram: clock distribution through APB2 to TIM1; the assumed 1 MHz model is distinguished from the course configuration.]

The starting point is the timer input clock. In the STM32, the clock tree distributes it, and it depends among other things on the bus clock configuration. TIM1 is connected to APB2. In the example configuration in the lab manual, SystemCoreClock is 168 megahertz. This is not automatically the timer input clock. To determine that, we must check the actual RCC configuration, the APB2 prescaler, and TIMPRE. For our separate calculation model, we explicitly assume a timer clock of one megahertz; this is not the actual course clock.

[Animation: ten input clock edges advance CNT; CNT counts from zero through nine.]

The prescaler derives the counter clock from the input clock. When the PSC register holds nine, the internal divider passes through ten states, zero through nine. Only after ten timer input clock edges does CNT advance by one count. The stored terminal value is nine, so the divisor is PSC plus one, or ten. One megahertz thus becomes one hundred kilohertz. The counter, CNT, counts up on each counter clock. The auto-reload register ARR also holds nine. CNT therefore passes through ten values from zero to nine and then returns to zero. Ten counts at one hundred kilohertz make one complete period of one hundred microseconds. That corresponds to ten kilohertz.

[Diagram: CNT staircase and OC1REF; the signal falls at CNT = CCR1 and rises again at wrap.]

Now we add output compare. In our example the capture compare register CCR1 holds the value four. In idealized PWM Mode 1, the internal reference is HIGH at counter values zero, one, two and three. From counter value four onward it is LOW. After wrapping back to zero the sequence starts again. Four out of ten counts are HIGH: a duty cycle of forty percent. Changing CCR moves the boundary between HIGH and LOW. Changing the prescaler or ARR affects the time base or period respectively.

[Diagram: output reference, channel enable, main output enable and polarity; notes identify the PE11 SDRAM conflict.]

So far we have considered an idealized internal timer signal. Additional configuration is needed for it to appear on a real pin: the appropriate timer channel must be enabled, the GPIO must use the correct alternate function, and on TIM1 the main output must also be enabled. In the PES lab, the display DOT segment is driven using TIM1 channel two on pin PE11; here we use CCR2, not CCR1. The segment is active-low and the digit select must also be correct. On the Discovery kit PE11 is also connected to an SDRAM data line: both functions cannot be active at the same time.

[Diagram: changing ARR changes the period and relative HIGH fraction; two questions appear.]

The clock tree supplies the timer clock, the prescaler slows it down, ARR determines the length of a counter cycle, and the compare value determines the fraction of internal HIGH time in the selected PWM mode. Changing ARR does not automatically change the stored CCR value; the duty cycle can therefore change too. The visible signal on the board also depends on enables, polarities, and wiring. Two questions to finish: Which registers would you change to halve the PWM frequency? And why does an internally HIGH active signal not automatically mean that the DOT segment lights up?

[Outro: IncluLearn.ai, THM and official English EU co-funding logos; project partners and website.]

This educational video was created as part of IncluLearn.ai at the Technische Hochschule Mittelhessen. The project is carried out by the Institute of Technology and Computer Science and BliZ, the Centre for Blind and Visually Impaired Students. The Carl-Strehl-Schule-Marburg, blista, is an associated practice partner. The project is funded by the European Regional Development Fund and the State of Hesse. Co-funded by the European Union.
