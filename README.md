# PES-Lehrvideos

Eigenständiges Remotion-Projekt für programmatische Lehrvideos zum Hochschulpraktikum Eingebettete Systeme, mit Schwerpunkt STM32F429. Die erste Composition ist ein stummes Architektur- und Renderbeispiel, kein vollständiges Lehrvideo.

## Installation und Verwendung

Node.js `>=24`, npm und die für Remotion benötigten Linux-Bibliotheken vorausgesetzt:

```sh
npm ci
npm run dev                 # Remotion Studio
npm run render              # out/stm32-timer.mp4, H.264/AAC
npm test
npm run typecheck
npm run lint
npm run compositions
```

Die Composition ist 1920 × 1080 bei 30 fps. Ohne Audioquelle enthält die Testdatei keine Audiospur; AAC ist für spätere Audioquellen konfiguriert. Für einen kurzen Test `npx remotion render Stm32TimerGrundlagen out/test.mp4 --frames=0-59 --codec=h264 --audio-codec=aac --is-production=false` verwenden. Render-Ausgaben bleiben lokal.

## 3D mit Three.js

Three.js, React Three Fiber und `@remotion/three` sind inklusive TypeScript-Typen installiert. Einrichtung, deterministische Animationen und Hinweise für den ersten 3D-Render stehen in [docs/threejs.md](docs/threejs.md). Eine 3D-Szene wurde damit noch nicht gerendert.

## Struktur und Erweiterung

- `src/episodes/`: Composition und Szenen je Episode.
- `src/components/`: wiederverwendbare React-Visualisierungen ohne Remotion-Abhängigkeit.
- `src/models/`: deterministische fachliche Modelle, auch für interaktive Anwendungen.
- `src/audio/`: OpenRouter-Adapter, Audio-Cache und Vorbereitung der Remotion-Timeline. Schlüssel ausschließlich über die Laufzeitumgebung bereitstellen.
- `docs/`: Storyboards, Sprechertexte und Quellen; `public/assets/`: lizenzierte Medien; `tests/`: Modelltests; `scripts/`: Platz für zukünftige Render-Automatisierung.
- `.agents/skills/`: offizielle projektlokale Remotion-Agent-Skills; Codex für deren Erkennung nach Installation neu starten.

Für eine neue Episode Codex z. B. beauftragen: „Erstelle eine Episode zu ADC und DMA für den STM32F429. Recherchiere Primärquellen, schreibe Storyboard und Sprechertext, implementiere und teste das Modell und registriere die Composition.“ Projektregeln stehen in `AGENTS.md`. Quellen und Annahmen dokumentieren; Audio erst nach Auswahl eines Backends erzeugen.

