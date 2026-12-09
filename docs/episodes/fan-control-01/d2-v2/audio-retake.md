# Audioproduktions- und Retake-Plan

**D2-v2 · 09.12.2026 · abschließender redaktioneller Entwurf, nicht freigegeben.** #24 / Draft #34, Basis `20db3832ad2acbea1753e0f24dbdcce8922c20db`; [verbindlicher Planer-Re-Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6260109996), [Independent Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6259715139) ergänzend. D1/D2-v1 bleiben erhalten. Nur Planung, kein TTS/Code/Render/Merge/Selbstfreigabe.

**Konkreter Auftrag zur späteren Freigabe, nicht freigegeben.** Natürliche zusammenhängende Textblöcke; Satz-/Beat-Regie und TTS-Grenzen unabhängig. S04 unverändert weiterverwenden (2 WAVs, 2273f, 4+1 s, keine neue Anfrage). Andere Altaufnahmen nur bei wortidentischem Text, pegelgleichem Hörvergleich und sauberer Prosodie. Vor Auftrag S01/S09 prüfen; keine künstliche Stückelung. S01-Intro bleibt, weil es die Leitfrage etabliert. Bei unpassendem Anschluss den gesamten S01-Take statt Intro erzeugen; S09 Frage-/Antwortblock bei unsicherer Schnittgrenze als ganzer Take ersetzen. Pausen/Gain allein sind T, keine TTS. U=unverändert, E=Ergänzung, N=Neuaufnahme, T=technisch.

## Konkrete Passagen

Input exakt angegebene Beats des [Sprechertexts](sprechertext.md), in Reihenfolge, je ein Leerzeichen zwischen Absätzen; ohne IDs, Regie, Titel/Pausenmarkup. Zeichen = Unicode-Codepoints inkl. Leerzeichen, ohne Stilprompt/JSON; Wörter = Whitespace. Fallbacks alternativ (S01) bzw. zusätzlich (S09), vor Auftragsfreigabe auswählen; keine automatischen Retries. Lange Takes nur an sicheren Satzgrenzen für echte Lese-/Denkpausen trennen; keine geschätzten Wortzeiten.

| neue ID | Beats | Wörter | Zeichen | Typ |
|---|---|---:|---:|---|
| d2v2-s01-intro | S01.00–S01.00 | 21 | 151 | E |
| d2v2-s02 | S02.01–S02.06 | 139 | 1120 | N |
| d2v2-s03-frage | S03.01–S03.02 | 47 | 358 | N |
| d2v2-s03-messung | S03.03–S03.08 | 177 | 1508 | N |
| d2v2-s05-gesetz | S05.01–S05.04 | 128 | 844 | N |
| d2v2-s05-fehler | S05.05–S05.10 | 235 | 1595 | N |
| d2v2-s05-gain | S05.11–S05.12 | 80 | 583 | N |
| d2v2-s05-abtastung | S05.13–S05.16 | 140 | 992 | N |
| d2v2-s06-speicher | S06.01–S06.05 | 134 | 915 | N |
| d2v2-s06-vergleich | S06.06–S06.10 | 165 | 1216 | N |
| d2v2-s07 | S07.01–S07.07 | 247 | 1825 | N |
| d2v2-s08-versuch | S08.01–S08.05b | 162 | 1163 | N |
| d2v2-s08-regel | S08.06–S08.07 | 53 | 375 | N |
| d2v2-s09-transfer | S09.04–S09.08 | 154 | 1209 | N |
| d2v2-s01-gesamt | S01.00–S01.04 | 131 | 914 | N statt Intro + Altton |
| d2v2-s09-fragen | S09.01–S09.03 | 37 | 279 | N falls Altton ungeeignet |

Primärplan: **14 neue Requests, 1882 Wörter / 13854 Zeichen** bei geeignetem S01/S09-Altton. Maximalplan: **15 neue Requests, 2029 Wörter / 14896 Zeichen** (S01-Gesamttake statt Intro, S09-Fragen zusätzlich, S04 bleibt). Maximalzahl gilt für einen vorab ausgewählten initialen Auftrag ohne Wiederholungen; keine zusätzlichen Requests genehmigt. Kein behauptetes Minimum. Preis/Token-Abrechnung nicht verifiziert, daher keine Kostensumme; vor Projektleitungsfreigabe Tarif, Stilprompt-Overhead und Ausgabeabrechnung separat verifizieren. Alte Freigabe 14 POSTs verbraucht.

