# Fan Speed Control · EN-A handoff

The English cut follows the approved D2-v2 edit at `d06e5b967e8f03fe0050c752b712e06942bc9ede`. It shares the deterministic model, scene geometry and model-time direction with German. The intended audience is fifth-semester engineering computing students and comparable international learners who know timers and PWM. Use US technical English for narration and the original spelling of institutional names.

- [Narration by beat](narration.json) defines the 76 English beats, including six newly written beats for S04. Beats are teaching units. The [request manifest](tts-requests.json) groups them by performance, with two complete takes for S04.
- [Fine anchors](fine-anchors.json) define localized start and end phrases for the formula reveals. The shared [D2 score](../../../../src/episodes/fan-control-01/d2/score.ts) supplies the state, minimum focus and pause. [Semantic reveal anchors](../../../../src/episodes/fan-control-01/d2/reveal-anchors.ts) select language-specific phrases for named actions. Main beat anchors use unique opening and closing word spans. S04 has its own English cue definitions and the existing model-time direction.
- [Synthesized fixture](../../../../scripts/audio/fan-en-fixture.ts) makes PCM tones and explicitly synthetic word windows. The generated SRT is for technical validation. Once narration is approved and recorded for EN-B, regenerate English word alignment and SRT from the chosen WAVs. Use recorded word boundaries and measured low-energy cuts. The fixture has no bearing on the final runtime.
- [Publishing description](publishing-description.en.txt), [metadata and chapter labels](publishing-metadata.en.json) and [84 descriptive transcript entries](visual-descriptions.en.txt) provide the English sources. EN-C composes the final timed transcript and publishing package from verified release media.

## Terminology and notation

| Concept | English and notation |
| --- | --- |
| Rotor speed, demand, measurement | Rotational speed `n(t)`, speed setpoint `r`, measured speed `yₖ` held between controller ticks |
| Control error | `eₖ = r − yₖ`, with a positive error when measured speed is too low |
| Drive and plant output | `vₖ` is the unconstrained command. `uₖ` is the applied controller output as a duty cycle in [0, 1]. Speed `n` is the plant output. |
| Baseline and duty cycle | `u₀` sets the unloaded operating point. 60% to 80% is an increase of twenty percentage points, represented by 0.20 in duty-cycle units. |
| P and I | Proportional gain `Kₚ` in duty cycle/rpm, proportional term `Pₖ`, integral gain `Kᵢ` in duty cycle/(rpm·s), stored integral state or integral term `Iₖ` |
| Timing | PWM period, tachometer edge interval, controller sampling interval `Tₐ`. Use “zero-order hold” for the piecewise-constant applied duty cycle. |
| Saturation | `clip(vₖ, 0, 1)` bounds the applied command. The commas separate arguments. Conditional integration (anti-windup) holds the integral state when further integration would drive the request deeper into saturation. |
| Tachometer | Rising edge, timer input capture, free-running counter, counter wraparound, median, timeout, stale reading, validity status |
| Plot conventions | Decimal point, mathematical minus, actual subscripts, rpm and seconds. Use `rev` for one revolution in formulas. Unseparated integers in plots avoid visual ambiguity and keep axes compact. |

## Physics and source review

Read Assignment 4 from public materials revision `12546f264bcb6344c556079c9c6b95085731464f` (printed pp. 1–2, PDF pp. 2–3) and verified the checked-in reference manual's revision and the lab manual's sections 8.1.1–8.1.4 (printed pp. 66–68). The assignment measures rising tachometer edges with EXTI and a separate timer. Hardware input capture is an explanatory alternative, supported by RM0090 Rev. 5 §18.3.5. PWM is covered in §18.3.9. The source card and publishing description retain Noctua PDF pp. 3, 6, 8 (family specification) and Åström and Murray, *Feedback Systems*, 2nd edition. [Sources and assumptions for the base episode](../quellen-und-annahmen.md)

The illustrative counter clock is 1 MHz. The model uses a nominal 25 kHz PWM signal where the duty cycle denotes the fraction high. The rotor, PWM edges and idealized angle-based tachometer events are simulated. The tachometer examples use two periods per revolution and consecutive rising edges. The wrap example needs a known interval shorter than one counter cycle. Timeout clears the reference and filter window; it marks the estimate stale. P and PI use idealized sampling in their trials. The 50 ms interval is a model assumption, independent of the tachometer. Pin mapping, actual timer clock and TIMPRE settings, GPIO electrical compatibility and levels, board/resource conflicts, pull-up details, and the particular fan's behavior require verification at the bench. No wiring or lab solution is included. Timers, ADC and EXTI in the diagram are STM32 peripherals.

The three main chapter cards and two internal holds retain the inherited direction. Explicit scene gaps are 8 × 2.5 s. The seven predictions hold 5/5/4/4/4/8/5 s. S04 adds its inherited one-second end hold after the spoken passage. Formula focus is at least three seconds where the D2 score requires it. S06.04 separates three seconds of stationary focus and five seconds of silent model motion. Final English speech determines timing, including S04. No fixed German duration is applied.

## Visible copy audit

- D2 title, chapters and sources plus all boards, measurements, controller views and dynamic values use episode-local English copy and formatters.
- S01–S09 use the original diagram/plot geometry. Shared scene titles, long text, plot legends, units, question/answer panels, status and source text resolve through the same local catalog. Shared engineering design primitives retain their general-purpose APIs.
- S04 uses its own shared model views with localized readouts, physical clock and linked feedback board. The 3D meshes have no active text labels. Rotor phase labels, simulated blur, arrows and speed displays belong to the localized 2D layers.
- Review status, missing narration and the master approval card are localized. Remotion, shell and validator diagnostics are development output. The German versions still use their original assets and narrator inputs.
- English branding entry points reuse the project marks and English EU original. The title and thumbnail labels are specific to fan control. Official source and organization names retain their spelling.

See the [audio handoff](audio-production.md) and [review record](review.md) for reproduction, checks and approval boundaries.
