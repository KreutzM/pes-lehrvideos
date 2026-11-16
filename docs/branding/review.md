# Abnahmeprotokoll – Transparentes EU-Logo, 16.11.2026

Referenz: `Stm32TimerPwm01Branded`, Props `out/branding-review/props.de.json`, vollständiger Export `out/timer-pwm-01-branded-transparent-eu-de.mp4`. Keine Veröffentlichung; Draft-PR.

## Tatsächlich ausgeführt

- `npm run typecheck`: erfolgreich.
- `npm run lint`: erfolgreich.
- `npm test`: 30 Tests bestanden, 0 fehlgeschlagen. Neue Prüfungen für Offset/Dauer, EU-Flaggenhöhe, unveränderte Asset-Hashes chronologische Untertitel innerhalb der Exportdauer sowie den weißen Rand mit exakt 1/25 der Flaggenhöhe in jeder Sprachversion.
- `npm run compositions`: erfolgreich, neue und bisherige Compositions erkannt. Standardvorschau 9690 Frames; mit den tatsächlichen Audio-Props 9779 Frames.
- Vollständiger neuer H.264/AAC-Export, 1920×1080, 30 fps, 9779 Videoframes, Video 325,966667 s; Container 325,973 s (5:25,97). Die gesamte neue MP4 wurde mit FFmpeg ohne Fehler dekodiert. Medienprüfung siehe `review/ffprobe.json`.
- Timeline: Intro Frames 0–149; Originalfachfolge 150–8638 (8489 Frames, unverändert 282,966667 s); Förderfolie 8639–9778 (38 s). Förderaufnahme gemessen 27 s, anschließend elf Sekunden statische Nachlesezeit.
- Der bisherige Pixelgleichheitsnachweis für Original-Fachframe 5399 und branded-Frame 5549 gilt außerhalb der neuen Übergangsfenster weiterhin: Fachdatei, Modelle, Cues, Charon-Aufnahmen und Original-Props wurden nicht geändert. Die dunkle Übergangsdeckfläche überlagert ausschließlich Frames 142–158 und 8631–8647, ohne deren Zeitkoordinaten zu ändern.

Die vollständig dekodierten PCM-Tonspuren der neuen und vorherigen Dark-Mode-Fassung sind SHA-256-identisch: jeweils 7.823.360 Samples bei 24 kHz Mono/s16le, Hash `b4ba98e0c3b129adee279726bcbca8044ca3bc678889071f08adef200be51498`. Die Fachaufnahmen, der Förderton, Cues und Untertitel bleiben unverändert; keine neue TTS-Generierung. Nachweis: [vollständiger Tonvergleich](review/negative-audio-hashes.json).

## Tatsächlich betrachtete Bilder

- Aktuelle DE/EN/FR-PNGs: jeweils 8643, 8647, 8670 und 9778 im Kontaktbogen angesehen. Förderfolie 8670 in jeder Sprache zusätzlich separat in voller Auflösung betrachtet.
- Aus der fertigen neuen MP4 zusätzlich Frame 8670 und Endframe 9778 extrahiert und jeweils in voller Auflösung angesehen: weißer Schriftzug, transparenter Hintergrund und schmaler weißer Flaggenrand bleiben vollständig lesbar; keine Überlagerung oder Beschneidung.
- Die frühere Prüfung von Intro, Übergang zum Fachteil und Fachanimationen bleibt anwendbar: diese Komponenten und Zeitpunkte wurden nicht verändert. Die aktuelle Änderung betrifft ausschließlich das EU-Logo samt transparenter Fläche und berechnetem Flaggenrand.
- Die aufeinanderfolgenden Übergangsframes zeigen stetig zunehmende/abnehmende Deckkraft; am Schnittpunkt steht jeweils ein einzelner dunkelblauer Frame. Kein weißer Vollbildwechsel. Die Fachfolge wird ab Frame 158 wieder vollständig sichtbar; die Förderfolie ab 8647 und bis zum Schluss.
- Hintergrund `#081a2a`, Akzent `#5ce0bb`, helle Typografie `#f4f8fb`, gedämpfte Schrift `#b4cada`, Arial wie im Fachvideo. Zwei separate kompakte weiße Logokarten ersetzen den breiten Balken. Der Abspann bleibt dunkel; das EU-Lockup hat jetzt transparente Außenflächen und weiße Schrift. Die originale blau-gelbe Flagge bleibt links. Die große weiße Unterlage wurde entfernt; nur unmittelbar um die Flagge bleibt ein schmaler weißer Rand.
- Numerische Logoprüfung: InkluLearn 184×138 px, THM 280×93,13 px, EU-Lockup 800 px breit. Die tatsächliche Flagge ist DE 150,67 px, EN 153,05 px, FR 154,28 px hoch und damit in jeder Sprache höher als das größte andere Logo (138 px). Die weißen Karten sind keine Logos und werden nicht in die Größenmessung einbezogen. Die neuen offiziellen RGB-NEG-PNGs sind als unveränderte Originaldateien inklusive SHA-256 dokumentiert; die positiven Originale bleiben erhalten. Der berechnete weiße Rand beträgt jeweils Flaggenhöhe/25: DE 6,03 px, EN 6,12 px, FR 6,17 px. Die vorhandene schmalere Weißkontur im Original wird durch eine weiße Unterlage direkt hinter der Flagge ergänzt, ohne das Bild zu verändern; Rasterkanten können antialiasbedingt um etwa einen Pixel differieren.
- Textgrößen: Fließtext 32–38 px, Website 30 px, Projektname 60 px, Intro-Titel 88 px. Nach der kurzen Einblendung stehen noch über 37 Sekunden für die Förderfolie zur Verfügung. Alle Projektrollen und Fördertexte bleiben erhalten. Keine neuen Sprachaufnahmen oder Änderungen an Untertiteln nötig.

Aktuelle Screenshot-Nachweise: [DE-Intro](review/intro.de.png), [DE-Förderfolie](review/outro.de.png), [EN-Förderfolie](review/outro.en.png), [FR-Förderfolie](review/outro.fr.png). Technische Daten: [ffprobe](review/ffprobe.json), bisheriger [Tonvergleich](review/audio-check.json). Weitere aktuelle Stills/Logs im ignorierten `out/branding-review/negative-*`. Die Randregel und Originalprovenienz stehen im [Asset-Register](../../public/assets/branding/README.md).

## Offene Abnahme

Keine agentenseitige tatsächliche Hörprüfung und keine vollständige Echtzeitsichtung; hier ist keine Audio-Abhörfunktion verfügbar. Aussprache von Projekt-/Einrichtungsnamen, subjektive Bild-Ton-Wirkung, Übergänge und Untertitellesegeschwindigkeit müssen menschlich geprüft werden. Automatische Wortzeiten ersetzen diese Prüfung nicht. Die frühere menschliche Charon-Abnahme betrifft die Fachaufnahmen, nicht den neuen Förderton.

EN/FR-Beschreibungen und Brandingübersetzungen benötigen sprachredaktionelle Freigabe; die Fachfolge ist weiterhin deutsch. Vor Veröffentlichung Schreibweise InkluLearn/IncluLearn, Sonderauflagen des nicht vorliegenden Zuwendungsbescheids und des separaten Projektleitfadens klären. Publikationslink, Veröffentlichungsdatum und Screenshot der Veröffentlichungsseite sind noch offen. Keine abschließende Förderkonformitäts- oder Barrierefreiheitszertifizierung behauptet.
