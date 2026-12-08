# Visualisierung, Assets und Barrierefreiheit

## Virtueller Prüfstand als visuelle Grammatik

Eigenständiges, hochwertiges prozedurales Axiallüftermodell: ruhige dunkle Werkbank, quadratischer Rahmen mit abgerundeten Ecken, zentraler Rotor/Hubeinheit, wenige gewölbte geometrisch plausible Blätter, Befestigungen, getrennte Stator-/Rotorgruppen. Generische Form, keine Noctua-Modellnachbildung ohne eindeutigen Typ. Lüftermarke, exakte Maße und Anzahl Blätter nicht als Sachbehauptung. Axiale Luft-Pfeile nur schematisch; nicht als CFD, Druck- oder Durchflussmessung beschriften. Störung als gerichtetes Widerstandssymbol, nicht als realistische Luftstromblockade mit behaupteter Drehzahlwirkung. Keine Berührung eines laufenden Rotors zeigen.

Die Physik treibt Rotorphase, n(t), d(t), PWM-Duty/Phase, Tacho-Flanken und Reglerzustand (modell-spezifikation.md). Gehäusematerial, Kamera, abstrahierte Kraftpfeile, Licht und qualitative Strömung sind Visualisierungsparameter. Hardwareaufbau, Pegel, Steckertyp und tatsächliche Sensortopologie bedürfen Nachweis; bis dahin generische vier Leitungsrollen ohne MCU-Pin oder reale Spannung am Signal. Die Modellzeit bleibt kontinuierlich auch bei Kamerawechsel; bei didaktischer Freeze keine Rotor-/Signaländerung. Kein Bewegungs- oder Kameratimer unabhängig vom Frame. Zoomfenster mit physikalischen Einheiten und Maßstab, keine Realzeitbehauptung.

## Stil und technische Umsetzung (#20)

Owli-Basis (vorläufig): Hintergrund #071728, Text #F5FAFF, Sekundär #A5B7C7, Akzent #68DCE5. Soll r als weiße gestrichelte Linie, n_open amber #FFC979 durchgezogen mit Kreis/Label, n_closed cyan durchgezogen mit Quadrat/Label; n_P bei zusätzlichem Vergleich gestrichelt-punktiert mit P-Label. e-Fläche positiv cyan Schraffur, negativ amber Gegenschraffur, Nullachse ausdrücklich. PWM u eigener Maßstab [%]; v als gepunktete Forderung; d als neutraler Lastpfeil plus Ereignismarker. Keine reine Farbcodierung. Ein semantischer Akzent pro Beat, keine bewegte Dekoration. Farbkontrast und tatsächliche Skalierung visuell prüfen, Mindestziel 4,5:1 für normalen Text, 3:1 für wesentliche grafische Zeichen/großen Text; keine behauptete WCAG-Zertifizierung.

1920×1080/30fps; oben/seitlich 4 % sicher, unten 16 % (173 px) frei für separate SRT; kritische Labels außerhalb dieses Bereichs. Textkörper i.d.R. ≥32 px, Labels ≥30 px, Formel-Hauptzeile ≥42 px; in 720p/Handyansicht tatsächlich prüfen, weniger Inhalt statt kleinerer Schrift. Verdeckungen dynamischer Labels via feste Labelzone + Leader, nicht Text auf starkem Rotorhintergrund. Titelbereich ruhig, Kamera bei Rechnungen fest, 3D- und SVG-Objekt am selben Ort überblenden; keine plötzliche Perspektivänderung während des Ablesens. Mindestens 3 s ruhiger Endzustand bei wichtigen Gleichungen, längere Denkpausen siehe Storyboard. Bedeutende Information auch sprechen; keine Untertitel in Grafik einbrennen. DE-Text separat als lokalisierbare Schlüssel/Formatstrings, Formelsymbole sprachneutral, Platz für EN/FR/ES (Test 30 % Textverlängerung); nur DE produzieren.

| Szene | Medium / Priorität | Asset-Anforderung |
| --- | --- | --- |
| S01 | R3F/ThreeCanvas + SVG | generischer Prüfling, Lastsymbol, n/u-Kachel |
| S02 | 3D Nahansicht → SVG PWM, PT1-Plot | vier getrennte Rollen, keine konkrete Pinspannung, Formel |
| S03 | 3D Rotorlupe, SVG Tachospur, Zählerkreis | Winkelmarke, Pulsereignisse, Median-/Timeout-Kacheln |
| S04 | eine ThreeCanvas mit zwei identischen Instanzen, SVG-Plots/Blockbild | gemeinsamer Modellzustand, gleiche Kamera/Skalen |
| S05 | 2D Kurven, Fehlerklammer, Formelboard, kleiner Prüfstand | P-Term gekoppelt; M3 gleiche Skala, M3-H Reset/kleine Störung, gemeinsame δn-Nullachse und Tickmarker, danach n/u und Clip |
| S06 | SVG/React Fehlerflächen/PI-Summe | M4 drei direkt beschriftete Linienstile (klein/mittel/groß), 20-s-Horizont, ±36-rpm-Band, gemeinsamer 3-s-Zoom und Eintrittsticks, max u als Kacheln; Rechtecke aus Modellwerten |
| S07 | SVG Zeitachsen, MCU-Blockarchitektur | Zeitzoom, abstraktes Poti→ADC→r, Register-/ISR nur konzeptionell |
| S08 | numerische SVG-Plotpaare | v/u getrennt, I-Speicher, Grenzlabels |
| S09 | 3D Totale + große Fragenkarten | M4-R absolute und normierte Kurven, M5-Verweis, Wiedererkennung, Quellenkarte |

