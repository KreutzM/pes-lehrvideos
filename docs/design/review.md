# Builder-Handoff · #20 · Review erforderlich
Basis cbc0c9ed1b26b7a5f4833c131792e7dd05fa0d9b; Branch builder/20-scientific-design-system. Vor Branch-Erstellung entsprach main exakt der Basis und die Liste offener PRs war leer. Aktueller Head und Diff im Draft-PR. Keine Änderungen an Root, Paketdateien, CI, Renderpipeline, numerischem Modell, Legacy-PWM oder Owli. Kein Merge/Close. Keine Ausgaben für TTS/KI-Bilder.

## Was geliefert ist
Neue Tokens, Geometrie-/Zeit-/Formatfunktionen, SVG/React-Komponenten, Branding- und Thumbnail-Konfiguration, 42-s-Preview-Export, synthetische Fixture, reine Node-Tests, Schnittstellen/Asset-Protokoll. Kein vollständiger Demonstrator, kein Fachmodell und keine tatsächlichen Medien. Keine externe Dependency. Review der Owli-Quelltexte und schriftlichen Prüfberichte, nicht eigene Sichtung der dortigen Render.
Bewusste Grenzen: feste SVG-Labelzonen, keine automatische Textmessung, keine Formelsatzbibliothek, kein 3D, keine automatische Branding-Freigabe. Production muss Event-Adapter, numerische Stützpunkte, gehaltenen Messwert, M3-H/M4/M4-R und exakte M2-Referenzen aus #22 übernehmen. Preview veranschaulicht Komponenten, nicht das vollständige freigegebene Storyboard. Lange Titel und Vergleichslabels als Stressfixture; weitere echte Übersetzungen/Labelkonstellationen offen.

## Prüfstatus zum Zeitpunkt des Commits
- [x] Repo-Regeln/Handoff gelesen, Pfad-Scope bewusst eingehalten, Quelltext erstellt.
- [x] Rechnerische Stichprobe der Randfarbe #597284 auf Navy/Panel über Code-Mode: ca. 3,58:1 / 3,10:1; keine tatsächliche Bildmessung.
- [ ] npm run typecheck, npm run lint, npm test, npm run compositions und CI-PWM-Smoke: im Web-Builder nicht lokal ausgeführt. Tatsächlicher CI-Stand wird im PR vermerkt; kein Test als bestanden vorausgesetzt.
- [ ] DesignPreview registriert (separater Integration-PR nach Reviews).
- [ ] 1080p-/720p-Stills erzeugt und tatsächlich betrachtet (Web-Connector ist kein Renderhost).
- [ ] Bewegung, Graustufen, Langtext, Untertitel-Spielerprobe, Schriftfallback, exakte Bild-/Layoutgrenzen, Legacy-PWM visuell reproduziert.
- [ ] Asset-/Marken-/Publikationsfreigabe durch Projektleitung. Keine Freigabe B.

## Reproduktion auf erlaubter Arbeitskopie
Auf geprüftem Branch/Head, bestehende Node-24-Umgebung, ohne Paketupgrade:
```bash
git status --short
git rev-parse HEAD
npm ci --no-audit --no-fund
npm run typecheck
npm run lint
npm test
npm run compositions
```
npm ci nur bei fehlender Installation/auf isolierter Arbeitskopie, nicht unaufgefordert Produktionshost verändern. CI führt die Prüfungen und bisherigen PWM-Smoke unverändert aus. Pure Tests zusätzlich gezielt:
```bash
node --experimental-strip-types --test tests/design-*.test.ts
```

