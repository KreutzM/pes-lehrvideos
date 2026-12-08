# S04 · Demonstrator implementation · Builder #23

Basis main `0bade2fe4e0c9c0765eca499a6d78d9c3ea23ba9`; Gate A erteilt, B offen. Referenz: Issue #23 Planer-Handoff v1, I23-1, Epic #17. Keine Vollproduktion, kein Audioauftrag. Redaktionelle Zeit, keine Wortzeitmarken.

## Architektur und Modelladapter

- `timeline.ts`: einzige Frame→Modellzeit-Abbildung, 2250 Frames bei 30 fps. `adapter.ts`: gleiche T/Seite für die freigegebenen M2-Modelle, n/θ kontinuierlich, u/r/d/y/e/P/I/v held, idealY und tachoY getrennt; M6 nur Regression. Jede Plotzeit genau einmal, rechtsseitige Tickwerte, linksseitiger Endzustand explizit. Bei asynchronem Tacho-Ereignis eventWindow, null statt erfundener Zahl; PWM-Zoom ausschließlich signalWindow mit definierten Seiten. Reaktionsplot vor Ereignis leer; relative Vorlaufzeit bleibt im Adapter erhalten. Kein epsilon, keine zweite numerische Simulation; alle sichtbaren Größen aus Snapshot, UI formatiert zuletzt.
- `FanControlDemoS04.tsx`: 1920×1080 nativer Designraum, ScientificCanvas/Title/ModelStatus, SignalPlot, EquationBlock, BlockDiagram; Denkpause mit Panel-Tokens (KnowledgeCheck-Höhenbudget passt nicht zu 305px). `strings.ts`: DE-Textbasis plus Langtextvariante.
- `fan-rig.tsx`: eine ThreeCanvas, gemeinsame orthografische Kamera (gleiche Pitch/Yaw/Zoom, statisch nach Frame 240), zwei gleiche Rigs. Generisches abgerundetes extrudiertes Gehäuse mit runder Öffnung und vier Befestigungen, sieben geschlossene gewölbte und verwundene Rotorblätter, Nabe, rückseitige Stützen. Shared geometries/materials, manuelle dispose beim Unmount; keine externen Texturen/Loader/Schatten/DOF. Rotorgruppe aus θ. Bewegungsphasen ausschließlich richtungsneutrale prozedurale Ringunschärfe; bei Freeze erst ab identischem aufeinanderfolgendem Cursor sichtbare echte Modellphase; keine zeitliche Bewegungsintegration. Geometrie und Shader nicht als reale Aerodynamik darstellen.
- Renderer-Context-Marker wie Smoke. Ziel <100k Dreiecke pro Rig, <150 Draw Calls gesamt. Blade mesh 2×24×12×2 + Seiten = 1296 Dreiecke pro Blatt; 7 Blätter <10k pro Rig, übrige Geometrien begrenzte Segmente. Geometrie-basierter Laufzeitcheck und PES_FAN_GEOMETRY_V1-Log, keine tatsächliche Renderer-Statistikmessung. Host gl.info.render/c4/c6 und vollständige Sichtprüfung offen.
- Layout: getrennte %-Duty-Kacheln mit eigener 0–100%-Skala neben n-Kacheln (kein zweiter zu kleiner Plot), n-Plot 0..2400 rpm / 0..10 s, Marker/Sollstrich gemäß Designsystem. Formula-Freeze zeigt separaten y_k/r-Detailmaßstab mit e=r−y_k; nicht n als y zwischen Ticks benutzen. PI-Detail 1760–1840 rpm während relativer Zeit 2..5 s zusätzlich zum vollständigen Vergleich, nicht als geänderte Hauptskala. Info gestaffelt, keine Schriftverkleinerung. 30px Labels, Fachfläche 77..1843 × 44..907. Legenden: kurze fixe Namen ≤7 Zeichen und Werte ≤8 Zeichen (4 rpm-Ziffern + Leerzeichen + rpm), 540 bzw. 280 px Budget, selbst konservative 30px/Zeichen ≤240. Eventslot nur nach rechtsseitigem Reveal; hinzugefügter Slot nach allen Serien, keine Verschiebung der Serienreihen. Feste Höhe 305, 3×2×40 +16 +40 =296 px bei einzeiligen Ereignissen; kurzer Detailtext 'Last d @ 0'. Die Detailphase ändert absichtlich die Plotbreite an zwei didaktischen Schnitten; innerhalb der Phase feste Geometrie. Echte Fontmetrik/HD/Longtext/Graustufen noch prüfen. Keine zukünftigen Endwerte.

