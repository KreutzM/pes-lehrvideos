# Phase C – Builder-Übergabe, ausdrücklich nicht abgenommen

Stand: 08.12.2026 · Refs #24 / #17 · Base `75980351d5cd1f7b7162d4027fa29743b15dfb47`. Aktueller Head über Draft-PR #34; CI-Evidenz an den jeweiligen SHA binden. Keine Gate-Freigabe.

## Architektur und Design

- `src/episodes/fan-control-01/`: reine typisierte Timeline, Adapter auf I23-1 (scenarioSnapshot/cursorSignals), abgeleitete Kennwerte, gemeinsame Visualisierungen und acht neue Szenenmodule. S04 unverändert als lokale 2250-Frame-Komposition. `FanControlEpisode01Animatic` registriert 1920×1080, 30 fps, 22050 Frames.
- 720 s Fachteil plus 5 s Titel und 10 s Quellen (redaktionelle Wahl aus Handoff). Filmzeit ist nicht Modellzeit. L/R bezeichnet explizite Ereignisseite; kein Epsilon-Versatz. Modell-Reveals und Kennwerte nur aus verfügbaren Zuständen. M6 ohne Vorlauf, übrige Versuche T_E=1. Szenario-/Versuchswechsel als didaktischer Schnitt; S04 nutzt exakt seine vorhandene Abbildung.
- Prozeduraler Prüfstand mit vorhandener Three-Geometrie (optionale einzelne Instanz/Markierung für neue Szenen), analytischer Rotorphase ≤15° je Videoframe, sonst illustrativer richtungsneutraler Blur. Ruhige Formeln, SVG-Signalplots, Rechteckflächen, Blockbild, separate Zeitzooms. Keine neue Modellphysik.
- Bestehendes Designsystem, ≥30px Labels, ≥32px Fließtext, 50px Formeln; neue Shell zieht Fußzeilen weiter nach oben. Layout-/DOM-Grenzprüfungen, aber keine Behauptung tatsächlicher Sichtprüfung. Langtextvariation ist zunächst begrenzt; S04 unverändert.
- Assets: ausschließlich bestehender/prozeduraler eigener Repo-Code, SVG und Texte aus freigegebenem Storyboard/Sprechertext. Keine neuen fremden Medien, KI-Bilder, Branding, Musik oder Stimmen; keine neuen Abhängigkeiten. Quellenkarte und bisheriges Quellenregister `quellen-und-annahmen.md` gelten weiter. Keine neue externe Messung, SKU, Pin-, Pegel-, Clock- oder Moodle-Parameter.

## Vollständiger redaktioneller Zeitplan

L = linke, R = rechte Ereignisseite. Bei einem bewegten Beat mit L gilt R für alle vorherigen Frames; L exakt am letzten Frame. Alle bewegten neuen Beats interpolieren T inklusive beider Endpunkte. S04 unveränderte Formeln, f lokaler Frame. Keine Wortzeiten.

