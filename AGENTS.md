# AGENTS.md – PES-Lehrvideos

## Auftrag und Arbeitsweise

Dieses Repository ist eine eigenständige Remotion-/React-/TypeScript-Produktion für wissenschaftlich korrekte, deutschsprachige Lehrvideos zum Praktikum Eingebettete Systeme (STM32F429). Antworte auf Deutsch und arbeite im Regelfall selbstständig: notwendige Projektdateien bearbeiten, Tests ausführen und Ergebnisse nachprüfen, ohne für jeden kleinen Schritt nachzufragen. Frage bei echten fachlichen Mehrdeutigkeiten, kostenpflichtigen externen Diensten oder sicherheitsrelevanten Aktionen nach.

Das produktive, von Hermes-Agent/Telegram verwendete Nachbarprojekt `~/projects/remotion` NICHT bearbeiten, nicht umkonfigurieren und keine dortigen Prozesse beenden. Keine Änderungen außerhalb dieses Git-Repositorys, sofern der Auftrag sie nicht ausdrücklich verlangt. Keine Administratorrechte, kein globales Update, kein `--yolo`, kein `danger-full-access` und keine pauschale Deaktivierung der Chromium-/Host-Sandbox. Bestehende Änderungen anderer Akteure stets respektieren.

Für arbeitsteilige Änderungen gilt der [Planer–Builder–Reviewer-Workflow](docs/workflow/planner-builder-reviewer.md): Web-first, Codex-on-demand, eigene Branch/Draft-PR, unabhängiger Review und explizite Projektleitungsfreigabe. Kein automatischer Merge oder Issue-Abschluss.

## Fachliche Korrektheit (nicht verhandelbar)

- STM32F429-Referenzhandbuch **RM0090**, Datenblatt, Board-Schaltplan und Praktikumsunterlagen als Primärquellen verwenden. Timer sind MCU-Peripherie, nicht Teil des Cortex-M4-Kerns.
- Annahmen, Betriebsarten, Timer-Kanäle, Einheiten, Taktquelle und Quellen pro Episode dokumentieren. Keine erfundenen Messdaten und keine als echt ausgegebenen simulierten Oszilloskopaufnahmen.
- Timer-Takt und APB-/TIMPRE-Taktbaum tatsächlich herleiten oder eine Beispielannahme ausdrücklich kennzeichnen. Für Upcounting mit passender Betriebsart prüfen: `f_CNT = f_TIM/(PSC+1)`, `f_PWM = f_CNT/(ARR+1)`, `D = CCR/(ARR+1)` für PWM Mode 1 bei den angegebenen Polaritätsannahmen.
- Wichtige Unterscheidung: Die vorhandene Demo nutzt **CCR1** als mathematisches Beispiel. Beim im Praktikum verwendeten DOT-Segment an **PE11** handelt es sich um **TIM1_CH2 / CCR2 / AF1** mit Low-Active-Ansteuerung und zusätzlicher Digit-Select-Logik. Diese Kontexte nicht vermischen; für das reale TIM1_CH2-Pinsignal müssen `TIM1_BDTR.MOE=1` und `TIM1_CCER.CC2E=1` gelten (ggf. durch HAL gesetzt). **PE11 ist auf dem Discovery-Kit auch mit SDRAM-D8 verbunden**; keine gleichzeitige aktive FMC-SDRAM-Nutzung behaupten.
- Modelle als reine, deterministische TypeScript-Funktionen ohne Remotion-Abhängigkeit implementieren. Grenzfälle und fachliche Invarianten mit Tests prüfen; Animationen aus dem tatsächlich berechneten Zustand ableiten.
- Zeitlupe, Vereinfachung, Annahme und reale Frequenz eindeutig unterscheiden. Signalzustände und Beschriftungen müssen zum angezeigten CNT/ARR/CCR-Zustand passen.

## Remotion, Darstellung und wiederverwendbarer Code

