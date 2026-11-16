# IncluLearn.ai – Branding-Assets (PES-Lehrvideos)

## Status

Die vier bereitgestellten Originale wurden in Commit `e257abe` importiert und SHA-256-geprüft. Dieser Branch enthält die verbindliche **Asset-Spezifikation und den geprüften Importer**. Die vier vom Projekt bereitgestellten Originalbilddateien werden **nicht** durch KI nachgezeichnet oder aus anderen Logos rekonstruiert. Ihr Binärimport erfolgt aus dem vorbereiteten Original-Asset-Paket in `public/assets/branding/` (siehe `scripts/import-branding-assets.sh`). **Solange die Dateien nicht tatsächlich im Branch liegen, ist der Asset-Import noch offen.**

## Bereitgestellte Originale

| Ziel im Repository | Ursprünglicher Dateiname / Herkunft | Pixel | Farbmodus | SHA-256 |
| --- | --- | --- | --- | --- |
| `inklulearn-ai.png` | PNG aus ursprünglichem Upload (Archiv) | 1448×1086 | RGBA | `6d52bf51605bd3502b18081a26a69246dc36bc18dd682ed8e0838b75c16c0eb1` |
| `thm-logo.png` | `THM_Logo_4c.png` | 1828×608 | RGBA | `73123af53f41c0eb3f1d2e599e6c41bf0181e8b440a90aab557b45c631aab7e1` |
| `eu-cofunded-de-horizontal.jpg` | `de_kofinanziert_von_der_europaeischen_union_pos.jpg` | 2048×429 | RGB | `75b6b83f5cf79604e847df49169c5436b68fcd37f2755ed4b5b89c53fa017bff` |
| `eu-cofunded-de-vertical.jpg` | `de_v_kofinanziert_von_der_europaeischen_union_pos.jpg` | 910×922 | CMYK | `3d6ff212f2ecbd7d94a2cf3bcc5c75c99062c04163aad3c7be6a377be43495ac` |

**Quelle:** Dateien wurden am 16.11.2026 vom Projektverantwortlichen für die Video-Produktion bereitgestellt. Keine externen Ersatzlogos verwenden. Die übertragene Datei ist mittels SHA-256 zu prüfen. Die vertikale EU-Datei ist CMYK; für Chromium/Remotion die horizontale RGB-JPG bevorzugen. Die Quelldateien bleiben unverändert; rein technische Farbprofilkonvertierungen, falls erforderlich, als separat bezeichnete Derivate anlegen, niemals über die Originale schreiben.

## Offizielle EU-Embleme für weitere Sprachen

Für den dreisprachigen Abspann (`de`, `en`, `fr`) die **offizielle kofinanzierte** Variante in der jeweiligen Sprache benutzen, ohne das deutsche Logo umzubeschriften:

- [Europäische Kommission: mehrsprachiges Logo-Downloadcenter](https://ec.europa.eu/regional_policy/information-sources/logo-download-center_en), Abschnitt **Co-funded by the European Union**.
- Englisch: [`co-funded_en.zip`](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/co-funded_en.zip).
- Französisch: [`co-funded_fr.zip`](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/co-funded_fr.zip).
- Benennung der ausgewählten unveränderten horizontalen Originale nach dem Import: `eu-cofunded-en-horizontal.<format>`, `eu-cofunded-fr-horizontal.<format>`. Das tatsächliche Format entsprechend dem Original belassen; keine imaginären Dateinamen oder Formate annehmen.

Bis zur Sichtprüfung und Auswahl des offiziellen EN-/FR-Assets gilt die Produktion dieser Fassungen als **noch unvollständig**.

## Inhalt und Kommunikationsregeln

- Offizieller Projektname für die Videoproduktion gemäß bereitgestelltem Projektlogo und Kommunikationsleitfaden: **IncluLearn.ai** (Schreibweise durch den Nutzer bestätigt).
- THM und IncluLearn.ai als die zwei Projekt-/Einrichtungslogos, EU-Emblem mit **verpflichtendem Kofinanzierungshinweis** als drittes Logo.
- Keine zusätzlichen Logos für **Institut für Technik und Informatik (ITI)**, **BliZ** oder **blista**. Diese erscheinen **namentlich**, mit unterschiedlichen Rollen: ITI/BliZ als durchführende THM-Einrichtungen, **blista** als assoziierter Praxispartner.
- Abspann: vollständig lesbare Förderinformation, EFRE und Land Hessen; Website `https://inclulearn.owli-ai.com/`.
- Vorspann optional, ca. 5 Sekunden; Abspann mit EU-Kofinanzierungskennzeichnung ca. 8–10 Sekunden (gemäß Kommunikationsleitfaden mindestens empfohlen 5–8 Sekunden, bei vielen Informationen länger falls nötig).
- **Größenregel:** EU-Emblem bei weiteren Logos mindestens so hoch oder breit wie das größte andere Logo darstellen, **bezogen auf das tatsächliche Emblem**, nicht bloß die breite JPG-Gesamtfläche.
- Amtliche Logos nicht beschneiden, umkolorieren, übermalen, verzerren, mit anderen Elementen verschmelzen oder neu generieren. Für die offizielle EU-Kennzeichnung die Farb-/Freiraum-/Kontrastvorgaben des Zuwendungsbescheids und der Förderstelle prüfen.
- Förderhinweise in Video- und Veröffentlichungsbeschreibung; keine Behauptung, ein zusätzliches THM-/BliZ-/blista-Logo sei Fördergeber-Logo.
- Barrierefreiheit: vollständiger Sprecherhinweis zur Projekt-/Förderzuordnung im Endteil, Textalternative/Transkript, zeitlich präzise Untertitel in DE/EN/FR, ausreichender Kontrast und Schriftgröße.
- Dokumentation für Förderabrechnung: finaler Export, Screenshot EU-Endfolie, Publikationslink + Screenshot, Veröffentlichungsdatum. Originaldateien und Quellen dokumentieren.
- Prüfgrundlagen: [Hessen-Wirtschaft/EFRE Öffentlichkeitsarbeit](https://wirtschaft.hessen.de/wirtschaft/efre-europaeischer-strukturfonds/foerderung-2021-2027/oeffentlichkeitsarbeit), [EU 2021–2027 Logo-Downloadcenter](https://ec.europa.eu/regional_policy/information-sources/logo-download-center_en). Der tatsächlich geltende **Zuwendungsbescheid** und spezifische EFRE-Hessen-Vorgaben haben Vorrang.

## Import der vier Originaldateien

1. Das bereitgestellte Original-Asset-Paket `inklulearn-branding-git-assets.zip` auf den Ubuntu-Server übertragen.
2. Im Repository-Root `bash scripts/import-branding-assets.sh /pfad/zum/inklulearn-branding-git-assets.zip` ausführen.
3. Alle vier Originale im neuen Branch per `git add public/assets/branding/` versionieren und committen.
4. Für englische und französische Fassungen die offiziellen Sprachvarianten aus dem EU-Downloadcenter herunterladen, Bilddateien auswählen, Prüfinformationen ergänzen und zusätzlich versionieren.

**Wichtig:** Dieser README ist die Asset-Provenienz, **kein Ersatz für die Binärdateien**.

## EN/FR-Import vom 16.11.2026

Unveränderte positive RGB-PNGs aus dem offiziellen Downloadcenter. Verwendung zur Kennzeichnung der EU-Kofinanzierung gemäß den dort verlinkten Sichtbarkeitsregeln; keine allgemeine Marken- oder Weiterverwendungslizenz behauptet.

- `en`: [offizielles ZIP](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/co-funded_en.zip), ZIP-Pfad `co-funded_EN/horizontal/RGB/PNG/EN_Co-fundedbytheEU_RGB_POS.png`, Ziel `eu-cofunded-en-horizontal.png`, SHA-256 `669c3da5060c1bea2e07e3d9c461954ac25ba7f5471a41967145a39e5d99004d`. Original-PNG, RGBA; 4119×919 Pixel. Keine Konvertierung.
- `fr`: [offizielles ZIP](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/co-funded_fr.zip), ZIP-Pfad `co-funded_FR/horizontal/RGB/PNG/FR_Co-fundedbytheEU_RGB_POS.png`, Ziel `eu-cofunded-fr-horizontal.png`, SHA-256 `b68b1ae2cfb5833c29c794f26f597f8531a43697fd3edc89bb5909019c211e52`. Original-PNG, RGBA; 4087×919 Pixel. Keine Konvertierung.


## Aktuelle Dark-Mode-Varianten (transparent, weißer Schriftzug)

Auf Nutzerwunsch ersetzen offizielle horizontale RGB-NEG-Originale die positiven Varianten im Video. Quelle: [EU-Downloadcenter](https://ec.europa.eu/regional_policy/information-sources/logo-download-center_en), Abruf 16.11.2026. Alle vorherigen Originale bleiben erhalten. Die Negativ-PNGs werden unverändert verwendet, ohne Filter, Beschnitt oder eigene Beschriftung. Blau und Gelb stammen aus den Originalen; die übrige Fläche ist transparent.

- `eu-cofunded-de-horizontal-negative.png`: 4184×919 px, RGBA; [Original-ZIP](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/co-funded_de.zip), Eintrag `co-funded_DE/horizontal/RGB/PNG/DE_Co-fundedbytheEU_RGB_NEG.png`; SHA-256 `3709384db5244b9a9749f1d23ea49424fdf318e61a3955ba229bf5d5d561c7f4`.
- `eu-cofunded-en-horizontal-negative.png`: 4119×919 px, RGBA; [Original-ZIP](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/co-funded_en.zip), Eintrag `co-funded_EN/horizontal/RGB/PNG/EN_Co-fundedbytheEU_RGB_NEG.png`; SHA-256 `aaffa0627540898b020cff68caa0f342c355f49cea238664766c936dea0451fd`.
- `eu-cofunded-fr-horizontal-negative.png`: 4086×919 px, RGBA; [Original-ZIP](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/co-funded_fr.zip), Eintrag `co-funded_FR/horizontal/RGB/PNG/FR_Co-fundedbytheEU_RGB_NEG.png`; SHA-256 `b06f47fd2c77e581e0c2e11f83dc8f9fbe8350efc1b9efa5155a5d7587361f8c`.

Die Originale enthalten bereits einen weißen Rand von etwa 24 Quellpixeln. Für die ausdrücklich geforderte Stärke von **1/25 der blauen Flaggenhöhe** (788/25 = 31,52 Quellpixel) legt `FundingLogo` eine weiße Rechteckfläche hinter das Original. Sie reicht allseitig bis zu dieser Randstärke und bleibt innerhalb der transparenten Außenränder. Das Originalbild selbst wird nicht verändert. Die Flagge bleibt links, der offizielle weiße Schriftzug rechts. Bezugsgröße sind die gemessenen blauen Flaggenkanten einschließlich Antialiasing: x≈65, y≈65, Breite≈1183, Höhe=788 Quellpixel. Subpixel-/Rasterrundung an Kanten ist unvermeidbar.

Regelgrundlage: [Europäische Kommission, Use of the EU emblem, 2021–2027](https://commission.europa.eu/system/files/2021-05/eu-emblem-rules_en.pdf), Abschnitt „Reproduction on a coloured background“. Bei 800 px Bildbreite beträgt der Rand DE 6,03 px, EN 6,12 px und FR 6,17 px. Flaggenhöhe DE 150,67 px, EN 153,05 px, FR 154,28 px; jeweils größer als die übrigen Logos (maximal 138 px).


## Bereitgestelltes Dark-Mode-Projektlogo

`inclulearn-ai_dark.svg` wurde vom Nutzer am 16.11.2026 in den Asset-Ordner kopiert und wird unverändert in Vor- und Abspann verwendet. Eigenständiges SVG mit transparentem Hintergrund, viewBox `0 0 1448 1086`; keine externen Bild-/Schriftressourcen oder Skripte. SHA-256: `bfcf3b5ac88315224d1ef936835a6f8bc619acdf4d6bca4e3e442303933f76fb`. Das zuvor bereitgestellte PNG bleibt erhalten.

Auch `thm-logo.png` besitzt bereits Transparenz und bleibt bytegleich. Die bisherigen weißen HTML-Karten entfallen. Die graue kleine Originalunterzeile wird nicht umgefärbt; der Hochschulname steht zusätzlich in gut lesbarer heller Schrift im Vorspann und im Abspann. Logogrößen und EU-Größenverhältnis bleiben unverändert.


### Aktualisierte Nutzerversion mit Hellgrau

Für den aktuellen Export wird die vom Nutzer überarbeitete SVG-Version unverändert übernommen: ehemalige weiße Flächen jetzt `#D7E1E8`, Metadatum `data-neutral="cool-gray-v5"`. Aktueller SHA-256: `22a5249e245484eced0a203dc610572ecc79f0da5d81f0b72796dc39fb50c237`. Dateiname, viewBox und Größen bleiben gleich. Der zuvor dokumentierte Hash gehört zur vorherigen Revision; sie bleibt in Git erhalten.


### Korrigierter Projektname und neue Logo-Datei

Verbindliche Schreibweise seit Nutzerkorrektur: **IncluLearn.ai**. Aktives Logo: `inclulearn-ai_dark.svg`, unverändert vom Nutzer übernommen, SHA-256 `662d30d21d7235d806276f64fef2bae5934d08fa44a6a549c8ddda0d79392d73`. Die bisherige Dark-SVG-Datei wurde durch diese neue Datei ersetzt. Die Hellgrau-Gestaltung und Transparenz bleiben erhalten.

Historische ZIP- und PNG-Dateinamen im Importer sowie der unbenutzte ursprüngliche PNG-Upload bleiben als technische Quellenkennungen erhalten; sie sind keine Vorgabe für die Schreibweise und werden im Video nicht verwendet. Sichtbare Texte, Alt-Texte, Sprechertextvorlagen, Untertitel und Transkripte verwenden die korrigierte Schreibweise. Vorhandene Audio-WAVs und ihre Alignment-Caches wurden nicht verändert und keine TTS-Anfrage ausgeführt.

### Spanisches EU-Original

Das unveränderte Negativ-PNG stammt aus dem [offiziellen spanischen ZIP](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/co-funded_es.zip), Eintrag `co-funded_ES/horizontal/RGB/PNG/ES_Co-fundedbytheEU_RGB_NEG.png`. `eu-cofunded-es-horizontal-negative.png`: 3799 × 919 px, RGBA, SHA-256 `7c7138b44954c7130a5e887261ff8e2da43f57901bf512b0f85dc7a2a0ade84c`. Das blaue Flaggenrechteck misst x=65–1247, y=65–852 (1183 × 788 px). Bei 800 px Logo-Breite ist die Flagge rund 165,94 px hoch und damit höher als das größte weitere Logo (138 px). Der weiße Rand beträgt wie bei den vorhandenen Sprachfassungen 1/25 der Flaggenhöhe.