## Frame- und Modellzeit-Tabelle

| Frames inkl. | Filmzeit s | Global T | Seite / Regie |
|---|---|---|---|
| 0–299 | 0–10 | f/300 | rechts, Vorlauf |
| 300–629 | 10–21 | 1 | links, Freeze/Denkpause |
| 630–1019 | 21–34 | 1+(f−630)/390 | rechts, d-Sprung, Zeitlupe |
| 1020–1469 | 34–49 | 2 | rechts, Freeze, 3D→Block und Fehler |
| 1470–1889 | 49–63 | 2+9(f−1470)/420 | rechts, Rückkehr |
| 1890–2249 | 63–75 | 11 | rechts, Endfreeze |
 
t=T−1. Referenzen aus freigegebener Modellspezifikation (keine Messdaten; interne u dimensionslos):
 
| t s | n offen rpm | n PI rpm | u PI |
|---:|---:|---:|---:|
|0|1800|1800|.6|
|1|1371.90288|1630.86855|.78560|
|2|1249.25100|1775.65290|.81586|
|3|1214.11065|1811.65916|.80357|
|5|1201.15827|1799.51051|.79955|
|10|1200.00224|1799.99779|≈.8|
 
u offen .6, d links 0, ab Störframe 600 rpm äquivalente Last; e_PI am T=2 ≈169 rpm; Endwerte nicht exakt Soll behaupten. Testvertrag prüft alle 2250 Frames, explizite Seiten, Freeze/Seek, n≠held y zwischen Tick, unabhängige Referenztabelle, M6 Flanken/Nullwerte. Keine realen Hardwareclaims.

## Assets / Rechte

| ID | Herkunft | Rechte / Annahme | Status |
|---|---|---|---|
| S04-RIG | neu prozedural in fan-rig.tsx | Projektcode, keine Drittmedien; normierte Maße, Blattzahl nur Geometrieparameter | visuell offen |
| S04-SIGNAL | freigegebene M2-API, vorhandene Scientific-Komponenten | Projektcode; Simulation | Review offen |
| S04-TEXT | freigegebene Episode DE, redaktionell gekürzt | Projekttext; kein Branding | Review offen |
 
Keine persistenten Medien, folglich kein zusätzlicher Asset-Dateihash; Source/Props/Output werden durch Render-Provenienz gehasht. Keine TTS/KI-Bilder, keine realen Fotos oder Hersteller-SKU.

## Sicherer Rendervertrag

`review` / `animatic`: 1280×720, 1–120 explizite Frames; `fan-reference-fhd`: exklusiv S04, 1920×1080, 1–2250 explizite Frames. Alle diagnostisch und nicht veröffentlichbar, GL explizit, einziges Props-Feld boolean longText, kein SRT/Audioinput/Master. Bestehende Pipeline erzwingt stumme AAC-Spur auch in diagnostischem Video; keine Narration. Volle 75 s erst nach separater Host-/Reviewfreigabe. Kein raw CLI-Render.

## Reproduzierbare QA (auf eigenem Checkout der Builder-Branch)

