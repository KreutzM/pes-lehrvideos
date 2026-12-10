# Audioproduktions- und Retake-Plan

**D2-v1 · 09.12.2026 · redaktioneller Entwurf, nicht freigegeben.** Refs #24 / Draft #34. Basis `80179e26104fe01db5309e25abcd9015f2f4af6e`; [verbindlicher Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6258694565). Nur Planung; kein TTS, keine Implementierung, keine Selbstfreigabe. Alte Dateien und Produktionsartefakte unverändert.

**Keine Aufnahmen erzeugt oder bearbeitet.** Alte Freigabe für 14 POSTs ist verbraucht. Neue IDs sind Plan-IDs, nicht TTS-Inputdateien. U = unverändert wiederverwendbar, E = Ergänzung, N = Neuaufnahme nur falls nötig, T = technische Korrektur. S04 U/T, Original-WAVs/Alignment/Props/4-s-Pause erhalten; Gain erst nach Vergleich mit Referenz, keine interne Timingänderung. S01-a/b und S09-a/b ebenfalls wortgleich, U/T nach Hörprüfung; neuer Intro-Clip S01 ist E, keine Aufnahme der alten zwei S01-Passagen nötig. S09-b Fragewechsel technisch vor Satzbeginn; geplante 3 s Zusatzpause an sicherer Satzgrenze für Lösungsbild nutzen, ohne neue TTS. Bei den übrigen Passagen N ist die neue zusammenhängende Textfassung Kandidat, keine automatische Neugenerierungsanweisung. Vor Kostenfreigabe wortgleiche Satzfolgen als E/U-Spleißkandidaten mit vollständiger Hörprobe prüfen. Keine künstlichen Wort-Schnitte, kein Stückwerk bei erkennbarer Stimmänderung. Falls Ergänzung und Anschlüsse passen, nur E aufnehmen. Wenn Sinn, Frage, Reihenfolge oder Prosodie nicht mehr passen, entsprechende Passage N. Die folgenden Zeilen dokumentieren jede alte Passage und die aus dem Review stammenden AAC-LUFS (keine eigenen Messungen).

| Alt-ID | LUFS AAC (Review) | rechnerisches Δ zu −19 LUFS [dB] | Redaktioneller Vorschlag |
|---|---:|---:|---|
| s01-a | -18.9 | -0.1 | U/T s01-a; E d2-s01-intro davor |
| s01-b | -20.7 | +1.7 | U/T s01-b unverändert |
| s02-a | -19.8 | +0.8 | N d2-s02-a/b (Rechenbeispiel, Split) |
| s03-a | -20.8 | +1.8 | N d2-s03-a (Flankenfrage); notwendige Textänderung |
| s03-b | -19.4 | +0.4 | N d2-s03-b/c (Wrap/Timeout/Median) |
| s04-a | -19.2 | +0.2 | U/T s04-a vollständig, keine neuen Calls |
| s04-b | -19.4 | +0.4 | U/T s04-b vollständig, keine neuen Calls |
| s05-a | -18.6 | -0.4 | N d2-s05-a/b/c (Index, vier Gleichungen, Herleitung, M3); notwendige Textänderung |
| s05-b | -22.6 | +3.6 | N d2-s05-d (Hochgain) |
| s06-a | -20.4 | +1.4 | N d2-s06-a/b (geänderte Zustandsfolge); notwendige Textänderung |
| s06-b | -19.2 | +0.2 | N d2-s06-c (Band/Zoom) |
| s07-a | -21.1 | +2.1 | N d2-s07-a/b (Reihenfolge/MCU) |
| s08-a | -18.1 | -0.9 | N d2-s08-a/b/c (Clip, Rücksprung, AW); notwendige Textänderung |
| s09-a | -19.4 | +0.4 | U/T s09-a unverändert |
| s09-b | -16.9 | -2.1 | U/T s09-b unverändert; Formel sichtbar, Fragewechsel technisch |
| s09-c | -19.1 | +0.1 | N d2-s09-c (Transfer/Synthese) |

Δ ist lediglich eine rechnerische Diagnose relativ zum bereits mit −3 dB abgespielten AAC, **kein** anzuwendender Roh-WAV-Gain. 5,7 LU Spannweite, besonders s05-a/b 4 LU, s07→08 3 LU. Technische T-Maßnahmen: PCM pro Passage EBU R128 (I, Kurzzeit, LRA und True Peak) messen; Clip/Verzerrung, Wortanfänge/-enden, natürliche Pausen und tatsächlichen Sprecherklang hören. Zielvorschlag −19 LUFS ±1 LU für vergleichbare gesprochene Passagen, True Peak nach AAC ≤−2 dBTP (−1,5 dBTP nur nach Freigabe), Headroom geht vor Zielwert. Gain pro Passage bestimmen, keine pauschalen −3 dB, sanfte Pegelübergänge nur in Pausen; dezente Dynamik/EQ nur bei hörbarem Bedarf und dokumentieren. Geclippte PCM-Spitzen nicht durch Absenken als repariert bezeichnen; N nur nach Hörbefund. S04 nach Möglichkeit unverändert (AAC −19,2/−19,4 bereits im Zielkorridor). Referenz S04 auf gleichen Abhörpegel bringen, Blindvergleich an Übergängen, keine Time-Stretch/Voice-Konversion. Roh-WAVs unangetastet.