| Segment | Filmframes inkl. | Dauer | Beat | Lokale Frames inkl. | Modell T [s] / Seite | Szenario |
|---|---:|---:|---|---:|---|---|
| TITLE | 0–149 | 5 s | title (hold) | 0–149 | — | — |
| S01 | 150–449 | 10 s | rig (move) | 0–299 | 0 → 1 L am Ende/Hold | M2-open |
| S01 | 450–599 | 5 s | predict (question) | 300–449 | 1 L am Ende/Hold | M2-open |
| S01 | 600–1199 | 20 s | load (move) | 450–1049 | 1 → 6 R | M2-open |
| S01 | 1200–1649 | 15 s | open-loop (hold) | 1050–1499 | 6 R | M2-open |
| S02 | 1650–2009 | 12 s | wiring (hold) | 0–359 | 0 R | M1 |
| S02 | 2010–2369 | 12 s | pwm (formula) | 360–719 | 1.00004 R | M1 |
| S02 | 2370–2609 | 8 s | inertia (formula) | 720–959 | 1 L am Ende/Hold | M1 |
| S02 | 2610–3059 | 15 s | step (move) | 960–1409 | 1 → 1.8 R | M1 |
| S02 | 3060–3299 | 8 s | tau (formula) | 1410–1649 | 1.8 R | M1 |
| S02 | 3300–3509 | 7 s | approach (move) | 1650–1859 | 1.8 → 5 R | M1 |
| S02 | 3510–3599 | 3 s | handoff (hold) | 1860–1949 | 5 R | M1 |
| S03 | 3600–4049 | 15 s | first-edge (move) | 0–449 | 0 → .025 R | M6 |
| S03 | 4050–4199 | 5 s | first-reference (hold) | 450–599 | .025 R | M6 |
| S03 | 4200–4649 | 15 s | second-edge (move) | 600–1049 | .025 → .05 L am Ende/Hold | M6 |
| S03 | 4650–4799 | 5 s | predict-rpm (question) | 1050–1199 | .05 R | M6 |
| S03 | 4800–5099 | 10 s | rpm (formula) | 1200–1499 | .05 R | M6 |
| S03 | 5100–5339 | 8 s | ticks (formula) | 1500–1739 | .05 R | M6 |
| S03 | 5340–5639 | 10 s | wrap (formula) | 1740–2039 | .05 R | M6 |
| S03 | 5640–5879 | 8 s | timeout (hold) | 2040–2279 | .05 R | M6 |
| S03 | 5880–6119 | 8 s | median (hold) | 2280–2519 | .05 R | M6 |
| S03 | 6120–6299 | 6 s | rotation (move) | 2520–2699 | .05 → .1 R | M6 |
| S04 | 6300–6599 | 10 s | intro | 0–299 | f/300 R | M2-open / M2-PI |
| S04 | 6600–6929 | 11 s | predict | 300–629 | 1 L | M2-open / M2-PI |
| S04 | 6930–7319 | 13 s | reaction | 630–1019 | 1+(f−630)/390 R | M2-open / M2-PI |
| S04 | 7320–7769 | 15 s | feedback | 1020–1469 | 2 R | M2-open / M2-PI |
| S04 | 7770–8189 | 14 s | recovery | 1470–1889 | 2+9(f−1470)/420 R | M2-open / M2-PI |
| S04 | 8190–8549 | 12 s | end | 1890–2249 | 11 R | M2-open / M2-PI |
| S05 | 8550–8849 | 10 s | p-formula (formula) | 0–299 | 1 L am Ende/Hold | M2-open / M2-P |
| S05 | 8850–9209 | 12 s | p-response (move) | 300–659 | 1 → 11 R | M2-open / M2-P |
| S05 | 9210–9509 | 10 s | equilibrium (formula) | 660–959 | 11 R | M2-open / M2-P |
| S05 | 9510–9959 | 15 s | m3 (move) | 960–1409 | 1 → 11 R | M3-small / medium / large |
| S05 | 9960–10169 | 7 s | m3-end (hold) | 1410–1619 | 11 R | M3-small / medium / large |
| S05 | 10170–10319 | 5 s | high-reset (hold) | 1620–1769 | 1 L am Ende/Hold | M3-H-stable / unstable |
| S05 | 10320–10439 | 4 s | high-predict (question) | 1770–1889 | 1 L am Ende/Hold | M3-H-stable / unstable |
| S05 | 10440–10739 | 10 s | high-ticks (move) | 1890–2189 | 1 → 1.2 R | M3-H-stable / unstable |
| S05 | 10740–10889 | 5 s | high-poles (formula) | 2190–2339 | 1.2 R | M3-H-stable / unstable |
| S05 | 10890–11249 | 12 s | high-clip (move) | 2340–2699 | 1.2 → 3 R | M3-H-stable / unstable |
| S05 | 11250–11399 | 5 s | high-end (hold) | 2700–2849 | 3 R | M3-H-stable / unstable |
| S06 | 11400–11879 | 16 s | area (move) | 0–479 | 1 → 4 R | M2-PI |
| S06 | 11880–12119 | 8 s | integral (formula) | 480–719 | 4 R | M2-PI |
| S06 | 12120–12599 | 16 s | memory (move) | 720–1199 | 4 → 11 R | M2-PI |
| S06 | 12600–12779 | 6 s | pi-end (hold) | 1200–1379 | 11 R | M2-PI |
| S06 | 12780–12899 | 4 s | m4-predict (question) | 1380–1499 | 1 L am Ende/Hold | M4-small / medium / large |
| S06 | 12900–13679 | 26 s | m4-full (move) | 1500–2279 | 1 → 21 R | M4-small / medium / large |
| S06 | 13680–14039 | 12 s | m4-band (hold) | 2280–2639 | 21 R | M4-small / medium / large |
| S06 | 14040–14399 | 12 s | m4-zoom (hold) | 2640–2999 | 21 R | M4-small / medium / large |
| S06 | 14400–14699 | 10 s | m4-tradeoff (hold) | 3000–3299 | 21 R | M4-small / medium / large |
| S07 | 14700–15239 | 18 s | three-clocks (hold) | 0–539 | .05 R | M6 |
| S07 | 15240–15599 | 12 s | tick-state (hold) | 540–899 | 2 R | M2-PI |
| S07 | 15600–15959 | 12 s | integrator-step (formula) | 900–1259 | 2 R | M2-PI |
| S07 | 15960–16409 | 15 s | zoh (move) | 1260–1709 | 2 → 2.2 R | M2-PI |
| S07 | 16410–17009 | 20 s | mcu (hold) | 1710–2309 | 2.2 R | M2-PI |
| S07 | 17010–17249 | 8 s | signed (formula) | 2310–2549 | 4 R | M2-PI |
| S07 | 17250–17399 | 5 s | snapshot (hold) | 2550–2699 | 4 R | M2-PI |
| S08 | 17400–17639 | 8 s | unreachable (hold) | 0–239 | 1 R | M5-noAW / AW |
| S08 | 17640–18239 | 20 s | windup (move) | 240–839 | 1 → 5 L am Ende/Hold | M5-noAW / AW |
| S08 | 18240–18389 | 5 s | before-return (hold) | 840–989 | 5 L am Ende/Hold | M5-noAW / AW |
| S08 | 18390–18569 | 6 s | return (hold) | 990–1169 | 5 R | M5-noAW / AW |
| S08 | 18570–19019 | 15 s | discharge (move) | 1170–1619 | 5 → 7 R | M5-noAW / AW |
| S08 | 19020–19259 | 8 s | undershoot (hold) | 1620–1859 | 7 R | M5-noAW / AW |
| S08 | 19260–19559 | 10 s | aw-rule (formula) | 1860–2159 | 7 R | M5-noAW / AW |
| S08 | 19560–19799 | 8 s | limitations (hold) | 2160–2399 | 7 R | M5-noAW / AW |
| S09 | 19800–20039 | 8 s | tach-question (question) | 0–239 | — | — |
| S09 | 20040–20189 | 5 s | tach-answer (formula) | 240–389 | — | — |
| S09 | 20190–20339 | 5 s | aw-question (question) | 390–539 | — | — |
| S09 | 20340–20489 | 5 s | aw-answer (hold) | 540–689 | — | — |
| S09 | 20490–20669 | 6 s | setpoint-rise (move) | 690–869 | 1 → 2 R | M4-R-1900 / 2000 |
| S09 | 20670–20789 | 4 s | setpoint-one (hold) | 870–989 | 2 R | M4-R-1900 / 2000 |
| S09 | 20790–20909 | 4 s | setpoint-end (move) | 990–1109 | 2 → 5 R | M4-R-1900 / 2000 |
| S09 | 20910–21209 | 10 s | normalized (hold) | 1110–1409 | 5 R | M4-R-1900 / 2000 |
| S09 | 21210–21359 | 5 s | nonlinear (hold) | 1410–1559 | 1 R | M5-noAW |
| S09 | 21360–21749 | 13 s | summary (hold) | 1560–1949 | 5 R | M4-R-1900 / 2000 |
| SOURCES | 21750–22049 | 10 s | sources (hold) | 0–299 | — | — |


