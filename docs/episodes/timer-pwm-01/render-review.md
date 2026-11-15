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