- Die projektlokalen Remotion Skills unter `.agents/skills/` nutzen; für passende Arbeit zuerst `remotion-best-practices/SKILL.md` und die einschlägigen Referenzen lesen. Skills sind Anleitung, kein Renderprogramm.
- Episoden in `src/episodes/`, Visualisierungen in `src/components/`, fachliche Modelle in `src/models/` und künftige Audioadapter in `src/audio/` halten. Gemeinsam verwendbare React-Komponenten möglichst unabhängig von Remotion und Timing entwickeln.
- Standardformat: **1920×1080, 30 fps**; konsistentes Designsystem, sichere Bildränder, ausreichender Kontrast. Fließtext/Code in Full-HD normalerweise mindestens ca. 30 px, sofern die konkrete Layoutprüfung Lesbarkeit bestätigt.
- Animationen deterministisch über `useCurrentFrame()`/Frame-Berechnungen realisieren, nicht durch nichtdeterministische CSS-Timer. Szenen-Länge, Code-Markierungen und Audio synchron halten.
- Storyboard, Fachquellen und Sprechertext pro Episode in `docs/` ablegen. Deutsche TTS mit englischen technischen Fachbegriffen gesondert auf Aussprache testen. Provider über Adapter austauschbar halten; keine API-Keys ins Git und keine kostenpflichtigen TTS-Aufrufe ohne Zustimmung.

## Verbindliche Qualitätskontrolle

1. Vor Abschluss der Arbeit mindestens `npm run typecheck`, `npm run lint`, `npm test` und bei Composition-Änderungen `npm run compositions` ausführen, soweit die Umgebung es zulässt.
2. Bei **jeder neuen oder deutlich geänderten Video-Szene** repräsentative PNG-Stills erzeugen (`npx remotion still <Composition-ID> <temporärer-pfad>.png --frame=<gültige Frame-Nummer>`). Anfang, Hauptzustände, mathematische Extremwerte und Übergänge prüfen.
3. Erzeugte Bilder **tatsächlich mit einer verfügbaren Bild-/Screenshot-Ansicht betrachten**; bloßes Vorhandensein von PNG-Dateien oder Metadaten ist keine visuelle Prüfung. Textgröße, Überlagerungen, abgeschnittene Elemente, Kontrast, Code-Lesbarkeit und Signal-/Zähler-Konsistenz kontrollieren. Mehrere aufeinanderfolgende Frames für Bewegungen ansehen und erkannte Probleme korrigieren.
4. Wenn kein Bildbetrachter verfügbar ist, dies ausdrücklich melden und keine visuelle Inspektion behaupten. Bei einer vollständigen Episode auch die Audio-/Videotimeline prüfen; finalen MP4-Export ausführen, wenn der Nutzer ihn beauftragt (die bloße Erstellung eines Entwurfs verlangt zunächst keine komplette Langfassung).
5. Für kurze lokale Render-/Exporttests die vorhandenen npm-Skripte und möglichst `/tmp` bzw. `out/` verwenden; mit `ffprobe` Codec, Auflösung, Dauer und Audio prüfen, wo sinnvoll.
6. Wird Chromium **innerhalb der Codex-Linux-Sandbox** mit `Operation not permitted` blockiert, nicht ohne Diagnose behaupten, ein weiteres `writable_root` oder `network_access` würde dies beheben. Für genau den erforderlichen Render-Befehl die vorgesehene **geprüfte Eskalations-/Freigabestrecke** nutzen (automatische Prüfung, soweit unterstützt; sonst gezielte Freigabe). Keinesfalls global `--no-sandbox` oder `--dangerously-bypass-approvals-and-sandbox` setzen. Wenn das nicht möglich ist: Test als nicht ausgeführt kennzeichnen und sicheren Host-Befehl nennen.
7. Abschließend kurz die tatsächlich betrachteten Frames, Testausgaben, Fehler, Korrekturen und noch ungeprüften Punkte berichten.

## Git, Berechtigungen und Sicherheit

