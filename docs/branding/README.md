# Wiederverwendbares PES-Branding – Issue #9

`Stm32TimerPwm01` bleibt mit den ursprünglichen Props reproduzierbar. Die aktuelle Branding-Fassung ersetzt nur die erste Aufnahme und den Förderton; alle sechs weiteren Aufnahmen und die Fachmodelle bleiben erhalten. Die vier ersten Cues wurden an die neue Aufnahme angepasst; seine bisherige Kapitelstart-Berechnung liegt jetzt unverändert als gemeinsame Funktion in `timeline.ts`. `Stm32TimerPwm01Branded` kapselt die gesamte Fachfolge in einer Sequence: fünf Sekunden Intro, vollständiger Originalinhalt, 38 Sekunden Förderfolie. `durationInFrames` bezeichnet weiterhin ausschließlich die Fachfolge; `calculateMetadata` addiert die Branding-Dauer. Die je 17 Frames langen Bildüberblendungen liegen um alle redaktionellen Schnittpunkte. In der deutschen Referenzfassung sind die Mittelpunkte 150, 726, 1769, 2628, 3718, 5090, 6226, 7448 und 8639; die Überblendung umfasst jeweils ±8 Frames. Dies schließt sechs Kapitelwechsel und den Layoutwechsel zu den PWM-Anwendungen ein; ihre dunkelblaue Deckfläche blendet über maximal acht Frames auf und wieder ab. Sie überlagert kurz die Randframes der Fachfolge, ohne deren Berechnung, Länge oder Audio zu ändern. Untertitelzeiten bleiben gültig. Signalflanken, Zählerzustände und schrittweise didaktische Hervorhebungen bleiben fachlich unverändert; überblendet werden redaktionelle Szenenwechsel, nicht einzelne Modellzustände.

Die aktuelle Partnerbezeichnung lautet auf Nutzerwunsch „Carl-Strehl-Schule-Marburg (blista)“, sichtbar und im neu erzeugten deutschen Förderton. [Änderungsprotokoll](partnername-20261116.md).

Der Abspann enthält genau drei Original-Logos; ITI/BliZ sind durchführende THM-Einrichtungen, blista ist assoziierter Praxispartner.

`locale: de | en | fr`, `introSeconds`, `outroSeconds`, optionale Titel und `narrationSrc` sind Props. `VideoIntro`, `VideoOutro` und `ProjectBranding` sind wiederverwendbar. Die Standard-Composition ist eine stumme Vorschau. Für die vollständige Fassung müssen die vorbereiteten Props geladen werden. Fremdsprachige Props lokalisieren nur das Branding; die Fachfolge bleibt deutsch. EN/FR-Prüfprops enthalten bewusst keinen deutschen Förderton.

## Lokale Reproduktion

Die aktuellen Produktionsaufnahmen sind unter `public/assets/audio/timer-pwm-01/` versioniert; die passenden Props liegen unter `docs/episodes/timer-pwm-01/render-props.de.json`. `npm run render:branded` benötigt keine TTS-Caches. Die sechs nicht betroffenen Fachpassagen nicht neu synthetisieren. Der aktuelle Retake erneuert nur `pwm-einfuehrung` und den Förderhinweis; siehe [Retake-Protokoll](retake-20261116.md). Die verwendeten Audioassets sind auf ausdrücklichen Nutzerauftrag eingecheckt. Ältere Takes, Caches und MP4-Ausgaben bleiben unversioniert.

```bash
# Vollständiger Export aus versionierten Quellen, ohne TTS-Anfragen oder Alignment-Caches.
npx remotion render Stm32TimerPwm01Branded out/timer-pwm-01-inclulearn-de.mp4 --props=docs/episodes/timer-pwm-01/render-props.de.json --codec=h264 --audio-codec=aac --is-production=false
npx remotion studio --props=docs/episodes/timer-pwm-01/render-props.de.json
```

Der Adapter kopiert den hashgeprüften Förderton nach `public/tts-generated/branding-de/`, berechnet die Länge aus WAV-Metadaten und lässt mindestens acht Sekunden Nachlesezeit. Er überschreibt keine ursprünglichen Untertitel oder Alignment-Dateien. Untertitelzeiten stammen aus WhisperX-Wortzeiten, niemals aus proportional aufgeteilten Gesamtdauern. Zusammengeschnittene Fachpassagen werden für den Untertitelexport ausdrücklich abgewiesen, bis deren Schnitte umgesetzt sind.

## Barrierefreiheit und Sprachen

