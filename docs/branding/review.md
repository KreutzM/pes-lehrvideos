# Aktueller Stand: IncluLearn.ai und korrigiertes SVG

Verbindliche Schreibweise: **IncluLearn.ai**. Neuer Export: `out/timer-pwm-01-inclulearn-de.mp4`. Das vom Nutzer korrigierte SVG ist eingebunden, Texte und Untertitel sind orthografisch korrigiert. Keine Audios neu erzeugt. [Aktuelles Prüfprotokoll](schreibweise-inclulearn.md). Die folgenden Abschnitte dokumentieren frühere Prüfstände.

# Aktueller Stand: ausgeschriebener Partnername und neuer Förderton

Neueste Fassung: `out/timer-pwm-01-partnername-de.mp4`. Auf Nutzerwunsch steht und spricht der Abspann jetzt „Carl-Strehl-Schule-Marburg (blista)“. Die Rolle bleibt assoziierter Praxispartner. Die neue zusammenhängende Charon-Aufnahme dauert 25,52 Sekunden; die Förderfolie bleibt 38 Sekunden sichtbar. Alle sieben Fachaufnahmen und ihre Cues bleiben erhalten.

Aktuelles Protokoll: [Partnername und TTS](partnername-20261116.md). Aktuelle DE/EN/FR-Screenshots sind unter den bestehenden Screenshot-Links abgelegt. Die nachfolgende ausführliche Prüfung dokumentiert die vorherige Hellgrau-Fassung.

# Abnahmeprotokoll – Hellgraues Logo und zwei neue Sprachaufnahmen, 16.11.2026

Referenz: `Stm32TimerPwm01Branded`, Props `out/branding-review/props.de.json`, vollständiger Export `out/timer-pwm-01-hellgrau-retake-de.mp4`. Keine Veröffentlichung; Draft-PR.

## Tatsächlich ausgeführt

- `npm run typecheck`: erfolgreich.
- `npm run lint`: erfolgreich.
- `npm test`: 32 Tests bestanden, 0 fehlgeschlagen. Neue Prüfungen für Offset/Dauer, EU-Flaggenhöhe, unveränderte Asset-Hashes, chronologische Untertitel innerhalb der Exportdauer sowie den weißen Rand mit exakt 1/25 der Flaggenhöhe in jeder Sprachversion.
- `npm run compositions`: erfolgreich, neue und bisherige Compositions erkannt. Standardvorschau 9690 Frames; mit den tatsächlichen Audio-Props 9779 Frames.
- Vollständiger neuer H.264/AAC-Export, 1920×1080, 30 fps, 9779 Videoframes, Video 325,966667 s; Container 325,973 s (5:25,97). Die gesamte neue MP4 wurde mit FFmpeg ohne Fehler dekodiert. Medienprüfung siehe `review/ffprobe.json`. Das aktuelle Renderlog meldet `Encoded 9779/9779`, Prozess-Exit 0.
- Timeline: Intro Frames 0–149; Originalfachfolge 150–8638 (8489 Frames, unverändert 282,966667 s); Förderfolie 8639–9778 (38 s). Förderaufnahme gemessen 23,04 s, anschließend knapp 15 Sekunden statische Nachlesezeit.
- Fachmodelle und die sechs nicht betroffenen Charon-Aufnahmen bleiben unverändert; die erste Aufnahme und der Förderton sind neu, die ersten vier Cues neu aligniert. Die bisherige Kapitelstart-Berechnung wurde ohne Verhaltensänderung nach `timeline.ts` verschoben, damit die Fachfolge und die Überblendungen dieselben Grenzen verwenden. Die neun Überblendungen liegen um die Frames 150, 726, 1769, 2628, 3718, 5090, 6226, 7448 und 8639 und überlagern jeweils ±8 Frames. Keine Zeitkoordinaten oder Modellzustände werden geändert.

