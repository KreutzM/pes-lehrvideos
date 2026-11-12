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
