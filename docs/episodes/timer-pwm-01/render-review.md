# Vollständiger Review-Export vom 15.11.2026

Datei: `out/timer-pwm-01-aligned-review.mp4` (ignoriertes Renderartefakt). Quelle: `Stm32TimerPwm01`, Props `out/tts-aligned/timer-pwm-01.json`.

```bash
npx remotion render Stm32TimerPwm01 out/timer-pwm-01-aligned-review.mp4 --props=out/tts-aligned/timer-pwm-01.json --codec=h264 --audio-codec=aac --is-production=false
```

## Tatsächlich geprüft

- Vollständiger Export erfolgreich; FFprobe zählt 8579 Videoframes, 1920×1080, 30 fps, H.264 und AAC. Videodauer 285,966667 s, Containerdauer 285,973 s, Dateigröße 15.856.536 Bytes.
- Typecheck, Lint, alle 23 Tests und `npm run compositions` erfolgreich. Bestehende Node-Warnung `MODULE_TYPELESS_PACKAGE_JSON` bleibt.
- 16 Frames aus der tatsächlich exportierten MP4 extrahiert und als Kontaktbogen angesehen: 0, 1618, 1619, 2478, 3568, 4940, 5398, 5399, 5466, 5467, 6076, 6558, 7298, 8270, 8380, 8578. Kapitelwechsel, Compare 3→4, Rücksprung 9→0, Ausgangsfreigaben und Schlussbild passen zum berechneten Zustand; keine sichtbaren Beschneidungen oder Überlagerungen in diesen Stichproben.
- Acht jeweils zweisekündige Wellenform-Stichproben der exportierten Tonspur gegen ihre Originalquellen verglichen: jede Passage sowie der zusätzliche Audioabschnitt nach der Denkpause. Kreuzkorrelation ermittelt jeweils 0 ms Versatz; normierte Wellenformkorrelation 0,98841–0,99823. Dies bestätigt die technische Audio-Platzierung in diesen Stichproben, nicht die semantische Genauigkeit aller Alignment-Anker.
- Diagnoseartefakte: `out/pwm-full-review/ffprobe.json`, `audio-check.json`, `frames.png`; erneuter Prüflauf über `out/pwm-full-review/check_audio.py` (lokales Testskript).

## Grenzen und offene Punkte

Keine Hörprüfung: In dieser Umgebung steht keine Funktion zum tatsächlichen Anhören zur Verfügung. Natürlichkeit der Denkpause, Aussprache der Register und subjektive Sprach-Bild-Wirkung sind deshalb weiterhin ungeprüft. Eine Sichtung aller bewegten Frames in Echtzeit wurde ebenfalls nicht durchgeführt. Kein fachlicher Neuabgleich sämtlicher Primärquellen im Rahmen dieses Exports.

Die früheren didaktischen Vorschläge bleiben offen: ARR-Vergleich auf absoluter gemeinsamer Zeitachse statt ausschließlich relativer Periodenanteile; schrittweiser Boardaufbau; kürzere Einleitung. Die Review-Fassung dient der Beurteilung der automatischen Synchronisierung. Keine weiteren Codekorrekturen ergaben sich aus den betrachteten Stichproben. Kein Commit oder Push ausgeführt.

## Menschliche Sicht-/Hörprüfung

Am 15.11.2026 meldete der Nutzer nach Anschauen und Anhören der Review-Fassung: „Es ist soweit ok. Die Stimme klingt recht natürlich. Fehler konnte ich nicht erkennen.“ Damit liegt zusätzlich zur technischen Prüfung eine positive menschliche Sicht-/Hörprobe vor. Die oben genannte fehlende Hörfunktion betrifft die agentenseitige Prüfung, nicht diese Nutzerprüfung. Eine vollständige fachliche Quellenfreigabe wird daraus nicht abgeleitet.

## Unabhängige Whisper-Gegenprüfung

Die vollständige exportierte Tonspur wurde anschließend mit faster-whisper 1.2.1 / Modell `small`, Deutsch, CPU/int8, Beam 5 und Wortzeitstempeln unabhängig transkribiert. Kein Originalsprechertext und keine Fachbegriffs-Prompts wurden vorgegeben. Wegen einer PyAV-19-/faster-whisper-Inkompatibilität (`metadata_errors`) erfolgte die Dekodierung über FFmpeg als 16-kHz-PCM; das bestehende Alignment ist davon nicht betroffen.

Das Transkript deckt alle sieben Passagen einschließlich der zweiten Frage nach der Denkpause ab. Unterschiede betreffen überwiegend Zahlenschreibweisen, Worttrennung und Fachbegriffe (`TIMPRE` wird als „Tim“, `PES` als „PS“ erkannt). Diese Abweichungen sind keine nachgewiesenen Audiofehler. ASR-Wortzeiten an Kapitelgrenzen können Wörter der Nachbarpassage zuordnen und damit scheinbare Auslassungen erzeugen. Eine automatische Korrektur des Sprechertexts oder der Audioaufnahme wurde daraus nicht abgeleitet.

Für 14 wortgleich wiedererkannte Textanker liegen unabhängige Zeitvergleiche vor. Startanker weichen zwischen ca. 80 und 740 ms ab, das erkannte Ende der ersten Frage um ca. 1,17 s; das letzte Frageende stimmt bei 284,60 s überein. Dies zeigt, dass ASR-Zeitstempel keine unabhängige Zusicherung von Framegenauigkeit sind. Insbesondere kann ein Alignment-Wortende die anschließende Stille einschließen. Die tatsächliche Pause ist zusätzlich durch Stilleanalyse und die Audio-Platzierung durch Wellenformvergleich geprüft.

