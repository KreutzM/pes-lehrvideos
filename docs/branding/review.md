# Abnahmeprotokoll – Dark-Mode-SVG und durchgängige Szenenüberblendungen, 16.11.2026

Referenz: `Stm32TimerPwm01Branded`, Props `out/branding-review/props.de.json`, vollständiger Export `out/timer-pwm-01-dark-logos-transitions-de.mp4`. Keine Veröffentlichung; Draft-PR.

## Tatsächlich ausgeführt

- `npm run typecheck`: erfolgreich.
- `npm run lint`: erfolgreich.
- `npm test`: 31 Tests bestanden, 0 fehlgeschlagen. Neue Prüfungen für Offset/Dauer, EU-Flaggenhöhe, unveränderte Asset-Hashes, chronologische Untertitel innerhalb der Exportdauer sowie den weißen Rand mit exakt 1/25 der Flaggenhöhe in jeder Sprachversion.
- `npm run compositions`: erfolgreich, neue und bisherige Compositions erkannt. Standardvorschau 9690 Frames; mit den tatsächlichen Audio-Props 9779 Frames.
- Vollständiger neuer H.264/AAC-Export, 1920×1080, 30 fps, 9779 Videoframes, Video 325,966667 s; Container 325,973 s (5:25,97). Die gesamte neue MP4 wurde mit FFmpeg ohne Fehler dekodiert. Medienprüfung siehe `review/ffprobe.json`. Das Renderlog meldet `Encoded 9779/9779` und den fertigen Export; der aufrufende Prozess meldete beim Abholen Exit 143. Die entstandene MP4 wurde deshalb zusätzlich bis zum letzten Frame erfolgreich dekodiert und überprüft.
- Timeline: Intro Frames 0–149; Originalfachfolge 150–8638 (8489 Frames, unverändert 282,966667 s); Förderfolie 8639–9778 (38 s). Förderaufnahme gemessen 27 s, anschließend elf Sekunden statische Nachlesezeit.
- Modelle, Cues, Charon-Aufnahmen und Props bleiben unverändert. Die bisherige Kapitelstart-Berechnung wurde ohne Verhaltensänderung nach `timeline.ts` verschoben, damit die Fachfolge und die Überblendungen dieselben Grenzen verwenden. Die neun Überblendungen liegen um die Frames 150, 750, 1769, 2628, 3718, 5090, 6226, 7448 und 8639 und überlagern jeweils ±8 Frames. Keine Zeitkoordinaten oder Modellzustände werden geändert.

Die vollständige PCM-Tonspur ist SHA-256-identisch zur vorherigen Fassung: 7.823.360 Samples, 24 kHz Mono/s16le, Hash `b4ba98e0c3b129adee279726bcbca8044ca3bc678889071f08adef200be51498`. Keine neue TTS-Generierung. Nachweis: [vollständiger Tonvergleich](review/logo-transitions-audio-hashes.json).

## Tatsächlich betrachtete Bilder

