# Didaktik und Produktionsstandard der PES-Lehrvideos

**Status:** Produktionsentscheidung des Video-Projekts, nicht wörtlich aus dem Syllabus. Fachliche Anker: [P, Vorwort und Kapitel 3–9](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf), [öffentliche Aufgabenübersicht](https://github.com/thm-pes/materialien/blob/main/README.md), [AGENTS.md](../../AGENTS.md).

## Lernorientierung

- Zielgruppe: Studierende des PES-Praktikums mit grundlegenden C-Kenntnissen, aber ggf. wenig Routine mit ST-Reference-Manual, Schaltplänen und HAL.
- Ein Video erklärt **ein zentrales Konzept** vom physikalischen Signal über Hardware/Register zu HAL/Programm und beobachtbarer Wirkung. Keine vollständige Lösung laufender bewerteter Aufgaben.
- Vorher 2–4 messbare Lernziele und nötige Vorkenntnisse festlegen. Am Ende kurze Verständnis- oder Transferfrage ohne Lösungscode.
- Animationen müssen ein **definiertes Zustandsmodell** visualisieren. Kein optisch plausibles, aber logisch inkonsistentes Signal.

## Empfohlener Erklärbogen

1. **Motivation:** Was wird real am Board benötigt? Z. B. eine LED dimmen oder einen Lüfter regeln.
2. **Blockbild:** Sensor/Aktor, MCU-Pin, Peripherie, Register, CPU, Taktversorgung in korrekter Ebene.
3. **Mechanismus:** schrittweise Zustandsänderungen mit Einheiten und ggf. berechneten Grenzfällen.
4. **Transfer in HAL/C:** Nur die für das Verständnis nötigen API-/Registerelemente zeigen; richtige Ressourcenkonfiguration nennen.
5. **Fehlerfall:** eine typische, wirklich fachlich begründete Fehlkonfiguration.
6. **Kontrolle:** Rückfrage/Prüfschritt und Quellenhinweis.

## Bild- und Animationsstandards

- Remotion-Standard 1920×1080, 30 fps; ausreichend große Beschriftungen, sichere Ränder, gute Kontraste; Farben zusätzlich durch Text/Form unterscheiden.
- **Deterministische Berechnungen**: Logikfunktionen testen, daraus CNT/CCR/PWM, ADC-Codes, DMA-Puffer usw. ableiten. Schnitt-/Übergangszustände ebenfalls prüfen.
- **Abstraktion kennzeichnen:** idealisierter Signalverlauf, Zeitlupe, nichtmaßstäbliche Dimension, vereinfachter Pfad und angenommener Timer-Eingangstakt ausdrücklich als solche markieren.
- **Kein erfundenes Messbild:** Simulation ≠ Logic-Analyzer-/Oszilloskop-Messung. Reale Frequenzen nur mit verifiziertem Clock Tree und Konfiguration beschriften.
- Bei Hardware-Pegeln immer **aktive Polarität**, Ziffern-/Chip-Auswahl, GPIO-AF, Open-Drain und Boardverdrahtung berücksichtigen.
- Nicht vom Cortex-M4-Kern auf Peripherie-Eigenschaften schließen: STM32F429-MCU und Kern getrennt darstellen.

## Audio/TTS

- Standard: Gemini 3.8 Flash TTS via OpenRouter, vorläufig `Charon`, Alternative `Kore` (siehe AGENTS.md).
- **Zusammenhängende Absätze/Sinnabschnitte** in einem TTS-Aufruf erzeugen, nicht automatisch satzweise. Visuelle Unterkapitel und Audio-Generierung haben unterschiedliche Granularität.
- TTS-Caching und tatsächliche Audiodauern verwenden. Keine exakten Satz-/Wortzeiten aus Gesamt-Audiodauer schätzen. Präzise Highlights nur mit überprüften manuellen Ankern oder gesondertem Alignment.
- Terminologie und Aussprache von Code-Switching (z. B. Clock Tree, Duty Cycle, Prescaler, Output Compare) vor Serienfreigabe menschlich anhören.

## Abnahme je Episode

- [ ] Lernziele, Zielgruppe, Syllabusbezug und Quellen inklusive Versionsstand dokumentiert.
- [ ] Hardware-Pins, Clock Tree, Polaritäten, Formeln und Einheiten – soweit genutzt – nachgewiesen.
- [ ] Modellfälle (auch Grenz-/Überlauf) durch Tests überprüft.
- [ ] Start/Mitte/Ende und kritische Übergänge als Stills gerendert und **tatsächlich angesehen**.
- [ ] TTS-Datei und Manifest geprüft; Szene läuft synchron zu echten Audiodauern.
- [ ] MP4-Codec, Auflösung, FPS, AAC, Tonspur, Ende und Pausen über FFprobe und Hörprobe validiert.
- [ ] Keine Lösungen/Interna aus Bewertungsunterlagen, keine geheimen Schlüssel oder studentischen Daten enthalten.
- [ ] **Freigabestopp für reale Hardwareaussagen:** Bei ungeprüfter tatsächlicher Pin-/Boardverdrahtung, Spannung, TIM-Takt, Ausgangspolarität oder Ressourcenkollision nicht als verifiziertes Boardverhalten publizieren. Erst die Primärquelle und ggf. Firmware prüfen oder sichtbar als abstrakte Simulation kennzeichnen.
- [ ] Offene Punkte ausdrücklich dokumentiert; ohne fachliche Freigabe keine falsche Sicherheit vortäuschen.
