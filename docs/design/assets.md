# Asset- und Rechteprotokoll · #20
Status: Entwurf. Keine neuen Bild-/GLB-/Font-/Audio-Dateien, kein KI-Aufruf, keine externe Binärübernahme. Keine vorhandenen PES-Logos geändert oder für diese Folge freigegeben. Keine Veröffentlichung.

## Register der in der Preview verwendeten visuellen Elemente
| ID | Herkunft / Urheber | Lizenz / Freigabe | Datei / Hash | Modifikation / fachliche Grenze |
| --- | --- | --- | --- | --- |
| SCI-2D-FAN-01 | Neu im PES-Builder-PR, prozedurales SVG FanSymbol | Repository-interner Entwurf, keine zusätzliche Fremdlizenz; Fach-/Sicht-/Publikationsfreigabe offen | src/episodes/design-preview/DesignPreview.tsx; kein eigenständiger Asset-Byte-Stream; Quellcommit im PR | Generisches Symbol mit 4 stilisierten Blättern, kein CAD, keine tatsächliche Geometrie/Rotation, keine Marke |
| SCI-PLOTS-01 | Neu im PES-Builder-PR, React/SVG | wie oben | src/components/scientific/SignalPlot.tsx; kein eigenständiges Asset; Quellcommit | Synthetische Zahlen aus fixture.ts; keine Messung, kein M2 |
| SCI-BLOCKS-01 | Neu im PES-Builder-PR, React/SVG | wie oben | src/components/scientific/BlockDiagram.tsx; kein eigenständiges Asset; Quellcommit | Abstrakte Signal-/Energiepfade, kein elektrischer Schaltplan |
| SCI-THUMB-01 | Neues Layoutkonzept, aus Owli-Stilprinzipien abgeleitet | keine Marken-/Förderfreigabe | src/design/branding.ts und thumbnail.md; kein generiertes Thumbnail-Asset | Keine Foto-/Logoübernahme; noch nicht gerendert |

Für prozedurale Elemente gibt es keinen separaten SHA-256-Dateihash eines Medienassets. Quellstand über Git-Head und Blob-SHA nachvollziehbar; bei Export Render-Provenienz und SHA-256 der tatsächlichen Datei ergänzen. Keine vorgetäuschten Hashwerte. Repository-Lizenz nicht als öffentliche Freigabe interpretieren.

## Vertrag für neue Dateien (vor Einsatz)
Jeder Eintrag: assetId, lokaler Pfad, Typ, Quelle/URL + Abruf-/Versionsstand, Urheber/Rechteinhaber, Lizenztext bzw. schriftliche Genehmigung/Beleg, erlaubte Nutzungen/Weitergabe, Änderungen, sha256 (64 Hexzeichen über Originalbytes und ggf. bearbeitete Datei), fachliche Grenzen, technische Prüfung, Rechteprüfung, Freigabe durch Projektleitung (Datum/Referenz), Status (draft/approved/rejected), bei KI zusätzlich Modell/Version, Prompt/Negativprompt, Parameter, Datum und Hinweis Illustration. GLB: Einheit/Koordinaten/Pivot, Geometrie-/Maßquelle, Dreiecke und Materialien dokumentieren; keine versteckte Fremdtextur. Nur lokal geprüfte, freigegebene Assets, kein Remote-Fetch im Render. sha256sum <datei> auf dem freigegebenen Byte-Stand; Hash nach Änderung neu protokollieren.
- KI-Medien nur als ausdrücklich beschriftete Illustration/Motivation oder Hintergrund, niemals als Messdaten, Pinbelegung, Schaltplan oder identifizierte Hardware. Keine generierten Fachbilder in #20. Promptideen existieren im Fachvertrag, nicht ausgeführt.
- Eigene Fotos/CAD/programmatische Grafiken als technische Belege bevorzugen; reale Hardware-Freigabestopps aus AGENTS und Fachvertrag bleiben bestehen.
- Kleine freigegebene lokale Assets ggf. public/assets/scientific/. Große GLBs/Fotos: vor Commit Größe, Lizenz, LFS-Verfügbarkeit/Quoten und Abruf im CI/Render prüfen; Entscheidung mit Projektleitung. Kein LFS-Setup in #20, da kein Binärasset. Render/temporäre Medien bleiben unversioniert.
- Bestehende PES-Assets unverändert. Owli ist Gestaltungsreferenz, keine Assetquelle ohne gesonderte Rechteprüfung. Systemfonts ohne Redistribution; Zielhost-Fallback und Glyphen prüfen.
