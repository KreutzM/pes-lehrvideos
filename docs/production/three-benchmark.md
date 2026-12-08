# #19 · diagnostischer Three.js-Benchmark

Nur nach unabhängigem Review auf Ubuntu 24.04 / Ryzen 5600G / Vega 7 ausführen.
Kein Produktionsmaster, keine Publikationsfreigabe. Kein GLB, keine externe
Ressource oder Modellphysik. Keine Änderung an #20/#22, PWM oder Paketversionen.

## Reproduktion (Repository-Wurzel, eigene Arbeitskopie)

    git status --short
    git rev-parse HEAD
    node --version
    npm ci --no-audit --no-fund
    npm run typecheck
    npm run lint
    npm test
    npm run compositions

Kurzer 720p30-Smoke mit explizitem Softwarebackend (neuen Pfad wählen):

    npm run render:episode -- --composition PesThreeSmoke --profile review --props fixtures/three-smoke.json --out out/render-jobs/review/three-check-01.mp4 --frames 0-14 --gl swangle --concurrency 2
    ffprobe -v error -show_streams -show_format -of json out/render-jobs/review/three-check-01.mp4
    ffmpeg -v error -xerror -i out/render-jobs/review/three-check-01.mp4 -f null -
    ffmpeg -n -i out/render-jobs/review/three-check-01.mp4 -vf "select='eq(n,0)+eq(n,7)+eq(n,14)'" -fps_mode vfr out/render-jobs/review/three-check-01-%02d.png

Matrix, erst einzelne Kombination und dann ganze Matrix:

    node --experimental-strip-types scripts/benchmark/run.ts --only swangle:2 --repeats 1
    node --experimental-strip-types scripts/benchmark/run.ts
    node --experimental-strip-types scripts/benchmark/run.ts --only angle-egl:4
    node --experimental-strip-types scripts/benchmark/run.ts --only swangle:6

Standard: 2 Wiederholungen je angle-egl 1/2/4/6, swangle 2/6; jeweils
60 identische Frames (0–59 inkl.) in 1080p30, frische MP4s, kein Cache-Reuse.
Vorab 15 Frames review mit erstem gewähltem Backend; bei Fehler Abbruch.
--continue-on-error setzt nach Matrixfehler fort, nicht nach fehlgeschlagenem
Preflight. Separater expliziter swangle-Aufruf bei angle-egl-Fehler.
Ctrl-C bricht ab (Signal an eigene Render-Prozessgruppe). Keine gleichzeitigen
Runner: exklusives Lock-Verzeichnis unter out/render-jobs/benchmark.
Nach hartem Kill Lock erst nach manueller Prüfung auf verwaiste Prozesse
entfernen. Nicht gleichzeitig andere Renderer oder Quellenänderungen betreiben.

## Messmethode und Evidenz

Pro Lauf eigene Logs, host.json und results.json/CSV im neuen run-Verzeichnis;
review-Preflight in entsprechender review-Unterstruktur. Jede erfolgreiche MP4
hat #18-Sidecar (Commit, Arbeitskopie, Props, Toolchain, Browserhash, Job, Hash).
Benchmark ist ausschließlich für PesThreeSmoke, leerer Props-Vertrag, GL
Pflicht, kein SRT, kein Master. Bestehende Profiles unverändert.
Walltime umfasst CLI, Bundle, Hashing, Encoding und ffprobe; FPS = 60/Walltime,
nicht reine WebGL-FPS. Renderer-only Zeit bleibt null mit Begründung.
Erster/wiederholter Prozesslauf: keine Aussage über OS-/Mesa-Cache-Kälte;
Preflight kann bereits wärmen.

Die Composition liest WEBGL_debug_renderer_info im tatsächlich verwendeten
R3F-Kontext und schreibt einen URI-kodierten JSON-Marker PES_WEBGL_CONTEXT_V1
ins Chromium-Konsolenlog. Fehlender Marker gilt als unvollständige Evidenz;
maskierter Renderer bleibt unbekannt. GL-Flag, PCI und Kontextname allein
beweisen keine GPU-Auslastung. SwiftShader/llvmpipe werden als Software
erkannt. Andere Namen bleiben Identifikation, kein Nutzungsnachweis.
Der Logtransport via Remotion --log=verbose muss in CI/Host bestätigt werden.

Read-only: /etc/os-release, CPU/RAM, /proc/meminfo, Mesa-Paketversionen,
lspci, glxinfo (falls installiert und Display verfügbar), /dev/dri-Zugriff,
AMD DRM-Gerätepfade und gpu_busy_percent (falls lesbar). Keine Installation,
sudo, Treiberänderung, Sandbox-Deaktivierung oder CUDA-Annahme.
500-ms-Stichproben: Summe VmRSS aller sichtbaren Prozesse der eigenen
Render-Prozessgruppe plus Nachkommen, Peak der Stichproben, nicht PSS
(geteilter Speicher kann mehrfach zählen), nicht exakter Peak.
CPU aus /proc/PID/stat Tick-Differenzen gleicher PID+Startzeit; 100% = ein
logischer Kern; kurzlebige Prozesse und Prozesse außerhalb der Gruppe können
fehlen, deshalb Untererfassung möglich. Systemweit MemAvailable und SwapUsed.
GPU busy ist geräteweit, nicht prozessbezogen; Hintergrundlast separat
beobachten, keine GPU-Attribution allein aus busy. Fehlende Messwerte null
mit Grund. Keine Profilempfehlung ohne nachgewiesene Qualität, Stabilität,
Ressourcenverbrauch und Laufzeiten auf Zielhost. CPU/INT8 WhisperX und
optionales VAAPI-Encoding sind separate Aufgaben.

## Sichtprüfung und offene Abnahme

CI rendert nur 15 Frames review, prüft ffprobe und Dekodierung, extrahiert
PNG-Stills 0/7/14 und publiziert Artefakt. Keine Sichtprüfung durch CI.
Auf Zielhost aus neuen review-Jobs Frames 0, 30, 59, 119 in wechselnder
Reihenfolge rendern (z.B. 119-119, 0-0, 59-59, 30-30, nochmals 59-59;
bei sehr kurzen AAC-Clips ggf. mehr Frames um den Ziel-Frame).
Stills tatsächlich ansehen, keine schwarzen Frames, stabile Geometrie,
Beschriftungen und Winkel, Sichtbarkeit/Framing; gleiche Frames desselben
Backends und gleicher Auflösung vergleichen (Pixel-/Hashvergleich von
dekodierten Stills, Kompression kann bei anderen GOPs abweichen).
Matrix und Sichtabnahme sind im Web-Auftrag nicht ausführbar und bleiben offen.
Keine Vollproduktion.
