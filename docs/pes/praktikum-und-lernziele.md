# PES: Kontext, Praktikumsaufbau und Lernziele

**Quellen:** [P: Praktikumsanleitung v1.6 vom 13.10.2026](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf), Kap. 1 und 3–9; [M: Material-README](https://github.com/thm-pes/materialien/blob/main/README.md). Organisatorische Aussagen sind Quellenstand, keine verbindliche Terminauskunft.

## Einordnung

THM, Modul **II2004 – Praktikum Eingebettete Systeme**. Laut Anleitung: **9 CP = 270 Stunden**, Bearbeitung auch außerhalb der Präsenztermine. Einzelarbeit oder Zweiergruppen; Abnahme mit Demonstration und individuellem Fachgespräch. Ziel ist nicht allein HAL-Aufrufe auswendig zu lernen, sondern **selbstständig Informationen aus Reference Manual, Datenblatt, Schaltplan und HAL-Quellcode zu gewinnen** (P S. 1–2).

## Fünf Stufen

1. **Einführung, GPIO und LCD:** Debugger, modularer HAL-Code, digitale Ausgänge/Eingänge, Anzeige und LCD.
2. **ADC und DMA:** analoge Signalerfassung, Quantisierung, ADC-Konfiguration, DMA zur Entlastung des Prozessors.
3. **Timer und NVIC:** Zeitbasis, Compare/Capture/PWM, Timer-Takt, Interruptkontrolle und EXTI.
4. **Projekt 1 – Lüfterregelung:** Zusammenführung von PWM-Ausgabe, Tacho-Messung und Regelung zu einer geschlossenen Anwendung.
5. **Projekt 2 – Wetterstation:** BME280 über I²C, Messwertverarbeitung und Austausch über CAN; laut P ggf. eigenständige Recherche notwendig.

**Die Aufgabenblätter sind maßgeblich** für konkrete Aufgaben, Varianten, Anforderungen und Termine. Die Dateien werden im [öffentlichen Repository](https://github.com/thm-pes/materialien/tree/main/Aufgabenblaetter) gepflegt.

## Bewertung und Abgabe – ausschließlich öffentlich dokumentierte Regeln

P S. 2–5 und M: Modulnote 50 % Klausur, 50 % Praktikum; die fünf Abgaben bilden gleiche Anteile. Pro Abgabe: **Fachgespräch 70 %, Code 25 %, PDF 5 %** innerhalb der Praktikumswertung (**P v1.6, S. 2–3 am Original-PDF geprüft**; bei späterer Kursfassung erneut abgleichen). Fachgespräch individuell; Code/PDF gruppenweise. Die Klausur muss bestanden werden. Codeabgabe im Gruppen-GitHub-Repository per Tag, PDF mit Antworten auf die kursiv gesetzten Fragen unter `docs/`; Details/aktuelle Termine im Moodle-Kurs. Keine privaten Punkteschemata übernehmen.

## Allgemeine Lehrvideo-Lernziele (didaktische Ableitung, kein wörtlicher Syllabus)

- Die **Signal- und Datenwege** auf Blockschaltbild-/Registerebene erklären können, bevor HAL-Aufrufe gezeigt werden.
- Ein C-/HAL-Modul in Schnittstelle und Implementation unterscheiden und zugehörige Peripherieressourcen benennen.
- Die Bedeutung von **Takt, Datentyp, Referenz, Polling, DMA, Interrupt und Nebenläufigkeit** an einem konkreten Beispiel verstehen.
- Technische Aussagen durch **Originalquellen** nachvollziehen und Demonstrationsannahmen von realer Boardkonfiguration trennen.

Nicht Ziel der Videos: vollständige, direkt kopierbare Lösungen zu laufenden Abgaben liefern. Videos erklären Konzepte, Fehlerbilder und Prüfschritte, lassen aber bewertete Implementierungsentscheidungen bei den Studierenden.

## Produktionsplanung pro Episode

Dokumentiere: (1) Bezug auf öffentliches Aufgabenblatt/Kapitel, (2) Vorwissen, (3) maximal 2–4 konkrete Lernziele, (4) ein zentrales fachliches Modell, (5) Beispielannahmen, (6) Primärquellen, (7) bewusst **nicht** gezeigte Lösungen, (8) überprüfbare Verständnisfragen.
