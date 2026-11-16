# Ausgeschriebener Partnername und neuer Förderton

Auf Nutzerwunsch ersetzt der Abspann „blista“ durch **Carl-Strehl-Schule-Marburg (blista)**. Die Bezeichnung wurde in DE/EN/FR-Branding, Beschreibungsvorlagen sowie den aktuellen Transkripten übernommen; die Rolle bleibt assoziierter Praxispartner. Auf der Folie steht der vollständige Name bewusst in einer eigenen Zeile, damit er nicht mitten im Schulnamen umbricht.

Der deutsche Förderhinweis wurde auf ausdrücklichen Auftrag einmal als zusammenhängende Passage mit `google/gemini-3.8-flash-tts`, Stimme `Charon`, neu erzeugt. Der Satz lautet: „Assoziierter Praxispartner ist die Carl-Strehl-Schule-Marburg (blista).“ Die Anweisung fordert flüssige Aussprache des Schulnamens ohne Benennung der Bindestriche oder Klammern. Gemessene Dauer: **25,52 Sekunden**; der 38-sekündige Abspann lässt danach 12,48 Sekunden Nachlesezeit.

Alle sieben Fachaufnahmen bleiben bytegleich gegenüber der unmittelbar vorherigen Fassung; siehe [Quellvergleich](review/partnername-source-check.json). Fachmodelle, erste Inhaltsaufnahme, Cues, Übergänge, Logos und Förderinformationen bleiben erhalten. Das neue Förderaudio wurde mit WhisperX erneut auf Wortebene aligniert. Die aktuellen Untertitel und Transkripte liegen separat unter `untertitel/partnername-20261116/`; ältere Fassungen werden nicht überschrieben.

```bash
# Bereits ausgeführte, ausdrücklich beauftragte TTS-Anfrage; mit gefülltem Cache keine neue Anfrage.
node --env-file=.env --experimental-strip-types src/audio/sample.ts --input docs/branding/sprecher.de.json --output out/tts-partnername-20261116/outro --generate
# Alignment und Vorbereitung lösen keine kostenpflichtige Synthese aus.
out/whisperx-venv/bin/python scripts/align-audio.py out/tts-partnername-20261116/outro/manifest.json out/tts-partnername-20261116/outro/words.json
npm run branding:prepare:retake
npx remotion render Stm32TimerPwm01Branded out/timer-pwm-01-partnername-de.mp4 --props=out/branding-review/props.de.json --codec=h264 --audio-codec=aac --is-production=false
```

Die DE-Folie wurde nach einer ersten Layoutprüfung korrigiert: fester Zeilenwechsel nach dem Rollenlabel statt automatischem Umbruch innerhalb des Namens. Finale DE/EN/FR-Folien bei Frame 8670 jeweils in voller Auflösung tatsächlich betrachtet; keine Überlagerung, abgeschnittene Schrift oder Verzerrung. Zusätzlich DE-Frames 8643, 8647 und 9778 für Einblendung und Schluss im Kontaktbogen tatsächlich angesehen. Screenshots: [DE](review/outro.de.png), [EN](review/outro.en.png), [FR](review/outro.fr.png).

Keine agentenseitige tatsächliche Hörprüfung möglich; Aussprache und Prosodie benötigen menschliche Hörabnahme. Die Formulierung übernimmt die ausdrückliche Nutzerbezeichnung. Keine Veröffentlichung oder Zusammenführung des Draft-PR.

## Export- und Prüfergebnis

- Typecheck, Lint, 32 Tests und Composition-Erkennung erfolgreich.
- Vollständiger Export `out/timer-pwm-01-partnername-de.mp4`: H.264/AAC, 1920×1080, 30 fps, 9779 Videoframes; Videodauer 325,966667 s, Containerdauer 325,973 s. [FFprobe](review/ffprobe.json).
- Das Renderlog bestätigt `Encoded 9779/9779` und den fertigen Export. Der aufrufende Prozess meldete zwischenzeitlich Exit 143; die danach fertiggestellte Datei wurde zusätzlich vollständig bis zum letzten Frame dekodiert, ohne FFmpeg-Fehler.
- Aus der fertigen MP4 die Frames 8643, 8647, 8670 und 9778 extrahiert und im Kontaktbogen tatsächlich betrachtet. Schulname bleibt vollständig lesbar, die Einblendung funktioniert und das Schlussbild ist vollständig.
- Acht zweisekündige Tonstichproben gegen ihre WAV-Quellen: jeweils 0 Samples Versatz bei 24 kHz, Korrelation 0,98844–0,99877. [Tonplatzierung](review/partnername-audio-placement.json). Keine Aussage über subjektive Aussprachequalität.
- Der Schulname wurde durch WhisperX bei 15,212–16,633 s der neuen Aufnahme zugeordnet, `(blista)` bei 16,653–18,074 s. Die neuen Untertitel verwenden diese gemessenen Wortzeiten. [Neue Aufnahme](review/partnername-new-take.json).