## Alte Aufnahmen und technische Abnahme

S01-a/b, S04-a/b, S09-a/b textidentisch; S04 geschützt. Historische AAC-Messwerte aus D1-Review, nicht eigene Rohmessung.

| Alt-ID | LUFS AAC (Review) | rechnerisches Δ zu −19 LUFS [dB] | Entscheidungsvorschlag |
|---|---:|---:|---|
| s01-a | -18.9 | -0.1 | U/T, sonst S01-gesamt |
| s01-b | -20.7 | +1.7 | U/T, sonst S01-gesamt |
| s02-a | -19.8 | +0.8 | N S02 |
| s03-a | -20.8 | +1.8 | N S03-frage/messung |
| s03-b | -19.4 | +0.4 | N S03-messung |
| s04-a | -19.2 | +0.2 | U/T geschützt |
| s04-b | -19.4 | +0.4 | U/T geschützt |
| s05-a | -18.6 | -0.4 | N S05-gesetz/fehler/gain |
| s05-b | -22.6 | +3.6 | N S05-abtastung |
| s06-a | -20.4 | +1.4 | N S06-speicher |
| s06-b | -19.2 | +0.2 | N S06-vergleich |
| s07-a | -21.1 | +2.1 | N S07 |
| s08-a | -18.1 | -0.9 | N S08-versuch/regel |
| s09-a | -19.4 | +0.4 | U/T, sonst S09-fragen |
| s09-b | -16.9 | -2.1 | U/T, 3 s Satzgrenze prüfen, sonst S09-fragen |
| s09-c | -19.1 | +0.1 | N S09-transfer |

Vor Freigabe je Alt-ID vorhandene WAV, SHA256, exakten Textspan, Clippingbefund, Schnittgrenzen, Hörbefund und U/E/N/T-Entscheidung protokollieren; Rohdateien hier nicht zugänglich. Kein Zwang zur Wiederverwendung; keine künstlichen Spleiße. Δ Diagnose früherer −3 dB AAC-Abmischung, kein Roh-Gain. EBU R128 je PCM-Passage (I, Kurzzeit, LRA, True Peak), Ziel −19±1 LUFS, True Peak nach AAC ≤−2 dBTP, Headroom vor Zielwert; keine pauschalen −3 dB. Clipping nicht durch Gain reparierbar. Originale erhalten. S04 möglichst unverändert, ggf. ausschließlich externer Pegel/Offset ohne interne Änderung. Pegelgleicher Hörvergleich Übergänge, keine Time-Stretch/Voice-Konversion.

## Einheitliche Stilvorgabe

Charon, bestehendes `google/gemini-3.8-flash-tts` über vorhandene Pipeline. „Sprich den vollständigen deutschen Text wortgetreu. Ruhig, sachlich, zugewandt und gleichmäßig. Keine Werbe- oder Erzählstimme, keine dramatische Betonung. Verständliche Zahlen, Einheiten und Fachwörter, natürliche Satzpausen. PWM als einzelne Buchstaben, P und I getrennt, K P und K I, T a, Tau, Tacho, Clip, High und Low konsistent. Keine Zusatzsätze, Musik oder Effekte.“ Einheitliche Instruktion ist **keine Audio-Referenz des Providers**; S04 ausschließlich Hörreferenz. Gleiche Modell-/Voice-/Instruktionsversion, Parameter, Hashes/Manifest dokumentieren. Tatsächliche natürliche Stille berücksichtigen, Mindestpausen nicht unterschreiten.

## Nach separater Freigabe

D1-Roh-WAVs/Manifest/WhisperX/Props/Syncplan/SRT/MP4/Sidecar/Hashes nur lesend sichern; neuer D2-v2-Ausgabepfad. S04 WAVs 22,56/48,18 s und vorhandene Hashes/Wortzeiten prüfen. D1 MP4 SHA256 `4e0fd236d7ad85f1c6f1b62628bb3496669093561b1bcbaf6a72ca088bd5c3f8`, SRT `e659cc78a5a6f04e90a5eecdf3b50fb21ee7a9a8bc7ce34101976a852de7fc5d`. Erst fokussiertes Review und explizite Projektleitungsfreigabe von Text und konkretem Audioauftrag inklusive Tarif, dann ggf. Generierung. Tatsächliches WhisperX-Alignment, Wortanker, Pausen, Pegel, SRT, AV-Review und D-Abnahme. Kein Audio, keine Messung, keine TTS-Kosten durch diese Dokumentenänderung.
