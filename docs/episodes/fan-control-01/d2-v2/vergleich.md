# Vergleich, Traceability und fokussierte Übergabe

**D2-v2 · 09.12.2026 · abschließender redaktioneller Entwurf, nicht freigegeben.** #24 / Draft #34, Basis `20db3832ad2acbea1753e0f24dbdcce8922c20db`; [verbindlicher Planer-Re-Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6260109996), [Independent Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6259715139) ergänzend. D1/D2-v1 bleiben erhalten. Nur Planung, kein TTS/Code/Render/Merge/Selbstfreigabe.

D1: 745,333 s/22360f, 1517 Wörter. D2-v1: 2007 Wörter/73 Beats, 17:39 Basis, 17:54–18:09 mit Reserve. D2-v2: 2187 Wörter/76 Beats, 19:26 Basis, 19:41–20:01 inkl. Reserve; 14 primäre/15 maximale initiale TTS-Anfragen (nicht genehmigt). Eine Episode, kein Stoffausbau. Richtwert 18–19 min bei konservativem Tempo überschritten; zusätzliche Zeit dient den gewichteten Review-Korrekturen und der Lesezeit, nicht neuen Themen. Kein empirischer Wirksamkeits- oder Mediennachweis.

| Review | Gewichtete Entscheidung / Umsetzung |
|---|---|
| R01 | Übernommen: M5 vorhandenen 12-s-Horizont, tatsächlicher Entclip t6.00/6.05, Endwerte nicht stationär; keine Simulation neu eingeführt. |
| R02 | Übernommen: funktionaler Grundtastgrad und intuitiver Widerspruch vor Algebra; getrennte Gleichungen, Ausmultiplizieren/Kürzen und 3-s-Fokus. |
| R03 | Übernommen: konkrete fünf Ticks vor z, n_eq statt instabilem Grenzwert, Clip-Grenze; nur Voraussetzungen kontinuierlicher Stabilität, keine zusätzliche Polherleitung. |
| R04 | Kurz präzisiert: Masse, Intervallmittel/quantisierte Schätzung/gehaltenes y_k, signed Fehler; keine Hardwarevertiefung. |
| R05 | Ausschließlich S04-Regiebeschreibung korrigiert; Text/Referenz 2273f/2 WAV/4+1 s geschützt. |
| R06 | Übernommen: 3 s Ruhe + 5 s getrennte Bewegung T4→11, explizite Start-/Endphrasen, Fokuszeiten, PWM-Reset und Schemas. Nicht jedes Label erhält zusätzliche 3 s. |
| R07 | Übernommen: Antwortmaskierung ohne Modellmanipulation, Timeout vor gleichzeitiger Flanke, Phase/Zoom-Vertrag; keine ε-Shifts. |
| R08 | Kurz präzisiert: Last bleibt, gespeicherte .2, Ki-Gewichtung, Bandticks/Horizont; keine kontinuierlich exakte Einschwingzeit. |
| R09 | Kurz präzisiert: konkreter Integratorschritt, ZOH nur ein Intervall, kohärenter Snapshot; keine zusätzliche Hardware-/Invalid-Strategie. |
| R10 | Eine Episode mit drei Hauptkapiteln, zwei internen Segmenten je S05/S06; neu berechnetes Budget, keine harte Laufzeit oder Teilung. |
| R11 | Konkrete Normierung .93, AW-Abbau kann Entclip erlauben, drei Uhren; keine weiteren Modelle. |
| R12 | Zusammenhängende Takes; Intro bleibt, S04 geschützt, S01/S09 konditional; konkrete Alternativbudgets, kein Preis ohne Verifikation, keine Optimierung allein auf POST-Zahl oder Stückelung. |

## Pflichtabdeckung (unverändert)

| Ziel / Vertrag | Beats / Szenen |
|---|---|
| L1, M1/M6, T01/T05/T06/T07 | S02/S03/S09: PWM, PT1, Tacho, Wrap, Timeout, Median, Transfer |
| L2, M2, T02 | S01/S04/S05/S06: gleicher Lastsprung, Steuerung/P/PI, Rückmeldung und idealer Messwert |
| L3, M3/M3-H/M4, T03 | S05: drei Gains, zwei Hochgains, fünf δn-Ticks, Clip; S06: drei Ki, 20-s-Band, 3-s-Zoom, Peaks und max u |
| L4, M5, T04/T08 | S07/S08: drei Zeitbasen, old I, ZOH, MCU, AW-Rücksprung, Eventseiten und Freeze |
| M4-R, T03 | S09 absolute und normierte Verläufe, M5 als Gegenbeispiel |

Keine M7/T09-Erweiterung. Quellen: bestehende [Modellspezifikation](../modell-spezifikation.md), [Fachgrundlagen](../fachgrundlagen.md), [Lernziele](../lernziele-und-didaktik.md), [Storyboard](../storyboard.md), [Animatic](../animatic-implementation.md), [D1](../narrated-episode.md), [S04](../narrated-reference.md), [Quellenregister](../quellen-und-annahmen.md). Kein realer Pin-/Pegel-/Clock-/SKU- oder Moodle-Claim hinzugefügt, offene Hardwarefragen unverändert.

## Dokumente
[Sprechertext](sprechertext.md) · [Zeitplan](zeitplanung.md) · [Regie](satz-bildregie.md) · [Notation](notation.md) · [Audio](audio-retake.md) · [Visuals](visuelle-aenderungen.md). D2-v1 im [Nachbarverzeichnis](../d2-v1/vergleich.md) erhalten.

## Fokussierter nächster Review

- [ ] Prüfe gezielt R01–R03/R05–R07 und ausgewählte Präzisierungen R04/R08/R09/R11: M5 Entclip, P-Intuition/Algebra, fünf Ticks/z, S04-Cue, negative Fläche, Anker/Holds, Messwert/Snapshot/ZOH/Normierung. Keine erneute Grundkonzeption ohne neuen konkreten fachlichen Blocker.
- [ ] Kapitel-/Zeitbudget und zusammenhängende Audio-Passagen inkl. Wort-/Zeichenbudget, Alternativpfade und unveränderte S04-Daten prüfen. Projektleitung genehmigt Text und konkreten Audioauftrag nach Hörprüfung und Tarifprüfung ausdrücklich; erst dann TTS.
- [ ] Spätere Produktionsabnahme getrennt: echte Anker, Tests typecheck/lint/test/compositions und T01–T08, HD/FHD Frameproben, SRT, ffprobe, vollständiges Decode, Hashes/Provenienz, S04/Legacy-Regression, unabhängige Medienprüfung und menschliche vollständige AV-Abnahme. D bleibt offen; E/F nicht beauftragt.

Nur Dokumentation. Kein Hostaudio, keine neuen Wortzeiten, keine Render-/Audio-/npm-Tests durchgeführt. Historische technische Evidenz bleibt an D1 gebunden. Keine neue Kostenfreigabe, kein Merge oder Publishing.
