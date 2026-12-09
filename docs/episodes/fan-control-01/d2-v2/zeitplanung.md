# Szenen- und Zeitplanung

**D2-v2 · 09.12.2026 · abschließender redaktioneller Entwurf, nicht freigegeben.** #24 / Draft #34, Basis `20db3832ad2acbea1753e0f24dbdcce8922c20db`; [verbindlicher Planer-Re-Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6260109996), [Independent Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6259715139) ergänzend. D1/D2-v1 bleiben erhalten. Nur Planung, kein TTS/Code/Render/Merge/Selbstfreigabe.

Whitespace-Zählung: 2187 Wörter (2029 außerhalb S04), 76 Beats. S04 2273f/30=75,767 s inkl. 4+1 s; außerhalb S04 113 s explizite Q-Stille (inkl. S06.04 3 s Ruhe + 5 s Bewegung), 8×2,5 s Szenenabstand, Titel 5 s, Quellen 10 s; 2×3 s interne Kapitelholds vor S05.11/S06.06. Kapitel I im Titel, II/III in vorhandenen Szenenpausen. Bei 130 W/min 2029×60/130 + 113 + 75,767 + 20 + 15 + 6 = 1166.23 s = **19:26**. Sensitivität 120/140 W/min: 20:44/18:19. Zusätzlich 15–35 s Reserve für nicht durch Sprache/Q gedeckte Formel-Holds und erforderliche Modellbewegung, damit **19:41–20:01**. Der Richtwert 18–19 min wird bei konservativen 130 W/min überschritten; bewusst kein Speed-up oder Entfall von Pflichtversuchen/Lesepausen. Zahlen-/Einheitenaussprache und Alttondauer können die Schätzung verschieben. Keine gemessenen Startzeiten.

| Szene | Schwerpunkt | Wörter | Sprechbudget s | Q s (außer S04) | interne Holds s | Planfenster ca. |
|---|---|---:|---:|---:|---:|---|
| S01 | Ausgangsfrage | 131 | 60.5 | 5 | 0 | 0:05–1:10 |
| S02 | PWM und Trägheit | 139 | 64.2 | 6 | 0 | 1:13–2:23 |
| S03 | Tacho | 224 | 103.4 | 11 | 0 | 2:26–4:20 |
| S04 | Steuerung und Regelung | 158 | 75.8 | 0 | 0 | 4:23–5:38 |
| S05 | P-Regler | 583 | 269.1 | 30 | 3 | 5:41–10:43 |
| S06 | I-Anteil und PI | 299 | 138.0 | 21 | 3 | 10:45–13:27 |
| S07 | Digitaler Regler | 247 | 114.0 | 7 | 0 | 13:30–15:31 |
| S08 | Grenzen und Windup | 215 | 99.2 | 11 | 0 | 15:33–17:24 |
| S09 | Transfer | 191 | 88.2 | 22 | 0 | 17:26–19:16 |

Sieben Denkpausen unverändert: S01 5 s, S03 5 s, S04 4 s, S05 4 s, S06 4 s, S09 Tacho 8 s, S09 AW 5 s. 2,5 s Szenenpausen zusätzlich zur geschützten S04-Sekunde. H kann Sprache überlappen; wichtige Formel-Reveals ruhiger Fokus ≥3 s, Q am selben Anker anrechnen. Reserve ist Schätzung, kein Nachweis ausreichender Lesezeit. S06 getrennte Ruhe/Bewegung schon in Q. Nach Freigabe PCM-Sampledauer und Stille auf 30 fps aufrunden, Offset-/Ankerplan neu erzeugen; SRT aus realen Wortzeiten (max. 2×42 Zeichen, 24 Zeichen/s), S04 lokale Cues unverändert. Keine Zeitstempel aus Wortbudget ableiten.