- Durchgängiger dunkelblauer Hintergrund mit heller Typografie und türkisen Akzenten aus `branding.theme.ts`. Unverändertes bereitgestelltes Dark-Mode-SVG und transparentes THM-PNG direkt auf Dunkelblau, ohne weiße Logokarten; offizielles EU-Negativlogo mit transparenter Fläche, weißer Schrift und blau-gelber Flagge. Nur die Flagge erhält einen weißen Rand von 1/25 ihrer Höhe. Dezente Bildüberblendungen zum gemeinsamen Hintergrund, keine Logoanimation oder Musik. Fließtext 32–38 px, Website 30 px, Intro-Titel 88 px. Originalbilder werden proportional und vollständig dargestellt.
- Aktueller deutscher Retake: zusammenhängender Charon-Take für `pwm-einfuehrung` (52,96 s) und neuer Förderhinweis (aktuell 25,52 s). Alle übrigen sechs Charon-Aufnahmen sind bytegleich erhalten; die vier Textanker der ersten Passage sind neu aligniert.
- Aktuelle Untertitel: `untertitel/partnername-20261116/`, einschließlich gemessener `timeline.json`. Die bisherigen Dateien direkt unter `untertitel/` bleiben als frühere Fassung unverändert erhalten.
- `untertitel/partnername-20261116/timer-pwm-01.de.{json,srt,vtt}`: vollständige neue DE-Spur einschließlich Förderton mit fünf Sekunden Intro-Offset; bestehende DE-Spuren bleiben erhalten. JSON entspricht der Caption-Datenstruktur.
- `untertitel/partnername-20261116/branding.{de,en,fr}.{json,srt,vtt}`: nur Förderteil, absolute Zeiten in der deutschen Referenzfassung. EN/FR sind übersetzte Untertitel des **deutschen** Fördertons, keine fremdsprachigen Tonaufnahmen. Diese Spuren niemals als vollständige EN/FR-Episodenuntertitel deklarieren. Bei EN/FR-Synthese neu alignieren.
- Aktuelle Transkripte liegen ebenfalls unter `untertitel/partnername-20261116/`; die bisherigen Texte bleiben separat erhalten.
- Frühere Transkripte: `transkript.de.md` enthält den vollständigen deutschen Sprechertext; `transkript.en.md` und `transkript.fr.md` enthalten den Brandingteil. Die visuellen Beschreibungen ergänzen die Textalternative. Vollständige Übersetzung der Fachfolge ist ein Folgeauftrag, keine behauptete vorhandene Leistung.
- SRT/VTT extern mit tatsächlicher Sprachkennzeichnung anbieten (`srclang=de/en/fr` im Player). Keine eingebrannten Untertitel über die Logos legen. Automatische Wortzeiten, Lesegeschwindigkeit und Übersetzungen benötigen redaktionelle Abnahme; keine zertifizierte Barrierefreiheit behauptet.

## Quellen, Größen und offene Freigaben

Verbindliche Projektspezifikation: [Issue #9](https://github.com/KreutzM/pes-lehrvideos/issues/9) und [Asset-Dokumentation](../../public/assets/branding/README.md). Vollständiger separater Projekt-Kommunikationsleitfaden und Zuwendungsbescheid liegen im Repository nicht vor; Sonderauflagen müssen vor Publikation durch den Projektverantwortlichen abgeglichen werden.

Öffentliche Primärquellen, geprüft am 16.11.2026: [Hessen Öffentlichkeitsarbeit](https://wirtschaft.hessen.de/wirtschaft/efre-europaeischer-strukturfonds/foerderung-2021-2027/oeffentlichkeitsarbeit), [Hessen-Leitfaden, Stand 22.10.2025](https://wirtschaft.hessen.de/sites/wirtschaft.hessen.de/files/2024-04/leitfaden_kommunikationsmassnahmen_efre_fp_2021-27_he.pdf), S. 3–4 und Anhang, [offizielles EU-Downloadcenter](https://ec.europa.eu/regional_policy/information-sources/logo-download-center_en). Die Kennzeichnung verwendet die unveränderte offizielle transparente Negativvariante. Eine weiße Unterlage direkt hinter der Flagge ergänzt deren Rand auf exakt 1/25 der Flaggenhöhe; siehe Asset-Dokumentation.

Numerischer Nachweis (1920×1080): IncluLearn-Bild 184×138 px; THM 280×93,13 px. EU-Lockup jeweils 800 px breit; transparenter Layoutbereich 848 px inklusive 24 px Außenraum auf jeder Seite. Die transparenten Layout-Slots sind keine Logo-Abmessungen. Gemessene Flaggenhöhe in Originalpixeln: DE/EN/FR je 788/919 bei 4184, 4119 bzw. 4086 px Bildbreite. Resultierende Flaggenhöhen: DE 150,67 px, EN 153,05 px, FR 154,28 px. Jede übertrifft 138 px. Messung bezieht sich ausdrücklich auf das blaue Flaggenrechteck, nicht auf die Gesamtdatei. Alle Assets bleiben ungecroppt. Die EU-Flagge und der verbundene Finanzierungstext sind von den anderen Logos räumlich getrennt.

Die Schreibweise ist durch den Nutzer als **IncluLearn.ai** bestätigt und im bereitgestellten SVG korrigiert. Die [Projektwebsite](https://inclulearn.owli-ai.com/) bleibt unverändert. Der Partnerlink `https://owli-ai.com/partners/` war im Abruf nicht verfügbar; Rollen folgen der ausdrücklichen Projektspezifikation. Der öffentliche OpenRouter-Modellkatalog lieferte keinen Eintrag zum vorgegebenen TTS-Modell; die bestehende Konfiguration mit Charon wurde erfolgreich verwendet. Eine aktuelle Katalogbestätigung der Stimme bleibt offen.

## Fördernachweis und Veröffentlichung

Keine automatische Veröffentlichung. `beschreibung.de.md` enthält den unveränderten deutschen Pflichttext sowie blista; EN/FR-Dateien sind redaktionelle Vorlagen.

| Nachweis | Ablage / Status |
| --- | --- |
| Vollständiger MP4-Export | `out/timer-pwm-01-inclulearn-de.mp4` |
| Förder-Screenshot | `out/branding-review/outro.de.png` |
| Medien-/Synchronprüfung | `review.md`, lokale Diagnose-JSONs |
| Veröffentlichungslink | offen – erst nach Freigabe ergänzen |
| Screenshot Veröffentlichungsseite mit Förderhinweis | offen – nach Veröffentlichung archivieren |
| Veröffentlichungsdatum | offen – tatsächliches Datum dokumentieren |
| Zuwendungsbescheid / spezielle Kommunikationsfreigabe | offen – manuelle Prüfung |
| Hörabnahme Förderton und Übergänge | offen – keine agentenseitige Abhörfunktion |
