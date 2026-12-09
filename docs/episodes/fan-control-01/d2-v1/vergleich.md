# Vergleich, Traceability und Freigabecheck

**D2-v1 · 09.12.2026 · redaktioneller Entwurf, nicht freigegeben.** Refs #24 / Draft #34. Basis `80179e26104fe01db5309e25abcd9015f2f4af6e`; [verbindlicher Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6258694565). Nur Planung; kein TTS, keine Implementierung, keine Selbstfreigabe. Alte Dateien und Produktionsartefakte unverändert.

## Ausgangsstand und D2
| Aspekt | D1 (Review) | D2-v1 (Vorschlag) |
|---|---|---|
| Dauer | 745,333 s Video, 22360f; 1517 Wörter/151 SRT-Cues; 694,1 s WAV-Summe | 17:39 Basisplan bei 130 W/min, 1849 geschriebene Wörter außerhalb S04 inkl. Altton, plus 15–30 s Holdreserve; echte Dauer offen |
| Szenenpausen D34-2 | 7/8 null Zusatzframes, S04→05 30f | 8×75f zusätzlich, sieben Denkpausen erhalten, Lese-/Rechenhalte |
| Stimme/Lautheit D34-1 | 5,7 LU Spannweite, −3 dB pauschal, wechselnde Prosodie | S04 Referenz; S01-a/b und S09-a/b wortgleich; passagenweise Analyse, selektive Ergänzung/Retake, keine Kostenfreigabe |
| Notation D34-3 | e/P und v/u zusammengeklebt, k unklar | vier getrennte Gleichungen, Definitionen, M2-P-Rechnung, Herleitung; Boardregister |
| Synchronität D34-4 | sparse Anker und stumme Frame-Interpolation | 73 explizite Beats inklusive S04, Start-/Endphrasen, Cursor/Seite/Hold/Pause, gezielte Korrektur der im Review genannten Abweichungen |
| Lernführung | dicht, wenig Überleitungen | Leitfrage, konkrete Zwischenrechnungen, Segmentierung und Zusammenfassung, keine neuen Lernziele |
| S04 | abgenommene Referenz | wortgleich, 2273f unverändert; Anschluss/Gain nur nach Bedarf |
| Modell/Produktion | technisch erfolgreich, menschliche AV-Abnahme nicht bestanden | Modell unverändert, alte Produktionsdaten unangetastet; D bleibt offen |

## Pflichtabdeckung
| Ziel / Vertrag | Beats / Szenen |
|---|---|
| L1, M1/M6, T01/T05/T06/T07 | S02/S03/S09: PWM, PT1, Tacho, Wrap, Timeout, Median, Transfer |
| L2, M2, T02 | S01/S04/S05/S06: gleicher Lastsprung, Steuerung/P/PI, Rückmeldung und idealer Messwert |
| L3, M3/M3-H/M4, T03 | S05: drei Gains, zwei Hochgains, fünf δn-Ticks, Clip; S06: drei Ki, 20-s-Band, 3-s-Zoom, Peaks und max u |
| L4, M5, T04/T08 | S07/S08: drei Zeitbasen, old I, ZOH, MCU, AW-Rücksprung, Eventseiten und Freeze |
| M4-R, T03 | S09 absolute und normierte Verläufe, M5 als Gegenbeispiel |

Keine M7/T09-Erweiterung. Quellen: bestehende [Modellspezifikation](../modell-spezifikation.md), [Fachgrundlagen](../fachgrundlagen.md), [Lernziele](../lernziele-und-didaktik.md), [Storyboard](../storyboard.md), [Animatic](../animatic-implementation.md), [D1](../narrated-episode.md), [S04](../narrated-reference.md), [Quellenregister](../quellen-und-annahmen.md). Kein realer Pin-/Pegel-/Clock-/SKU- oder Moodle-Claim hinzugefügt, offene Hardwarefragen unverändert.

## Dokumente
[Sprechertext](sprechertext.md) · [Zeitplan](zeitplanung.md) · [Regie](satz-bildregie.md) · [Notation](notation.md) · [Audio](audio-retake.md) · [Visuals](visuelle-aenderungen.md).

## Prüf-/Freigabeschranken
- [ ] Unabhängiger Reviewer: alle L1–L4/T01–T08 und Pflichtversuche gegen Modellvertrag, tatsächlichen Text und Regietabelle prüfen; Notation/Einheiten, S04 Wortidentität, keine zukünftigen Werte, keine falschen Zeitlupenfaktoren.
- [ ] Reviewer/Projektleitung: sprachliche Dichte, S05/06 Zeitbudget und H/Q, Retake-Minimierung nach Altton-Hörprobe, Kostenplan und tatsächliche Preise prüfen; D2-v1 ggf. überarbeiten.
- [ ] Projektleitung: Text, Bildregie, Retake-Plan und konkrete Kosten/Anfragen ausdrücklich freigeben, erst dann Audio erzeugen.
- [ ] Spätere Umsetzung: exakte Ankerauflösung, Tests typecheck/lint/test/compositions und T01–T08; echte HD/FHD Proben, SRT, FFprobe, vollständige Dekodierung, Hashes/Provenienz; Vergleich S04 und Legacy, unabhängiger neuer Medienreview und menschliche durchgehende AV-Abnahme.
- [ ] D-Freigabe gesondert, E/F nicht Teil dieses Auftrags.

D2 erstellt nur Markdown auf Basis des geprüften Heads; keine lokale Arbeitskopie/Hostaudio, keine neuen Wortzeiten, keine Render-/Audio-/npm-Tests durchgeführt. Historische technische Evidenz bleibt an D1 gebunden. Keine Aussage über empirische Lernwirkung. S04 und vier weitere Altpassagen wurden maschinell auf Wortidentität abgeglichen; Roh-Audio nicht geprüft. Budget ist rechnerische Schätzung und wird nach realem Alignment revidiert. Kein Merge, Issue-Close, Publishing oder Freigabe.