```bash
npm ci --no-audit --no-fund
npm run typecheck
npm run lint
npm test
npm run compositions
# Frischer Name je Ausführung, kein Überschreiben fremder Artefakte.
tag=$(date -u +%Y%m%dT%H%M%SZ)
gl=angle-egl
c=4
for item in disturbance:625-654 feedback:1020-1139 recovery:1470-1589; do
  name=${item%:*}; range=${item#*:}
  out="out/render-jobs/fan-reference-fhd/s04-$tag-$name.mp4"
  npm run render:episode -- --composition FanControlDemoS04 --profile fan-reference-fhd --props fixtures/fan-demo-normal.json --out "$out" --frames "$range" --gl "$gl" --concurrency "$c" || exit 1
  ffprobe -v error -show_streams -show_format -of json "$out"
  ffmpeg -v error -xerror -i "$out" -f null - || exit 1
  ffmpeg -v error -i "$out" -map 0:v:0 -start_number "${range%-*}" "${out%.mp4}-%04d.png"
done
# HD-Langtext, gleicher Modellzustand
npm run render:episode -- --composition FanControlDemoS04 --profile review --props fixtures/fan-demo-long.json --out "out/render-jobs/review/s04-$tag-long.mp4" --frames 1199-1201 --gl angle-egl --concurrency 4
# c6 Vergleich nur mit frischem Pfad, identischem Bereich/Props; swangle:2 Fallback separat.
```
 
Full reference später explizit `--profile fan-reference-fhd --frames 0-2249 --gl angle-egl --concurrency 4`, frischer out-Pfad. Keine Ausführung im Web-Auftrag.

| Stichprobe | Frames | Prüfauftrag |
|---|---|---|
| Start / Kamera | 0, 60, 120, 180, 240 | gleiche Maßstäbe, keine Clippings, plausible Form |
| Freeze | 300, 450, 629 | d=0, gleiche Phase, keine Zukunft, Frage |
| Sprung | 629–634 | Seite, d, kontinuierliche n/θ, keine Aliasrotation |
| Fehler | 1017–1025, 1100, 1200, 1469 | Deckungsgleicher Lüfterblock, Rückleitung rechts, y/e korrekt, ruhige Formel |
| Erholung | 1470–1589, 1563–1565 | u steigt, Detailüberschwingen tatsächlich sichtbar |
| Endfreeze | 1887–1895, 2249 | Endwerte, Stummstatus, 173px frei |

CI ergänzt sechs kurze Bereiche (37 Frames insgesamt), ffprobe/Decode/PNG/Provenienz und Rendererreport. Vorhandene Regressionen unverändert, Laufzeitlimit auf 30 min erhöht. Basis-CI 48103718848 erfolgreich; neuer Head erst anhand tatsächlicher Actions-Jobs/Artefakte bewerten. Lokale Git-DNS-Auflösung im Web-Container fehlgeschlagen, kein Checkout/Studio/Node-Repo-Tests/Render dort. Kein behaupteter Bild- oder Bewegungsreview. Hostprüfung inkl. Graustufen, echte Langtext-/720p-Sichtung, SRT-Player-Safe-Area (separate spätere SRT, kein Input), c4/c6, tatsächliche gl.info, Aussprache/Charon/WhisperX und ≥4 s tatsächliche Denkpause erst nach Kosten-/Audiofreigabe.

## Reviewer-Auftrag

Unabhängig prüfen: I23-1 M2/M6, Framegrenzen und Hold/Null-/Signalereignisse, keine zweite Simulation; Diff und konkreten Head; Rendervertrag/Provenienz/Sicherheitsregressionen; tatsächliche PNGs und Clips (Lesbarkeit, Vergleichsmaßstab, Geometrie, Feedbackpfad, e-Vorzeichen, Überschwingen, Alias, Langtext/Safe Area/Graustufen). Fehlende Evidenz nicht als bestanden behandeln. Keine Selbstabnahme; Gate B erst Projektleitungs-Sicht-/Hörfreigabe. Keine #24/#25-Arbeit.

## Nacharbeit V33-1–4 / R33-1 (Review 6245181543)

Geprüfter Head `95aa06f72bdcb33a2981c19ab1ae6a2c230d0527`, CI 48108662029 110/110; ursprüngliche Sichtbefunde bestätigt anhand Artefakt 16188269377. Änderungen ausschließlich Darstellung/QA, kein Modell-/Adapter-/Timeline-Diff.

