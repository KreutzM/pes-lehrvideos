# Offene Punkte und Freigabe A

| ID | Risiko/Frage | Eigentümer / Freigabestopp |
| --- | --- | --- |
| O1 | konkrete Lüfter-SKU/Typenschild, Boardrevision, Versorgung und Firmware nicht eindeutig belegt | Projektleitung/Reviewer: vor jeder realen Hardwaredarstellung; generische Simulation erlaubt nach A |
| O2 | PWM-/Tacho-Pin, AF, FT-Grenzwerte im Betriebszustand, Pull-up-Spannung, GPIO-Polung, Strombedarf, Clock Tree/TIMPRE, Pin-Ressourcenkollisionen | Hardware-Nachweis anhand DS/RM/UM1670/WS und tatsächlichem Aufbau. Keine Pinempfehlung bis dahin. |
| O3 | Moodle-MATLAB/Octave-Skripte und Regelungsfoliensatz fehlen | Projektleitung ggf. intern bereitstellen; nicht für Lehrmodell erforderlich, keine realen/optimalen Parameter behaupten. Keine Übernahme vertraulicher Inhalte. |
| O4 | öffentliches P-PDF nicht bytegleich mit Projektkopie verifiziert, A4 textuell statt visueller PDF-Sichtung; Material-RM/DS/Boardgrafiken nicht vollständig visuell geprüft | Reviewer vor A Quellencheck; realer Anschluss bleibt gesperrt. |
| O5 | M4 Gain-Vergleich, Tacho-/Wrap-/Median-/Timeout-, M7- und Frame-Tests offen | #22 nach A; falls M4 kein klares Ergebnis, im Film nur qualitative/analytische Aussage. |
| O6 | PT1-Näherung nicht kalibriert; d repräsentiert keine gemessene Last und Modellgrenze 3000 rpm keine reale Maximaldrehzahl | dauerhaft sichtbar als illustrativ; spätere Messung nur nach Freigabe. |
| O7 | echte TTS-Laufzeit, Aussprache, Stille und Wortanker unbekannt | #23/#24 nach A/B, TTS separat genehmigen. |
| O8 | GPU-/Renderleistung, 3D-Qualität, Audio, SRT, Branding/Rechte, Owli-Videos nicht selbst angesehen | #18–20/#23–25; keine Freigabe aufgrund dokumentierter Fremdprüfung. |
| O9 | endgültige Laufzeit/Teilung, Tiefe der Polanalyse, Wahl des 75-s-Demonstrators | Projektleitung bei A explizit entscheiden. |

Freigabe A: [ ] Quellen und Annahmen akzeptiert; [ ] mathematisches Modell und Reglerkonvention akzeptiert; [ ] Lernziele/Storyboard/Sprechertext geprüft; [ ] Umfang (ein Video oder Teilung) entschieden; [ ] S04 als Demonstrator bestätigt; [ ] Hardware-Freigabestopp für reale Details verstanden; [ ] Übergabe #20/#22/#23 erteilt. Keine automatisierte Freigabe. Keine Änderungen an PR #26 und kein Issue-Schließen.
