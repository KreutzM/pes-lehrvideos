# English review and reproduction

Render from a fresh checkout after `npm ci`:

```sh
npx remotion render Stm32TimerPwm01Branded out/timer-pwm-01-inclulearn-en.mp4 --props=docs/episodes/timer-pwm-01/render-props.en.json --codec=h264 --audio-codec=aac
```

The eight WAV files in `public/assets/audio/timer-pwm-01-en/` are checked against `audio-manifest.en.json`. No TTS key or alignment cache is required for the render. The eight passages use Gemini 3.8 Flash TTS, Charon; voice naturalness and pronunciation have not been audibly assessed by the agent and require human review. Both captions and cues derive from WhisperX English `WAV2VEC2_ASR_BASE_960H` word alignment. Alignment is fallible; listening and watching remain necessary. The report records 30 cues, no short-window warnings and no inserted pauses. Caption timing is based on aligned words, not estimated sentence boundaries. Ten captions exceed 20 characters per second and need human readability review.

The source and assumptions remain those of `storyboard.md`: materials commit `12546f264bcb6344c556079c9c6b95085731464f`, RM0090 Rev. 5, clock tree pp. 150–151 and TIM1 PWM; lab manual v1.6 section 7.6 pp. 46–53; STM32F429 datasheet pin and alternate-function tables and Discovery manual pin matrix. The 1 MHz clock is an explicit model assumption; CCR1/OC1REF is not the actual PE11 TIM1_CH2/CCR2 output. MOE, CC2E, active-low, digit select and SDRAM-D8 conflict remain distinct.

The contact sheet `review-stills.en.jpg` was visually inspected: frames 0, 300, 1100, 2100, 2900, 4200, 4437–4438, 5800, 6221–6222, 6326–6327, 7100, 8500 and 9800. Frame 1100 was re-rendered after correcting a remaining German label. The frames show the intro, seven sections, tenth prescaler edge, CNT 3→4, 9→0, and outro. They do not replace continuous visual or audio review. Open before publication: human listening, pronunciation, captions and synchronization; funding language approval by project communications.

A second inspected sheet `review-extremes.en.jpg` covers frames 700, 900, 1300, 1600, 1971–1972 and 9523–9524: 20% and 80% model states and chapter/outro transitions.

Export verification: H.264/AAC, 1920×1080, 30 fps, 10,664 frames, 355.477 s container duration; full FFmpeg decoding succeeded. Typecheck, lint, 33 tests and compositions passed. Comparison with main at German frames 300, 2500 and 6500 produced identical PNGs; frames 4500 and 8500 show small text-raster differences after localization (469 and 277 pixels respectively). German text, audio and timing were retained, but pixel identity is not yet established for the entire episode.