## Fachliche Referenzen (Prüfwerte, nicht Simulationsdaten)

| Experiment | Sollprüfwerte |
|---|---|
| M1 | 25 kHz, 40 µs, 24/16 µs bei u=.6; 1200→1800 rpm, nach τ=.8 s ca. 1579 rpm |
| M2 | 1800 rpm/u=.6; d=600, offen→1200; P→1500/e=300/u=.7; PI I≈.2 |
| M6 | T=.025/.050 s steigende Flanken; erste Referenz; 1200 rpm; 25000 Ticks bei 1 MHz Beispiel; 65000→24464 mod 65536; Median 1200, Timeout null |
| M3 | Kp 1/6000, 1/3000, 1/1500; e∞ 400/300/200 rpm |
| M3-H | d=100; Ta=.05 s; z −.514673/−1.241717; erster Clip nur .012 bei t=.65 s |
| M4 | Band 1764–1836; letzter Außentick 16.85/1.85/1.55 s; nächster 16.90/1.90/1.60 s; max n 1800/1811.659/1862.694 rpm; max u .792956/.816681/.886876; keine Sättigung, kein Optimum |
| M5 | T=5 rechts: n≈2992; I≈2.820/.219; v≈3.022/.422; u=1/.422; t=6 n≈2999/1684 |
| M4-R | r 1900/2000; t=1 n≈1893/1986; normierte Kurven gleich; M5 v=1.2→u=1 als Gegenbeispiel |