## Koordinierte Integration (noch nicht ausgeführt)
Planer/#19 registriert nach den unabhängigen Reviews DesignPreview mit previewDurationInFrames=1260, fps=30, 1920×1080 und HD-Variante 1280×720 (z.B. IDs ScientificDesignPreview und ScientificDesignPreviewHD). defaultProps={longText:false}. Kein Registry-Eingriff in diesem Branch. Ein 3D-Integrationsslot ist später zu prüfen. Ausgaben neu, außerhalb Git; CLI-Flags ggf. gegen vorhandenes Remotion-Profil prüfen.
```bash
OUT="$(mktemp -d)"
for id in ScientificDesignPreview ScientificDesignPreviewHD; do
  for f in 0 29 30 59 60 90 150 179 180 210 330 359 360 390 480 510 539 540 599 600 689 719 720 749 750 779 780 809 810 869 870 899 900 930 1050 1079 1080 1169 1170 1200 1259; do
    npx remotion still "$id" "$OUT/$id-$f.png" --frame="$f"
  done
  for f in 150 330 510 690 870 1050 1200; do
    npx remotion still "$id" "$OUT/$id-long-$f.png" --frame="$f" --props='{"longText":true}'
  done
done
```
Das ist ein Prüfvorschlag, keine ausgeführte Befehlsfolge. Kurze Bewegungsproben nur für benötigte Übergänge, kein Vollvideo: z.B. 29–61, 599–601, 749–811, 1168–1172, nach vorhandenen sicheren Renderprofilen. Keine Sandbox-Deaktivierung. Stills/Clips öffnen und beurteilen; bei 720p auch kleine Playeransicht und separate 2-Zeilen-SRT zuschalten. Graustufenkopien z.B. ffmpeg -i <still> -vf format=gray <neuer-still> (keine Originale überschreiben).

## Reviewer-Auftrag
Unabhängig prüfen: Pfade und Head, Typ-/Lint-/Testausgaben; keine Zukunftswerte bei Zwischenzeit und Reset, ZOH-Flanken und null-Lücken, sichtbare Grenzen und negative Fläche, Fehlerklammer, gleiche Zeitbasis und getrennte Zoommaßstäbe, keine Zahlen aus Fachmodell behauptet. Prüfe Vorzeichen und Energiepfad, v/u, Antwort erst ab Frame 1170. Review von Symbolen, Labels, Linienmuster und Fontgrößen in tatsächlich betrachteten Stills: Achsen-/Legendenüberlappung, Textreserve, keine Nutzung der unteren 173/115,33 px, Kontrast, 720p, Player-SRT, Marker in Graustufen, Endzustände/Übergänge. Dokumentiere Head, Frame/Resolution, Screenshotpfad, Findings und Schweregrad. Falls visuelle Prüfung nicht möglich: offen lassen. Erst danach Projektleitung über Integration und Abnahme entscheiden lassen. #20 bleibt offen.

## Nacharbeit D20-1 / D20-2 (Review 6241374525)
- D20-1: Gestaltungsmodul nach src/design/scientific-style.ts umbenannt, alle Imports umgestellt. Bestehende Secret-/Pfadvalidierung aus #18 bleibt bytegleich. Alter CI-Lauf 48065700398: typecheck/lint erfolgreich, 66/68 Tests; zwei collectInputs-Tests scheiterten am verbotenen Dateinamen, Discovery/PWM-Smoke übersprungen.
- D20-2: pure plotLegendLayout-Funktion mit festen 40-px-Einzelzeilen, 8 px Rand, separater Reservierung für jede Serie (Label/Wert), Differenz, Band und jedes Ereignis unabhängig vom Reveal. Zu kleine Höhe wird abgelehnt; Legendenzone begrenzt per Clip. Vergleichsplot auf 340 px, SplitView auf 230 px angepasst, übrige Preview-Plotgrößen unverändert. Pure Tests decken Grenzhöhen, gleichzeitige Zusatzzeilen, Mehrfachereignisse und Preview-Größen ab.
- Die neue CI-Evidenz wird im PR am konkreten Head dokumentiert, nicht als vorweggenommener Erfolg. I23-1 unverändert Integrationsaufgabe. Tatsächliche Schriftbreiten, vollständige Texte, Graustufen, Untertitel, Vergleichs-/Gain-/Clock-/Limits-Stills und Bewegung bleiben nach Registrierung offen.
