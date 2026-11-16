# Verbindliche Schreibweise: IncluLearn.ai

Der Nutzer hat den Projektnamen als **IncluLearn.ai** bestätigt und die korrigierte Datei `public/assets/branding/inclulearn-ai_dark.svg` bereitgestellt. Diese Datei wird unverändert verwendet; die bisherige Dark-SVG-Datei entfällt. SHA-256: `662d30d21d7235d806276f64fef2bae5934d08fa44a6a549c8ddda0d79392d73`.

Die Korrektur gilt für alle sichtbaren Vor-/Abspanntexte, Alt-Texte, DE/EN/FR-Sprechertextvorlagen, Untertitel, Transkripte, Beschreibungsvorlagen und Dokumentation. Historische ZIP- und PNG-Dateinamen bleiben ausschließlich als technische Quellenkennungen erhalten. Der frühere PNG-Upload wird im Video nicht verwendet. Die früher offene Frage zur Schreibweise ist durch die Nutzerkorrektur geklärt.

**Keine neue Audioerzeugung.** Es wurden weder TTS-Anfragen ausgeführt noch vorhandene WAVs oder Alignment-Caches geändert. Die vorbereiteten Audio-, Cue- und Timing-Props sind bytegleich zur vorherigen Fassung. Die Untertitel werden nur orthografisch korrigiert: 12 bestehende JSON-Spuren mit 356 Einträgen behalten sämtliche Zeitfelder und alle übrigen Nichttextfelder; [Prüfnachweis](review/brand-spelling-timing-check.json). Der Exportadapter normalisiert die Schreibweise auch beim erneuten Export aus älteren Wortzeitstempeln. Transkripte und Sprechertextvorlagen verwenden denselben korrekten Namen.

Aktuelle lokale Reproduktion ohne Synthese:

```bash
npm run branding:prepare:retake
npx remotion render Stm32TimerPwm01Branded out/timer-pwm-01-inclulearn-de.mp4 --props=docs/episodes/timer-pwm-01/render-props.de.json --codec=h264 --audio-codec=aac --is-production=false
```

Visuell tatsächlich geprüft: DE-Frames 0, 146, 150, 154, 8643, 8647, 8670, 9778 im Kontaktbogen; 0 und 8670 zusätzlich separat in voller Auflösung. EN/FR jeweils 0 und 8670 separat in voller Auflösung. Das neue SVG und die korrekte Schreibweise sind lesbar, ohne neue Beschneidungen oder Überlagerungen. Logoskalierung, EU-Förderhinweis, weißer Flaggenrand und Übergänge bleiben erhalten.

Typecheck, Lint, 32 Tests und Composition-Erkennung erfolgreich. Regressionprüfungen sichern die korrekte Namensschreibweise in den Sprachkonfigurationen und ausgelieferten Untertiteln. Kein Commitverlauf wird umgeschrieben; der Draft-PR bleibt offen und wird nicht gemergt.

## Vollständiger Export

`out/timer-pwm-01-inclulearn-de.mp4`: H.264/AAC, 1920×1080, 30 fps, 9779 Videoframes; Video 325,966667 s, Container 325,973 s. [FFprobe](review/ffprobe.json). Renderlog bestätigt `Encoded 9779/9779`; der aufrufende Prozess meldete Exit 143, die fertige Datei wurde anschließend vollständig und fehlerfrei dekodiert.

Die gesamte dekodierte PCM-Tonspur ist identisch zur unmittelbar vorherigen Partnername-Fassung: 7.823.360 Samples bei 24 kHz Mono/s16le; SHA-256 `b2366de2b894ff1b1b1068bf4cd3aa81bd0a7b56f1ab4dc1ea560f0094a4e7bf`. [Vollständiger Tonvergleich](review/brand-spelling-audio-hashes.json). Damit sind Sprecheraufnahmen und ihre Platzierung unverändert.

Aus der fertigen MP4 wurden außerdem 0, 146, 150, 154, 8643, 8647, 8670 und 9778 extrahiert und im Kontaktbogen tatsächlich angesehen: neues Logo, korrekte Schrift, weiche Übergänge und vollständiges Endbild. Eine neue Hörprüfung wurde nicht behauptet; es wurden ausschließlich die vorhandenen Audios verwendet.

Die zusätzliche Git-Whitespace-Prüfung meldet eine Leerzeichenzeile in Zeile 9 des gelieferten SVGs. Diese nichtfunktionale Stelle bleibt erhalten, damit die Nutzerdatei bytegleich und ihr dokumentierter Originalhash unverändert bleibt. Typecheck, Lint, Tests und Rendering sind davon nicht betroffen.

## Versionierte Produktionsassets für den PR

Auf ausdrücklichen Nutzerauftrag wurden zusätzlich alle acht verwendeten WAV-Aufnahmen unter `public/assets/audio/timer-pwm-01/` eingecheckt; Logos waren bereits versioniert. Das Audiomanifest dokumentiert SHA-256, PCM-Format und gemessene Dauer. `docs/episodes/timer-pwm-01/render-props.de.json` referenziert ausschließlich versionierte Produktionsassets. Inhalt und Timing entsprechen den bisherigen geprüften Props; nur die Quellpfade ändern sich.

Nach Kopie wurden alle acht Hashes und WAV-Header validiert und die vollständigen Props nach Rückabbildung der Quellpfade exakt mit der vorherigen Fassung verglichen. Typecheck, Lint, 32 Tests und Composition-Erkennung erfolgreich; mit den versionierten Props gerenderte Frames 0 und 8670 tatsächlich angesehen. `npm run render:branded` benötigt keine TTS-Caches. MP4-Dateien, temporäre Renderbilder und frühere Cache-Dateien bleiben unversioniert.
