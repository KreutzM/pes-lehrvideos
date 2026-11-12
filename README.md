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

Standardmodell ist `google/gemini-3.8-flash-tts`. Die Stimme wird bewusst nicht festgelegt. Im [OpenRouter-Modellkatalog](https://openrouter.ai/api/v1/models?output_modalities=speech) stehen die aktuell unterstützten Stimmen unter `supported_voices`; Modell und Stimme müssen zusammenpassen. Die [Speech-API](https://openrouter.ai/docs/guides/overview/multimodal/tts) liefert Audio-Bytes; die Implementierung fordert MP3 an und überprüft Content-Type und Codec. Die spezifische Kombination aus Modell, Stimme und Format muss beim freigegebenen Live-Test bestätigt werden.

Voraussetzungen: Node.js 24 und `ffprobe` aus FFmpeg. Texte werden manuell in kurze, inhaltlich abgeschlossene Abschnitte aufgeteilt, siehe [Fixture](fixtures/tts-sample.json). Jede stabile ID darf nur einmal vorkommen. `displayText` ist der Anzeigetext, `spokenText` optional der abweichende Sprechtext, `pauseSeconds` die Pause danach. IDs beim Überarbeiten beibehalten. Keine Wort-Timestamps werden erzeugt.

```bash
# Nur Vorschau, ohne API-Anfrage oder API-Key:
TTS_VOICE=Kore npm run tts:sample
# Erst nach ausdrücklicher Budgetfreigabe, mit lokal gesetztem OPENROUTER_API_KEY:
TTS_VOICE=Kore npm run tts:sample -- --input fixtures/tts-sample.json --generate
```

`Kore` ist nur ein Beispiel aus dem Katalog, keine festgelegte Stimme. `TTS_MODEL` überschreibt das Modell. Mit `--input` wird eine andere JSON-Segmentliste gewählt; `--output` ändert das Ausgabeverzeichnis (Standard `out/tts-sample`). Den Schlüssel ausschließlich als Umgebungsvariable setzen; niemals im Repository oder in Logs ablegen. Ein Aufruf mit `--generate` kann Kosten verursachen, auch beim Neuerzeugen beschädigter Cache-Dateien; vorab Budget und Preise prüfen. Keine automatischen Wiederholungen bei API-Fehlern.

Der Cache-Schlüssel umfasst Sprechtext, Sprache, Stimme und Backend-Konfiguration. Dateien werden vor Wiederverwendung anhand ihrer Prüfsumme und mit `ffprobe` geprüft. Das Manifest enthält Texte, Backend-Konfiguration, Hashes, Dateien, gemessene Dauern, Kanäle und Sampleraten sowie die bei 30 fps gerundeten Frame-Grenzen. Die Audio-Dateien für eine Remotion-Composition in deren öffentliche Assets übernehmen und die Manifest-Grenzen für Sequenzen verwenden; die Composition wird nicht automatisch geändert. Bei Zeitplanänderungen Manifest erneut erzeugen. Audio in `out/` bleibt unversioniert.

Ein bezahlter Live-Test, die Prüfung der deutschen Aussprache englischer Fachbegriffe und der kurze Audio/Video-Export stehen bis zur gesonderten Freigabe aus. Die Offline-Tests verwenden Mock-Antworten und lokal synthetisierte Testtöne.
