# Automatische Synchronisierung mit WhisperX

Sprecherpassagen bleiben zusammenhängende Aufnahmen. Bildaktionen werden über eindeutige Textanker auf die tatsächlich gesprochenen Wörter gelegt. Keine TTS-Anfrage wird durch Alignment ausgelöst.

## Installation (lokal, ohne Administratorrechte)

```bash
python3 -m venv out/whisperx-venv
out/whisperx-venv/bin/python -m pip install --cache-dir out/whisperx-cache/pip --extra-index-url https://download.pytorch.org/whl/cpu -r scripts/requirements-alignment.txt
```

WhisperX, CPU-PyTorch, Sprachmodelle und Caches liegen im ignorierten `out/`. FFmpeg muss vorhanden sein. Die deutschen Sprachdaten werden beim ersten Lauf heruntergeladen. Ein abweichender Python-Pfad lässt sich mit `WHISPERX_PYTHON` setzen. Abhängigkeiten und Modelle benötigen mehrere GB Speicher. Der verwendete Adapter lädt das deutsche Torchaudio-Modell `VOXPOPULI_ASR_BASE_10K_DE`; für bekanntes Transkript ist keine zusätzliche Whisper-Transkription erforderlich.

## Ein Befehl bis zu renderbaren Props

```bash
npm run tts:align -- out/tts-timer-pwm-01/manifest.json timer-pwm-01 docs/episodes/timer-pwm-01/sync.json
```

Der Befehl validiert WAV-Hashes und Metadaten, aligniert jede Passage, ordnet Textanker zu und schreibt:

- `out/tts-aligned/timer-pwm-01.json`: Remotion-Props mit absoluten Cue-Frames und Audioabschnitten.
- `out/tts-aligned/timer-pwm-01-words.json`: Wortzeitstempel, Scores und erkannte Stille.
- `out/tts-aligned/timer-pwm-01-report.json`: Cue-Zeiten, Warnungen und eingefügte Pausenframes.

Für englische Aufnahmen kann als viertes Argument `en` angegeben werden. Der Adapter verwendet dann das Torchaudio-Modell `WAV2VEC2_ASR_BASE_960H`; ohne Argument bleibt `de` mit `VOXPOPULI_ASR_BASE_10K_DE` der Standard. Sprache und Modell sind Teil des Cache-Schlüssels. Eine eigene Episoden-ID verhindert, dass englische Ergebnisse deutsche Ausgabedateien überschreiben.

Wiederholte Aufrufe verwenden Alignment-Caches. Der Schlüssel enthält Audio-Hash, vollständigen Sprechertext, WhisperX-Version, Modellname und Adapterversion. Änderungen an Textankern erfordern kein erneutes Alignment. Änderungen einer Aufnahme invalidieren nur deren Cache. Das Originalmanifest und die Originalaufnahmen werden nicht überschrieben.

## Textanker und Denkpausen

`sync.json` enthält `cues` mit eindeutiger `id`, `passageId`, `phrase` und optional `edge: "end"` (Standard: Wortanfang). Groß-/Kleinschreibung und Satzzeichen werden normalisiert; es gibt keine unscharfe Suche und keine geschätzten Satzzeiten. Bei mehrfachen Treffern muss die Phrase erweitert werden. Bei technischen Bezeichnungen ist der tatsächlich gesprochene Text maßgeblich; eine automatische Ausspracheersetzung wird derzeit nicht geraten.

Fehlende oder mehrdeutige Anker, fehlende Wortzeiten, niedrige Scores, umgekehrte Reihenfolge und ungültige Zeitbereiche stoppen die Vorbereitung. Fenster unter sechs Frames erzeugen eine Warnung. Scores sind Diagnosewerte, keine garantierte Zeitgenauigkeit. Fehler mit sehr hohen Scores bleiben möglich.

`pauseAfterSeconds` setzt eine zusätzliche Pause nach einem Satz voraus (`edge: "end"` und Phrase mit Satzschlusszeichen). Der Schnittpunkt wird nur in einer durch FFmpeg nachgewiesenen Stille von mindestens 120 ms innerhalb des letzten Wortbereichs bzw. vor dem nächsten Wort akzeptiert. Dies berücksichtigt, dass Alignment-Wortenden Stille einschließen können. Die Aufnahme wird zur Wiedergabe in lückenlose Quellabschnitte zerlegt; nur die Timeline bekommt einen Zwischenraum. Nachfolgende Anker, Audioabschnitte, Kapitel und Gesamtdauer verschieben sich automatisch. Gegenüber der Quellaufnahme besteht die normale Frame-Rundung von höchstens etwa einem halben Frame je Schnittpunkt. Für endgültige Freigabe bleibt eine Hörprobe an Schnittstellen nötig.

Die PWM-Episode verwendet aktuell keine zusätzliche Denkpause. Die ursprüngliche Pause der zusammenhängenden Aufnahme zwischen den Transferfragen bleibt erhalten. Eine Rückmeldung bzw. Frage muss im Sprechertext schon vorhanden sein; die Pipeline erfindet keine gesprochenen Aufforderungen.

## Vorschau und Kontrolle

```bash
npx remotion studio --props=out/tts-aligned/timer-pwm-01.json
npx remotion still Stm32TimerPwm01 out/pwm-aligned-stills/compare.png --frame=5399 --props=out/tts-aligned/timer-pwm-01.json
```

Die Props müssen ausdrücklich geladen werden. Die stumme Standardvorschau bleibt verfügbar und enthält keine ermittelten Sprachanker. Ein vorhandenes MP4 aktualisiert sich nicht automatisch.

Die Animationen für Taktpfad, Prescaler, CNT/Compare, Ausgangsfreigaben und Transfer greifen auf gemessene Anker zu. Zwischen Ankern werden nur ausdrücklich vorgesehene Modellbewegungen interpoliert. Die Zeitlupe hat dadurch keinen konstanten Maßstab. Rechenmodell, Hardwareannahmen und Sprechertext wurden für diese Änderung nicht fachlich erweitert. Wortzeitstempel ersetzen keine fachliche oder audiovisuelle Endkontrolle.

Quellen: [WhisperX](https://github.com/m-bain/whisperX), lokale Adapterimplementierung in `scripts/align-audio.py`. Keine kostenpflichtige Generierung und kein vollständiger neuer MP4-Export nötig, um die Timeline vorzubereiten.
