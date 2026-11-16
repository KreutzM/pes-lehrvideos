# Abnahmeprotokoll – 16.11.2026

Referenz: `Stm32TimerPwm01Branded`, Props `out/branding-review/props.de.json`, vollständiger Export `out/timer-pwm-01-branded-de.mp4` (19.002.965 Bytes). Keine Veröffentlichung; Draft-PR.

## Tatsächlich ausgeführt

- `npm run typecheck`: erfolgreich.
- `npm run lint`: erfolgreich.
- `npm test`: 29 Tests bestanden, 0 fehlgeschlagen. Neue Prüfungen für Offset/Dauer, EU-Flaggenhöhe, unveränderte Asset-Hashes und chronologische Untertitel innerhalb der Exportdauer.
- `npm run compositions`: erfolgreich, neue und bisherige Compositions erkannt. Standardvorschau 9690 Frames; mit den tatsächlichen Audio-Props 9779 Frames.
- Vollständiger H.264/AAC-Export, 1920×1080, 30 fps, 9779 Videoframes, Video 325,966667 s; Container 325,973 s (5:25,97). FFmpeg dekodiert die gesamte Datei ohne Fehler. Der aufrufende Prozess meldete beim späteren Abholen Exit 143; das Renderlog bestätigt `Encoded 9779/9779` und den fertigen Export. Deshalb wurden Container und vollständige Dekodierung zusätzlich geprüft.
- Timeline: Intro Frames 0–149; Originalfachfolge 150–8638 (8489 Frames, unverändert 282,966667 s); Förderfolie 8639–9778 (38 s). Förderaufnahme gemessen 27 s, anschließend elf Sekunden statische Nachlesezeit.
- Acht zweisekündige PCM-Stichproben aus dem MP4 gegen die Original-WAVs: alle sieben Fachpassagen und der neue Förderhinweis. Kreuzkorrelation jeweils **0 Samples Versatz** bei 24 kHz; normierte Korrelation 0,98844–0,99906. Technischer Platzierungsnachweis, keine Hörprüfung und kein Beleg für jede semantische Wortgrenze.
- Original-PNG Fachframe 5399 gegen branded-PNG 5549: **pixelgleich**. Original-Fachdatei, Modelle, Cues, Charon-Aufnahmen und Original-Props wurden nicht geändert.

## Tatsächlich betrachtete Bilder

- DE: Frame 0 separat in Full-HD, 149, 150, 151, 5548, 5549, 8638, 8639, 8640 und 9778 als gerenderte PNGs im Kontaktbogen. DE-Förderfolie zusätzlich separat in Full-HD betrachtet.
- EN/FR: jeweils Intro 0 im Kontaktbogen sowie Outro 8640 separat in Full-HD betrachtet. Zeilenumbrüche, Sprachlogos, Rollen, Fördertexte und Website passen ohne Beschneidung oder Überlagerung.
- Aus der **fertigen MP4** zusätzlich Frames 149, 150, 8638, 8639 und 9778 extrahiert und angesehen: korrekte Schnittgrenzen und vollständiges Endbild.
- Compare-Übergang 5548→5549 zeigt CNT 3/HIGH→4/LOW, konsistent mit CCR1 = 4. Anfang und Ende der Fachfolge bleiben erhalten. Der statische Abspann bleibt bis zum letzten Frame vollständig sichtbar.
- EU-Flagge selbst größer als die übrigen Logo-Höhen; Details und Messwerte in [README](README.md). Originale weder verändert noch verzerrt. Weißer EU-Bereich, hohe Kontraste, Fließtext mindestens 32 px. Keine visuell notwendige Layoutkorrektur in den Stichproben; die zunächst zu großzügige numerische EN/FR-Flaggenhöhenmessung wurde vor Abschluss auf das tatsächliche blaue Rechteck korrigiert.

Screenshot-Nachweise: [DE-Intro](review/intro.de.png), [DE-Förderfolie](review/outro.de.png), [EN-Förderfolie](review/outro.en.png), [FR-Förderfolie](review/outro.fr.png). Technische Daten: [ffprobe](review/ffprobe.json), [Tonvergleich](review/audio-check.json). Weitere Stills/Logs im ignorierten `out/branding-review/`.

## Offene Abnahme

Keine agentenseitige tatsächliche Hörprüfung und keine vollständige Echtzeitsichtung; hier ist keine Audio-Abhörfunktion verfügbar. Aussprache von Projekt-/Einrichtungsnamen, subjektive Bild-Ton-Wirkung, Übergänge und Untertitellesegeschwindigkeit müssen menschlich geprüft werden. Automatische Wortzeiten ersetzen diese Prüfung nicht. Die frühere menschliche Charon-Abnahme betrifft die Fachaufnahmen, nicht den neuen Förderton.

EN/FR-Beschreibungen und Brandingübersetzungen benötigen sprachredaktionelle Freigabe; die Fachfolge ist weiterhin deutsch. Vor Veröffentlichung Schreibweise InkluLearn/IncluLearn, Sonderauflagen des nicht vorliegenden Zuwendungsbescheids und des separaten Projektleitfadens klären. Publikationslink, Veröffentlichungsdatum und Screenshot der Veröffentlichungsseite sind noch offen. Keine abschließende Förderkonformitäts- oder Barrierefreiheitszertifizierung behauptet.
