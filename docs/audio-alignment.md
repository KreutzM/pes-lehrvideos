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

Für englische Aufnahmen kann als viertes Argument `en` angegeben werden. Der Adapter verwendet dann das Torchaudio-Modell `WAV2VEC2_ASR_BASE_960H`; ohne Argument bleibt `de` mit `VOXPOPULI_ASR_BASE_10K_DE` der Standard. Für Französisch ist `fr` mit `VOXPOPULI_ASR_BASE_10K_FR` vorgesehen. Sprache und Modell sind Teil des Cache-Schlüssels. Eine eigene Episoden-ID verhindert, dass englische Ergebnisse deutsche Ausgabedateien überschreiben.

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

## Französische Produktion vorbereiten

Der französische Sprechertext liegt in `docs/episodes/timer-pwm-01/sprecher.fr.json`, der Fördertext in `docs/branding/sprecher.fr.json`. Nach gesonderter Hörprüfung der Charon-Probe können die jeweils zusammenhängenden Passagen mit `npm run tts:sample -- --input DATEI --output ORDNER --language fr --generate` aufgenommen werden. Die Sprachangabe trennt den Cache und wird im Manifest festgehalten; der OpenRouter-Adapter erhält die französischen Sprechhinweise aus der Datei. Die Option `--generate` löst kostenpflichtige Anfragen aus.

Anschließend die Fachpassagen mit `npm run tts:align -- out/tts-fr/manifest.json timer-pwm-01-fr docs/episodes/timer-pwm-01/sync.fr.json fr` alignieren. Der Cue-Plan ist ein Entwurf: Suchphrasen und Wortzeiten müssen nach tatsächlicher Aussprache geprüft werden. Für den Fördertext ist ein separates französisches Alignment erforderlich. Der ältere `prepare-branding`-Adapter erzeugt französische Übersetzungen des **deutschen** Fördertons und darf nicht für französische Produktionsuntertitel verwendet werden. Vollständige FR-Untertitel und Props sind erst nach Alignment der beiden französischen Aufnahmen zu erzeugen und zu prüfen.

Nach der französischen Förderaufnahme kann deren Wortalignment ohne Cue-Plan erzeugt und zusammen mit der Fachfolge vorbereitet werden:

```bash
out/whisperx-venv/bin/python scripts/align-audio.py out/tts-fr-branding/manifest.json out/tts-fr-branding/words.json fr
node --experimental-strip-types src/audio/prepare-french.ts out/tts-aligned/timer-pwm-01-fr.json out/tts-aligned/timer-pwm-01-fr-words.json out/tts-fr-branding/manifest.json out/tts-fr-branding/words.json out/fr-production
```

Der Schritt schreibt `props.fr.json` und vollständige Untertitel in JSON, SRT und VTT. Er kontrolliert Sprache, Aufnahme-Hashes und Sprechertexte und lehnt fehlende Wortzeiten und geschnittene Passagen ab. Diese vorläufigen Props zeigen auf vorbereitete Dateien unter `public/tts-generated/`; für einen frischen Checkout müssen die geprüften WAVs und angepassten Props wie bei EN versioniert werden. Alignment, Aussprache, Lesegeschwindigkeit und alle resultierenden Untertitel sind anhand des echten Tons zu prüfen.

Pour la **première écoute Charon**, `fixtures/tts-french-sample.json` réunit termes PWM, nombres, registres et noms des partenaires en une seule prise d'essai ; ce n'est pas une prise de production. La commande suivante génère une seule requête payante et n'est à lancer qu'une fois le secret disponible :

```bash
TTS_VOICE=Charon npm run tts:sample -- --input fixtures/tts-french-sample.json --output out/tts-fr-sample --language fr --generate
```

Écouter la prise avant de sélectionner la voix et de lancer les huit passages de production. Vérifier notamment PWM, PSC, ARR, CCR2, TIM1, PE11, IncluLearn.ai, THM, ITI, BliZ et Carl-Strehl-Schule-Marburg (blista). Un contrôle humain francophone reste nécessaire.
