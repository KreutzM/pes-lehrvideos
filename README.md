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

## Struktur und Erweiterung

- `src/episodes/`: Composition und Szenen je Episode.
- `src/components/`: wiederverwendbare React-Visualisierungen ohne Remotion-Abhängigkeit.
- `src/models/`: deterministische fachliche Modelle, auch für interaktive Anwendungen.
- `src/audio/`: Schnittstelle für spätere Piper- und OpenRouter-Adapter, noch ohne Implementierung oder API-Aufrufe. Schlüssel ausschließlich über die Laufzeitumgebung bereitstellen.
- `docs/`: Storyboards, Sprechertexte und Quellen; `public/assets/`: lizenzierte Medien; `tests/`: Modelltests; `scripts/`: Platz für zukünftige Render-Automatisierung.
- `.agents/skills/`: offizielle projektlokale Remotion-Agent-Skills; Codex für deren Erkennung nach Installation neu starten.

Für eine neue Episode Codex z. B. beauftragen: „Erstelle eine Episode zu ADC und DMA für den STM32F429. Recherchiere Primärquellen, schreibe Storyboard und Sprechertext, implementiere und teste das Modell und registriere die Composition.“ Projektregeln stehen in `AGENTS.md`. Quellen und Annahmen dokumentieren; Audio erst nach Auswahl eines Backends erzeugen.

Siehe [Timer-Storyboard](docs/timer-grundlagen.md) und [Remotion-Dokumentation](https://www.remotion.dev/docs). Remotion-Lizenzbedingungen für den jeweiligen Einsatz prüfen.

### Sprechertext mit OpenRouter

Das vorläufige Standardmodell ist `google/gemini-3.8-flash-tts`, die männliche Standardstimme `Charon`; `Kore` ist die bevorzugte weibliche Alternative. Andere vom Modell unterstützte Stimmen bleiben auswählbar. Die aktuellen Stimmen stehen im [OpenRouter-Modellkatalog](https://openrouter.ai/api/v1/models?output_modalities=speech) unter `supported_voices`. Der [Speech-Endpunkt](https://openrouter.ai/docs/guides/overview/multimodal/tts) akzeptiert für Gemini PCM. Die Pipeline fordert PCM an, prüft Status und Content-Type und speichert WAV-Dateien; bei rohem PCM werden nach [Google-Spezifikation](https://ai.google.dev/gemini-api/docs/speech-generation) 24 kHz, Mono und 16 Bit little-endian verwendet. `ffprobe` ermittelt die tatsächlichen Eigenschaften der fertigen Dateien.

Voraussetzungen: Node.js 24 und FFmpeg/ffprobe. Der API-Key wird ausschließlich aus `OPENROUTER_API_KEY` geladen und darf nicht ins Repository oder in Logs. Texte stehen in kurzen, inhaltlich abgeschlossenen Abschnitten; siehe [Fixture](fixtures/tts-sample.json). IDs bleiben beim Überarbeiten stabil. `displayText` ist der Anzeigetext, optional `spokenText` der abweichende Sprechtext und `pauseSeconds` die Pause danach. Es werden keine Wort-Timestamps erfunden.

```bash
# Nur Vorschau; kein Schlüssel und keine Anfrage nötig:
npm run tts:sample
# Nach Budgetfreigabe, mit gesetztem OPENROUTER_API_KEY:
npm run tts:sample -- --generate --output out/tts-charon
TTS_VOICE=Kore npm run tts:sample -- --generate --output out/tts-kore
# Intro aus dem tatsächlich gemessenen Charon-Manifest vorbereiten und exportieren:
npm run tts:prepare -- out/tts-charon/manifest.json timer-intro
npx remotion render Stm32TimerIntro out/stm32-timer-intro.mp4 --props=out/tts-prepared/timer-intro.json --codec=h264 --audio-codec=aac
```

Die lokale, ignorierte `.env` kann mit `set -a; source .env; set +a` in die Shell geladen werden. `TTS_MODEL` und `TTS_VOICE` überschreiben Modell und Stimme; `--input` wählt eine andere Segmentliste und `--output` das Cache-Verzeichnis. Live-Aufrufe können Kosten verursachen; Budget und Modellpreise vorab prüfen. Es gibt keine automatischen API-Wiederholungen. Beschädigte Cache-Dateien werden bei einem erneuten Aufruf mit `--generate` kostenpflichtig neu erzeugt.

Das Manifest enthält Texte, Backend-Konfiguration, Hashes, Dateien, gemessene Dauern und die bei 30 fps gerundeten Frame-Grenzen. `tts:prepare` übernimmt beliebig viele Segmente in der Manifest-Reihenfolge und schreibt geprüfte Audiodateien unter `public/tts-generated/<Episoden-ID>/` sowie Props unter `out/tts-prepared/<Episoden-ID>.json`. Die Episoden-ID muss eindeutig sein. Neue Manifeste referenzieren Dateien relativ zum Manifest; ältere absolute Pfade werden auf den Dateinamen neben dem Manifest abgebildet. Bei einem Rechnerwechsel Manifest und WAV-Dateien gemeinsam kopieren. FPS stammen aus dem Manifest, Dauer und Frame-Grenzen aus den gemessenen Samples und Pausen. Diese generierten Audiodateien und `out/` bleiben unversioniert; nach einer Neugenerierung muss `tts:prepare` erneut ausgeführt werden. Die Einführung nutzt Segmentgrenzen, keine Wort-Timestamps. Die menschliche Hörprüfung von Aussprache und Stimmen ist weiterhin erforderlich.

OpenRouter liefert bei rohem PCM in der getesteten Konfiguration keine vollständigen Formatmetadaten. Die Pipeline nimmt daher 24 kHz, Mono und signed 16-bit little-endian an; widersprechende übermittelte Angaben und ungültige WAV-Header werden abgewiesen. Ohne Metadaten kann das tatsächliche Format roher PCM-Bytes nicht unabhängig erkannt werden. Audiodaten sind auf 50 MiB und Textsegmente auf 4096 Zeichen begrenzt.