## Einheitliche Stilvorgabe

Charon, bisheriges Modell google/gemini-3.8-flash-tts via vorhandener Pipeline; keine neue Stimme oder Provider. Instruktion für alle genehmigten Passagen: „Sprich den vollständigen deutschen Text wortgetreu. Ruhig, sachlich, zugewandt und gleichmäßig, wie in der abgenommenen S04-Referenz. Keine Werbe- oder Erzählstimme, keine dramatische Betonung. Verständliche Zahlen, Einheiten und Fachwörter, natürliche Satzpausen. PWM als einzelne Buchstaben, P und I getrennt, K P und K I, T a, Tau, Tacho, Clip, High und Low konsistent. Keine Zusatzsätze, Musik oder Effekte.“ Sprechertext ohne Regieanweisungen; Regiepausen separat schneiden, tatsächliche natürliche Stille berücksichtigen ohne Mindestpause zu unterschreiten. Gleiche Modell-/Voice-/Instruktionsversion, Parameter und Manifest dokumentieren.

## Kosten-/Passagenplanung

19 zusammenhängende neue/ergänzende Kandidaten (maximal 19 initiale Requests, falls jede neue Passage vollständig benötigt wird; **nicht genehmigt**). Neuaufnahmemenge bewusst offen bis Altton-Sichtung. Priorität N: D34-3 S05, D34-4 S03/S06/S07/S08/S09; S01 E-Einleitung tatsächlich zusätzlich, Altpassagen S01-a/b und S09-a/b wortgleich geprüft; S02 Ergänzungen bevorzugt, wo Schnitt hörbar unauffällig. Weitere E-Kandidaten nach möglicher wortgleicher Textanpassung (noch nicht freigegeben): S02 Trägheit; S03-b Capture/EXTI-Abschnitt nur wenn wortgleich; S05-b Hochgain-Sätze nur falls wortgleich; S06-b Band-/Peak-Sätze; S07 MCU-Pfad; S08 AW-Grundidee; S09 Transfer. Bei nicht wortgleichem Text nicht stillschweigend mischen: entweder D2-v1-Text gezielt nach Reviewer-Freigabe anpassen oder N. Technische T-Korrektur kann alle alten Audios unabhängig von Neuaufnahmebedarf betreffen; keine neue Generierung allein wegen Gain/Pausen. Vergleichbare Passagen in einem Request, nicht Satz für Satz. Vor jeder Anfrage Wortlaut, freigegebene ID, Anbieterpreis/Token-/Zeichenbudget und maximale Zahl genehmigen; kein automatischer Retry. Kosten aktuell nicht verifiziert, kein Preis geraten.

Passagenkandidaten: d2-s01-intro, d2-s02-a, d2-s02-b, d2-s03-a, d2-s03-b, d2-s03-c, d2-s05-a, d2-s05-b, d2-s05-c, d2-s05-d, d2-s06-a, d2-s06-b, d2-s06-c, d2-s07-a, d2-s07-b, d2-s08-a, d2-s08-b, d2-s08-c, d2-s09-c.

## Nach separater Freigabe

Altes Produktionsverzeichnis nur lesend sichern: Roh-WAVs, Manifest, WhisperX-Wortzeiten, Props, Syncplan, SRT, MP4, Sidecar und Hashliste; neuer frischer D2-Ausgabepfad. Keine Schlüssel/Medien ins Git. S04 WAVs 22,56/48,18 s, 158 Wortzeiten gegen vorhandene Hashes prüfen. Alte MP4 SHA256 4e0fd236d7ad85f1c6f1b62628bb3496669093561b1bcbaf6a72ca088bd5c3f8; SRT e659cc78a5a6f04e90a5eecdf3b50fb21ee7a9a8bc7ce34101976a852de7fc5d. Erst unabhängiger Text-/Regie-/Retake-Review und Projektleitungsfreigabe, dann gezielte Generierung, tatsächliches WhisperX-Alignment, Korrektur fehlender Wörter/Anker und SRT. Frischer vollständiger HD-Review, unabhängige audiovisuelle Prüfung und menschliche Abnahme D; keine Master-/Publikationsfreigabe. Rohdateien hier nicht zugänglich, kein Hörvergleich/keine Pegelmessung ausgeführt.
