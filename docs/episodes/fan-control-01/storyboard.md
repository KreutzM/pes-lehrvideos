# Storyboard DE · Fachentwurf A

Zeiten sind redaktionelle **Budgets**, nicht Audiozeitmarken. Sprecherpassagen stehen eindeutig per Szenen-ID in [sprechertext.md](sprechertext.md). Die Reihenfolge der zitierten Anker ist verbindlich, exakte Zeit/Frames erst nach echter Aufnahme und WhisperX. Hauptteil 665 s; bis 15 s Reserve für Titel/Quellen/Branding gemäß Freigabe. Modell-IDs in modell-spezifikation.md. Pro Szene Statuslabel 'Illustratives Lehrmodell', für qualitative Geometrie 'schematisch', für Lupe 'Zeitlupe' mit Maßstab.

## S01 · 0:00–0:50 (50 s) — Eine Drehzahl, die nicht gehalten wird (L2)

Dreivierteltotale: einzelner Prüfstand auf dunkler Werkbank; Luftbewegung nur durch wenige schematische Pfeile. Sollmarke 1800 rpm, u=.6, n=1800 (M2 Open, vorgelagert 1 s). Anker „Tastgrad bleibt“: Duty-Kachel fixieren. Störung als abstrakter Lastpfeil mit Label, keine Hand an Rotor und keine Behauptung über Blockieren des Luftwegs. Vorhersage: „Was erwarten Sie?“ Freeze vor Sprung, 4 s Denkpause. Zeitachse läuft nach Antwort über Modell 0–5 s; n fällt gegen 1200, u unverändert. Kein Zielwert vorweg anzeigen. „Was fehlt“: sichtbare leere Rückleitung als offene Frage. Schnitt unter gleicher Kamera zu PWM-Eingang.
**Prüfung:** u konstant, n stetig, Störung exakt markiert, gleiche Modellzeit in Kurve und Zahl. Kein echtes Messbild. Fehlvorstellung: konstantes Duty garantiert Drehzahl.

## S02 · 0:50–1:55 (65 s) — Vom digitalen Signal zur trägen Mechanik (L1)

Makro des schematischen Steckers, vier Leitungsrollen; Versorgung separat. Von vorheriger Timer-Episode nur Frequenz/Duty wieder aufnehmen. „Vierzig Mikrosekunden“: SVG-Zoom mit 40 µs und 24 µs HIGH bei .6, daneben 16 µs LOW. Timer erzeugt Signal, interne Lüfterelektronik als Blackbox, keine MOSFET-Topologie vortäuschen. „Trägheit“: Wellenachse und gerichtete Momentpfeile, J·dω/dt = M_motor−M_last; nur physikalisches Prinzip, keine Momentzahlen. M1 Reset explizit, u-Sprung .4→.6, n0=1200; Zeitkurve expandiert aus Rotorzahl; bei t=.8 s n≈1579, 63 % der Änderung. Einblenden τ dn/dt = N−n als Modell, im Film nur qualitativ erklären. Kamera hält vor nächster Formel, Signal nicht live bei 25 kHz animieren. Übergang: Rückleitung aus Nabe.
**Prüfung:** 24/40 µs, getrennte Versorgung/Signal, M1 exakt, Achsen und Einheiten. Fehlvorstellung: PWM ist abgehackte Versorgung oder sofortige Drehzahländerung.

## S03 · 1:55–3:25 (90 s) — Tacho als Drehzahlmesser (L1)

M6 isolierter Rotor, Modellzeit 0–100 ms langsam abspielen (Zeitlupe 1:100 oder langsamer; Beschriftung dynamisch korrekt), idealisierter Impulsgeber ohne behauptete innere Sensorposition. Eine markierte Welle, jede π rad eine steigende Flanke, zwei pro U; LOW-Hälfte schraffiert. „Gleiche Flanken“: vertikale Linien bei 25/50 ms, erste beobachtete Flanke allein ergibt kein Ergebnis. „25 Millisekunden“: Denkpause 5 s; Formel aus zwei halben Umdrehungen aufbauen n=60/(2Δt)=1200 rpm. Timerleiste mit Beispiel 1 MHz → 25000 Ticks; Wrap visualisieren als kreisförmiger Zähler, keine Implementierung. Kurze separate Mini-Simulation: Median von 1199,1200,2400; Timeout Status statt eingefrorener frischer Zahl. Zwischen Rotorphase und Messung mit Verbindungslinie, nicht gleichzeitig alle Sonderfälle. Weiter: Messwert zieht Rückleitung zum Vergleichspunkt.
**Prüfung:** gleiche Flanken, 25 ms, 2 Pulse/U; bei Stillstand Pegel konstant; kein erster falscher Messwert; 50%-Winkel-Tacho nur Annahme. Fehlvorstellung: 4 Flanken = 4 volle Tachoperioden, Tacho misst instantan.

