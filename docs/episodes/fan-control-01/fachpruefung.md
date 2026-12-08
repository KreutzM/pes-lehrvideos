# Builder-Fachprüfung · 08.12.2026

**Kein unabhängiges Review und keine Freigabe A.** Prüfung des Dokumententwurfs: algebraische Ableitung, numerische Stichprobe im Web-Chat, Quellen-/Scope-Abgleich. Kein produktives Modell, keine Hardwaremessung, keine audiovisuelle Sichtung.

| Prüfung | Ergebnis / Evidenz |
| --- | --- |
| Einheiten | τ n' und Ku−d−n in rpm, θ'=2πn/60 rad/s, Kp in Duty/rpm, Ki in Duty/(rpm s); Tacho 25 ms →1200 rpm, PWM 25 kHz →40 µs. Herleitungen im Modellvertrag. |
| Kontinuierliche P-Grenze | n∞ und τ_cl aus Einsetzen der P-Gleichung abgeleitet. Für positive Kp kein instabiler kontinuierlicher PT1-Kreis; keine pauschale Behauptung. |
| PI-Polynom | .8s²+2s+2.5, Pole −1.25±1.25i. Störantwort e=600 e^(−1.25t)sin(1.25t), e'(0)=750; I∞=.2 und u∞=.8. |
| ZOH/PI-Konvention | a=0.9394130628134758, b=181.76081155957257, P-Pol .8788261256269516. PI Spur 1.8788261256269516, det .8863994927752672, komplexer Betrag .9414879143012231. Rechnungen im Chat ausgewertet, nicht als Repo-Tests. |
| M2 | 201 Tickzustände (0..200; Schritt .05 s) mit elementarer Rekursion numerisch ausgewertet; n/u/I-Referenzen im Modellvertrag. max u_PI=.816681418550784, min n_PI=1598.05803555343, keine Sättigung. Offene Steuerung und P ebenfalls berechnet. |
| M5 | 241 Tickzustände (0..240) mit/ohne bedingter Integration gerechnet. Bei t=4 ohne AW I=2.81970, v=3.02240, u=1; mit AW I=.21884, u=.42157. Bei t=6 ohne AW weiter u=1, mit AW u=.59701. Referenzzahlen gerundet. |
| Messung | Modulo-/Flanken-/Timeout-/Quantisierungsregeln analytisch plausibilisiert; noch kein numerischer Ereignis-/Median- oder Wrap-Test. #22 T05–T09 offen. |
| Hardware | P-Text und N-Seitenbilder bestätigen Pulse, Frequenz und Kursversorgung. N nennt 3.3/5-V-Pull-up; konkreter Typ, Leitungen, Pegel und Clock offen. Kein Pin-/Realanschlussbild. RM Rev.21 Capture-Text geprüft, Screenshot nicht zugänglich. |
| Kohärenz | S01/S04–06 nutzen M2/M3/M4, S02 M1, S03 M6, S07 Zeitdiskretisierung, S08 M5; M4 und M7 erst nach #22 testen, keine ungesicherten Kurven verpflichtend im Film. |
| Laufzeit | 50+65+90+75+75+90+85+80+55=665 s; 15 s Reserve →680 s =11:20. Redaktionelle Schätzung; Sprechertext nach echter Aufnahme kürzen/strecken, keine künstlichen Satzmarken. |
| Didaktik / Design | vier Lernziele mit Transfer, POE, Segmentierung, visuelle Wiedererkennung, aktuelle Zahlen statt Ziele. Stil und technische Machbarkeit anhand Dokument-/Codeausschnitten, nicht eigener Medienprüfung. |
| Vertraulichkeit | nur öffentliches Aufgabenblatt/Anleitung, Hersteller/STM32-/Fachliteratur sowie eigenständiges Lehrmodell; keine internen Musterlösungen, Bewertungsraster, studentische Daten oder vollständige C-Lösung. |

Numerische Stichproben waren unabhängige Web-Chat-Rechenoperationen mit exp und der dokumentierten diskreten Rekursion, keine produktive Implementierung oder automatisierte Test-Suite. Nicht ausgeführt: npm run typecheck, npm run lint, npm test, npm run compositions (kein Checkout/Codeänderung; Web-Chat), PNG-/MP4-/TTS-/WhisperX-/GPU-/Hardwareprüfung. Diese sind nicht bestanden gemeldet. Keine Quellen-/Wortzeiten geraten.

## Reviewer-Auftrag

1. Prüfe Modellherleitung, insbesondere Offset mit Bias, d-Dimension, PI-Pole, ZOH und Reihenfolge I_k/u_k, Tacho-Intervalle sowie AW-Randfall. Rechne unabhängig M2/M5 nach. Kritische Befunde mit Datei/Zeile.
2. Prüfe public A4, P und Noctua; kläre Hardwaretyp und ggf. reale Pins vor realer Hardwaredarstellung. Prüfe Quellen-/Vertraulichkeitsgrenze, Moodle-Skripte nur intern, kein Aufgabenlösungsabfluss.
3. Prüfe S01–09 inklusive vollständigem Sprechertext, Lernzielen, Laufzeit (ggf. zweiteilig), 75-s-Demo und Visualisierungs-/Lesbarkeitsvertrag. Kritisch: idealisierte Messung in M2 nicht mit M6-Tacho verwechseln.
4. Prüfe Scope: nur neue Dokumente; kein Konflikt mit #18/PR #26. A bleibt menschliche Entscheidung; #22 erst danach, B erst mit tatsächlichen Medien.
