# Vorgeschlagene visuelle Änderungen

**D2-v2 · 09.12.2026 · abschließender redaktioneller Entwurf, nicht freigegeben.** #24 / Draft #34, Basis `20db3832ad2acbea1753e0f24dbdcce8922c20db`; [verbindlicher Planer-Re-Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6260109996), [Independent Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6259715139) ergänzend. D1/D2-v1 bleiben erhalten. Nur Planung, kein TTS/Code/Render/Merge/Selbstfreigabe.

| ID | Änderung | Nachweis bei späterer Umsetzung |
|---|---|---|
| V01 S01/S02 | Last erst nach Frage; vier Leitungsrollen, getrennte Signal- und Energiepfade; PWM-Rechnung und PT1-Hold in separaten Zuständen | Kausalität; getrennte PWM-Vorschau/Reset, T=1 L/R, T=1.8, 24/16 µs |
| V02 S03 | Zeitlupe ohne unzutreffende feste Faktoren; zweite steigende Flanke und Δt-Klammer vor Frage, Rechenstufen, Wrap, Timeout, Median nacheinander | Cue33 bei 147,68 s alt; T=.025/.05 R; Antwortzahl bei .05 R maskieren, Timeout-Reihenfolge .300/.325; keine falsche Stillstandsbehauptung |
| V03 S04 | Keine Änderung der Referenzkomposition; Anschlusszeit und ggf. Gain außerhalb | gleiche Frames/Props/WAVs; Regression |
| V04 S05 | Vier eigenständige Formelzeilen mit echtem Index; konkretes M2-P-Beispiel; erst intuitiver Widerspruch, dann Ausmultiplizieren/Kürzen und einzeln fokussierte Zeilen; getrennte M3/M3-H-Resets | D34-3 und Cues68/70 alt 322,01/330,67 s; keine zusammengeklebten Gleichungen |
| V05 S05 Hochgain | δn um n_eq, fünf konkrete Ticks vor z, dann n/u; Clip erst bei t=.65 | T03, gleiche Skalen, kein unendliches lineares Wachstum |
| V06 S06 | Positive Fläche → negative Fläche → Endzustand in neuer Reihenfolge; getrennte I/P-Balken; M4 Band und Zoom erst nach vollständiger Historie | alt Cue92/93 435,95/440,87 s; 3 s Ruhe T4, separate 5 s Bewegung, T11 R vor Endaussage; Bandticks, Peaks, u_max |
| V07 S07 | Drei explizite Zooms; Rechteck vor erster Erklärung; alter I=.129227 → ΔI=.007047 → Kandidat → I=.136275 am nächsten Tick, ZOH nur [2,2.05); MCU-Pfade stufenweise | alt Cue110 524,54 s; alter I für u_k; kein Zukunftsrechteck als gespeicherte Fläche |
| V08 S08 | v/u getrennt; Rücksprung T5 L/R; tatsächlicher Entclip T7.00→7.05 R, beide Kurven bis T13 R; 0–12-s-Plot, t=6.00/6.05 Detailwerte und 3 s Ruhe je Tick/Endzustand | R01, ohne AW v/u 1.025/1→.975/.975; keine neue Modellphysik |
| V09 S09 | Tacho-Lösung abschließen, zweite Fragekarte schon bei Satzbeginn, separate Antwort nach Pause; M4-R absolute/normierte Kurven mit 93/100≈186/200≈.93 und M5-Gegenbeispiel | alt Cue143 686,54 s, Frage erst 692 s; frühzeitiger Fragewechsel ohne Antwort-Leak |
| V10 alle | Explizite semantische Beats, lesbare Formelzustände, 2,5 s Szenenpause, kein globaler Stretch; drei Kapitelkarten, S05/06 je 3 s interne Segmentierung | echte Wortanker, Frameproben Beginn/Mitte/Ende, Reveals beidseitig; Bewegungsproben und durchgehende AV-Abnahme |

Nur vorhandene Geometrie, SVG und Designsystem. Keine KI-Bilder, keine Assets von außen. 1920×1080/30 fps, HD-Review 1280×720. Bestehende 173px Reserve nicht pauschal vergrößern; lokal kritische Überdeckungen mit tatsächlicher SRT beheben, keine Verkleinerung der wichtigen Visualisierung. Labels ≥30 px, Text ≥32 px, Formel ≥42 px; Kontrast/Graustufen/Bounds und echte Untertitel prüfen. Kein Code in D2. Spätere Änderungen strikt episodenlokal; keine Modellphysik/Legacy/Dependencies.

V03 ausschließlich Dokumentationskorrektur: S04 end-Cue edge=start, ab „Der linke Lüfter bleibt bei ungefähr …“ T11 R, keine neue Regie, kein Eingriff in 2273f/2 WAV/4+1 s. S07/S09 Schemaansichten ohne Live-Cursor; M6 echte Phase mit 1:100 oder langsamer und ≤15°/Frame. Keine neue Hardwarestrategie, keine neuen Assets. Fein-Reveals und Ruhezeiten siehe Regie.
