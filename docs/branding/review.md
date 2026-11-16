# Abnahmeprotokoll – Dark-Mode-Überarbeitung, 16.11.2026

Referenz: `Stm32TimerPwm01Branded`, Props `out/branding-review/props.de.json`, vollständiger Export `out/timer-pwm-01-branded-dark-de.mp4`. Keine Veröffentlichung; Draft-PR.

## Tatsächlich ausgeführt

- `npm run typecheck`: erfolgreich.
- `npm run lint`: erfolgreich.
- `npm test`: 29 Tests bestanden, 0 fehlgeschlagen. Neue Prüfungen für Offset/Dauer, EU-Flaggenhöhe, unveränderte Asset-Hashes und chronologische Untertitel innerhalb der Exportdauer.
- `npm run compositions`: erfolgreich, neue und bisherige Compositions erkannt. Standardvorschau 9690 Frames; mit den tatsächlichen Audio-Props 9779 Frames.
- Vollständiger neuer H.264/AAC-Export, 1920×1080, 30 fps, 9779 Videoframes, Video 325,966667 s; Container 325,973 s (5:25,97). Die gesamte neue MP4 wurde mit FFmpeg ohne Fehler dekodiert. Medienprüfung siehe `review/ffprobe.json`.
- Timeline: Intro Frames 0–149; Originalfachfolge 150–8638 (8489 Frames, unverändert 282,966667 s); Förderfolie 8639–9778 (38 s). Förderaufnahme gemessen 27 s, anschließend elf Sekunden statische Nachlesezeit.
- Acht zweisekündige PCM-Stichproben aus dem MP4 gegen die Original-WAVs: alle sieben Fachpassagen und der neue Förderhinweis. Kreuzkorrelation jeweils **0 Samples Versatz** bei 24 kHz; normierte Korrelation 0,98844–0,99906. Technischer Platzierungsnachweis, keine Hörprüfung und kein Beleg für jede semantische Wortgrenze.
- Der bisherige Pixelgleichheitsnachweis für Original-Fachframe 5399 und branded-Frame 5549 gilt außerhalb der neuen Übergangsfenster weiterhin: Fachdatei, Modelle, Cues, Charon-Aufnahmen und Original-Props wurden nicht geändert. Die dunkle Übergangsdeckfläche überlagert ausschließlich Frames 142–158 und 8631–8647, ohne deren Zeitkoordinaten zu ändern.

Die vollständig dekodierten PCM-Tonspuren der vorherigen und neuen Branding-MP4 sind **SHA-256-identisch**: jeweils 7.823.360 Samples bei 24 kHz Mono/s16le, Hash `b4ba98e0c3b129adee279726bcbca8044ca3bc678889071f08adef200be51498`. Damit sind sämtliche Sprecheraufnahmen einschließlich Förderhinweis und ihre Platzierung unverändert. Nachweis: [vollständiger Tonvergleich](review/dark-audio-hashes.json). Keine neue TTS-Generierung.

## Tatsächlich betrachtete Bilder

- Neue DE-PNGs: 0, 142, 146, 149, 150, 151, 154, 158, 8631, 8635, 8638, 8639, 8640, 8643, 8647 und 9778 als Kontaktbogen angesehen. Intro 0 und Outro 9778 zusätzlich separat in voller Auflösung betrachtet.
- EN/FR: Intro 0 im Kontaktbogen, Outro 8670 jeweils separat in voller Auflösung betrachtet. Auch die längeren französischen Texte passen in die beiden Spalten, ohne Überlagerung oder Beschneidung.
- Zusätzlich aus der **fertigen neuen MP4** extrahiert und als Kontaktbogen angesehen: 0, 146, 150, 154, 8635, 8639, 8643, 8647, 9778. Die Übergänge, die vollständige Förderfolie und das Endbild entsprechen den PNG-Stills.
- Die aufeinanderfolgenden Übergangsframes zeigen stetig zunehmende/abnehmende Deckkraft; am Schnittpunkt steht jeweils ein einzelner dunkelblauer Frame. Kein weißer Vollbildwechsel. Die Fachfolge wird ab Frame 158 wieder vollständig sichtbar; die Förderfolie ab 8647 und bis zum Schluss.
- Hintergrund `#081a2a`, Akzent `#5ce0bb`, helle Typografie `#f4f8fb`, gedämpfte Schrift `#b4cada`, Arial wie im Fachvideo. Zwei separate kompakte weiße Logokarten ersetzen den breiten Balken. Der Abspann bleibt dunkel; nur das unveränderte EU-Lockup liegt auf einer eigenen weißen Fläche.
- Numerische Logoprüfung: InkluLearn 184×138 px, THM 280×93,13 px, EU-Lockup 800 px breit. Die tatsächliche Flagge ist DE 148,05 px, EN 153,05 px, FR 154,25 px hoch und damit in jeder Sprache höher als das größte andere Logo (138 px). Die weißen Karten sind keine Logos und werden nicht in die Größenmessung einbezogen. Alle Original-Hashes bleiben identisch.
- Textgrößen: Fließtext 32–38 px, Website 30 px, Projektname 60 px, Intro-Titel 88 px. Nach der kurzen Einblendung stehen noch über 37 Sekunden für die Förderfolie zur Verfügung. Alle Projektrollen und Fördertexte bleiben erhalten. Keine neuen Sprachaufnahmen oder Änderungen an Untertiteln nötig.

Aktuelle Screenshot-Nachweise: [DE-Intro](review/intro.de.png), [DE-Förderfolie](review/outro.de.png), [EN-Förderfolie](review/outro.en.png), [FR-Förderfolie](review/outro.fr.png). Technische Daten: [ffprobe](review/ffprobe.json), bisheriger [Tonvergleich](review/audio-check.json). Weitere Stills/Logs im ignorierten `out/branding-review/dark-*`.

## Offene Abnahme

Keine agentenseitige tatsächliche Hörprüfung und keine vollständige Echtzeitsichtung; hier ist keine Audio-Abhörfunktion verfügbar. Aussprache von Projekt-/Einrichtungsnamen, subjektive Bild-Ton-Wirkung, Übergänge und Untertitellesegeschwindigkeit müssen menschlich geprüft werden. Automatische Wortzeiten ersetzen diese Prüfung nicht. Die frühere menschliche Charon-Abnahme betrifft die Fachaufnahmen, nicht den neuen Förderton.

EN/FR-Beschreibungen und Brandingübersetzungen benötigen sprachredaktionelle Freigabe; die Fachfolge ist weiterhin deutsch. Vor Veröffentlichung Schreibweise InkluLearn/IncluLearn, Sonderauflagen des nicht vorliegenden Zuwendungsbescheids und des separaten Projektleitfadens klären. Publikationslink, Veröffentlichungsdatum und Screenshot der Veröffentlichungsseite sind noch offen. Keine abschließende Förderkonformitäts- oder Barrierefreiheitszertifizierung behauptet.
