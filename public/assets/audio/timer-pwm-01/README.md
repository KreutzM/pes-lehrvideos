# Produktionsaufnahmen: Timer/PWM und Förderabspann

Diese acht WAV-Dateien sind die unveränderten, tatsächlich im aktuellen Video verwendeten Aufnahmen. Sie werden auf ausdrücklichen Nutzerauftrag als Produktionsassets versioniert. Ignorierte TTS-Caches und ältere Takes bleiben separat; es wurde für diesen Commit keine Sprache neu erzeugt.

Quelle: vom Projekt beauftragte Generierung über OpenRouter, Modell `google/gemini-3.8-flash-tts`, Stimme `Charon`. Auswahl und bisherige Prüfungen stehen in `docs/branding/retake-20261116.md` und `docs/branding/partnername-20261116.md`. Die Audios gehören zur PES-Produktion; für eine externe Weiterverwendung sind die jeweiligen Projekt- und Providerbedingungen maßgeblich.

`manifest.json` enthält SHA-256 und aus den WAV-Headern gemessene Metadaten für jede Datei. Format: PCM signed 16-bit little endian, 24 kHz, Mono. Keine Zugangsdaten oder privaten Kontaktdaten enthalten.

Die versionierten Render-Props `docs/episodes/timer-pwm-01/render-props.de.json` referenzieren ausschließlich diese Dateien und behalten sämtliche bisherigen Audioabschnitte, Cues und Frames bei. Reproduktion ab frischem Checkout, nach `npm ci`, ohne TTS oder Alignment-Cache:

```bash
npm run render:branded
```

Ausgabe: `out/timer-pwm-01-inclulearn-de.mp4`. Renderartefakte und Caches bleiben unversioniert. Die Fachaufnahme `pwm-einfuehrung.wav` stammt aus dem zuletzt beauftragten Retake; die übrigen sechs Fachpassagen sind die beibehaltenen Charon-Takes. `foerderhinweis.wav` enthält den ausgeschriebenen Partnernamen. Die spätere orthografische Korrektur auf IncluLearn.ai erforderte keine neue Aufnahme.
