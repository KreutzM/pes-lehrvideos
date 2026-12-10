# Lüfterregelung · lokales Publishing F

[Issue #25 und verbindlicher Planer-Handoff](https://github.com/KreutzM/pes-lehrvideos/issues/25) · [Masterfreigabe E](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6276446011) · [Unabhängiger Masterreview](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6276004132)

## Wiederherstellung auf dem Renderhost

Die Builder-Branch geht vom Merge-Commit `868462415d61574a38ebd2b4c80af7ef394d79b6` aus. Dessen Dateibaum `a7833ad79e3e9836458fda8b75a0531dc3d1e26a` entspricht dem freigegebenen Rendercommit `7b011ec0bdbc53075c4ccc35fad077366a10b3e3`. Der Builder liest das Original aus dem bestehenden Master-Worktree mit Props und 17 WAVs. Das gemessene Alignment der Förderansage stammt aus dem Regie-Retake des vorhandenen deutschen PWM-Brandings. Beides bleibt in den ursprünglichen Produktionsverzeichnissen.

Produktionsumgebung dieses Laufs: Node 24, Remotion 4.0.543 und den vorhandenen Headless Chromium, System-FFmpeg 6.1.1 mit libx264, libass und ffprobe, Python 3.12 mit NumPy und SciPy aus der vorhandenen Projektumgebung. Die FFprobe-SPS/PPS-Übereinstimmung ist ein Laufzeitvertrag. Bei anderen Encoder-/Hostversionen kann der Builder an diesem Vertrag stoppen. Ausgabe und Nachweisverzeichnis werden exklusiv beansprucht. Ein fehlgeschlagener Lauf behält seinen Nachweisordner und ggf. Zwischenmedien. Für eine Reproduktion einen freien Paketnamen wählen.

```bash
cd /home/owli/projects/pes-lehrvideos/out/builder-25-publishing
mkdir -p /home/owli/projects/pes-lehrvideos/out/publishing
set -o pipefail
PYTHONDONTWRITEBYTECODE=1 OPENBLAS_NUM_THREADS=1 \
  /home/owli/projects/pes-lehrvideos/out/whisperx-venv/bin/python -B scripts/publishing/fan_control.py \
  --master-worktree /home/owli/projects/pes-lehrvideos/out/host-validation-40-d2-master \
  --funding-alignment /home/owli/projects/pes-lehrvideos/out/tts-partnername-20261116/outro/words.json \
  --output /home/owli/projects/pes-lehrvideos/out/publishing/fan-control-01-de-reproduktion

cd /home/owli/projects/pes-lehrvideos/out/publishing/fan-control-01-de-reproduktion
sha256sum -c checksums.sha256
```

Der Builder pinnt Master-MP4, SRT, Sidecar, Alignment und verwendete Logos samt Förder-WAV, prüft Props und Audiotakes gegen den freigegebenen Sidecar und prüft die Eingaben am Ende erneut. Der Sidecar der Veröffentlichung enthält die Hashes beider Fassungen, die Quell- und Zielpfade, Renderer- und Werkzeugversionen, eine Befehlsliste, das PCM-Verfahren und die Segmentframes. Die eigentliche Ausgabe wird erst nach den Prüfungen unter ihrem endgültigen Namen eingesetzt. Der Sidecar und die Prüfbelege liegen daneben im Verzeichnis mit Suffix `-qa`. Die für künftige E-Reproduktionen benötigten Daten bleiben im [Master-Handoff #40](https://github.com/KreutzM/pes-lehrvideos/issues/40) und im freigegebenen Worktree.

## Bild- und Tonvertrag

| Segment | Frames ab 0 | Dauer | Ton |
| --- | ---: | ---: | --- |
| IncluLearn.ai-Vorspann | 0–149 | 5,000 s | Stille |
| Fachmaster | 150–36.353 | 1.206,800 s | Freigegebener Schnitt aus originalen WAVs |
| Förderabspann | 36.354–37.493 | 38,000 s | Charon-Förderaufnahme ab 1.211,800 s, anschließend Stille |

`VideoIntro` und `VideoOutro` ergeben statische Tafeln. Ihre ersten und letzten Remotion-Stills müssen bytegleich sein. Der Builder kodiert nur diese Tafeln. Der Video-Mux arbeitet per Stream-Copy mit exakten Segmentdauern, 30 fps und 90-kHz-Zeitbasis. Die drei Codec-Konfigurationen müssen einschließlich AVCDecoderConfigurationRecord übereinstimmen. Der Builder verifiziert IDRs an den Segmentgrenzen, die vollständigen PTS-/DTS-Raster und SHA-256 aller Paketnutzdaten. Eine Neuencodierung des Fachteils ist im Builder nicht vorgesehen.

Die Tonspur entsteht aus den 17 Original-WAVs auf dem aus `buildD2` rekonstruierten Frame- und Sampleraster. Die 44 Schnittintervalle entsprechen dem freigegebenen Master-Sidecar. Der Builder verwendet die ursprünglichen D2- und S04-Gains. 24-kHz-Mono wird auf 48 kHz resampelt und identisch auf beide Kanäle gelegt. Die Förderaufnahme erhält −3,4 dB Gain. Bei 25,520 Sekunden Aufnahmedauer folgen 12,480 Sekunden stille Lesedauer. Ein durchgehender AAC-LC-Encode mit 256 kbit/s erstellt eine Spur mit korrektem Priming und Ausgabeende. Die 5 Sekunden Vorspann entsprechen 240.000 Samples je Kanal. Der PCM- und AAC-Vergleich umfasst alle 44 Intervalle, ausgesuchte Pauseninnenbereiche, sämtliche Schnittnachbarn und die Förderung. Alle aktiven SRT-Intervalle enthalten nachweisbar Signal. Der verlustbehaftete Wellenformvergleich mit dem genehmigten Master lässt ein Maximum im Bereich von einem Sample zu. Die Vergleiche mit dem rekonstruierten PCM und die AAC-Zeitstempel kontrollieren die samplegenaue Lage separat.

## Kapitel, Untertitel, Transkript und Thumbnail

Kapitelgrenzen stammen aus den ersten realen D2-Beats, dem S04-Start und den Kapitelkarten II und III. Kapitel I, Branding, Fachauftakt und S01 teilen sich die Marke 00:00. Die Fachquellenkarte bleibt bei S09. Die zwei kurzen Abschnittskarten werden im HTML mit Zeitlink vermittelt. YouTube-Kapitel sind auf ganze Sekunden abgerundet. Das Transkript verwendet genaue Zeiten aus Frames bzw. Millisekunden. Alle 226 Fachcues bleiben relativ zum 5-s-Versatz in Wortlaut, Zeilen und Zeiten gleich. Sieben Fördercues nutzen das Hash-gebundene bestehende Wortalignment. Die Schriftform des Projektnamens entspricht der freigegebenen Schreibweise IncluLearn.ai.

Die separate, für Tastatur und Screenreader strukturierte Textfassung enthält alle SRT-Texte, die sieben eigentlichen Denkpausen und redaktionell formulierten Bildkontext zu allen 76 fachlichen Einstellungen, den Titel-, Kapitel- und Quellenkarten sowie Vor- und Nachspann. Szene, Größen, Formeln und Einheiten werden an den zugehörigen Zuständen beschrieben. Grundlage sind [D2-v2-Regie](../episodes/fan-control-01/d2-v2/satz-bildregie.md), [Episodenquellen](../episodes/fan-control-01/quellen-und-annahmen.md) und die freigegebene Zeitachse. Fachliche Modellwerte gelten als Lehrsimulation, einschließlich der Beispiele zu Last und Verstärkung. Das Thumbnail übernimmt den Owli-Dunkelstil und einen 340 × 384 px großen Ausschnitt aus dem freigegebenen Tachobild bei Masterframe 5.160. Der 1280 × 720-Entwurf enthält wegen der breit formulierten EFRE-Sichtbarkeitsregeln die originale deutsche EU-Kennzeichnung. Die dokumentierte Prüfung des konkreten Zuwendungsbescheids bleibt Teil von F.

## Owli-Schnittstelle

Gelesene Referenz: [Owli-Publishing auf e45bfcb](https://github.com/KreutzM/owli-ai-videocast/blob/e45bfcb2699576c5eb59936ff7ca6769328823df/docs/PUBLISHING.md), zugehörige `postbranding.py`, `publishing.py`, `thumbnail.py`, `publishing.schema.json` und `video/src/thumbnail.tsx`. Stabile gemeinsame Schnittstellen sind MP4/H.264/AAC, separate SRT, ganzzahlige Kapitel aus Frames, Vorschaubild, UTF-8-Beschreibung bis 5.000 Bytes, Freigabecheck und ein SHA-256-Inventar für acht Dateien. Das daraus erzeugte `youtube.json` nutzt die Owli-Ausgabefelder für Entwurf, Sprache, Plattformkategorie, Zielgruppe, Titellimit, Hashtags, KI-Review und Hashes. `sourceSubtitlesSha256` verweist auf die freigegebene Fach-SRT und `subtitlesSha256` auf die finale separate Paket-SRT.

Die redaktionelle Eingabe ist [metadata.de.json](../episodes/fan-control-01/publishing/metadata.de.json). Sie verweist auf das PES-Sprechproduktionsmanifest `docs/episodes/fan-control-01/d2-v2/tts-requests.json`. Die Fachzeitachse kommt aus den Master-Props. `project=pes`, der repo-relative Manifestpfad und `publicationAuthorized=false` sind PES-Anpassungen. Owlis Eingabeschema beschränkt das Projektfeld auf seine eigenen Reihen und seine Manifestauflösung auf `episodes/`. Dieses Paket ist als lokales Ausgabeformat kompatibel und benötigt für `owli publish-prepare` eine eigene Eingabeabbildung. Playlist-Angabe ist eine redaktionelle Bezeichnung für die deutsche Reihe. Eine zusätzliche Sprachfassung braucht ein eigenes Manifest, ihre gemessene Zeitachse, Texte und Paketpfade. Eine gemeinsame Bibliothek könnte später SRT-Validierung, Frameraster, Hashinventar und Kapitel teilen, sobald die unterschiedlichen Farb-, Zeitbasis-, Audio- und Manifestverträge als Schnittstelle feststehen.

## Produktion und Hostnachweise

- **Rendering.** Der vorhandene [Rendervertrag](rendering.md) trennt Diagnostik, Master und Provenienz. Der Fachmaster aus #40 lief auf Ryzen 5 5600G und Radeon/radeonsi mit `angle-egl:4`. 36.204 native FHD-Frames in 11:17,96 Minuten bei maximal 1.457.196 KiB RSS laut GNU time. Die Belege liegen unter `/home/owli/projects/pes-lehrvideos/out/host-validation-40-d2-master/out/issue-40/`, darunter `full.time`, `renderer.json`, `stills-comparison.json` und `audio-identity.json`.
- **Benchmark.** Die historische vollständige 60-Frame-Matrix [#19](three-benchmark.md) liegt unter `/home/owli/projects/pes-lehrvideos/out/host-validation-final-worktree/out/render-jobs/benchmark/run-DbdkzI/`. `angle-egl:4` 4,24 und 4,13 s, `angle-egl:6` 3,90 und 3,92 s, `swangle:2` 5,50 und 5,39 s. Das sind Wallclock-Werte inklusive CLI, Bundling, Encoding und Probe. Die Matrix belegt weder GPU-Auslastung noch eine vollständige Episodenlaufzeit. Maßgeblich für die F-Reproduktion sind die tatsächlichen Laufdaten im lokalen F-Sidecar.
- **D1 → D2.** Die [Vergleichsdokumentation](../episodes/fan-control-01/d2-v2/vergleich.md) und #39/#40 zeigen, warum semantische Regie, tatsächliche Wortzeiten, passagenweise Lautheit und eigene Pausen vor Antworten getrennt organisiert werden. Formeln bekommen eine begrenzte, lesbare Zahl von Termen und eindeutige Einheiten. Eingefrorene, laufende und retrospektive Zustände haben jeweils ihre eigene Framegrenze. Bestehende Prüfbelege decken die geschützte S04 sowie die Timer-/PWM-Regression ab.
- **Medien und Rechte.** Herkunft und Original-Hashes der verwendeten Logos stehen im [PES-Assetregister](../../public/assets/branding/README.md). Der offizielle negative RGB-Lockup steht im Outro mit weißem Rahmen und einer rund 151 px hohen Flagge gegenüber maximal 138 px Logo-Slot-Höhe. Der Fördertext bleibt innerhalb der Tafel. Die Aufnahme weist laut Manifest und Alignment auf ITI/BliZ, die Carl-Strehl-Schule-Marburg (blista), EFRE, Hessen und die Kofinanzierung der EU. Die tatsächliche Freigabe der Rechte, Förderzuordnung und Angaben für diese konkrete Fassung steht in `release-checklist.md`. [EFRE Hessen](https://wirtschaft.hessen.de/wirtschaft/efre-europaeischer-strukturfonds/foerderung-2021-2027/oeffentlichkeitsarbeit) · [EU-Logo-Downloadcenter](https://ec.europa.eu/regional_policy/information-sources/logo-download-center_en)
- **Abschlussreview.** Die Projektleitung beurteilt hörbare Übergänge, Aussprache, visuellen Ablauf, SRT im Zielplayer und Förder-/KI-Angaben gemeinsam mit dem unabhängigen Review. Seltene Überdeckungen im bestehenden Fachteil bleiben gemäß D/E relevant. Native Still- und statische Untertitelproben sind der technische Builder-Nachweis. [YouTube-Hilfe zur Offenlegung](https://support.google.com/youtube/answer/14328491?hl=de)

F bleibt bis zum unabhängigen und menschlichen Abschlussreview offen. Der Pipeline-Auftrag endet mit der lokalen, überprüfbaren Übergabe.

## Redaktionelle Nacharbeit zu #43

Die Korrektur nutzt das vorhandene `editorial.ts` mit den gepinnten Props, der Fach-SRT und dem bestehenden Förderalignment. `editorial_update.py` prüft das Ursprungspaket einschließlich dessen F-Provenienz, Fachmaster und Eingaben gegen feste Hashes, erzeugt ein neues exklusives Paket und ein benachbartes QA-Verzeichnis und kopiert Video und Thumbnail ohne Kodierung. SRT und Kapitel werden aus dem Editorial-Plan erzeugt und müssen vor Übergabe bytegleich zum Ursprung sein. Die redaktionelle Provenienz nennt den Quellstand und Datei-Hashes, die alte F-Provenienz und den ursprünglichen Master-Renderstand getrennt; sie behauptet keinen neuen Render. Ursprungspaket und zugehörige QA werden nicht überschrieben.

Auf dem Produktionshost, aus dem Builder-Worktree, mit einem noch freien Paketnamen:

```bash
repo=/home/owli/projects/pes-lehrvideos
master="$repo/out/host-validation-40-d2-master/out/render-jobs/master/fan-control-d2-v2-fachmaster-kandidat"
PYTHONDONTWRITEBYTECODE=1 python3 -B scripts/publishing/editorial_update.py \
  --original "$repo/out/publishing/fan-control-01-de" \
  --master "$master.srt" --master-video "$master.mp4" \
  --props "$repo/out/host-validation-40-d2-master/out/d2-v2/audio/props.json" \
  --alignment "$repo/out/tts-partnername-20261116/outro/words.json" \
  --output "$repo/out/publishing/fan-control-01-de-editorial-43-final"
python3 -B scripts/publishing/verify_editorial.py \
  --package "$repo/out/publishing/fan-control-01-de-editorial-43-final" \
  --original "$repo/out/publishing/fan-control-01-de" \
  --visuals docs/episodes/fan-control-01/publishing/bildbeschreibungen.de.txt \
  --plan "$repo/out/publishing/fan-control-01-de-editorial-43-final-qa/timeline-and-captions.json"
```

Das HTML behält die cuegenauen Zeitlinks und die bestehende Reihenfolge. Eine Satzgruppierung müsste Bildbeschreibungen und Denkpausen mitten in Sprecherabsätzen verlagern oder die Zuordnung neu modellieren; das wäre für diese kleine Nacharbeit nicht robust genug. Sieben Pausen und die Bild-/Cue-Zuordnung bleiben daher erhalten. Die Prüfung per Parser ersetzt keine Zielplayer-, Tastatur- oder Screenreaderprüfung. Die Förder- und Rechteentscheidung einschließlich möglicher weiterer Partnernennung sowie die menschliche Hörprüfung der bestehenden Förderansage bleiben offen.