- V33-1: feste orthografische Kamera, symmetrische projizierte Naben x=440/1320, y=halbe Viewporthöhe. Gleiche lokale Euler-Pose (Pitch .29, Yaw −.38 rad → frontal bis f240) statt Orbit um die gemeinsame Mitte. Beide Gehäuse mit demselben Zoom und selben Rändern. Konservative projizierte Envelope über alle Frames + tatsächliche World-Vertex-Bounds der Three-Meshes zur Laufzeit (auch verborgene Rotorrepräsentation).
- V33-2: Titel eigene volle 860px-Kartenzeile, 136px Höhe, n- und u-Zellen getrennt; Drehzahl mit eigenen 30px/40px-Label-/Wertzeilen (Browserprüfung am vorigen Head erkannte eine zu breite kombinierte Zeile), 390px für Duty mit getrenntem Label und zusammengehaltenem Wert/Prozent, 0/100% flankieren Balken (28/112px reserviert, gemessene DejaVu Sans 100 %-Breite ca. 95px bei 30px Schrift). Fonts 30/32/40 unverändert, vollständige Langtexte. Tatsächlicher DOM-Range-Test pro Readout in Renderbrowser, keine Clipping-/Overflow-Ausweichlösung.
- V33-3: 406px Rigzone bis f480, 84px/Welteinheit statt 52; danach sanft (smoothstep) bis f600 auf 236px/47px je Welteinheit. Karte bleibt fest, Zeit- und Infopanel folgen Rigzone; Frage f300–599, leere Reaktionsachsen f600–629. Beide Rigs in gemeinsamer ThreeCanvas mit gleichbleibenden x-Naben. f1020–1095 überblendet zu Lüfterblöcken (Mitte 440/1320, y118); ruhige Frontperspektive ab f240. Beleuchtung und bestehende Materialien aufgehellt, neutraler Ringblur weniger dominant, keine neue Phase. f300 ist weiterhin der unveränderte Adapter-Schnitt, ab f301 analytische Phase bei identischem Cursor. Keine zusätzlichen Assets. Kurvenskalen unverändert.
- V33-4: T und t=T−1 s ausdrücklich gleichzeitig, t=0⁻ linksseitig; unmittelbarer Lastsprung und gehaltenes u vor erstem Regler-Tick getrennt, Anstieg erst wenn u_PI>u_open. Endzeile r, held y_k, e_k aus Adapter, mit ≈; Quellenhinweis dauerhaft im Endfreeze, zweite Endhälfte Abschlussfrage.
- Sichtmatrix: FHD-normal 0/240/629–630 (HD-long), 648–652, 1019/1020, 1564; FHD-long 60, 300/301, 1057, 1890; HD-normal 120, 1095, 2249; HD-long 180/450/629/630/1200. Sechzehn kurze, explizite diagnostische Jobs, keine Vollproduktion. Bildprüfung unabhängig von grüner CI erforderlich.

- R33-1: alter Main-Basiscommit wird auf demselben disposable Runner separat ausgecheckt (keine Änderung an main), dieselben vorhandenen sicheren Renderbefehle für 30 PWM-Frames und 15 Three-Smoke-Frames erneut ausgeführt. Stream-Signaturen und erfolgreiche Dekodierung verbindlich, MP4-SHA256 und drei RGB-Frame-Differenzen je Clip dokumentiert, keine erzwungene Bytegleichheit. PNGs, MP4s, Sidecars und Vergleichs-JSON im Artefakt r33-legacy-comparison. Das ist eine kontrollierte Neuberechnung der alten Quelle, nicht das ursprüngliche MP4 des historischen Basisruns. Keine visuellen Grenzwerte ohne Review.

- CI-Infrastruktur: wiederholte regionale EC2-APT-Timeouts verhinderten tatsächliche S04-Proben am Zwischenstand. Ausschließlich auf disposable Runnern werden die vorhandenen FFmpeg-Werkzeuge daher aus signierten offiziellen Ubuntu-Archiv-/Security-Quellen über temporäre, kommando-lokale Sources bereitgestellt; keine Änderung an Host, Abhängigkeiten, Renderprofil oder Prüfkriterien. Timeouts bleiben begrenzt; Fehler bleiben fatal.
