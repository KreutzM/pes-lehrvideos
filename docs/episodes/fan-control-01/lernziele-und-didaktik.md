# Lernziele und didaktischer Entwurf

## Messbare Ziele

| ID | Nach der Episode können Lernende ... | Evidenz / Transfer |
| --- | --- | --- |
| L1 | PWM-Tastgrad, mechanische Antwort und Tachoperiode unterscheiden und für zwei gleiche Flanken die Drehzahl mit Einheiten berechnen. | Beispiel 25 ms → 1200 rpm bei zwei Perioden/U; begründen, warum die Frequenz des PWM-Signals nicht die Drehzahl ist. |
| L2 | den offenen und geschlossenen Wirkungsablauf zeichnen, Soll/Ist, Fehler, Stellgröße, Strecke und Störung korrekt zuordnen und die Antwort auf eine Laständerung vorhersagen. | Zwei identische Systeme bei gleicher Laständerung erklären; nicht Rückmeldung mit Energiefluss verwechseln. |
| L3 | P- und I-Anteil anhand von Fehlerhöhe und vorzeichenbehafteter Fehlerfläche erklären; begründen, wann P einen Offset lässt und PI ihn abbaut. | stationäre Beispielwerte vergleichen; diskrete Hochgain-Antwort erklären und drei Ki-Kurven anhand Bandzeit/Überschwingen beurteilen; keine pauschale Stabilitäts-/Optimalitätsaussage. |
| L4 | eine zeitdiskrete Regelung konzeptionell in Messung, periodische Berechnung und PWM-Ausgabe gliedern und bei Sättigung geeignete Integrationsrichtung erkennen. | PWM-, Tacho-, Reglerzeit getrennt benennen; erklären, warum bei positivem Fehler und oberer Sättigung weitere Integration problematisch ist. |

## Strategie

S01 liefert ein unerwartetes Ergebnis (konstantes PWM, fallende Drehzahl), S02–03 erklären Aktor und Messung, S04 beantwortet die Ausgangsfrage, S05–06 erklären erst den unmittelbaren Fehler, dann sein Gedächtnis. S07–08 übertragen das Modell auf die MCU und ihre Grenzen. S09 verlangt Transfer ohne Aufgabenlösung. Die Szenen sind Kapitel mit eigenem Lernergebnis; am Ende jeder mathematischen Sequenz ein lesbarer Haltezustand.

- Cognitive Load Theory: gleichzeitig nur die für die Leitfrage benötigten Anzeigen, sonst abblenden. Vortraining der Begriffe in S02/03, keine Registerliste neben einer neuen Differentialgleichung. Sweller (1988), Cognitive Science 12, 257–285, [DOI](https://doi.org/10.1207/s15516709cog1202_4).
- Mayer (2021), *Cambridge Handbook of Multimedia Learning*, [Managing Essential Processing](https://doi.org/10.1017/9781108894333.025), [Reducing Extraneous Processing](https://doi.org/10.1017/9781108894333.019): Segmentierung durch Kapitel/Pausen, Signaling durch ein wanderndes Akzentlabel, räumliche Nähe von Symbol und physikalischem Ort, zeitliche Übereinstimmung von Wort und Bewegung, kein gleichzeitiger Volltext neben Bild (separate SRT bleibt verfügbar). Ein Video ist nicht automatisch lernendengesteuert; Kapitel und explizite Pause-Aufforderungen anbieten.
- White & Gunstone (1992), *Probing Understanding*, [Verlagsseite](https://www.routledge.com/Probing-Understanding/White-Gunstone/p/book/9780750700474): Predict–Observe–Explain. S01 Vorhersage bei unverändertem Duty, S04 Beobachtung mit gemeinsamem Störzeitpunkt, S05/06 Erklärung mit Fehlerfläche und kontrollierten Parameterexperimenten: bei konstanten Randbedingungen erst Kp (Ki=0), dann Ki (Kp konstant), Vorhersage vor Kurvenauflösung; S09 normierter Sollwertsprung und Sättigungsgrenze. Transfer zur selbstständigen Abstimmung in der vorgesehenen Praktikumssimulation. Bei S03 und S09 kurze eigene Rechnung vor Auflösung. Lernwirkung für diese Episode ist nicht empirisch nachgewiesen; Reviewer prüft Verständlichkeit, später optional kurzer Pre-/Post-Transfer.
- Gestaltung: erst vertraute Rotation und belastungsbedingtes Abbremsen, dann Signalspur, dann abstrahierte Pfeile, erst anschließend Formel. In S06 bleibt die Fehlerkurve sichtbar, während Rechtecke zur I-Fläche werden. Fokus statt Dekoration. 3Blue1Brown als methodische Inspiration für Herleitung aus Geometrie, Branch Education für nachvollziehbare räumliche Mechanik; keine übernommenen Medien.

## Diagnostische Fehlvorstellungen

PWM = mechanische Pulsrate (S02), Tacho misst momentane Geschwindigkeit direkt (S03: mittlere Drehzahl über halbe Umdrehung), beide Flanken = zwei Impulse (S03), Feedback = automatische perfekte Regelung (S04/05), I-Anteil verschwindet bei e=0 (S06), alle hohen Kp machen instabil (S05; Modellgrenze), Ta ist Tachoperiode (S07), 100 % Stellgröße = unendlich hohe Drehzahl (S08), volatile = sichere Datenübergabe (S07). Erwartete Antworten und Regie in Storyboard; keine Aussage über beobachtete Fehler einzelner Studierender.