- Aktuelle DE-PNGs: Intro 0, Abspann 8670 und Ende 9778 sowie sieben Frames pro internem Übergang tatsächlich im Kontaktbogen angesehen. Mittelpunkte 750, 1769, 2628, 3718, 5090, 6226 und 7448; je Mittelpunkt die Frames −8, −4, −1, 0, +1, +4, +8. Insgesamt 52 unterschiedliche Frames. Damit sind alle sechs Kapitelwechsel und der Layoutwechsel zu den animierten PWM-Anwendungen geprüft.
- Intro 0 mit zusätzlichem hellem Hochschulnamen und Outro 8670 separat in voller Auflösung angesehen. Neues Nutzer-SVG unverändert, THM-PNG mit ursprünglichem Alphakanal, keine weißen Karten. Die dunkle graue Originalunterzeile des THM-Logos bleibt originalgetreu; der Name steht als zusätzliche gut lesbare Textinformation im Vor- und Abspann.
- Aus der fertigen aktuellen MP4 zusätzlich 0, 1761, 1765, 1769, 1773, 1777, 8670 und 9778 extrahiert und im Kontaktbogen tatsächlich angesehen. Der Kapitelwechsel ist weich, Logo-Flächen bleiben transparent und das Endbild bleibt vollständig.
- Finale EN/FR-PNGs jeweils 0 und 8670 separat in voller Auflösung betrachtet. Logo, Förderinformation und längere Sprachtexte passen ohne Überlagerung oder Beschneidung.
- Die aufeinanderfolgenden Übergangsframes zeigen stetig zunehmende/abnehmende Deckkraft; am Schnittpunkt steht jeweils ein einzelner dunkelblauer Frame. Kein weißer Vollbildwechsel. Acht Frames nach jedem Schnitt ist das Bild wieder vollständig sichtbar; die Förderfolie steht ab 8647 bis zum Schluss unverdeckt.
- Hintergrund `#081a2a`, Akzent `#5ce0bb`, helle Typografie `#f4f8fb`, gedämpfte Schrift `#b4cada`, Arial wie im Fachvideo. Projekt-SVG und THM-Logo stehen ohne Hintergrundkarten direkt auf dem dunkelblauen Hintergrund. Der Abspann bleibt dunkel; das EU-Lockup hat jetzt transparente Außenflächen und weiße Schrift. Die originale blau-gelbe Flagge bleibt links. Die große weiße Unterlage wurde entfernt; nur unmittelbar um die Flagge bleibt ein schmaler weißer Rand.
- Numerische Logoprüfung: InkluLearn 184×138 px, THM 280×93,13 px, EU-Lockup 800 px breit. Die tatsächliche Flagge ist DE 150,67 px, EN 153,05 px, FR 154,28 px hoch und damit in jeder Sprache höher als das größte andere Logo (138 px). Die transparenten Layout-Slots sind keine Logos und werden nicht in die Größenmessung einbezogen. Die neuen offiziellen RGB-NEG-PNGs sind als unveränderte Originaldateien inklusive SHA-256 dokumentiert; die positiven Originale bleiben erhalten. Der berechnete weiße Rand beträgt jeweils Flaggenhöhe/25: DE 6,03 px, EN 6,12 px, FR 6,17 px. Die vorhandene schmalere Weißkontur im Original wird durch eine weiße Unterlage direkt hinter der Flagge ergänzt, ohne das Bild zu verändern; Rasterkanten können antialiasbedingt um etwa einen Pixel differieren.
- Textgrößen: Fließtext 32–38 px, Website 30 px, Projektname 60 px, Intro-Titel 88 px. Nach der kurzen Einblendung stehen noch über 37 Sekunden für die Förderfolie zur Verfügung. Alle Projektrollen und Fördertexte bleiben erhalten. Keine neuen Sprachaufnahmen oder Änderungen an Untertiteln nötig.

Aktuelle Screenshot-Nachweise: [DE-Intro](review/intro.de.png), [DE-Förderfolie](review/outro.de.png), [EN-Förderfolie](review/outro.en.png), [FR-Förderfolie](review/outro.fr.png). Technische Daten: [ffprobe](review/ffprobe.json), bisheriger [Tonvergleich](review/audio-check.json). Weitere aktuelle Stills/Logs im ignorierten `out/branding-review/logo-transitions-*`. Die Randregel und Originalprovenienz stehen im [Asset-Register](../../public/assets/branding/README.md).

## Offene Abnahme

Keine agentenseitige tatsächliche Hörprüfung und keine vollständige Echtzeitsichtung; hier ist keine Audio-Abhörfunktion verfügbar. Aussprache von Projekt-/Einrichtungsnamen, subjektive Bild-Ton-Wirkung, Übergänge und Untertitellesegeschwindigkeit müssen menschlich geprüft werden. Automatische Wortzeiten ersetzen diese Prüfung nicht. Die frühere menschliche Charon-Abnahme betrifft die Fachaufnahmen, nicht den neuen Förderton.

EN/FR-Beschreibungen und Brandingübersetzungen benötigen sprachredaktionelle Freigabe; die Fachfolge ist weiterhin deutsch. Vor Veröffentlichung Schreibweise InkluLearn/IncluLearn, Sonderauflagen des nicht vorliegenden Zuwendungsbescheids und des separaten Projektleitfadens klären. Publikationslink, Veröffentlichungsdatum und Screenshot der Veröffentlichungsseite sind noch offen. Keine abschließende Förderkonformitäts- oder Barrierefreiheitszertifizierung behauptet.
