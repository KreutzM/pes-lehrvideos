# MASTERPLAN · Lüfterregelung verstehen — vom PWM-Signal zum digitalen PI-Regler

**Issue #21 / Epic #17 · Builder-Entwurf, 08.12.2026 · Freigabe A ausstehend**

## Leitfrage und Entscheidungsvorschlag

Warum wird ein Lüfter trotz unverändertem Tastgrad langsamer, und wie kann ein Mikrocontroller die Drehzahl wiederherstellen? Ein virtueller Prüfstand bleibt der räumliche Bezugspunkt: zwei identische idealisierte Lüfter, eine reproduzierbare Belastungsstörung, Messsignal und Rückkopplung, dann P und I sowie die zeitdiskrete Umsetzung. Kein Nachbau des benoteten Projekts, keine Messung behaupten.

Empfehlung: **eine DE-Episode, ca. 12:15 Fachmaster einschließlich 15 s Titel-/Quellenreserve**; 12:00 Fachteil inklusive Denkpausen (+55 s gegenüber Erstentwurf für F1/F3). Branding ist ein separater, noch nicht freigegebener Offset, kein Bestandteil dieser 15 s. Referenz: gebrandete PWM-Fassung DE 5 s Vor- und 38 s Abspann (FR 41 s Abspann); bei identischem DE-Offset ergäben sich illustrativ 12:58, keine Festlegung oder Förderkonformitätsaussage. Fachmaster, Branding und tatsächliches Audioalignment getrennt prüfen. Ein eigenständig verständliches Kapitel über Drehzahlmessung und ein klarer Einschnitt vor der digitalen Realisierung erleichtern Wiederholung. Öffentliche Zielgruppe: Ingenieurstudierende mit C-/GPIO-/Timer-/PWM-Grundlagen; kein Regelungstechnik-Vorkurs vorausgesetzt. Vorwissen aus timer-pwm-01 kurz reaktivieren. Keine Wiederholung des Timer-Registertutorials.

Alternative A: zwei Videos (ca. 6 min Signal/Messung/Feedback, ca. 7–8 min P/PI/Diskretisierung), mehr Übungszeit und Hardwarebezug, aber doppelter Einstieg und Bruch im gemeinsamen Prüfstand. Alternative B: 15–17 min Einzelfolge mit vertiefter Polanalyse und Medianfilterung; für Erstkontakt zu dicht, daher Zusatzmaterial bevorzugt. Entscheidung bei Freigabe A; Zeiten sind redaktionelle Zielbudgets, keine gemessenen TTS-Zeiten.

## Lieferumfang und Abhängigkeiten

- [Lernziele und Didaktik](lernziele-und-didaktik.md), [Fachgrundlagen](fachgrundlagen.md)
- [Quellen und Annahmen](quellen-und-annahmen.md), [Modellvertrag](modell-spezifikation.md)
- [Storyboard](storyboard.md), [Sprechertext DE](sprechertext.md)
- [Visualisierung/Assets](visualisierung-und-assets.md), [75-s-Demonstrator](demonstrator.md)
- [Builder-Fachprüfung](fachpruefung.md), [offene Punkte/Freigaben](offene-punkte.md)

Alle Zahlen im Prüfstand gehören zu einem bewusst illustrativen PT1-Modell mit einer nominalen Stellgrößenkennlinie und additiver Störung. Demonstrator vergleicht feste Steuerung mit digitalem PI unter idealisierter Istwertmessung. Tacho-Messung, Quantisierung und Filter werden in separatem Szenario eingeführt. Realer Lüfter und echte Firmware sind nicht identifiziert bzw. vermessen. Keine Moodle-Simulationsparameter übernehmen. Verbindliche Parameterexperimente in S05 (M3/M3-H, diskreter Hochgain) und S06 (M4, quantitative Band-/Überschwingkennwerte), kurzer Sollwerttransfer M4-R in S09. S04 bleibt unverändert 75 s, nur Zeitnotation präzisiert.

## Produktionsübergabe

| AP | Übernahme nach Freigabe |
| --- | --- |
| #20 | Wiederverwendbare Prüfstand-Geometrie, 2D-Zeitachsen, Signalpfade, Formel-/Label-Slots, Lesbarkeits-/SRT-Sicherheitsbereich; Datenvertrag und Farb-/Liniensemantik aus diesem Ordner. |
| #22 | Reine renderunabhängige numerische Funktionen, Ereignis-/Zeitkonvention, Referenzfälle, Toleranzen und deterministische Exporte; keine Modellkalibrierung ohne Messdaten. |
| #23 | 75-s-Referenz mit S04, Modell- und Bildprüfprotokoll, Standbilder/Bewegungsproben; nach A und #18–22. |
| #24/#25 | Erst nach B: Animatic, echte Audiomessung/WhisperX, DE-SRT, Master-QA, Rechte und Branding; keine Publikation ohne F. |

Scope ausschließlich Dokumentation in diesem neuen Ordner; keine Änderungen an Infrastruktur, bestehenden Episoden oder Owli. Ursprünglicher Basiskommit PES da59ff38d8a24c27c2cbc688d040b9f839b3978e; zum Review F1–F4 main 8bd4526d0dd087c218a90b09139e45f0dae12960 (#26 integriert, #18 geschlossen). Kein Merge/Rebase der Infrastruktur in den Builder-Branch. Reviewer entscheidet nicht per Dateiexistenz: offene Quellen- und Prüfgrenzen in fachpruefung.md und offene-punkte.md beachten.