Siehe [Timer-Storyboard](docs/timer-grundlagen.md) und [Remotion-Dokumentation](https://www.remotion.dev/docs). Remotion-Lizenzbedingungen für den jeweiligen Einsatz prüfen.

### Sprechertext mit OpenRouter

Das vorläufige Standardmodell ist `google/gemini-3.8-flash-tts`, die männliche Standardstimme `Charon`; `Kore` ist die bevorzugte weibliche Alternative. Andere vom Modell unterstützte Stimmen bleiben auswählbar. Die aktuellen Stimmen stehen im [OpenRouter-Modellkatalog](https://openrouter.ai/api/v1/models?output_modalities=speech) unter `supported_voices`. Der [Speech-Endpunkt](https://openrouter.ai/docs/guides/overview/multimodal/tts) akzeptiert für Gemini PCM. Die Pipeline fordert PCM an, prüft Status und Content-Type und speichert WAV-Dateien; bei rohem PCM werden nach [Google-Spezifikation](https://ai.google.dev/gemini-api/docs/speech-generation) 24 kHz, Mono und 16 Bit little-endian verwendet. `ffprobe` ermittelt die tatsächlichen Eigenschaften der fertigen Dateien.

Voraussetzungen: Node.js 24 und FFmpeg/ffprobe. Der API-Key wird ausschließlich aus `OPENROUTER_API_KEY` geladen und darf nicht ins Repository oder in Logs. Für zusammenhängende Sprecherpassagen nach Möglichkeit mehrere Sätze in einer einzigen TTS-Anfrage generieren. Die Aufteilung von Sprechertext, didaktischen Abschnitten und Animationen erfolgt unabhängig voneinander. Satzweise TTS-Generierung ist nicht der Standard. Kurze Absätze bleiben zusammen; für längere Erklärungen sind etwa 30–90 Sekunden ein Richtwert. Themenwechsel, Pausen und Modellgrenzen bestimmen die manuelle Aufteilung; lange Ausgaben auf Qualität und Vollständigkeit prüfen. Es gibt keine automatische Satztrennung.

```bash
# Nur Vorschau; kein Schlüssel und keine Anfrage nötig:
npm run tts:sample
# Nach Budgetfreigabe, mit gesetztem OPENROUTER_API_KEY:
npm run tts:sample -- --generate --output out/tts-charon-passage
TTS_VOICE=Kore npm run tts:sample -- --generate --output out/tts-kore
# Intro aus dem tatsächlich gemessenen Charon-Manifest vorbereiten und exportieren:
npm run tts:prepare -- out/tts-charon-passage/manifest.json timer-intro
npx remotion render Stm32TimerIntro out/stm32-timer-intro.mp4 --props=out/tts-prepared/timer-intro.json --codec=h264 --audio-codec=aac
```

Die lokale, ignorierte `.env` kann mit `set -a; source .env; set +a` in die Shell geladen werden. `TTS_MODEL` und `TTS_VOICE` überschreiben Modell und Stimme; `--input` wählt eine andere Segmentliste und `--output` das Cache-Verzeichnis. Live-Aufrufe können Kosten verursachen; die reguläre kostengünstige Gemini-3.8-Flash-TTS-Nutzung ist freigegeben, ungewöhnlich kostenintensive Aktionen erfordern vorherige Rückfrage. Es gibt keine automatischen API-Wiederholungen. Beschädigte Cache-Dateien werden bei einem erneuten Aufruf mit `--generate` kostenpflichtig neu erzeugt.

Das [Beispiel](fixtures/tts-passage.json) enthält `passages` mit stabiler ID, zusammenhängendem `text`, optional `voice`, `model`, `instructions` und `pauseSeconds` sowie unabhängig davon `sections` mit ID, `passageId`, Text und optionaler Visualisierung. Das generierte Manifest enthält Dateien, Cache-Schlüssel und gemessene Dauern. Optionale Anker `{startSeconds, endSeconds, source: "manual"}` beziehen sich auf den Beginn der jeweiligen Passage. Für späteres Forced Alignment ist `source: "forced-alignment"` vorgesehen; es findet keine automatische Ausrichtung statt. `tts:prepare` übernimmt beliebig viele Segmente in der Manifest-Reihenfolge und schreibt geprüfte Audiodateien unter `public/tts-generated/<Episoden-ID>/` sowie Props unter `out/tts-prepared/<Episoden-ID>.json`. Die Episoden-ID muss eindeutig sein. Neue Manifeste referenzieren Dateien relativ zum Manifest; ältere absolute Pfade werden auf den Dateinamen neben dem Manifest abgebildet. Bei einem Rechnerwechsel Manifest und WAV-Dateien gemeinsam kopieren. FPS stammen aus dem Manifest, Dauer und Frame-Grenzen aus den gemessenen Samples und Pausen. Diese generierten Audiodateien und `out/` bleiben unversioniert; nach einer Neugenerierung muss `tts:prepare` erneut ausgeführt werden. Nicht verankerte Abschnitte sind während der gesamten zugehörigen Passage sichtbar; Satz- oder Wortgrenzen werden nicht geschätzt. Die menschliche Hörprüfung von Aussprache und Stimmen ist weiterhin erforderlich.

OpenRouter liefert bei rohem PCM in der getesteten Konfiguration keine vollständigen Formatmetadaten. Die Pipeline nimmt daher 24 kHz, Mono und signed 16-bit little-endian an; widersprechende übermittelte Angaben und ungültige WAV-Header werden abgewiesen. Ohne Metadaten kann das tatsächliche Format roher PCM-Bytes nicht unabhängig erkannt werden. Audiodaten sind auf 50 MiB begrenzt.

## PES-Wissensbasis und fachliche Quellen

Für neue wissenschaftlich korrekte Episoden **mit [docs/pes/INDEX.md](docs/pes/INDEX.md) beginnen**. Dort sind Lernziele, Themenbereiche, Hardwarekontext, Coderichtlinien, typische Stolperfallen und ein [Quellenregister](docs/pes/quellenregister.md) verlinkt. Die Originalunterlagen stehen öffentlich unter [thm-pes/materialien](https://github.com/thm-pes/materialien); sie werden hier **nicht dupliziert**. Interne Musterlösungen und Bewertungsraster werden nicht in dieses Repository übernommen.

`AGENTS.md` verpflichtet Codex dazu, vor fachlichen Videoarbeiten den thematischen Leseweg zu durchlaufen und echte MCU-/Boardaussagen gegen die Originaldokumente zu prüfen. Kursanforderungen und Termine können sich ändern; die aktuellen Aufgabenblätter beziehungsweise Moodle sind maßgeblich.

### Episode 01: Timer und PWM

`Stm32TimerPwm01` verwendet im Studio ohne Props die stumme 280-s-Vorschau. Für die Audiofassung werden die gemessenen Passagen und Pausen als Props geladen; ihre Dauer ist nicht auf vier Minuten gestreckt. [Storyboard, Annahmen und Quellen](docs/episodes/timer-pwm-01/storyboard.md) dokumentieren die Grenzen des Modells.

```sh
# Reguläre TTS-Produktion ist projektweit freigegeben; Schlüssel nur aus der Umgebung.
TTS_VOICE=Charon npm run tts:sample -- --input docs/episodes/timer-pwm-01/sprecher.json --output out/tts-timer-pwm-01 --generate
npm run tts:prepare -- out/tts-timer-pwm-01/manifest.json timer-pwm-01
npx remotion render Stm32TimerPwm01 out/timer-pwm-01-charon-review.mp4 --props=out/tts-prepared/timer-pwm-01.json --codec=h264 --audio-codec=aac --is-production=false
```

WAV-Cache und Manifest liegen in `out/tts-timer-pwm-01/`, vorbereitete Props in `out/tts-prepared/timer-pwm-01.json`. Generierte Audio- und Videodateien bleiben unversioniert. Die menschliche Hör- und Sichtabnahme steht aus; ungewöhnlich kostenintensive Aktionen benötigen weiterhin vorherige Rückfrage.

## IncluLearn.ai-Fassung mit Vor- und Abspann

Alle aktuell verwendeten Logos und acht Charon-Aufnahmen sind als Produktionsassets eingecheckt. Die vollständige deutsche Fassung lässt sich ohne neue TTS-Anfragen und ohne lokale Alignment-Caches rendern:

```bash
npm run render:branded
```

Die Ausgabe liegt unter `out/timer-pwm-01-inclulearn-de.mp4`. Versionierte Render-Props: [render-props.de.json](docs/episodes/timer-pwm-01/render-props.de.json). Asset-Herkunft und Prüfsummen: [Logos](public/assets/branding/README.md), [Audio](public/assets/audio/timer-pwm-01/README.md). [Branding und Prüfnachweise](docs/branding/README.md).
