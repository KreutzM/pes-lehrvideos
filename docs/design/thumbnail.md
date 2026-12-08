# Editierbarer Thumbnail-Vertrag · 1280×720 · Entwurf
Angelehnt an Owli video/src/thumbnail.tsx: links Dachmarke/Lesetitel/Sprachlabel, rechts ein freigestelltes Motiv, ruhige technische Kontraste. Keine Übernahme der Owli-Bilddateien, Logos oder automatischer Förderhinweise. Layoutdaten in src/design/branding.ts.

| Slot (x/y/w/h) | Neutral (Default) | Marken-/Fördervariante |
| --- | --- | --- |
| 64/56/560/48 | PES · Eingebettete Systeme | Freigegebener Dachmarken-Text, z.B. Owli-AI Videocasts (nur nach Freigabe) |
| 64/174/560/350 | „Lüfterregelung“ / „Warum Feedback wirkt“ als max. 3 editierbare Zeilen | Gleiche redaktionelle Titelhierarchie |
| 64/600/110/52 | DE, sichtbares Sprachlabel | DE bzw. freigegebene Sprache |
| 658/40/566/640 | Generischer prozeduraler Lüfter, ggf. klare offene/geschlossene Kurvensilhouette ohne Messwert | Nur freigegebenes Motiv, Alt-Beschreibung und Illustration-Hinweis falls nötig |
| 194/572/430/80 | leer | Optional ausschließlich nach Rechte-/Markenprüfung; keine verzerrten, abgeschnittenen oder automatisch geladenen Logos |

Navy #071728, Text #F5FAFF, cyan #68DCE5, amber #FFC979 nur für Vergleich. Titel 64–73 px, zweite Zeile 48 px, Serie/Sprachlabel 26 px als Ausgangspunkt; rechts unten Platz für Plattform-Daueroverlay lassen. Kein Text im Artwork. BrandingConfig neutral oder approved mit approvalRef und assetIds; die Datenstruktur prüft nur das Vorhandensein der Referenzen, **nicht** tatsächliche Nutzungsrechte. #25 entscheidet, ob bestehende PES-Branding-Komponenten nach Freigabe verwendet werden. Keine globale Pipelineänderung.
Review: 1280×720, 320×180 und kleine Mobilansicht, Graustufen, starke Titel-/Motivtrennung, ausreichende Kontraste, keine irreführende reale Messkurve, tatsächliche Rechteprüfung und visuelle Freigabe. Entwurf noch nicht gerendert.