Die erste Fachaufnahme und der Förderhinweis wurden auf Nutzerwunsch neu erzeugt; deshalb ist die gesamte Tonspur gegenüber der Vorfassung absichtlich verändert. Alle sechs übrigen Quellaufnahmen sind bytegleich erhalten. [Retake-Protokoll](retake-20261116.md), [Quellhash-Prüfung](review/retake-source-check.json), [neue Takes](review/retake-new-takes.json). Die vier Anker der ersten Passage und sämtliche Untertitelzeiten wurden neu aligniert; alte Untertitel bleiben separat erhalten.

Die Platzierung aller acht Sprachpassagen wurde an je einer zweisekündigen MP4-Stichprobe gegen die WAV-Quelle geprüft: jeweils 0 Samples Versatz bei 24 kHz, Korrelation 0,98844–0,99909. Das bestätigt technische Platzierung, keine subjektive Betonungsqualität. [Tonplatzierung](review/retake-audio-placement.json).

## Tatsächlich betrachtete Bilder

- 37 aktuelle deutsche PNGs im Kontaktbogen tatsächlich angesehen: 0, 150, 369, 722, 726, 730, 734, 1234, 1299, 1765, 1769, 1773, 1777, 2624, 2628, 2632, 2636, 3714, 3718, 3722, 3726, 5086, 5090, 5094, 5098, 6222, 6226, 6230, 6234, 7444, 7448, 7452, 7456, 8639, 8647, 8670, 9778. Damit sind die neuen Anker der ersten Passage, alle internen Übergänge und die Endfolie abgedeckt.
- Intro 0 und Abspann 8670 zusätzlich in voller Auflösung angesehen. Nutzer-SVG mit hellgrauen statt weißen Flächen unverändert übernommen; Transparenz und Lesbarkeit passen. THM- und EU-Logos bleiben original und unverändert. Die Logo-/EU-Größenverhältnisse sowie der 1/25-Flaggenrand sind unverändert und getestet.
- Zusätzlich aus der fertigen aktuellen MP4 Frames 0, 369, 722, 726, 730, 734, 1234, 1299, 8670 und 9778 extrahiert und im Kontaktbogen tatsächlich angesehen. Der neue Übergangspunkt und die zeitgesteuerten Fokuswechsel entsprechen den neu gemessenen Cues; vollständiges Schlussbild.
- EN/FR: jeweils 0 und 8670 separat in voller Auflösung betrachtet; keine neuen Überlagerungen oder Beschneidungen.
- Der Übergang zu den PWM-Anwendungen liegt jetzt korrekt bei 726 statt 750. Motor-/Heizungsfokus folgen den neuen Sprachankern. Fachzustände und Signalflanken werden weiterhin aus denselben Modellen berechnet.

Aktuelle Screenshots: [DE-Intro](review/intro.de.png), [DE-Abspann](review/outro.de.png), [EN-Abspann](review/outro.en.png), [FR-Abspann](review/outro.fr.png). Weitere Stills und Logs unter `out/tts-retake-20261116-hellgrau/`.

## Offene Abnahme

Keine agentenseitige tatsächliche Hörprüfung und keine vollständige Echtzeitsichtung; hier ist keine Audio-Abhörfunktion verfügbar. Aussprache von Projekt-/Einrichtungsnamen, subjektive Bild-Ton-Wirkung, Übergänge und Untertitellesegeschwindigkeit müssen menschlich geprüft werden. Automatische Wortzeiten ersetzen diese Prüfung nicht. Die frühere menschliche Charon-Abnahme gilt weiterhin für die sechs unveränderten Fachaufnahmen; die zwei neuen Takes benötigen eine neue Hörabnahme.

EN/FR-Beschreibungen und Brandingübersetzungen benötigen sprachredaktionelle Freigabe; die Fachfolge ist weiterhin deutsch. Vor Veröffentlichung Sonderauflagen des nicht vorliegenden Zuwendungsbescheids und des separaten Projektleitfadens klären. Publikationslink, Veröffentlichungsdatum und Screenshot der Veröffentlichungsseite sind noch offen. Keine abschließende Förderkonformitäts- oder Barrierefreiheitszertifizierung behauptet.