Prozedurale Geometrie bevorzugen: keine Fremdasset-Abhängigkeit, instanzierbare Blätter, shared materials/geometries, niedrige Draw Calls. Initiale **Zielbudgets** ≤100k Dreiecke pro Prüfstand, ≤150 Draw Calls gesamte Doppelansicht, 1 Ambient + 1 Key + 1 Fill, keine dynamischen Shadowmaps, volumetrischen Effekte, DOF oder Echtzeit-Motionblur. Richtungsneutrale Rotorunschärfe als explizite illustrative Darstellung (keine Phaseninformation); Detailphase mit analytischer θ-Zeitlupe. GLB/CAD nur wenn tatsächlicher Typ geklärt und Nutzungsrechte, Maße, Koordinaten, Pivot und Herkunft dokumentiert. SVG für Kurven und Formeln statt 3D-Text; Plotpfade aus Modellereignissen, keine hochfrequenten DOM-Aktualisierungen. Drei separate Uhren als Zoomfenster, nicht auf falscher gemeinsamer x-Skalierung. #19 misst WebGL/ANGLE und tatsächliche GPU-Nutzung auf Zielhost; kein pauschales Deaktivieren der Sandbox. Budgets sind Hypothesen für Ryzen 5 5600G/Vega 7/Ubuntu 24.04, keine Benchmarkresultate.

## Optionale Assets und Rechte

Reale Hardwarefotos nur nach Freigabe des konkreten Aufbaus, eigener Aufnahme oder geklärter Lizenz; Foto darf nicht durch generiertes Bild ersetzt werden, wenn Pin-/Pegel-Nachweis nötig. Asset-Register: ID, Herkunft/Urheber, Lizenz, Modifikationen, technische Freigabe, Status, Dateihash. Keine geschützten Medien aus Referenzproduktionen übernehmen.

KI-Promptentwurf nur für optionales, ausdrücklich als Illustration markiertes Intro-/Thumbnail-Hintergrundbild: „Generic unbranded axial cooling fan resting on a dark engineering workbench, restrained technical studio lighting, realistic material cues, neutral perspective, empty upper-left space for editable title overlay, no readable text, no wires connected to electronics, no labels, no charts, no numerical readings.“ Negativ: no brand, no CFD, no oscilloscope, no sparks, no impossible blade overlap. Nicht als Gerätefoto oder Innenaufbau interpretieren. Zweiter optionaler Prompt: „Abstract dark blue electronics laboratory backdrop with restrained cyan edge lighting, defocused unidentifiable components, no text, no device pinout, no waveform.“ 3D/Signal/Formeln grundsätzlich prozedural, KI-Bilder nicht für Fachbelege. Keine Generierung in #21.

## Phase C – implementierte Assets (Draft #34)

| Asset-ID | Herkunft / Pfad | Rechte / Modifikation | Status |
|---|---|---|---|
| C-RIG | bestehende prozedurale Repo-Geometrie `src/components/three/fan-rig.tsx` | eigener Repo-Code; Einzelinstanz und optionale Phasenmarkierung ergänzt, Pair/S04 standardmäßig unverändert | diagnostisch; unabhängige Sichtprüfung offen |
| C-PLOT | bestehende wissenschaftliche SVG- und Designkomponenten; `src/episodes/fan-control-01/visuals.tsx`, Szenenmodule | eigener Repo-Code; neue Scope-/Schema-/Formelboards, keine fremden Bilder | diagnostisch |
| C-TEXT | freigegebene Episode-Dokumente/Sprechertext | eigener Lehrtext; keine vertraulichen Lösungen | redaktionell |
| C-MODEL | unveränderte numerische API `src/models/fan-control/` | eigener illustrativer Modellcode; keine Messdaten | Modellvertrag A/B, neue Integration C offen |

Keine externen Mediendateien oder neuen Lizenzen. Dateihashes der tatsächlichen Renderinputs sind in den unveränderten Provenienz-Sidecars erfasst; kein frei erfundener Asset-Hash. Quellenkarte referenziert P/N/RM und Åström/Murray aus `quellen-und-annahmen.md`. Kein Branding, keine neuen Sprachfassungen, keine Audio- oder KI-Bildassets.