- Vor Änderungen `git status --short` und relevante Dateien prüfen. Keine Benutzeränderungen überschreiben, kein Force-Push, kein `git reset --hard`, kein pauschales Löschen, keine unnötigen Änderungen an `.git`, `.agents`, `.codex` oder außerhalb des Workspaces.
- `node_modules/`, `out/`, Caches, temporäre Dateien und Geheimnisse bleiben unversioniert. Externe Medien nur mit passenden Nutzungsrechten verwenden.
- Commits/Pushes nur, wenn der Auftrag das ausdrücklich einschließt; ansonsten einen sauberen Diff bereitstellen. Für `.git`-Schreibzugriff können trotz `workspace-write` gesonderte Freigaben erforderlich sein.
- Routineaktionen innerhalb des Workspaces ohne zusätzliche Rückfragen ausführen. Das projektlokale Codex-Profil hält `on-request` plus `auto_review` für tatsächliche Berechtigungsüberschreitungen; es ersetzt keine Sicherheitsgrenzen.
- Projektspezifische Codex-Konfiguration und Hinweise: `.codex/config.toml` und `docs/codex-konfiguration.md`.

## TTS-Workflow

- Vorläufiger Standard ist `google/gemini-3.8-flash-tts` über OpenRouter `/api/v1/audio/speech`; Vorläufige Standardstimme ist `Charon` (männlich), bevorzugte Alternative `Kore` (weiblich). Stimme und Modell konfigurierbar halten und die aktuellen Stimmen im Modellkatalog prüfen.
- Sprechertexte segmentweise mit stabilen IDs pflegen; gemessene Audio-Dauern und definierte Pausen für die Timeline nutzen. `npm run tts:sample` zeigt ohne `--generate` nur eine Vorschau. API-Schlüssel ausschließlich aus der Umgebung; kostenpflichtige Generierung und anschließende Hörprobe nur nach gesonderter Freigabe.

- Für zusammenhängende Sprecherpassagen nach Möglichkeit mehrere Sätze in einer einzigen TTS-Anfrage generieren. Die Aufteilung von Sprechertext, didaktischen Abschnitten und Animationen erfolgt unabhängig voneinander. Satzweise TTS-Generierung ist nicht der Standard. Zeitanker nur manuell oder durch gesondertes Alignment bestimmen; niemals aus der Gesamtdauer als präzise Satzgrenzen schätzen.

## Fachliche PES-Wissensbasis – verpflichtender Leseweg

- **Vor Konzeption oder wesentlicher Änderung einer fachlichen Videoepisode** zuerst [`docs/pes/INDEX.md`](docs/pes/INDEX.md), [`docs/pes/quellenregister.md`](docs/pes/quellenregister.md) und die passende Fachdatei lesen. Bei Code-/Board-Aussagen zusätzlich Coderichtlinien und Hardwaredatei heranziehen.
- Die öffentliche, laufend aktualisierte Materialquelle ist **https://github.com/thm-pes/materialien** (Aufgabenblätter 1–5, Praktikumsanleitung, RM0090, Datenblatt, Schaltpläne). **Original-PDF und aktuelle Aufgabenstellung vor fachlichen Entscheidungen prüfen**; Wissenszusammenfassungen sind kein Ersatz für Primärquellen. Moodle hat Vorrang bei Terminen/aktueller Organisation.
- Für jede Episode konkrete Quellen (Datei, Kapitel/Seite bzw. Tabelle, mit Material-Commitstand), Hardware-/Takt-/Polaritätsannahmen, Grenzfälle und offene Verifikationspunkte festhalten. Widersprüche offen nennen; keine erdachten Pins, Registerwerte, Takte, Messungen oder Aufgabeninhalte.
- **Freigabestopp:** Sind für eine **reale Hardwaredarstellung** wesentliche Pinbelegungen, Board-Verdrahtungen, Spannungspegel, Takte, Polaritäten oder Ressourcenkollisionen **OFFEN**, die Darstellung nicht als verifiziertes Boardverhalten veröffentlichen. Primärquelle und ggf. Firmware prüfen oder eine ausdrücklich gekennzeichnete abstrakte Simulation zeigen. Offene Blocker vor der finalen Episode dokumentieren.
- **Vertraulichkeit:** Keine internen Musterlösungen, Bewertungsschemata, individuellen Korrekturen oder studentischen Daten ins Video-Repository übernehmen, auch nicht in PR-Beschreibungen oder generierte Medien. Erklärvideos vermitteln Grundlagen, keine vollständigen Lösungen laufender Abgaben.
- Bezeichne STM32-MCU-Peripherie nicht als Teil des Cortex-M4-Kerns. Unterscheide idealisierte Modellzustände von realem GPIO-Pegel und sichtbarer Wirkung am Hardwareaufbau.
