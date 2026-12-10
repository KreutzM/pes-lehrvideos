# Phase D: vertonte diagnostische Reviewfassung

`FanControlEpisode01Narrated` ist eine separate diagnostische Composition. Die stumme Animatic und die lokal abgenommene vertonte S04-Composition bleiben eigenständig. S04 wird direkt eingebettet; ihre Audio-Parts, viersekündige Denkpause, Modellzeit und Bildregie werden durch die vorhandene S04-Implementierung bestimmt. Der neue globale Titel dauert 5 s, die Quellenkarte 10 s. Die Gesamtdauer wird aus den vollständig erhaltenen PCM-Dauern, den Pausen und den beiden Karten auf 30-fps-Frames abgeleitet. Quellen-WAVs werden nicht beschleunigt oder verändert; die Wiedergabe verwendet wie S04 −3 dB.

Die 14 Passagen und 51 redaktionellen Anker sind die freigegebenen Dateien `sprecher.animatic.de.json` und `sync.animatic.de.json`. Zusätzliche exakt auflösbare Phrasen in `narration.ts` steuern unter anderem Tachoflanke, P-Sättigung, negative Fehlerfläche, PI-Band und die vier MCU-Signalwege. Alle Anker werden aus Wortzeiten aufgelöst; fehlende, mehrdeutige oder unzuverlässige Anker brechen ab. `narrated-timeline.ts` übersetzt die Sprachanker in Frames der geprüften stummen Szenen. Fragen halten den geprüften Zustand bis zur jeweiligen Antwort; Filmzeit und Modellzeit bleiben getrennt. Das Modell und seine Parameter werden nicht verändert. Szenenschnitt, Retrospektive und Modellversuchswechsel bleiben redaktionelle Ereignisse.

## Lokale Vorbereitung und Rendern

Nach separater Kostenfreigabe und vorhandener Generierung: Die bestehende Pipeline erzeugt Passagenmanifest und WhisperX-Wortzeiten. Für S04 die bereits abgenommenen Daten verwenden. Alle folgenden Pfade sind Beispiele für lokale reguläre Dateien; Ausgabeordner muss neu sein.

```bash
node --experimental-strip-types scripts/audio/prepare-fan-episode.ts \
  out/phase-d/tts/manifest.json out/tts-aligned/fan-episode-de-words.json \
  out/phase-d/s04/manifest.json out/phase-d/s04/whisperx-words.de.json \
  out/phase-d/prepared-v2
```

Das Skript prüft Alignmentidentität, Audiohash und PCM-Dauer und schreibt `props.de.json`, `episode.de.srt` und `sync-plan.json` ausschließlich in den frischen Ausgabeordner. Bereits vorhandene hashbenannte reguläre Audioassets dürfen nur bei bytegleichem Inhalt wiederverwendet werden. Die SRT bleibt extern; sie enthält alle gemessenen Wortzeiten einschließlich S04- und Szenenoffsets. TTS-Caches, Aufnahmen und Ausgaben gehören nicht ins Git.

Nach erfolgreicher Prüfung der Props, Tests und kurzen Renderproben den aus `sync-plan.json` bestimmten letzten Frame verwenden:

```bash
npm run render:episode -- --composition FanControlEpisode01Narrated \
  --profile fan-audio-review-hd --props out/phase-d/prepared-v2/props.de.json \
  --srt out/phase-d/prepared-v2/episode.de.srt \
  --out out/render-jobs/fan-audio-review-hd/FRISCHER-NAME.mp4 \
  --frames 0-LETZTER_FRAME --gl angle-egl --concurrency 4
```

Das Profil ist ausschließlich diagnostisch. Der Wrapper prüft exakte Audiohashes und PCM-Dauern, alle Text-/Wortzeiten und Anker, generierte SRT, Streamdauern, True Peak und bei vollständigem Export Nichtstummheit jeder Passage. Stumme Teilclips in Denkpausen sind zulässig. Input-Fingerprints, Ausgabehash und `publicationAuthorized: false` stehen im Sidecar. Weder dieses Profil noch ein erfolgreicher Render ist eine Master- oder Veröffentlichungsfreigabe. Die menschliche Prüfung umfasst durchgehende Hör-/Bewegungssichtung und externe SRT im Zielplayer.

## Untertitel und Audio

Die SRT wird aus Wortzeiten erstellt, nicht aus proportional geschätzten Satzzeiten. Maximal zwei Zeilen à 42 Zeichen und eine Begrenzung auf 24 Zeichen/s werden geprüft; die ursprünglichen Szenenlayouts werden für seltene Untertitelüberschneidungen nicht pauschal verkleinert. Die Quellaufnahmen können bereits PCM-Spitzen am digitalen Maximalwert enthalten; −3 dB Wiedergabe kann deren ursprüngliche Form nicht rekonstruieren. Die Projektleitung hat die vorgelegten Hörproben akzeptiert. Eine episodenweite finale Lautheitsabnahme gehört zu Phase E.
