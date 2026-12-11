# EN-A · Prüfung der englischen Lüfterfolge

Implementierungsstand `0df2482a478b0d8414035e681976c28a3bbde310` auf der Epic-Basis `d06e5b967e8f03fe0050c752b712e06942bc9ede`. Der nachfolgende Commit hält diese Prüfergebnisse fest. Alle Medien und Logs liegen lokal im Epic-Worktree.

## Ausgeführte Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| `npm run typecheck`, `npm run lint`, `npm run compositions` | Erfolgreich. EN-Review, gesperrter EN-Master und drei EN-Branding-Compositions erkannt. |
| `npm test` | 153 von 153 bestanden, davon vier neue EN-Vertragstests. |
| `python3 -B tests/publishing_media_test.py` und `python3 -B tests/publishing_editorial_test.py` | Vier bestanden, kein Skip. Der vorhandene korrigierte DE-Hostfixture wurde geprüft. |
| Lokaler Test des neuen CI-Smokes | 15 HD-Frames um den S04-Lastsprung mit `swangle:2` gerendert und vollständig dekodiert. |
| EN-Full-HD-Bildmatrix | 756 von 756 PNGs gerendert. Alle 76 Hauptbeats, Fein- und Zusatzanker, Haltezeiten und Szenen-/Kapitelwechsel. |
| EN-HD-Bildmatrix | 188 von 188 PNGs gerendert. Hauptzustände, ausgewählte Ankernachbarn und Formelzwischenzustände. |
| GPU | Vier parallele Render-Stills mit `angle-egl`. Geloggter Renderer `ANGLE (AMD, AMD Radeon Graphics (radeonsi renoir ACO DRM 3.57 6.8.0-155-generic), OpenGL ES 3.2)`. |
| DE-Regression | 16 synthetisch getaktete FHD-Bildpaare derselben Composition vor/nach der Änderung gerendert. 15 PNGs bytegleich. Frame 32445 hat 8 abweichende Pixel im 2 px breiten Streifen am Plotrand, maximal 13 RGB-Stufen. Beschriftung, Regelwerte und Geometrie im Bildvergleich stimmen überein. |

Die DE-Bildpaare enthalten die Frames 3664, 7982, 8954, 9054, 9404, 9654, 10054, 10454, 10954, 11226, 19646, 25442, 30499, 32445, 32957 und 35279. Sie decken S04 (acht Bilder), PWM/Trägheit, Zählerumlauf, P-Vorzeichenwechsel, Bandnachweis, kohärenten Snapshot, Sättigungsfreigabe und Transfer ab. DE-Props (`50e542d0…`), SRT (`1111059e…`), Fachmaster (`a2d1aaf9…`) und Publishing-Video (`d5c3fc56…`) haben die im Epic und in der DE-Freigabe festgehaltenen SHA-256-Werte. Die beiden Master- und Publishing-Videos wurden zur Hashprüfung gelesen. Fachmodell, öffentliche Medien, DE-Regiequellen und DE-Publishing-Texte weisen keinen Git-Diff auf.

## Sichtung und Korrekturen

In der ersten FHD-Matrix wurden die Hauptbeat-Mittelpunkte aller neun Szenen samt Titel-, Kapitel- und Quellenkarten auf Kontaktbögen betrachtet. In der finalen Matrix wurden die sprachlich geänderten und kritischen Einstellungen in Originalgröße oder Detailbögen nachgeprüft:

- S01/S02 Lastschritt, Leitungsrollen und Trägheit, PWM-Periode und τ-Hold. Die erste Runde zeigte deutsche Einzelbeschriftungen. Die Texteinträge für Diagramme, Zahlenkarten und Legenden wurden ergänzt.
- S03 Rotorphase mit zwei steigenden Flanken, 25 ms ohne Lösungswert während der Frage, Zählerumlauf beim Schritt 9115 → 9116 und Timeout-Folge. Die Einheit für Umdrehungen lautet `rev`.
- S04 die jeweils drei Frames 11751–11753, 11954–11956 und 12179–12181. Auf den Lastsprung folgt zunächst stetige Abnahme bei unverändertem Tastgrad. Zwischen Rückführung und Fehlerbild bleiben die Modellwerte gleich. Das Feedback-Label passt nach Kürzung in seinen Kasten. Im Detailbild stehen 1800 rpm Soll, rund 1631 rpm gehalten und rund 169 rpm Fehler.
- S05 die beiden Vorzeichenfolgen und Dezimalpunkte bei `z`, S06 Bandnachweis und drei resultierende Kennwerte. Die sichtbaren Bilder 27507–27509 und 27525 stammen aus dem S06-Clip. Das Bild beginnt gehalten, danach wächst die schraffierte Fehlerfläche zunächst mit weiterlaufender Modellzeit.
- S07 FHD-Frame 35131 und HD-Stichproben des MCU-Pfads. Der in der ersten englischen Fassung überbreite EXTI-Text wurde auf „EXTI + timer“ gekürzt. In 34362 → 34363 wechselt der gehaltene alte Wert `Iₖ = 0.129227` auf das Formelboard mit `Iₖ₊₁ ≈ 0.136275` zum nächsten Tick.
- S08 Übergang 39044 → 39045 mit exakt 6.00 s → 6.05 s. Ohne Anti-Windup springt die Ausgabe von 100% auf rund 97.5%. S09 41797 → 41798 blendet die Tacholösung vollständig aus und zeigt die nächste Frage. 42029 zeigt sie weiterhin ohne Lösung.
- Vor- und Abspann und das Thumbnail wurden als echte PNGs betrachtet. Der Thumbnail-Ausschnitt wurde nach zwei Vorproben auf den freien Rotorbereich begrenzt. Alle dargestellten Logos stammen aus vorhandenen Originaldateien.

