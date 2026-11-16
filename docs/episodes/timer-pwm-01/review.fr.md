# Französische Fassung – Arbeitsstand

Die erste Layoutvorschau verwendete englische Render-Props mit `locale: fr`. Die nachfolgende französische Produktion verwendet eigene Aufnahmen und Wortzeiten; die frühe Vorschau ist kein Synchronnachweis.

Betrachtete Frames: 100, 1000, 1900, 2300, 2800, 3800, 4437–4438, 5000, 6200, 6221–6222, 6326–6327, 7400, 8600, 9000 und 9600. Die beiden Paare zeigen CNT 3 → 4 und 9 → 0 mit dazu passenden HIGH-/LOW-Zuständen; 4437–4438 zeigt den Schritt an der zehnten Eingangsflanke. Keine abgeschnittenen Texte in diesen Bildern erkannt. Diese Auswahl ersetzt keine Prüfung aller Zustände oder der endgültigen Timeline.

Der Nutzer hat die Charon-Hörprobe akzeptiert. Sieben Fachpassagen und ein Förderabspann wurden anschließend aufgenommen; Props, WAV-Hashes und Untertitel sind erzeugt. Der Nutzer bestätigte die Hörabnahme der vollständigen Fassung. Die abschließende Sicht- und fachliche Sprachprüfung sowie die Förderkommunikation stehen aus. Vor Veröffentlichung sind Förderrichtlinien und Sonderauflagen des Zuwendungsbescheids zu prüfen.

## Quellenabgleich zum Übersetzungsentwurf

Am 16.11.2026 wurde der aktuelle Stand von `thm-pes/materialien` als Commit `12546f264bcb6344c556079c9c6b95085731464f` ermittelt. Das originale Aufgabenblatt 3 (S. 1–2) und die Praktikumsanleitung v1.6 (Kap. 7.6, Druckseiten 46–53) wurden erneut gelesen. Die Anleitung beschreibt TIM1 an APB2, die 168-MHz-Kurskonfiguration, PSC+1 und die PWM-/GPIO-Konfiguration; der FR-Text trennt diese Kurskonfiguration vom angenommenen 1-MHz-Modell. Das Aufgabenblatt nennt „Cortex-M4 Timer“; die fachlich präzise Unterscheidung im Sprechertext ordnet TIM1 der STM32-Peripherie und Cortex-M4 dem Prozessorkern zu. Für den Hardwarepfad und Registerdetails gelten weiterhin die im Storyboard dokumentierten Primärquellen RM0090, Datenblatt und Schaltpläne. Dieser Abgleich ersetzt weder die abschließende Fachfreigabe noch die Prüfung des gesprochenen Takes.

## TTS-Katalog

Am 16.11.2026 lieferte der öffentliche OpenRouter-Speech-Katalog (`GET https://openrouter.ai/api/v1/models?output_modalities=speech`) das Modell `google/gemini-3.8-flash-tts` mit `Charon` und `Kore` in `supported_voices`. Die allgemeine Modellliste ohne Speech-Filter enthielt es bei diesem Abruf nicht. Katalogeintrag und verfügbare Stimme belegen weder erfolgreiche Synthese noch natürliche französische Aussprache; die beauftragte Hörprobe bleibt offen.

Ergänzend wurden die Originaldateien desselben Material-Commits geprüft: RM0090 Rev. 5, § 17.3.10, PDF-S. 529–530, bestätigt die Abhängigkeit von ARR/CCR, die Ausgangsfreigaben und für aufwärtszählenden PWM Mode 1 `OCxREF = HIGH` bei `CNT < CCRx`. Das STM32F429-Datenblatt DocID024030 Rev. 2, PDF-S. 76 (Alternate Functions), führt für PE11 TIM1_CH2 und FMC_D8 auf; PDF-S. 57 nennt ebenfalls TIM1_CH2. Diese Angaben stützen das übersetzte Modell und den Ressourcenkonflikt, belegen aber keine aktive Konfiguration einer konkreten Firmware.

Der französische WhisperX-Adapter wurde lokal mit `VOXPOPULI_ASR_BASE_10K_FR` auf CPU initialisiert; das 360-MiB-Modell wurde in den ignorierten Cache geladen und meldete `fr / torchaudio`. Ein Alignment mit französischer Sprache wurde damit noch nicht durchgeführt.

## Produktionsalignment

Die tatsächlichen französischen WAVs wurden mit `VOXPOPULI_ASR_BASE_10K_FR` aligniert. Alle 30 Cue-IDs sind belegt; keine kurzen Animationsfenster gemeldet. Für `cnt-wrap` wurde die Suchphrase wegen eines unsicheren Tokens auf „puis revient“ verkürzt. Alle 822 Wörter einschließlich Förderton besitzen Zeitstempel. Sieben einzelne Tokens im Fachteil weisen Scores unter 0,35 auf (`un`, `pour`, `la`, `à`, `pour`, `et`, `:`); insbesondere diese Stellen, die technischen Kürzel und Eigennamen müssen beim Hören geprüft werden. Scores beweisen weder die Aussprache noch genaue Synchronität.

Reproduzierbarer Export aus versionierten Dateien:

```bash
npx remotion render Stm32TimerPwm01Branded out/timer-pwm-01-inclulearn-fr.mp4 --props=docs/episodes/timer-pwm-01/render-props.fr.json --codec=h264 --audio-codec=aac --is-production=false
```

## Produktionsprüfung

Vollständiger Export: `out/timer-pwm-01-inclulearn-fr.mp4` (lokaler, ignorierter Render; 412,715 s laut ffprobe). Video H.264, 1920×1080, 30 fps; Audio AAC, 48 kHz, Stereo. `ffmpeg -v error -i out/timer-pwm-01-inclulearn-fr.mp4 -f null -` hat das gesamte Video ohne Fehler dekodiert.

Mit den tatsächlichen FR-Props erzeugte und betrachtete Stills: 100, 1500, 2500, 3800, 5031–5032, 7009–7010, 7140–7141, 8500, 10300 und 12000. Sie zeigen Intro, Anwendungen, Motivation, Taktpfad, Prescaler, Compare, Ausgang, Transfer und EU-Abspann. Keine abgeschnittenen Texte erkannt. Bei 5031→5032 erfolgt der erste Zählschritt an der zehnten Flanke; 7009→7010 zeigt CNT 3/HIGH zu 4/LOW; 7140→7141 zeigt CNT 9/LOW zu 0/HIGH. Das sind gezielte Einzelbilder, keine vollständige Sichtabnahme.

Für jede der acht WAVs wurden zwei Sekunden ab jeweils zwei Sekunden nach Clipbeginn mit dem zu Mono/24 kHz dekodierten Export verglichen: Korrelationsmaximum 0,997–0,999, Versatz 0 ms gegenüber dem vorgesehenen Clipstart. Dies belegt die Platzierung der Aufnahmen, nicht die Aussprache oder Wortgenauigkeit. Die Charon-Probe wurde vom Nutzer als passend beurteilt; die Hörabnahme der vollständigen Fassung wurde vom Nutzer bestätigt. Die fachliche Sprachprüfung, insbesondere der sieben niedrig bewerteten Tokens, bleibt offen. Vor Veröffentlichung Projekt-/Förderkommunikation und den Zuwendungsbescheid prüfen.