Artefakte: `out/pwm-full-review/independent-transcript.json`, `transcript-comparison.json`, `transcription.log`. Keine belastbare neue Fehlerfeststellung aus dieser Gegenprüfung; menschlicher Höreindruck laut Nutzer positiv. Whisper prüft hier Sprachinhalt und grobe zeitliche Struktur, nicht zuverlässig Natürlichkeit oder Klangfarbe.

## Neue visuelle Reviewer-Fassung (15.11.2026)

Neue Datei: `out/timer-pwm-01-final-review.mp4`. Die bereits positiv geprüfte Alignment-Fassung bleibt separat erhalten. Neuer Prüfstand: Typecheck, Lint, alle 25 Tests und Composition-Erkennung erfolgreich; 30 eindeutige Textanker ohne neue TTS-Generierung. Rein qualitative Lastmodelle und ihre Annahmen sind im Storyboard dokumentiert.

21 PNG-Stills gerendert und tatsächlich angesehen: 0, 599/600, 623/624, 779/780, 959/960, 1000, 1100/1101, 1200, 1618/1619, 5398/5399, 5466/5467, 6075/6076. Die Auswahl prüft alle drei Tastgrade, LED EIN/AUS mit passendem Cursor, Motorbewegung und träge Wärmereaktion, Szenenübergänge, Compare-Flanke und den rechts fortgesetzten Periodenbeginn. Eine Überschneidung der Beschriftung „Periode 2“ mit dem Cursor wurde korrigiert. Ein vor Beginn der Anwendungserklärung möglicher Widerspruch zwischen statischer Lastkarte und laufendem Cursor wurde durch Einblenden der Lastmodelle erst am Textanker entfernt. Die korrigierten Anfangsbilder wurden erneut gerendert und angesehen.

Die vorherige menschliche Sicht-/Hörprüfung gilt für die ältere Alignment-Fassung. Für die neu geänderten visuellen Abschnitte steht die erneute menschliche Abnahme aus. Kein agentenseitiges tatsächliches Anhören oder vollständiges Echtzeit-Abspielen behauptet. PR #7 bleibt Draft und wird nicht gemergt.

Vollständiger Export erfolgreich: H.264/AAC, 1920×1080, 30 fps, 8579 Videoframes, Videodauer 285,966667 s (4:45,97), Containerdauer 285,973 s, Dateigröße 16.533.181 Bytes. Die vollständig dekodierte Mono-PCM-Tonspur (24 kHz, s16le) ist SHA-256-identisch zur bereits menschlich abgenommenen Alignment-Fassung: `59a12cdac626b4a7c29103c30d69f2fd8eaaaf775e3314c3a83ea7166e400e85`. Damit blieben Audioinhalt, Platzierung und Denkpause technisch unverändert. Die neue Bild-Ton-Wirkung muss erneut menschlich beurteilt werden. Diagnosen: `out/pwm-final-media.json`, `out/pwm-final-audio-hashes.json`; Renderlog `out/pwm-final-render.log`.

## Eindeutige mathematische Notation

Auf Nutzerhinweis wurden Mittelpunkte neben Zahlen und Registerwerten als Trennzeichen entfernt: `ARR = 19: 20 Zählschritte`, `PSC = 9; ARR = 9; CCR1 = 4`, `PSC = 9: Teiler 10`, Frequenz und Periodendauer durch Semikolon getrennt. Die Schlusskarte benennt `PSC und ARR` und `AF und Freigaben`, statt eine Addition oder Multiplikation anzudeuten. Echte Multiplikationspunkte in der Widerstandsleistungsformel bleiben erhalten. Dekorative Trennpunkte zwischen rein sprachlichen Angaben sind weiterhin zulässig.

Typecheck, Lint, 25 Tests und Compositions erfolgreich. PNG-Stills der Frames 2700, 3914, 5399, 6558, 7298 und 7800 gerendert und tatsächlich betrachtet; die Schlussfolie bei 7800 zusätzlich in voller Auflösung. Keine erkannten Textüberschneidungen oder Beschneidungen. Neue vollständige Review-Datei: `out/timer-pwm-01-notation-review.mp4`. Erneute menschliche Bild-Ton-Abnahme bleibt offen.

FFprobe bestätigt für die Notationsfassung H.264/AAC, 1920×1080, 30 fps, 8579 Videoframes und 285,973 s Containerdauer (4:45,97). Sprechertext und Audio-Timeline wurden nicht geändert.

## Aktuell: zusätzliche Denkpause entfernt

Nach Nutzerfeedback wurde die zusätzliche Drei-Sekunden-Pause vor der zweiten Transferfrage aus dem Sync-Plan entfernt. Die natürliche Pause der Aufnahme bleibt bestehen. Das erneute Alignment verwendet den Cache, erzeugt 30 Textanker und meldet 0 zusätzliche Pausenframes. Aktuelle Videolänge: 8489 Frames / 282,966667 s. Neue Datei: `out/timer-pwm-01-natural-pause-review.mp4`. Typecheck, Lint, alle 25 Tests und Composition-Erkennung erfolgreich. Sprechertexte und TTS-Dateien wurden nicht geändert.

Frames 8270, 8290, 8448 und 8488 als PNG gerendert und tatsächlich betrachtet; Schlussbild und Fortschrittsanzeige passen zur verkürzten Timeline. FFprobe bestätigt H.264/AAC, 1920×1080, 30 fps, 8489 Videoframes und 282,987 s Containerdauer. FFmpeg misst zwischen den Transferfragen 1,05969 s Stille (ab ca. 274,889 s), statt zuvor rund 4,06 s. Die Abnahme des subjektiven Übergangs bleibt dem Nutzer vorbehalten.
