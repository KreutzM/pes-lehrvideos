# Demonstrator #23 · 75 s · S04 „Gleiche Störung, zwei Systeme“

Ziel: ein zusammenhängender, hochwertiger visueller Beweis der Leitfrage, kein Trailer. Zwei identische Modellprüfstände, M2 Open vs. PI (ideale Messung). Gleiches r=1800, K,τ,d und Anfangszustand; ausschließlich Regelgesetz unterscheidet. PI-Gesetz muss in #22 verifiziert sein; kein Vorgriff auf echte Hardware. 2250 Frames bei 30 fps als redaktionelles Ziel, finale Aufnahme kann geringe Anpassung erfordern (60–90 s). Kein TTS in #21.

## Bildregie (Budget, nicht gesprochene Zeitmarken)

| Filmzeit | Narrationsanker aus S04 | Regie und Modellzeit | Abnahme |
| --- | --- | --- | --- |
| 0–10 s | „zwei identische Modelllüfter“ | 3/4-Totale, zwei identische Gehäuse/Pivots. Linke feste Steuerung, rechte Rückkopplung als Label. Modell t=−1 s bis 0−, gleiche n und u. Kamera fährt sanft zur symmetrischen orthografischen Perspektive. | gleiche Maßstäbe und Größen, beide 1800 rpm, 60 %. |
| 10–21 s | „Was ändert sich“ | Freeze t=0−. Gemeinsamer Lastpfeil als Vorschau gestrichelt, noch keine d-Änderung. Kurvenachsen öffnen sich, Sollwert gestrichelt. Frage prominent; ≥4 s Denkpause ohne falsche Bewegung. | keine Vorwegnahme, konsistenter Freeze; Modellzeit steht. |
| 21–34 s | „Beide Rotoren“ | t=0 bis 1 s, gemeinsamer d=600-Sprung als vertikale Marke; Zeitlupe sichtbar. Zwei Istwertkurven wachsen bis Cursor, Werte aus Modell. Drehzahl sinkt zunächst in beiden. Rotorübersicht mit illustrativer Unschärfe; keine scheinbare rückwärtige Drehung. | bei t=1: links 1372, rechts 1631 rpm gerundet; u links 60 %, rechts ~78,6 %. |
| 34–49 s | „Rechts gelangt der Istwert“ | Freeze t=1 s; Gehäuse dezent abblenden, bleiben deckungsgleich mit Lüfter-Block. Rückleitung, Vergleich r−y, positive Fehlerklammer; Stellpfad als Informationsfluss. Formel e=r−y groß; bei Tick t=1 e_PI≈169 rpm. Linker Pfad ohne Rückleitung. | aktiver Pfeil und Formel korrekt; keine Energiefluss- oder reale Tacho-Behauptung. |
| 49–63 s | „neue Drehzahl“ | t=1→10 s, Modellzeitmaßstab klar. Rückkopplung bleibt, Kurven wachsen, Stellgröße in untergeordnetem Panel; kurz sichtbares Überschwingen über Soll, nicht verschleifen. Kamera statisch. | t=3 n_PI≈1812, u≈80,4 %; t=10 n_open≈1200, n_PI≈1800; u_PI≈80 %. |
| 63–75 s | „gewählte Regelgesetz“ | Endzustand t=10 Freeze; Vergleichszahlen groß und mit ≈. e/r-Labels bleiben, Abschlussfrage führt in P-Regler-Szene. Lesepause; Quellen-/Simulationshinweis. | Zielwerte nicht als exakt erreicht behaupten, unten SRT sicher. |

Detailliertes Layout 1920×1080: Kopf y=48..130 Titel/Status; zwei Ansichten x=80..920 und 1000..1840, y=155..430; bei Kurvenphase darunter gemeinsamer Plot x=150..1770, y=460..680; Duty-Plot y=700..850; untere 173 px frei. Bei Formelfreeze Plot verkleinern/abblenden, Formelboard x=200..1720 y=500..800; nie zwei Formeln und volle Plots überlagern. Labels außerhalb Mesh; feste Führungslinie an Nabe. Bei kleinen Displays weniger Anzeigen gleichzeitig. Diagramme n y=0..2400 rpm, u 0..100 %, t 0..10 s; t-Achse bei Freeze unverändert, kein automatisches Rescaling. Soll- und Istwert sowohl numerisch als auch durch Linien/Marker unterschieden. Pegel-/Tacholupe in diesem Demonstrator nicht notwendig: sonst konkurrierende Lernziele; Übergang von 3D zu Signalpfad und Gleichung genügt.