## Reproduzierbare Hostbefehle (nach Checkout des geprüften Heads)

```bash
npm ci --no-audit --no-fund
npm run typecheck
npm run lint
npm test
npm run compositions
mkdir -p out/render-jobs/fan-animatic-hd out/render-jobs/fan-animatic-fhd
npm run render:episode -- --composition FanControlEpisode01Animatic --profile fan-animatic-hd --props fixtures/fan-episode-normal.json --out out/render-jobs/fan-animatic-hd/phase-c.mp4 --frames 0-22049 --gl angle-egl --concurrency 4
ffprobe -v error -show_streams -show_format -of json out/render-jobs/fan-animatic-hd/phase-c.mp4
ffmpeg -v error -xerror -i out/render-jobs/fan-animatic-hd/phase-c.mp4 -f null -
npm run render:episode -- --composition FanControlEpisode01Animatic --profile fan-animatic-fhd --props fixtures/fan-episode-long.json --out out/render-jobs/fan-animatic-fhd/s05-detail.mp4 --frames 10740-10742 --gl angle-egl --concurrency 4
```

Der sichere Wrapper erstellt/verifiziert die Sidecars, erlaubt keine Überschreibung abweichender Artefakte und setzt keine Publikationsfreigabe. 720p bei 30 fps; FHD höchstens 120 Frames. Keine rohe CLI. CI rendert ausschließlich kurze Bereiche mit swangle; vollständige Host-Sichtung bleibt erforderlich.

## Test- und Renderergebnisse / offene Prüfungen

