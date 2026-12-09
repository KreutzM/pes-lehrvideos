# Vorgeschlagene visuelle Änderungen

**D2-v1 · 09.12.2026 · redaktioneller Entwurf, nicht freigegeben.** Refs #24 / Draft #34. Basis `80179e26104fe01db5309e25abcd9015f2f4af6e`; [verbindlicher Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6258694565). Nur Planung; kein TTS, keine Implementierung, keine Selbstfreigabe. Alte Dateien und Produktionsartefakte unverändert.

| ID | Änderung | Nachweis bei späterer Umsetzung |
|---|---|---|
| V01 S01/S02 | Last erst nach Frage; vier Leitungsrollen, getrennte Signal- und Energiepfade; PWM-Rechnung und PT1-Hold in separaten Zuständen | Kausalität; T=1 L/R, T=1.8, 24/16 µs |
| V02 S03 | Zeitlupe ohne unzutreffende feste Faktoren; zweite steigende Flanke und Δt-Klammer vor Frage, Rechenstufen, Wrap, Timeout, Median nacheinander | Cue33 bei 147,68 s alt; T=.025/.05 R; keine Antwort vor Pause; keine falsche Stillstandsbehauptung |
| V03 S04 | Keine Änderung der Referenzkomposition; Anschlusszeit und ggf. Gain außerhalb | gleiche Frames/Props/WAVs; Regression |
| V04 S05 | Vier eigenständige Formelzeilen mit echtem Index; konkretes M2-P-Beispiel; Gleichgewichtsherleitung in einzelnen algebraischen Zuständen; getrennte M3/M3-H-Resets | D34-3 und Cues68/70 alt 322,01/330,67 s; keine zusammengeklebten Gleichungen |
| V05 S05 Hochgain | δn um jeweiliges Gleichgewicht, fünf Ticks, dann n/u; Clip erst bei t=.65 | T03, gleiche Skalen, kein unendliches lineares Wachstum |
| V06 S06 | Positive Fläche → negative Fläche → Endzustand in neuer Reihenfolge; getrennte I/P-Balken; M4 Band und Zoom erst nach vollständiger Historie | alt Cue92/93 435,95/440,87 s; T=11 R vor Endaussage; Bandticks, Peaks, u_max |
| V07 S07 | Drei explizite Zooms; Rechteck vor erster Erklärung; alter I → ΔI → Kandidat → nächster Tick; MCU-Pfade stufenweise | alt Cue110 524,54 s; alter I für u_k; kein Zukunftsrechteck als gespeicherte Fläche |
| V08 S08 | v/u getrennte Gleichungen und Skalen; Rücksprung L/R, 6-s-Freeze; spätere Entladung als ausdrücklich nicht sichtbarer Ausblick (kein neuer Horizont erforderlich) | alt Cue134 634,44 s; T=5 R/T=7 R, u ohne AW=1; AW-Grenzfälle |
| V09 S09 | Tacho-Lösung abschließen, zweite Fragekarte schon bei Satzbeginn, separate Antwort nach Pause; M4-R absolute/normierte Kurven und M5-Gegenbeispiel | alt Cue143 686,54 s, Frage erst 692 s; frühzeitiger Fragewechsel ohne Antwort-Leak |
| V10 alle | Explizite semantische Beats, lesbare Formelzustände, 2,5 s Szenenpause, kein globaler Stretch; Kapitel-/Übergangsfokus | echte Wortanker, Frameproben Beginn/Mitte/Ende, Reveals beidseitig; Bewegungsproben und durchgehende AV-Abnahme |

Nur vorhandene Geometrie, SVG und Designsystem. Keine KI-Bilder, keine Assets von außen. 1920×1080/30 fps, HD-Review 1280×720. Bestehende 173px Reserve nicht pauschal vergrößern; lokal kritische Überdeckungen mit tatsächlicher SRT beheben, keine Verkleinerung der wichtigen Visualisierung. Labels ≥30 px, Text ≥32 px, Formel ≥42 px; Kontrast/Graustufen/Bounds und echte Untertitel prüfen. Kein Code in D2. Spätere Änderungen strikt episodenlokal; keine Modellphysik/Legacy/Dependencies.