## Daten-/Timing-Vertrag

Anker „Beide Rotoren“ setzt gemeinsamen Störbeginn auf erster Frame nach freigegebenem Audioanker. Zeitabbildung in obiger Tabelle ist redaktionelle Planung; #23 protokolliert tatsächliche t(frame) inklusive Freeze, Reset und Einheiten. Beide Modellabfragen bekommen identisches t, Ereignisgrenze rechtsstetig für d/r/u, stetig für n/θ. UI-Labels an Regler-Ticks aus n und y korrekt (zwischen Ticks separat). Keine frei interpolierten Endzahlen, keine selbstlaufenden Animationen. Wortanker aus echten Charon-Aufnahmen/WhisperX, manuell geprüft.

## Messbare Abnahme B (geplant, nicht ausgeführt)

1. Mathematisch: #22 T01–T08 bestanden und M2 Referenzwerte an t=0/1/2/3/5/10 innerhalb Tabellen-Toleranzen; d und Zeit beider Systeme exakt gleich. 100 % überprüfte Abfrageframes u∈[0,1]; Drehzahl-/Plot-/Labelwerte identisch vor Rundung, Label ≤0,5 rpm bzw. 0,5 Prozentpunkt bei ganzzahliger Ausgabe. Keine zukünftigen Endwerte.
2. Visuell: repräsentative Full-HD-Stills Start, Freeze, unmittelbar vor/nach Störframe, bei Modell t=1, Formel-Freeze, t=3, Endfreeze und Schnitt; tatsächliche Sichtung, auch 720p und mobil; untere 173 px frei, keine Kollision/Überdeckung, Kontrastziel gemäß Asset-Plan. Marker, Linienstile und Beschriftung auch in Graustufen unterscheidbar. Rotorgeometrie nicht abgeschnitten; keine Rückwärtsalias-/Ruckelwirkung, in mehreren Bewegungsproben ansehen.
3. Bewegung: beide Rotorphasen aus θ(t), kein eigener Zeitgeber; Kamera ruht während Zahlen/Herleitung; Framing bei Start/Ende und fünf Zwischenstichproben; exakt synchroner Störmarker. Mindestens drei kurze Clips (Störung, 3D→Block/Formel, Rückkehr) tatsächlich betrachten; kein reiner Still-Nachweis.
4. Audio: Charon erst nach Kostenfreigabe, korrekte Aussprache, vollständige S04-Narration, ≥4 s echte Denkpause, keine Musik nötig; Alignment-Anker prüfen, getrennte SRT; keine Aussage über Aufnahme vor Hörprobe.
5. Technik: gezieltes 3D-Smoke und Renderprofil #18/#19, 1920×1080/30fps, H.264/AAC sofern vertont, FFprobe, tatsächlich verwendeter Renderer, Laufzeit/Peak-RAM/Fehler protokollieren; Provenienz Modell-/Render-/Audio-/SRT-Stand. Kein erfundener Performance-Schwellenwert. Wenn Hostbudget scheitert, Geometrie/Draw Calls reduzieren statt Physik-/Lesbarkeitsqualität opfern.
6. Didaktischer Reviewer erklärt nach Sichtung ohne Vorwissen über Modellparameter: gleicher Störimpuls, unterschiedliche Stellgrößen, warum rechts Rückführung wirkt; erkennt Simulation und ideale Messung. B erst nach tatsächlichem Sicht-/Hörreview durch Projektleitung.

Fehlende Aufnahme, Rendering und Reviewer-Sichtprüfung bleiben offene Abnahmebedingungen; dieser Entwurf ist kein Demonstrator-Medium.
