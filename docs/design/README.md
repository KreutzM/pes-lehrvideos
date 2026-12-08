# Scientific design · PES / Owli · v0.1
Issue #20, Epic #17. Builder-Entwurf auf Basis der freigegebenen Fachkonzeption A; keine visuelle, Marken- oder Publikationsfreigabe. Die Legacy-PWM-Folge bleibt unverändert.

## Ableitung aus den Referenzen
- PES: [MASTERPLAN](../episodes/fan-control-01/MASTERPLAN.md), [Storyboard](../episodes/fan-control-01/storyboard.md), [Demonstrator](../episodes/fan-control-01/demonstrator.md), [Visualisierung](../episodes/fan-control-01/visualisierung-und-assets.md), [Modellvertrag](../episodes/fan-control-01/modell-spezifikation.md), Basis cbc0c9ed1b26b7a5f4833c131792e7dd05fa0d9b. Gate A erteilt laut #17/#21, historische Dateiköpfe sind Entwurfsstände.
- Owli: [VISUAL_STYLE](https://github.com/KreutzM/owli-ai-videocast/blob/main/docs/VISUAL_STYLE.md), [Robotik-Review](https://github.com/KreutzM/owli-ai-videocast/blob/main/episodes/industrierobotik-grundlagen/de/final-visual-review.md), [DH-Review](https://github.com/KreutzM/owli-ai-videocast/blob/main/episodes/industrierobotik-denavit-hartenberg/de/final-visual-review.md). Gelesener main-Baum e45bfcb2699576c5eb59936ff7ca6769328823df.
- Owli-Implementierung: [MathBoard](https://github.com/KreutzM/owli-ai-videocast/blob/main/video/src/math-board.tsx) (mathematische Zwischenzustände, lokaler Akzent, tabellarische Zahlen); [PathComparison](https://github.com/KreutzM/owli-ai-videocast/blob/main/video/src/path-comparison.tsx) (gemeinsamer Maßstab, Cursor, separate Größen); [ModelPanels](https://github.com/KreutzM/owli-ai-videocast/blob/main/video/src/model-panels.ts) (deterministische Panel-Geometrie); [Video](https://github.com/KreutzM/owli-ai-videocast/blob/main/video/src/video.tsx), [Thumbnail](https://github.com/KreutzM/owli-ai-videocast/blob/main/video/src/thumbnail.tsx).
- DH-Review FQ-01/03: aktuelle Werte statt vorweggenommener Zielwerte, feste Beschriftungszone; Robotik FQ-03: gemeinsamer Akzent für Formel und Geometrie, gemeinsame Szenenuhr. Beide Reviews dokumentieren reale Stills, Clips und separate SRT; diese Medien wurden im Connector nicht selbst angesehen. Übernommen werden die Prinzipien, nicht Code, GLBs, Bilder oder Markenrechte.

## Designregeln
| Element | Entscheidung |
| --- | --- |
| Leinwand | 1920×1080, 30 fps; 1280×720 proportional. Fachfläche x=77…1843, y=44…907; 173 px unten in FHD, 115,33 px in HD unbeschriftet. Abgerundet/gerundet beim Rasterreview prüfen. |
| Oberfläche | Navy #071728, Panel #102632, Text #F5FAFF, sekundär #A5B7C7, Akzent #68DCE5. Panelkanten gezielt, keine glühenden Dekorationen. |
| Typografie | Inter → DejaVu Sans → Arial → sans-serif, keine externen Font-Downloads. FHD Titel 54, Körper 36, Label/Quelle 30, Formel 50 px. Tabellarische Ziffern. Schriften auf Zielhost und tatsächliche 720p-Lesbarkeit prüfen. |
| Raster | 8/16/24/40/64 px; 12 px Radius. Gleichwertige Panelbreiten, feste Beschriftungszonen, nicht auf bewegte Geometrie setzen. |
| Hierarchie | Eine Leitfrage/Handlung pro Beat. Eyebrow, Titel, Status, Inhalt, Quellenzeile. Kapitelkarte aus ScientificTitle + freier Fläche; keine dauerhaft animierte Dekoration. |
| Akzente | Soll weiß gestrichelt; offen amber #FFC979 + Kreis; geschlossen cyan + Quadrat; P strichpunktiert + Raute; drei Gain-Varianten Kreis/gestrichelt, Raute/strichpunktiert, Quadrat/durchgezogen. v gepunktet, u durchgezogen. Last d neutral + Ereignismarke. |
| Fehlerflächen | positive/negative Rechtecke unterschiedlich gerichtete Schraffur, explizite Nullachse, Textlegende und Einheit. Kein Flächenwachstum jenseits der verstrichenen Modellzeit. |
| Diagramme | feste numerische x/y-Domains, getrennte rpm/%-Skalen, explizite Einheiten, benannte Kurven und Marker, Zeitcursor. Keine doppelte y-Achse oder automatisches Rescaling. Sollwertband ist Kriterium, keine Messunsicherheit. |
| Legenden | Standard 660 px rechte Zone (legendWidth), 540 px Serien-Textbudget bei 1760 px Plotbreite. Breitenmessung in lokaler Schrift, Wort-/Graphemumbruch, 40 px je reservierter Zeile plus 16 px Rand; Werte/Differenz/Band/Ereignisse getrennt, SVG-Grenzprüfung und Clip. Keine Fontverkleinerung; vollständiger [Legendenvertrag](interfaces.md#legendenvertrag-h31-1-signalplot-und-stepresponsechart), echte FHD/HD-Sichtung erforderlich. |
| Kontrast | Ziel ≥4,5:1 Text und ≥3:1 wesentliche grafische Zeichen/große Schrift. Dezentes Gitter nicht als einziger Träger wichtiger Information. Rechnerische Tests, keine WCAG-Zertifizierung. |
| Animation | Filmzeit steuert Reveal, Modellzeit steuert physikalische Inhalte. Freeze/Seek deterministisch; Antwort erst nach Denkpause; 3 s ruhiger Endzustand wichtiger Gleichungen einplanen. |
| Sprache | Props für alle Textlabels, getrennte redaktionelle Texte; Zahlen via Intl.NumberFormat de/en/fr/es, Einheiten explizit; 30 % Textreserve testen, nicht schrumpfen, sondern umstellen/aufteilen. Keine Texturen mit eingebranntem Text, SRT separat. |

## Komponenten und Storyboard-Bezug
| Komponente | Verwendung |
| --- | --- |
| ScientificCanvas, ScientificTitle, SourceNote, ModelStatus | Alle Szenen; ruhige Titel-/Kapitel-/Quellenkarte; Status Lehrmodell vs. schematisch/Zeitskalierung/Messung explizit als Text. |
| SplitView, ModelViewport | S04 gleiche Perspektive/Größe und Skalen; S05/09 Inset als Kind; Slot statt WebGL-Implementierung. |
| SignalPlot, StepResponseChart | S04 n(t), u(t) separat, d-Marke, Fehlerklammer; S05 Gain-Vergleiche, M3-H Tickwerte; S06 drei Ki-Kurven/Band und vorzeichenbehaftete Flächen; S07 lokale µs/ms-Zooms; S08 v/u/I/n getrennt; S09 absolute/normierte Antworten. |
| BlockDiagram | S04 Rückführung, S07 MCU-Abstraktion: gerichtete Signalpfade, separate Energieversorgung; keine Pin- oder Schaltungsbehauptung. |
| EquationBlock, Fraction | S05 P-Formel, S06 I-Rechtecke, S07 diskrete Indizes, S08 Clip, S09 Tachoformel. |
| KnowledgeCheck | Vorhersage und kontrollierte Antworten S04–S09. |
| BrandingConfig, thumbnailLayout | #25 lokal editierbare neutrale/freigegebene Markenvariante, keine Änderung bestehender PES-Branding-Pipeline. |

Bewusste Entscheidungen: kleine React/SVG-Bausteine statt neuer UI-/Chart-Bibliothek; vorhandene Abhängigkeiten enthalten kein KaTeX, einfache Formeln mit semantischen React-Knoten, Unicode, Sub-/Superscript und Bruchkomponente; komplexere Gleichungen ggf. nach Review gesondert evaluieren. Keine externe Schrift oder Datenquelle. Kein zweites globales Theme. 2D-Prüfling ist ein schematisches Symbol, nicht der geplante 3D-Demonstrator.

Weiter: [Schnittstellen](interfaces.md) · [Assets und Rechte](assets.md) · [Thumbnail](thumbnail.md) · [Reviewer-Handoff](review.md).