- Base-CI 48131672745 erfolgreich, nicht als Ergebnis für diesen Head ausgeben.
- Erster Draft-Head e333dd6afdac2f84371f46421683c96762f0c302, Run 48136446921: npm ci erfolgreich, Typecheck fehlgeschlagen (ungenutztes Panel in Scene06; Level-Zuweisung in visuals.tsx). Alle weiteren Prüfungen übersprungen; keine neuen Renderartefakte. Beide konkreten Fehler im folgenden Commit korrigiert, erneuter CI-Nachweis erforderlich.
- Zweiter Head 5c271ab51a0b642201b7c125c0f2e990e840c71f, Run 48136850380: npm ci und Typecheck erfolgreich; Lint meldet neun typografische EM-Spaces in JSX. In Folgecommit durch reguläre Leerzeichen ersetzt. Die neuen Renderproben laufen unabhängig von den bestehenden Regressionen in drei begrenzten CI-Gruppen, damit ein früher Fehler nicht sämtliche Belege verhindert.
- Dritter Head 448c5a1290491820f72b5a1df3cc42ccb9137fd7, Run 48137234366: Typecheck, Lint, Composition-Erkennung und npm test erfolgreich. Titel/Frame 148 und M4/Frame 13680 stoppten am DOM-Textbounds-Guard. Zeilenhöhen und Abstände danach geändert (keine Schriftverkleinerung), zusätzliche Stage-/Footer-Grenzprüfung. Einzelproben werden nun unabhängig bis zum Gruppenende versucht; Fehler bleiben fatal. Neue Stills jeweils Anfang/Ende eines Clips, plus Graustufen.
- Run 48137234366, verify-Job 147728899702: **125/125 Tests erfolgreich (119 Bestand + 6 neu), keine Skips**, alle 9 Compositions (neue 1920×1080/30fps/22050f), PWM, Three, Design HD/FHD/H31, S04 stumm/synthetisch vertont sowie R33-Legacy-Vergleich erfolgreich; alle sechs verglichenen dekodierten Legacy-Frames pixelidentisch. Die drei Episode-Probegruppen waren dort wegen der Textbounds-Fehler noch rot.
- Vierter Head 29d77cfbbd8ff353dfbe7172f224f4b630a988d5, Run 48137776958: 24/29 kurze Episode-Proben erfolgreich gerendert, ffprobe/decode und SHA256/Provenienz geprüft, Anfang-/End-PNGs und Graustufen. Alle fünf Fehler (title-s01, s01-s02, s02-s03, s01-load, s09-rig) waren derselbe zu breite Text `Rotationsunschärfe (schematisch)` in 245px Kachel. Beschriftung nach tatsächlichem Befund auf `Rotorunschärfe` mit expliziter zweiter Zeile umgebrochen, keine Schrift verkleinert. Zusätzliche kurze Formel-/Frage-/Zustandsproben ergänzt. Aktueller Head erneut separat prüfen; keine Erfolgsübertragung ohne Nachweis.
- Lokaler Checkout im Web-Container nicht möglich (DNS/Git-Zugriff); keine lokalen Node-24-Ausführungen oder Render behauptet. GitHub-Runner ist Ausführungspfad. Tatsächlicher aktueller Status/Artefakte siehe PR und Actions, nicht aus Workflowdefinition ableiten.
- Offene Reviewer-Aufgaben: T01–T08 und neue Integrations-/Rendervertragstests, alle Szenen/Beats/Seek, quantitatives M3-H/M4/M4-R und S03 Wrap/Median/Timeout, tatsächliche PWM-/Three-/Design-/S04-/Legacy-Regressionen, MP4/ffprobe/Decode/PNG/Hash/Provenienz; HD/FHD Normal-/Langtext-/Graustufen-/Player-Untertitel, Bounds/Framing und vollständige didaktische Sichtung. Insbesondere sichtbare Bewegungsübergänge und Formelhaltezeit in der gesamten Animatic beurteilen. Keine Freigabe aus bloßer Datei- oder Workflowexistenz.

## Vorbereitung D – nur redaktionell

`sprecher.animatic.de.json`: 14 vorbereitete Charon-Passagen aus dem freigegebenen Sprechertext, ausschließlich S01–03/S05–09. `sync.animatic.de.json`: 51 eindeutige Textphrasen als redaktionelle Anker, ohne Wortzeitmarken. Sprechertext unverändert bis auf Whitespace, Regiepausen getrennt. Bestehende S04-Sprecher-/Sync-Dateien bleiben unverändert und werden später aus den tatsächlich vorhandenen Aufnahmen wiederverwendet (2 WAVs 22.56/48.18 s, 2273 Frames, 158 Wortzeiten, tatsächliche SHA256 vor Übernahme prüfen). Keine neue S04-Anfrage. Kostenplan: maximal 14 initiale neue Passagenanfragen, keine Retries ohne gesonderte Freigabe; tatsächliche Preise/Tokenbudget vor D ermitteln und genehmigen. Keine Anfrage jetzt. Nach realem Alignment Filmzeit neu planen, nie die Modellzeit oder Audio beschleunigen.

Gate C bleibt bis unabhängiger Prüfung und vollständiger menschlicher Abnahme offen. D/E separat. Kein Merge/Close/Publishing.

## C34-Nacharbeit (09.12.2026) – Re-Review erforderlich

