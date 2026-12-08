# Vertonte S04-Referenz

Die diagnostische Composition `FanControlDemoS04Narrated` verwendet dieselben Modellabfragen und Layoutkomponenten wie die stumme Referenz. An der Störgrenze wechselt die Abfrage vom linken Grenzwert bei T = 1 s zum rechtsseitigen Zustand bei T = 1 s. Die Kamera, der Freeze, die Rückführung, die Formel, die Erholung und der Abschluss folgen der Filmzeit aus dem Sprach-Alignment. Beide Systeme erhalten denselben Modellcursor. Der Plot endet jeweils am aktuellen Zustand. Die stumme Composition behält ihre festen 2.250 Frames.

Der freigegebene [Sprechertext](sprechertext.md) ist für den vorhandenen TTS-Workflow in [zwei Passagen](sprecher.s04.de.json) übertragen. Die [Ankerphrasen](sync.s04.de.json) werden exakt gegen die CPU-WhisperX-Wortzeiten gesucht. Die Regie verwendet jeweils den ersten Frame auf oder nach dem Anker. Die WAVs laufen in zwei vollständigen Parts bei Originalgeschwindigkeit. Zwischen ihnen liegen 120 Frames ohne Audio. Die Wiedergabe nutzt 3 dB Reserve am Audio-Part. Der Wrapper prüft nach AAC-Encoding den True Peak. Nach der zweiten WAV folgt eine Sekunde Lesepause. Fehlende Wörter, Anker außerhalb der Aufnahme, mehrdeutige Treffer und niedrige Anker-Scores stoppen die Vorbereitung. Die SRT-Zeiten verwenden die Audio-Offsets der Filmzeit mit Millisekundenauflösung.

## Aus vorhandenem Manifest vorbereiten

Die Befehle beginnen mit der vorhandenen Aufnahme. Der Dry-Run zeigt nur die Anzahl der TTS-Passagen.

```bash
npm run tts:sample -- --input docs/episodes/fan-control-01/sprecher.s04.de.json --language de
export WHISPERX_PYTHON=/home/owli/projects/pes-lehrvideos/out/whisperx-venv/bin/python
npm run tts:align -- out/s04-narrated/manifest.json s04-narrated docs/episodes/fan-control-01/sync.s04.de.json de
mkdir -p out/s04-narrated/prepared
node --experimental-strip-types scripts/audio/prepare-s04.ts \
  out/s04-narrated/manifest.json out/tts-aligned/s04-narrated-words.json out/s04-narrated/prepared
```

Der letzte Schritt schreibt Props, SRT und den Sync-Plan in ein frisches Zielverzeichnis. Er verwendet `prepareEpisode` zum Prüfen und Bereitstellen der WAV-Dateien. Die freigegebenen Aufnahmen bleiben mit Manifest und Wortzeiten im ignorierten Produktionsbereich. Die CI erstellt eigene WAV-Töne und künstliche Wortzeiten für die Renderprobe.

## Full HD rendern

```bash
dir=out/s04-narrated/prepared
last=$(jq -er '.durationInFrames - 1' "$dir/sync-plan.de.json")
tag=$(date -u +%Y%m%dT%H%M%SZ)
npm run render:episode -- --composition FanControlDemoS04Narrated \
  --profile fan-reference-fhd --props "$dir/props.de.json" --srt "$dir/S04.de.srt" \
  --out "out/render-jobs/fan-reference-fhd/s04-ton-$tag.mp4" \
  --frames "0-$last" --gl angle-egl --concurrency 4
```

Der Wrapper überprüft WAV-Pfad, SHA-256, PCM-Sampledauer und die aus den Wortzeiten neu erzeugte SRT. Die separate SRT bezieht sich auf die vollständige Filmzeit und wird bei Frameproben als Eingabe mit absoluter Zeitachse erfasst. Der Renderer lässt sie als separate Datei. MP4 und Sidecar bleiben unter `out/render-jobs/`. Der Render ist eine diagnostische Referenz. Gate B erfordert weiterhin die unabhängige Prüfung und menschliche Sicht-, Hör- und Untertitelabnahme.
