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