Review: https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6255625167, geprüfter Ausgangshead `4b5371910b475a68e30f9500ccedf2581005078b`. Keine Freigabe. Unveränderte 22050 Frames, Modell und S04 unverändert. C34-1: eigenes MCU-SVG mit Block-/Pfadzone bis y=435, Legende ab y=455; Reglertimer oben; keine sich kreuzenden Signalpfade; DOM-BBox-Guards für Block- und Legendentext sowie Kantenlabels. C34-2: M4-Abschlussansicht ohne Live-Cursor, statische Legende, 0–20 s / 0–3 s eindeutig getrennt, letzte Außen-/nächste Innenticks und Peak aus vorhandenen Samples. Tradeoff-Balken mit getrennten Skalen; keine allgemeine Optimalität. Negativer Fehler als explizite Vergrößerung derselben kausalen Historie. C34-3: größere Einzelansichten, vektorieller Phase-Overlay mit zwei Modell-Winkelreferenzen, schematische Momentrichtungen, S07 alte I-Ausgabe / Rechteck / Kandidat, Pfadhervorhebung in vier Phasen, S08 v/u/I-Rücksprungvergleich und Entladung, S09 geschlossene Rückkopplung mit schrittweiser Fokussierung. C34-4: Freeze-Kennzeichnung, beobachtete Δt-Klammer, getrennte PWM-Beispiele (M1 60 %, M6 40 %), M1-Reset, analytisches P-Gleichgewicht, Timeout vor Median wie freigegebener Sprechertext. Keine neuen Sprachzeitmarken, kein TTS.

Redaktionelle Reveals (lokaler Beatframe, 30 fps): S06 Band ab 90, Zoom-Maxima ab 180; S07 Tickzustand ΔI ab 180, Kandidat im folgenden 12-s-Beat; MCU Fokus ab 0/150/300/450; S08 AW-Grenzfallwechsel ab 150; S09 Zusammenfassung Fokus ab 0/90/180/270. Modellcursor bleibt in diesen Beats eingefroren. S03 Timeout/Median tauschen nur ihre gleich langen Beats, keine Änderung der folgenden Frames. Neue gezielte CI-Proben ergänzen die 39 bisherigen Proben, einschließlich HD/FHD normal/lang, Anfang/Ende und Graustufen. Tatsächlicher CI-Stand wird im PR dokumentiert, nicht aus Workflowdefinition abgeleitet.

Zwischenprüfung: Run 48250662563 / 48251012530 scheiterte zunächst an Imports (korrigiert). Run 48251432337: Typecheck/Lint/Tests erfolgreich; einzelne Probe-Bounds bei S01 predict, S02 inertia, S07 MCU Phase 1. Korrektur: S01-Fragefläche (Rig 340 statt 380, zuvor 294), S02-Rig 410 und kürzerer Formelsatz ohne kleinere Schrift; separate MCU-Legendenzeile mit breiterem Innenabstand und prägnanter Beschriftung. Die numerische Zeit und Fragepausen bleiben gleich. Erneute Renderprüfung ist erforderlich.

Für die Web-Sichtprüfung: ausgewählte tatsächlich erzeugte Farb-/Graustufen-PNGs zusätzlich als 960px breite JPEG-Vorschauen in den Artefakten und als begrenzte Log-Fragmente; keine weiteren Renderframes und keine neuen Medien im Git. PNG-Originale bleiben maßgeblich. Dieser Lesepfad ist unabhängig vom lokalen ZIP-/Bildbetrachter.

Tatsächliche Bildsichtung der komprimierten Stills (Run 48252264122) zeigte die behobene S07-Kollision in HD, FHD und Graustufen sowie zwei noch vorhandene SVG-Clippings: Leitungsgrafik S02 unten, Fußtext im M4-Detailzoom. Korrektur: eigene max-content-Zeilen und Bounds-Guard im Rig-Detailbereich, mehr Platz für S02; M4-SVG feste Höhe, Überschwingen in der Kartenbeschriftung statt als zusätzliche dritte Notizzeile, getrennte Balkenskalen ausdrücklich bezeichnet. Im Gesamtplot werden nahezu zusammenfallende Außentick-/Innentickmarker durch einen kleinen vertikalen Leader (identische Zeitkoordinate) getrennt; Detailzoom bleibt auf den wirklichen Samplepositionen. Keine Schriftverkleinerung. Finale Sichtung der korrigierten Bildstände separat.
