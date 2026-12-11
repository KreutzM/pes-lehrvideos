# EN-B · Englische HD-Reviewfassung für #48

Die Prüffassung umfasst die englische Fachfolge mit allen 76 Beats und beiden neuen S04-Passagen. Sie wurde am Renderstand `b489f55f99c738d5eb0517ffe8e6c42ffa13a6ee` erstellt. Der Handoff-Commit ergänzt Prüfdokumentation und korrigiert die Ergebnisserialisierung und Bildauswahl des Prüfskripts. Die vollständige audiovisuelle Abnahme durch unabhängigen Review und Projektleitung steht aus. [Issue #48](https://github.com/KreutzM/pes-lehrvideos/issues/48) · [Draft-PR #50](https://github.com/KreutzM/pes-lehrvideos/pull/50)

## Aufnahme, Alignment und Pegel

- 17 von 17 Erstaufnahmen mit Charon über `google/gemini-3.8-flash-tts`, PCM s16le mit 24 kHz mono. Pilot waren S03-Messung und S04 A/B. Alle 17 POSTs antworteten mit HTTP 200. Die belegten Kosten betragen **0,2268925 USD**, das Restbudget beträgt **0,7731075 USD**. Kein Retake und kein Förder-POST. Fünf Retake-Slots und der bedingte Förder-Slot bleiben verfügbar. Der vorab verifizierte Google-AI-Studio-Tarif betrug 0,50 USD pro Million Eingabetokens und 9 USD pro Million Audiotokens. Request-IDs, Hashes und alle 17 generationengenauen Kostenbelege liegen lokal vor. Bei zeitweise verspäteten Kostenbelegen pausierte die Batch-Ausführung und setzte beim nächsten offenen Erstrequest fort.
- Lokales englisches WhisperX 3.8.6 mit Wav2Vec2 ASR BASE 960H lieferte 2.738 Wortintervalle. Alle liegen vollständig in genau einem aktiven Clip und enthalten Energie in PCM und AAC. Die schwächste Wortspitze im decodierten Mix beträgt −50,756 dBFS. Die unabhängige Transkription mit Faster-Whisper Small sowie gezielte Medium.en-Gegenproben bestätigen insbesondere S04 und S05-Fachbegriffe. Die Small-Version erkannte einzelne technische Begriffe phonetisch. Medium.en bestätigte unter anderem „duty cycle“, „plant gain“, „K sub P“ und „K sub I“. Beide ASR-Modelle hören an einer Stelle in S01 „commands stay“, wo das Skript „command stayed“ lautet. Diese Wortendung ist als eigene Hörprobe markiert. Der fachliche Sinn der Passage ist gleich.
- S05.03 wurde am Original-WAV in einem engeren Zeitfenster neu ausgerichtet. WhisperX misst das Ende von „minute“ nun bei 39,418 s statt 40,174 s. Das gemessene leise Fenster vor „Next“ bietet einen sicheren Schnitt. S05.10 zeigt in der SRT „600 divided by 2 gives 300 rpm.“ bei unveränderter Tonaufnahme. Die Optimierung bindet jeden Cue an gemessene Wortgrenzen und die Lesegeschwindigkeit.
- Die 17 hashgebundenen PCM-Dateien messen −19,3 bis −19,1 LUFS und −3,5 bis −3,4 dBTP. S04 A und B messen jeweils −19,2 LUFS und −3,5 dBTP. Der englische Stereomix kompensiert die Verdopplung von Mono um 3,0103 dB. Im decodierten AAC liegen die 17 Passagen bei −19,4 bis −19,2 LUFS. Der Gesamtmix misst −19,3 LUFS, 4,4 LU LRA und −4,2 dBTP. 46 Clips wurden mit ihren Quellen korreliert. Alle geprüften Offset-Fenster liegen bei 0 Samples Abweichung bei 24 kHz, der kleinste Korrelationskoeffizient ist 0,98452. Die Innenbereiche aller 44 geprüften Pausen und Szenen-/Kapitelübergänge decodieren als Stille.
- Der ältere Förderton ist ein separater Kandidat. Der Originalhash lautet `0eaeffcef163b1ccb62653d047cfbbd8f2a07e970f705172e42824d794582797`. Er enthält 28,56 s PCM mono mit 24 kHz. Die neue lokale Ausrichtung hat 65 Wortintervalle und eine eigene SRT ab Zeitnull. Beide ASR-Modelle bestätigen den älteren Förderwortlaut im Wesentlichen. Die Aussprache der Eigennamen ist für die menschliche Abnahme markiert.

## Bild und wissenschaftliche Prüfung

Das HD30-MP4 wurde über das neue Profil `fan-en-production-review-hd` mit EN-Props, realer Narration, Requestaudit, SRT und Hashbindung erzeugt. Remotions WebGL-2-Kontext meldete AMD Radeon `radeonsi renoir` über `angle-egl` bei Parallelität 4. FFprobe und vollständige Dekodierung bestätigen 35.019 H.264-Frames in 1280 × 720 bei 30 fps ab T=0, 19:27,300 Bilddauer und AAC-LC mit 48 kHz stereo. Die Tonspur dauert 19:27,317. Die ausgerichtete SRT enthält 232 Cues bei maximal 23,81 Zeichen/s und höchstens zwei Zeilen à 42 Zeichen. Die sieben Denkpausen, der S04-Endhold und Szenengaps sind enthalten. Die Sprachzeit lief ohne Zeitkompression.

876 native FHD-Prüfbilder und dieselben 876 Positionen als decodierte HD-Bilder liegen vor. Betrachtet wurden die FHD-Übersichtsbögen aller 76 Beats, HD-Kontaktbögen und Originalbilder der kritischen Bildfolgen. Die gesichteten Fachbilder enthalten keine deutschen UI-Reste. Die Quellenkarte nennt die Praktikumsanleitung unter ihrem Originaltitel. Die semantische Matrix verknüpft Sprechertext, Bildzustand, Feinanker und Bildnummern.

| Prüfung | Beobachtung |
| --- | --- |
| S02 und S03 | 25 kHz ergeben 40 µs. Bei 60 % liegen 24 µs HIGH an. Bei zwei Tachoperioden je Umdrehung ergeben 25 ms Flankenabstand 1.200 rpm. F4839/F4969 zeigen die offene Frage. F6890 → F6891 zeigt die Modulo-Rechnung mit 25.000 Ticks. |
| S04 | F8824–F8826 halten (u) am Lastsprung bei 60 %, die Geschwindigkeit ist am Ereignis stetig. F8988–F8990 und F9154–F9156 zeigen Rückkopplung und (e_k approx 169) rpm bei (y_k approx 1631) rpm. F9464–F9466 zeigen den Übergang zur Erholung. |
| S05 | F15078–F15663 zeigen die einzelnen algebraischen Schritte bis (600 /(1+3000/3000)=300) rpm im ungesättigten Versuch. Der Vergleich der beiden linearen Faktoren ergibt etwa −0,515 und −1,242. |
| S06 | S06.02 benennt den ungesättigten Versuch, (K_i) in Tastgrad/(rpm·s) und den bis zum nächsten Tick gehaltenen Zustand. F20741–F20744 und F20757 zeigen drei Sekunden Fokus und den Beginn von fünf Sekunden stiller Modellbewegung. Die negative Fläche reduziert (I) von etwa 0,2075 in Richtung 0,20. |
| S07 | F26281–F26283 zeigen (I_k=0,129227) vor und (I_{k+1}=0,136275) am nächsten Tick. Die Anzeige trennt PWM, Tachoflanken und Abtastung. EXTI und Timer sind STM32-Peripherie. |
| S08 | Beide ΔI-Zeilen sind in synthetischem Korrekturbild und realem F29023 vollständig lesbar. Bei F29872 → F29873 wird bei 6,00 → 6,05 s der Fall ohne Anti-Windup mit 100 → 97,5 % sichtbar. F31321 zeigt beide Haltefälle und die sonstige Aktualisierung. |
| S09 | F31641/F31861 und F32294/F32424 zeigen jeweils die offene Frage. Die betreffenden FHD-Bildpaare sowie das S03-Fragepaar sind pixelgleich. HD zeigt übliche kleine Codec-Abweichungen in identischem Bildinhalt. F33647 zeigt beide normierten Kurven mit 0,995 nach 4 s. |

Die Primärquellenbasis ist Revision `12546f264bcb6344c556079c9c6b95085731464f` der Kursmaterialien. Abgabe 4 verwendet steigende Tachoflanken, EXTI und einen separaten Timer. RM0090 Rev. 5 §18.3.5 und §18.3.9 stützen Input Capture und PWM. Die 1 MHz sind ein Beispiel für den Zählertakt, die 50 ms gehören zum Lehrmodell. Das Boardbild dient zur Erklärung der Signalwege. Reale Pins, Pegel, Versorgung und Taktbaum bleiben am konkreten Aufbau zu verifizieren. [Kursmaterialien](https://github.com/thm-pes/materialien/tree/12546f264bcb6344c556079c9c6b95085731464f) · [Fachquellen und Annahmen](../quellen-und-annahmen.md)

## Software und deutsche Referenz

`npm run typecheck`, `npm run lint`, `npm test` mit 156 Tests und `npm run compositions` liefen lokal erfolgreich. Vier Python-Tests liefen mit lokaler Kopie der Hostfixture, einschließlich manipulierter Transkriptdatei. Sechs CI-Jobs am Renderstand sind grün. Die englischen synthetischen Kurzprofile, die DE-Masterpins und die EN-C-Sperre blieben in den Negativtests wirksam. [CI am Renderstand](https://github.com/KreutzM/pes-lehrvideos/actions/runs/48628281251)

14/16 DE-Vergleichsbilder sind bytegleich zum EN-A-Prüfstand. Die beiden übrigen unterscheiden sich an 6 bzw. 36 Rasterpixeln mit maximal 13 Kanalwerten Abweichung. Das erneute Lesen des DE-Fachmasters und aller Dateien des korrigierten DE-Publishing-Pakets ergab identische Hashes. Der DE-Stand wurde nur gelesen.

## Lokale Übergabe

Alle Pfade beziehen sich auf `/home/owli/projects/pes-lehrvideos/.worktrees/45-fan-control-en`.

| Datei oder Verzeichnis | Relativer Pfad |
| --- | --- |
| HD-MP4 und Provenienz | `out/render-jobs/fan-en-production-review-hd/fan-control-en-hd-review.mp4` und `.mp4.provenance.json` |
| Englische Untertitel | `out/en-b/audio/episode.en.srt` |
| Reviewer-ZIP | `out/en-b/fan-control-en-b-reviewer.zip` |
| 17 Roh-WAVs und Auswahlmanifest | `out/en-b/audio/raw/` |
| Wortalignment, Pegel, Props, Zeitachse | `out/en-b/audio/{whisperx-words,measurements,props,sync-plan,evidence,frames}.json` |
| Requestledger samt Kostenbelegen | `out/en-b/audit/` |
| Hörproben und Roh-Übergangsfassung | `out/en-b/audio/listening/` und `out/en-b/audio/voice-transitions.wav` |
| Förderkandidat und neue Untertitel | `public/assets/audio/timer-pwm-01-en/foerderhinweis.wav` und `out/en-b/audio/funding-candidate.en.srt` |
| Kontaktbögen, technische und semantische QA | `out/en-b/sheets/` und `out/en-b/qa/` |

MP4-SHA-256 `b1040d9b987b3a12d2986b01d33808b2d9f9c86603a33ec61f9af62cb1f94f41`. SRT-SHA-256 `f66698a5decc508d026f7e9d54670c59d4fc7c794ba6b710f08aa1229a0cbed0`. Renderprovenienz-SHA-256 `fb1c14ad3480f4759f203a878e5e2acf8fba636672ffa584f44f86b5d5eecec6`.

Für die Abnahme verbleiben menschliches Hören von Natürlichkeit, Fachbegriffen, Zahlen, Übergängen und Eigennamen, vollständige AV-Sichtung, die Wiedergabe mit externer SRT im vorgesehenen Player, Screenreader-Prüfung sowie Prüfung der Förder-/Partnerangaben und Rechte. ASR, Alignment und Pegelwerte dokumentieren die technische Prüfung. Der englische FHD-Master bleibt an die spätere Projektfreigabe gebunden.
