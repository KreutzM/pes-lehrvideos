# Szenen- und Zeitplanung

**D2-v1 · 09.12.2026 · redaktioneller Entwurf, nicht freigegeben.** Refs #24 / Draft #34. Basis `80179e26104fe01db5309e25abcd9015f2f4af6e`; [verbindlicher Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6258694565). Nur Planung; kein TTS, keine Implementierung, keine Selbstfreigabe. Alte Dateien und Produktionsartefakte unverändert.

Planung mit 1849 geschriebenen Wörtern außerhalb S04 (Whitespace-Zählung, Zahlen/Aussprache können länger dauern; schließt die wiederverwendeten Passagen ein), 95 s zusätzlicher Beat-Stille, S04 2273 Frames = 75.767 s inkl. vier Sekunden Denkpause und einer Sekunde Lesepause, acht Szenenschnitte à 2,5 s = 75 Frames, Titel 5 s, Quellen 10 s. Sprechdauerannahme 130 Wörter/min (historisch ca. 131 inkl. WAV-Pausen). Mindesthaltezeiten können mit Sprache überlappen; H-Defizite erst nach Alignment berechnen. Diese Schätzung ergibt **17:39**; bei 120/140 W/min 18:50/16:38. Zusätzlich 15–30 s Planreserve für nicht durch Sprache abgedeckte Mindesthaltezeiten (kein künstlicher Fülltext); Zielbudget damit ca. 17:54–18:09. Kein künstlicher Deckel, kein Speed-up. Die folgenden Zeitfenster sind Planbudgets ohne diese Reserve, keine gemessenen Startzeiten. S04-Dauer bleibt fix; alle globalen Offsets später neu bestimmen.

| Szene | Schwerpunkt | Wörter | Sprechbudget s | zusätzliche Stille s | Planfenster ca. |
|---|---|---:|---:|---:|---|
| S01 | Ausgangsfrage | 131 | 60.5 | 5 | 0:05–1:10 |
| S02 | PWM und Trägheit | 156 | 72.0 | 6 | 1:13–2:31 |
| S03 | Tacho | 211 | 97.4 | 11 | 2:33–4:22 |
| S04 | Steuerung und Regelung | 158 | 75.8 (inkl. Pausen) | 0 (bereits enthalten) | 4:24–5:40 |
| S05 | P-Regler | 507 | 234.0 | 24 | 5:43–10:01 |
| S06 | I-Anteil und PI | 275 | 126.9 | 18 | 10:03–12:28 |
| S07 | Digitaler Regler | 210 | 96.9 | 4 | 12:31–14:11 |
| S08 | Grenzen und Windup | 177 | 81.7 | 5 | 14:14–15:41 |
| S09 | Transfer | 182 | 84.0 | 22 | 15:43–17:29 |

Sieben Denkpausen: S01 5 s, S03 5 s, S04 4 s unverändert, S05 4 s, S06 4 s, S09 Tacho 8 s, S09 AW 5 s. Zusätzlich ruhige Rechnungs-/Lesehalte gemäß Regie. 2,5 s nach S01–S08 (S04 vorhandene interne Sekunde bleibt erhalten, kein Ersatz); keine Sprache, letzte sinnvolle Ansicht halten, Schnitt erst nach Stille. Kapitelgrenzen S01–S04 Grundlagen, S05–S06 Regelgesetz, S07–S09 Umsetzung/Transfer; Abschnittstitel bei Bedarf innerhalb der Pausen, keine neue Brandingzeit. Bei mehr als Zielbudget: Lernziele/Pflichtversuche nicht streichen; prüfen, ob Nebeninformationen wie Zählerwrap oder Polformel visuell kompakter erklärt werden können; ggf. längere Fassung von Projektleitung entscheiden lassen.

Nach Freigabe: tatsächliche PCM-Sampledauer + Stille + Holds auf 30 fps aufrunden, Offset-/Ankerplan neu erzeugen; keine Schätzung als Alignment übernehmen. SRT aus tatsächlichen Wortzeiten mit Pausenoffsets, alte 151 Cues nicht wiederverwenden außer unveränderte S04 lokal; max. zwei Zeilen à 42 Zeichen, 24 Zeichen/s laut bisherigem Vertrag. Neue Gesamtdauer transparent ausweisen.
