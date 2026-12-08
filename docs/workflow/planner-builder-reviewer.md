# Planer–Builder–Reviewer

Verbindlicher Workflow für #17 und folgende Arbeitspakete (vereinbart am 08.12.2026).
AGENTS.md und bestehende Freigaben gelten weiterhin.

## Rollen und Übergaben

- **Planer (zentraler PES-Web-Chat):** Wissenschaft, Architektur, Quellen, Scope,
  Abhängigkeiten, Akzeptanzkriterien und Freigabegrenzen klären; konkreten Handoff
  in GitHub-Issue hinterlegen. Keine zweite Grundsatzplanung beim Builder.
- **Builder (frischer, begrenzter Web-Chat mit GitHub-Connector):** aktuellen
  main-SHA, offene PRs und Issues prüfen, einschlägige Dateien lesen. Eigene Branch,
  kleine nachvollziehbare Commits, Draft-PR gegen main. Tests und echte Ergebnisse
  dokumentieren; fehlende Prüfungen ausdrücklich offen lassen. Kein Merge,
  kein Schließen des Issues, keine Änderungen fremder Repositories.
- **Reviewer (unabhängiger Chat):** Anforderungen, Quellen, Diff und echte
  Evidenz auf konkretem Head-SHA prüfen; Findings mit Schweregrad und Datei/Zeile,
  Reproduktion und Auswirkung. Keine eigene Implementierung in derselben
  Review-Runde. Kritische Änderungen bei Bedarf in frischem Review ohne
  Builder-Argumentation beurteilen. Neuer Head erfordert erneute Prüfung.
- **Projektleitung:** entscheidet Merge, fachliche/visuelle Abnahme, Kosten und
  Veröffentlichung. Erfolgreicher CI-Lauf ersetzt keine Freigabe.

## Werkzeugwahl

Web-first für abgegrenzte Code-/Dokuaufgaben und CI. Codex-on-demand nur mit
konkretem Mehrwert (lokale Arbeitskopie, Host-/GPU-/Renderzugriff, komplexe
Integration). Zuerst reproduzierbare Skripte und direkte lokale Befehle; eng
begrenzte Aufträge statt erneuter Gesamtplanung. Keine kostenpflichtigen Dienste,
TTS, vollständige Render oder Veröffentlichungen ohne gesonderte Freigabe.
GitHub-Issues und PRs sind die dauerhafte Übergabequelle. Keine Secrets,
internen Bewertungsdaten oder großen Renderartefakte in Git.

## Vorlagen

**Planer-Handoff im Issue:** Ziel; Nicht-Ziele; Basis/Referenzen; konkrete Dateien
und Schnittstellen; technische Entscheidungen; Akzeptanzkriterien; getrennte
Web-/Hostprüfungen; Risiken; Freigabepunkte.

**Builder-Handoff im Draft-PR:** Referenz auf Issue/Epic (kein Closing-Keyword);
Base- und Head-SHA; Änderungsliste; begründete Entscheidungen/Abweichungen;
tatsächlich ausgeführte Befehle mit Ergebnissen/CI-Links; offene Prüfungen
und bekannte Risiken; reproduzierbare lokale Validierung; Reviewer-Auftrag.

**Reviewer-Handoff:** geprüfter Head-SHA; Findings (kritisch/hoch/mittel/niedrig,
Datei/Zeile, Reproduktion, Auswirkung); bestätigte Evidenz; fehlende Evidenz;
Empfehlung (Änderungen nötig / zur Entscheidung bereit), ohne Merge.

## Status und Freigaben

Draft bleibt bis unabhängiger Review und erforderlicher Hostvalidierung offen.
Nicht erfüllte Kriterien bleiben offen. Nacharbeit erfolgt durch Builder mit
aktualisiertem Head und Prüfbericht. Für #17 gelten die getrennten Freigaben A–F
und der separate Host-/GPU-Benchmark in #19. Keine automatische Abnahme durch
Erstellen eines PR oder erfolgreiche Tests.