## S04 · 3:25–4:40 (75 s) — Gleiche Störung, zwei Systeme (L2)

Dies ist der [Demonstrator](demonstrator.md). Zwei identische Geometrien in gleicher orthografischer Perspektive, gleiche Störung d=600, M2 Open/PI (ideale Istwertmessung ausdrücklich). „Gleiche Ausgangslage“: beide bei 1800 und .6; „Was ändert sich“: Freeze und 4 s Vorhersage. „Beide“: gleiche d-Stufe, Kurven teilen Achsen, n fällt bei beiden. „Rechts“: Feedbackpfad leuchtet n→Messung→Vergleich→Regler→u; DUTY verändert sich rechts, links bleibt .6. „Abweichung“: e=r−y direkt als Abstand zwischen zwei Linien, positive Richtung markieren. „Wieder“: Endzustand t=10 s ca. 1200/1800, 60/80 %. Keine Endwerte während Übergang; leichte PI-Überschwingung nicht kaschieren. Noch keine PI-Gleichung. Übergang: Zoom in Reglerblock, rechte Geometrie bleibt klein links.
**Prüfung:** gemeinsame Zeitachse/Skala/Last, M2 Werte, Stellgröße getrennt von Drehzahl, idealer Messwert markiert, kein kausaler Pfeil vom Soll direkt zum Rotor.

## S05 · 4:40–5:55 (75 s) — P-Regler: Fehlerhöhe (L3)

M2 Open/P mit gleicher Vorgeschichte. „Unterschied“: Abstand r−y, dann Pfeil Kp e, Bias .6 und Summe u*=u0+Kp e; keine Variable ohne Label. Plot bis zum Grenzwert: n_P≈1500, e≈300, u≈.7; u0 allein reicht nicht mehr. Gleichgewichtsherleitung: n=K(u0+Kp e)−d, r=Ku0 → e=d/(1+KKp), erst numerisch 600/2=300. „Größer“: M3 vier Kurven n∞; nur zwei zuerst, übrige nacheinander; gleicher d, höhere Kp verkürzt ideale Zeitkonstante. Hinweis: PT1 kontinuierlich für Kp≥0 stabil, reale Verzögerung/Abtastung kann begrenzen; keine animierte Instabilität behaupten. Denkfrage: Woher kommt bei e=0 zusätzliche Stellgröße? Übergang P-Term bleibt, leerer I-Speicher daneben.
**Prüfung:** Formel und Bias, Einheiten, Offset an Störung geknüpft; M3 Grenzwerte, keine Gleichsetzung aller P-Regler mit bleibendem Fehler.

## S06 · 5:55–7:25 (90 s) — I-Anteil: die Fläche unter dem Fehler (L3)

„Fläche“: Fehlerdiagramm mit Nullachse, positive und negative Bereiche unterschiedlich schraffiert. Rechtecke wachsen erst mit verstrichener Modellzeit; Flächen in rpm·s, Ki in Duty/(rpm·s); I-Wert als Speicherbalken. u*=u0+P+I; bei r=1800, M2 PI, I→.2, e→0, u→.8; zeigen, wie P bei Annäherung abnimmt und I bestehen bleibt. Overlay P/PI gleicher Skala; PI kurz über Soll, negative Fläche reduziert I. „Wahl“: M4 kleine Störung, Kp konstant; kleinere/größere Ki anhand geprüfter Modellkurven erst nach #22; wenn nicht verifiziert, nur Pole/qualitative Erklärung, keine erfundenen Zeitdaten. Ein ±2%-Band als Definition der Einschwingzeit, nicht erste Kreuzung. Herleitung im Film e=0 ⇒ I'=0; charakteristisches Polynom als optionaler Quellen-/Vertiefungshinweis, nicht vorgelesen. Übergang durch sichtbare Vergrößerung eines Fehler-Rechtecks zum Abtastgitter.
**Prüfung:** aktuelle I- und P-Werte, keine zukünftige Fläche, negative Integration erkennbar, I-Endwert ≠0, Ki-Vergleich vor Render nachrechnen.

