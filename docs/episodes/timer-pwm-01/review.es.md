# Spanische Fassung – Review

Die gemeinsame Komposition verwendet sieben spanische Charon-Fachaufnahmen und einen separaten Förderton. Die Videosignale sind modellierte Simulationen, keine Messung. Menschliche spanische Hör- und Sichtabnahme sowie die fachliche und förderrechtliche Freigabe stehen aus; das Video darf noch nicht veröffentlicht werden. Eine maschinelle Analyse belegt keine natürliche Aussprache.

## Quellen und Annahmen

Am 16.11.2026 wurde `thm-pes/materialien` auf `12546f264bcb6344c556079c9c6b95085731464f` geprüft: Aufgabenblatt 3, S. 1–2; Praktikumsanleitung v1.6, Kapitel 7.6, Druck-S. 46–53; RM0090 Rev. 5, §17.3.10, S. 529–530; Datenblatt Rev. 2, S. 57 und 76, Tabellen 10 und 12. Die Aufgabenstellung und Anleitung nennen Timer verkürzt Cortex-M4-Timer; die Episode ordnet TIM1 korrekt der MCU-Peripherie zu. Board-Verdrahtung und Polarität folgen den im [Storyboard](storyboard.md) dokumentierten Schaltplanprüfungen. Für das interne Beispiel gelten Aufwärtszählen, edge-aligned PWM Mode 1, aktive HIGH-Referenz und angenommene 1 MHz Timer-Eingangstakt: PSC=9, ARR=9, CCR1=4, 10 kHz PWM und 40 % OC1REF. Die Kurs-SystemCoreClock von 168 MHz ist davon getrennt. Die reale DOT-Kette nutzt TIM1_CH2/CCR2, PE11/AF1, CC2E und MOE, Low-Active und Digit-Select; PE11 kollidiert mit FMC-SDRAM-D8. Keine konkrete Firmware-Konfiguration wird behauptet.

## Sprache, Audio und Alignment

Das [OpenRouter Speech-Modellverzeichnis](https://openrouter.ai/api/v1/models?output_modalities=speech) führte am 16.11.2026 `google/gemini-3.8-flash-tts` und `Charon`. Die kurze Hörprobe liegt lokal unter `out/es-production/sample/`; der Nutzer hat sie als passend bestätigt. Die acht WAV-Dateien und ihre SHA-256 stehen im Produktionsmanifest; sie werden im Export ohne TTS-Key verwendet.

WhisperX verwendet das tatsächlich heruntergeladene und auf CPU getestete Torchaudio-Modell `VOXPOPULI_ASR_BASE_10K_ES` ([Torchaudio-Pipeline](https://docs.pytorch.org/audio/stable/generated/torchaudio.pipelines.VOXPOPULI_ASR_BASE_10K_ES.html)). Cache-Identität enthält Sprache, Audiohash, Text, Modell und WhisperX-Version. 30 Cue-IDs wurden aus den spanischen Wortzeiten aufgelöst; keine Warnung zu fehlenden Wortzeiten oder kurzen Animationsfenstern. Die Cues `clock-bus`, `clock-tim` und `transfer-end` verwenden verkürzte, eindeutig vorkommende Phrasen, weil einzelne Wörter der längeren Form niedrig bewertet waren. Das verschiebt den Bus-Cue auf den Beginn von „reloj del bus“; die manuelle Synchronprüfung bleibt erforderlich.

Wörter mit Score unter 0,35: Einführung `La`, `y`, `en`, `por`, `y`, `o`; Motivation `y`, `En`, `PWM`; Takt `El`, `el`, `de`, `del`, `a`, `de`; Zähler `a`, `el`, `a`; PWM `la`, `a`, `por`, `CCR`, `y`, `o`, `a`, `o`; Board `y`, `SDRAM`; Transfer `lo`, `y`, `en`, `ARR`, `de`, `las`, `y`, `PWM`, `qué`, `en`, `DOT`; Förderton `para`, `y`, `y`. Insbesondere Kürzel, Zahlen und Eigennamen müssen beim Hören geprüft werden.

Untertitel basieren auf den echten spanischen Wortzeiten einschließlich Intro- und Abspann-Offset. 70 Cues, maximal zwei Zeilen mit je 42 Zeichen, keine Standzeit unter 0,8 s und keine Lesegeschwindigkeit über 20 Zeichen/s. Der Algorithmus erfindet keine Wortzeiten; trotzdem sind Wortgrenzen und Lesbarkeit menschlich zu prüfen.

## Zusätzlicher automatischer Sprachvergleich

Ein unabhängiger lokaler ASR-Durchlauf mit `faster-whisper-small` (CPU, Spanisch, ohne vorgegebenes Transkript) erfasste die Kurzprobe und alle acht WAVs. Die wesentlichen spanischen Sätze und Rechenwerte wurden weitgehend wiedererkannt. Die Erkennung schrieb unter anderem TIM1 als „Team 1“, TIMPRE als „Team Pre“, ITI als „E.T.“, BliZ als „Blitz“ und Hesse als „G.C.“. Dies können Erkennungsfehler oder Ausspracheprobleme sein; die tatsächlichen Stellen sind bei der menschlichen Hörabnahme besonders zu kontrollieren. Automatische Spracherkennung ersetzt weder die bestätigte Hörprobe noch die noch ausstehende Hörabnahme der vollständigen Episode und belegt keine vollständige inhaltliche oder phonetische Korrektheit.

## Visuelle Kontrolle

Gerenderte Bilder mit spanischen Props betrachtet: 100, 600, 920, 1100, 1600, 1900, 2600, 3900, 5126–5127, 5200, 6000, 6980, 7034, 7058, 7082, 7117–7118, 7230–7231, 8800, 9400, 10400, 10800 und 11800. Sie zeigen Intro, alle sieben Abschnitte, 20/50/80 %, Zehntflanke, 3→4, 9→0, PE11/DOT und Förderabspann. Der Zähler und die HIGH-/LOW-Zustände stimmen in den geprüften Übergängen überein. Eine zunächst deutsche Beschriftung und ein langer Achsentext wurden korrigiert und erneut betrachtet. Diese Auswahl ersetzt keine vollständige Sichtabnahme.

## Reproduktion

```sh
npx remotion render Stm32TimerPwm01Branded out/timer-pwm-01-inclulearn-es.mp4 --props=docs/episodes/timer-pwm-01/render-props.es.json --codec=h264 --audio-codec=aac --is-production=false
```

Lokaler, nicht versionierter MP4-Pfad: `out/timer-pwm-01-inclulearn-es.mp4`.

## Technische Prüfung

`npm run typecheck`, `npm run lint`, `npm test` (42 Tests bestanden) und `npm run compositions` erfolgreich. Die Tests prüfen unter anderem DE-/EN-/FR-Regressionen, die französische und spanische Vorbereitung, Cue-IDs, spanische WAV-Hashes, vollständige Untertitel und EU-Logo-Geometrie. `ffprobe`: 410,133 s, H.264 1920×1080 bei 30 fps, AAC 48 kHz Stereo. Vollständiger `ffmpeg -v error -i out/timer-pwm-01-inclulearn-es.mp4 -f null -`-Decode fehlerfrei. Für jede der acht WAVs wurde ein zweisekündiger Abschnitt ab zwei Sekunden nach Aufnahmebeginn mit dem dekodierten Export verglichen: Korrelationsmaxima 0,9963–0,9992, jeweils 0 ms Versatz gegenüber dem geplanten Clipbeginn. Das belegt die Platzierung, nicht die Aussprache oder die Genauigkeit sämtlicher Wortgrenzen.