Die PNG-Matrix deckt mehr Frames ab als die manuelle Sichtung. Die automatische Renderprüfung ersetzt die Sichtung der vollständigen englischen AV-Fassung in EN-B nicht. Ein nicht blockierender Hinweis auf die veraltete Three.js-Klasse `THREE.Clock` erschien auch bei der DE-Referenz.

## Kurze MP4-Proben

| Clip unter `out/render-jobs/` | Frames | Bild | Ton |
| --- | --- | --- | --- |
| `fan-en-review-hd/en-a-s04-disturbance.mp4` | 11742–11782, 41 | 1280 × 720, 30 fps, 1.366667 s | AAC, 48 kHz, stereo, −28.2 dBFS Sample-Peak |
| `fan-en-detail-fhd/en-a-s08-release.mp4` | 39036–39075, 40 | 1920 × 1080, 30 fps, 1.333333 s | AAC, 48 kHz, stereo, −24.7 dBFS Sample-Peak |
| `fan-en-detail-fhd/en-a-s06-motion.mp4` | 27504–27535, 32 | 1920 × 1080, 30 fps, 1.066667 s | AAC, 48 kHz, stereo, absichtliche Stille während des Holds |

Alle drei bestehen die Wrapper-Prüfungen inkl. separater SRT, WAV-Hashes, PCM, Sampledauer, Stille und Wortfenster vor dem Export. FFprobe zeigt H.264/AAC, FFmpeg dekodiert alle Clips fehlerfrei. Die Provenienz-Sidecars nennen den Implementierungscommit und die jeweiligen lokalen Medienhashes. Im S06-Ausschnitt liegt der Sample-Peak der digitalen Stille bei −91.0 dBFS; die aktiven Takes wurden quellseitig auf Nichtstummheit geprüft.

## Lokale Reproduktion und Nachweise

```sh
node scripts/audio/fan-en-fixture.ts
node scripts/review/fan-en-stills.mjs en-verified
node scripts/review/fan-en-stills.mjs en-verified hd primary
npm run render:episode -- --composition FanControlEpisode01D2EnReview \
  --profile fan-en-review-hd --props out/en-a/synthetic/props.json \
  --srt out/en-a/synthetic/episode.en.srt --frames 11742-11782 \
  --gl angle-egl --concurrency 4 --out out/render-jobs/fan-en-review-hd/check-s04.mp4
```

- `out/en-a/synthetic/frames.json` enthält die nach Frame und Beat beschriftete Prüfliste. Die 45.787 Frames messen ausschließlich die synthetische Aufstellung.
- `out/en-a/stills-en-verified/` und `out/en-a/stills-en-verified-hd/` enthalten PNGs und `evidence.json` mit Browserbefund. `out/en-a/sheets/` enthält die gesichteten Kontaktbögen und Übergänge.
- `out/en-a/baseline/`, `out/en-a/stills-de-before/` und `out/en-a/stills-de-after-final/` enthalten die aus der Basis gebündelte DE-Referenz und den Vergleich.
- `out/en-a/intro.en.png`, `out/en-a/outro.en.png` und `out/en-a/thumbnail-verified.en.png` sind Branding-Proben. Das Thumbnaileingabebild stammt aus S02, Frame 2636 (Crop 500 × 500 bei x=268, y=185, aufgefüllt auf 566 × 640). Projektlogo, THM-Logo und EN-EU-Emblem stimmen mit den dokumentierten Hashes der Originale überein.
- `out/en-a/clips/` enthält Renderlogs und die S06-Einzelbilder. `out/en-a/funding-asr.txt` hält die lokale Transkriptionsstichprobe zur Förder-WAV fest.

Die unabhängige fachlich-sprachliche EN-A-Prüfung soll die Übersetzungen, Notation, Prognosemaskierung und Sicherungen auf dem Draft-PR-Head nachvollziehen. Freigabe und Budget für echte Aufnahmen folgen separat. Die menschliche Aussprache-, Förder- und AV-Abnahme sowie die produktive englische SRT- und Master-Provenienz gehören zu EN-B/EN-C.