## S07 · 7:25–8:50 (85 s) — Drei Uhren im Mikrocontroller (L4)

Drei getrennte horizontale Zeitfenster, verbunden durch gemeinsame Zeitmarke, explizit unterschiedliche Zooms: PWM 40 µs; Tacho bei 1200 rpm 25 ms (Beispiel); Ta=50 ms (Lehrannahme). „Rechenzeitpunkte“: n(t) stetig, y_k gehalten, e_k Rechteck, I_{k+1}=I_k+Ki Ta e_k; nicht I_{k+1} im gleichen u_k verwenden. MCU-Blockbild: GPIO/EXTI und freilaufender Timer → kurzer ISR-Zeitstempel → Messwert/Status, periodischer Timer → CPU-Regler → PWM-Timer → Lüfter; langsame LCD-Ausgabe separat. Input Capture als Alternative in einem kleinen Branch, A4 fordert EXTI, konkrete Pins nicht eingeblendet. „Vorzeichen“: r<y, negative Fehlerfläche statt unsigned Wrap. Kohärenter Snapshot/ISR kurz, volatile ist keine Atomizität. Bei variablem Ta tatsächlichen Abstand einsetzen, hier feste Abtastung. Übergang zu Stellgrößenclip.
**Prüfung:** Größenordnungen und Zeitlabels, Tick-Semantik und ZOH, keine Vollimplementierung, keine falschen Pin-/Clock-Angaben; PWM läuft autonom.

## S08 · 8:50–10:10 (80 s) — Sättigung, Windup, Anti-Windup (L4)

Reset M5, r=3600 vier Modellsekunden, dann 1800; Hinweis absichtlich unerreichbares Modellziel. „Mehr als hundert“: v=u* oberhalb 1, u=1 als horizontale Grenze; I-Fläche ohne AW wächst. Beide Vergleichskurven identisch bis Unterschiede durch AW auftreten. „Sollwert zurück“: r-Sprung bei 4 s, ohne AW u bleibt erst bei 1, obwohl e<0; mit bedingter Integration u≈.42. Bei oberer Grenze e>0 halten, e<0 darf entladen; spiegelbildlich untere Grenze. Zeige I, u, n in getrennten kleinen Diagrammen nacheinander hervorheben. Nicht versprechen, AW mache Regler immer stabil oder schnell. M5 bei 6 s mit AW Unterschwingen sichtbar. Realer Lüfter kann andere Minimal-Duty-/Fail-safe-Grenzen haben. Übergang zurück in Totale mit drei Signalwegen.
**Prüfung:** M5 Referenzwerte, v/u klar, kein >100%-PWM, AW-Lage und Vorzeichen korrekt, keine Hardware-Gain-Empfehlung.

## S09 · 10:10–11:05 (55 s) — Transfer und Schluss (L1–L4)

Prüfstand zurück, n, PWM und Tacho wieder verbunden. Frage 1: Abstand 15 ms zwischen gleichen Flanken → welche Drehzahl? 5 s Pause, 2000 rpm. Frage 2: Istwert liegt oberhalb Sollwert, Stellgröße oben begrenzt – darf I sinken? Pause 4 s, ja bei negativem Fehler. Frage 3: Warum bleiben PWM-, Tacho- und Ta-Zeit unabhängig? Kurz begründen, variable Tachoperiode vs. feste Reglerzeit. Zusammenfassung als vier Knoten: Stellgröße → Trägheit → Messwert → Fehlergedächtnis. Quellenkarte / Materialien verlinken, bis 15 s redaktionelle Reserve inklusive Branding. Externe YouTube-Zuschauer: keine Abgabe vorausgesetzt, keine Laborspezifikationen als allgemeine Anleitung.
**Prüfung:** Antwort erst nach Pause, Einheiten, barrierearm vorgelesene wesentliche Ergebnisse, keine konkreten Abgabe-Gains/Code. Reviewer entscheidet Zeit/Teilung.
