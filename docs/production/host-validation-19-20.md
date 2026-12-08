# Gemeinsame Hostvalidierung #19/#20 · Integrationsstand
Nur nach unabhängigem Integrationsreview, auf dem freigegebenen Ubuntu-24.04-/Ryzen-5600G-/Vega-7-Host und in einer eigenen Arbeitskopie. Keine Änderungen am produktiven Nachbarprojekt, keine gleichzeitigen Renderer, keine Paket-/Treiber-/Sandboxänderungen, kein sudo, kein Codex, keine TTS/Kosten, keine Vollproduktion. Abnahme/Merge durch Projektleitung. #23/I23-1 bleibt offen; die DesignPreview verwendet ausschließlich ihre geprüften synthetischen Fixtures, nicht das numerische Modell.

## 1 · Einmalige Vorbereitung
Vom vorhandenen PES-Git-Repository aus, nicht aus ~/projects/remotion. Den **exakten freigegebenen Integrations-Head** aus dem Draft-PR einsetzen (nicht eine wandernde Branch rendern). Alle folgenden Blöcke in derselben Bash ausführen. Frische isolierte Arbeitskopie, keine bestehenden Ausgaben überschreiben.

~~~bash
git fetch origin integration/19-20-host-validation
HEAD_SHA='<exakter freigegebener Head aus dem PR>'
git rev-parse --verify "$HEAD_SHA^{commit}"
git worktree add --detach ../pes-host-19-20 "$HEAD_SHA"
cd ../pes-host-19-20
set -euo pipefail
test "$(git rev-parse HEAD)" = "$HEAD_SHA"
test -z "$(git status --porcelain --untracked-files=all)"
node --version  # >=24, vorhandene Umgebung
ffprobe -version | sed -n '1p'
ffmpeg -version | sed -n '1p'
RUN="host-$(date -u +%Y%m%dT%H%M%SZ)"
E="out/host-validation/$RUN"
mkdir -p out/host-validation
mkdir "$E"
git rev-parse HEAD | tee "$E/head.txt"
npm ci --no-audit --no-fund 2>&1 | tee "$E/install.log"
npm run typecheck 2>&1 | tee "$E/typecheck.log"
npm run lint 2>&1 | tee "$E/lint.log"
npm test 2>&1 | tee "$E/tests.log"
npm run compositions 2>&1 | tee "$E/compositions.log"
test -z "$(git status --porcelain --untracked-files=all)"
~~~

Erwartet: alle sechs IDs (DesignPreview 1920×1080 30 fps 1260 Frames; PesThreeSmoke 1920×1080 30 fps 120 Frames; vier bestehende PWM/Timer-IDs). Die CI-Zahl am freigegebenen Head mit dem Testlog vergleichen; keine Skips als Erfolg werten.

## 2 · Gemeinsame Render-/Extraktionsfunktion
Jeder Clip läuft durch den unveränderten sicheren Renderwrapper, keine rohe Remotion-CLI. Ausgabe frisch pro RUN/Label, ffprobe und vollständige Dekodierung; PNGs aus dem MP4, nicht aus einer zweiten Renderpipeline. FHD-Diagnoseprofil ausschließlich DesignPreview (1–120 Frames), HD via review/scale=2/3. Beide benötigen explizit boolean longText und keine SRT im Job. SRT wird getrennt im Player getestet. Alle Probe-Frames sind Original-Composition-Frames; die PNG-Dateinummern sind **relative Clip-Indizes** (0-basiert). Die Datei frame-map.txt dokumentiert den Offset. Keine Ausgaben in Git.

~~~bash
probe() {
  local id="$1" profile="$2" props="$3" range="$4" label="$5"
  shift 5
  local target="out/render-jobs/$profile/$RUN/$label.mp4"
  local dest="$E/$label"
  mkdir "$dest"
  npm run render:episode -- --composition "$id" --profile "$profile" \
    --props "$props" --out "$target" --frames "$range" "$@" \
    2>&1 | tee "$dest/render.log"
  ffprobe -v error -show_streams -show_format -of json "$target" > "$dest/ffprobe.json"
  ffmpeg -v error -xerror -i "$target" -f null -
  # Extract every decoded frame for these short clips; no re-render or re-encode.
  ffmpeg -n -v error -i "$target" -map 0:v:0 -start_number 0 "$dest/frame-%03d.png"
  printf 'Composition %s; global frame = %s + PNG index; MP4 %s\n' \
    "$id" "${range%-*}" "$target" > "$dest/frame-map.txt"
  cp "$target.provenance.json" "$dest/"
}
~~~

## 3 · 3D-Smoke und Frame-Reihenfolge
Kurzer Software-Referenzclip und zwei kleine, bewusst nicht chronologisch angeforderte Reviewbereiche, dieselbe Pose/Geometrie/Kamera/Overlay prüfen. Falls einzelne Frames AAC-Rundungsgrenzen verletzen, nicht umgehen; kurze Bereiche benutzen und Fehler dokumentieren. PNGs sind aus H.264 dekodiert: gleicher Frame bei anderer GOP muss nicht byteidentisch sein. Sichtprüfung und bei identischer Range SHA/Pixelvergleich.

~~~bash
probe PesThreeSmoke review fixtures/three-smoke.json 55-64 three-mid --gl swangle --concurrency 2
probe PesThreeSmoke review fixtures/three-smoke.json 110-119 three-end --gl swangle --concurrency 2
probe PesThreeSmoke review fixtures/three-smoke.json 0-14 three-start --gl swangle --concurrency 2
probe PesThreeSmoke review fixtures/three-smoke.json 55-64 three-mid-repeat --gl swangle --concurrency 2
sha256sum "$E/three-mid/frame-004.png" "$E/three-mid-repeat/frame-004.png"
node --experimental-strip-types --input-type=module -e '
  import {readFileSync} from "node:fs";
  import {rendererReports,rendererStatus} from "./scripts/benchmark/contract.ts";
  for (const log of process.argv.slice(1)) {
    const reports=rendererReports(readFileSync(log,"utf8"));
    console.log(JSON.stringify({log,reports,status:rendererStatus(reports)},null,2));
    if (!reports.length) process.exitCode=1;
  }
' "$E"/three-*/render.log | tee "$E/three-renderers.json"
~~~

Tatsächliche PNGs (u.a. 0/7/14, 55/59/64, 110/119) und Clips öffnen: Rotor, Licht, Kamerabewegung, Beschriftung, Winkel, Overlay, keine schwarzen Frames. Gleiche Frames vergleichen. SwiftShader ist Software; GL-Flag/PCI ist keine GPU-Nutzungsbestätigung.

## 4 · Kontrollierter echter Abbruch (vor der Matrix)
Runner **im Vordergrund** starten; in einer zweiten Terminalansicht derselben Arbeitskopie read-only beobachten, nicht gleichzeitig rendern. Ctrl-C während eines tatsächlich laufenden Chromium-Renderjobs, nicht bloß während Hostdiagnose oder vor spawn. Wenn alles schon fertig ist, war es kein Abbruchtest: in einem frischen Runner-Aufruf wiederholen. Keine PID-Signale von Hand, keine pauschalen Kill-Befehle.

~~~bash
set +e
node --experimental-strip-types scripts/benchmark/run.ts --only swangle:2 --repeats 2
abort_rc=$?
set -e
echo "Abbruch-Exit: $abort_rc" | tee "$E/abort-exit.txt"
~~~

Zweite Terminalansicht während des Laufs (die tatsächliche RUN-Verzeichniszeile vom Runner verwenden):
~~~bash
# Pfad aus "Benchmark directory:" einsetzen:
ABORT_DIR='out/render-jobs/benchmark/run-XXXXXX'
tail -f "$ABORT_DIR"/preflight-*.log
# nach tatsächlich sichtbarem Chromium/Renderbeginn im anderen Terminal Ctrl-C
# tail mit eigenem Ctrl-C beenden; niemals Prozessgruppen raten.
~~~

Nach Rückkehr des Runners, tatsächlichen Pfad setzen:
~~~bash
ABORT_DIR='out/render-jobs/benchmark/run-XXXXXX'
node --input-type=module -e '
  import {readFileSync} from "node:fs";
  const rows=JSON.parse(readFileSync(process.argv[1],"utf8"));
  console.log(JSON.stringify(rows.map(({stage,status,cleanup,exit})=>({stage,status,cleanup,exit})),null,2));
  if (!rows.length || rows.at(-1).status!=="aborted" || !rows.at(-1).cleanup.verified ||
      rows.at(-1).cleanup.pid===null || rows.at(-1).cleanup.remaining?.length!==0) process.exitCode=1;
' "$ABORT_DIR/results.json" | tee "$E/abort-cleanup.json"
test "$abort_rc" -eq 130
test ! -e out/render-jobs/benchmark/.benchmark-lock
SID="$(node -p 'JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")).at(-1).cleanup.pid' "$ABORT_DIR/results.json")"
# Session/PID/Startzeit mit cleanup vergleichen; Zombies sind nicht lebend.
ps -s "$SID" -o pid,ppid,pgid,sid,stat,lstart,args | tee "$E/abort-session.txt" || true
# Auch beobachtete ausgetretene Nachkommen und lokale Chromium-Prozesse prüfen:
ps -eo pid,ppid,pgid,sid,stat,lstart,args | grep -E '[c]hrome|[c]hromium|[s]cripts/render/cli.ts' | tee "$E/abort-processes.txt" || true
~~~

Menschlich bestätigen: kein weiterer Matrixjob nach Abbruch, keine lebenden zugehörigen Reste, keine fremden Prozesse berührt, Lock freigegeben. Bei cleanup-unverified/Lock/unklarem Befund **nicht fortfahren**; Logs, PID+Startticks und Reste prüfen, Projektleitung/Reviewer informieren, Lock erst nach manueller bestätigter Bereinigung entfernen. Kein globaler Eingriff. /proc-Sampling und PID-TOCTOU bleiben Grenzen (siehe three-benchmark.md). Der Exitcode oder ein leeres ps allein reicht nicht.

## 5 · Vollständige FHD-Matrix, genau 12 Vergleichsläufe
Nur wenn Abbruch und Restprozessprüfung erfolgreich. Arbeitskopie/Toolchain unverändert, keine andere Last erzeugen. Der Runner macht einen getrennten 15-Frame-Preflight und 6×2 frische 60-Frame-Läufe. Der erste gültige Matrix-Sidecar ist die Referenz; kein vermischter Ersatz bei Backendfehler. 
~~~bash
test -z "$(git status --porcelain --untracked-files=all)"
test ! -e out/render-jobs/benchmark/.benchmark-lock
node --experimental-strip-types scripts/benchmark/run.ts 2>&1 | tee "$E/matrix.log"
~~~
Bei Fehler stoppt set -e; Matrixstatus und Lock prüfen. Falls angle-egl scheitert, nach bestätigter Bereinigung **separate** Softwareläufe ausführen, nicht als vollständige Matrix ausgeben:
~~~bash
node --experimental-strip-types scripts/benchmark/run.ts --only swangle:2 --repeats 2
node --experimental-strip-types scripts/benchmark/run.ts --only swangle:6 --repeats 2
~~~
Erfolgsprüfung (Pfad aus Runnerlog einsetzen):
~~~bash
MATRIX_DIR='out/render-jobs/benchmark/run-XXXXXX'
node --input-type=module -e '
  import {readFileSync} from "node:fs";
  import assert from "node:assert/strict";
  const dir=process.argv[1], load=n=>JSON.parse(readFileSync(dir+"/"+n,"utf8"));
  const state=load("matrix-state.json"), rows=load("results.json");
  assert.equal(state.comparable,true); assert.equal(state.status,"complete");
  assert.equal(rows.length,13); assert.equal(rows[0].stage,"preflight");
  const matrix=rows.slice(1);
  assert.ok(matrix.every(r=>r.stage==="matrix" && r.status==="ok" && r.frames===60 &&
    r.cleanup.verified && r.rendererReports.length && r.provenance.inputs.gitCommit===r.commit));
  for (const [gl,c] of [["angle-egl",1],["angle-egl",2],["angle-egl",4],["angle-egl",6],["swangle",2],["swangle",6]]) {
    assert.deepEqual(matrix.filter(r=>r.gl===gl && r.concurrency===c).map(r=>r.repeat),[1,2]);
  }
  console.table(matrix.map(r=>({gl:r.gl,c:r.concurrency,repeat:r.repeat,seconds:r.wallSeconds,fps:r.effectiveFps,
    renderer:r.rendererStatus,rss:r.resources.peakSampledSummedRssBytes,cpu:r.resources.cpuPercent,
    ramAvailable:r.resources.minSystemAvailableRamBytes,swap:r.resources.maxSystemSwapUsedBytes})));
' "$MATRIX_DIR" | tee "$E/matrix-check.txt"
~~~
host.json, results.json/CSV, matrix-state.json, Referenz-Sidecars, Logs und Outputhashes sichern. GPU busy geräteweit, RSS summiert (kein PSS), CPU Stichprobe, Walltime inkl. CLI/Bundle/Encoding; fehlende Werte null/Grund. Je Backend repräsentative Clips/Stills tatsächlich sichten, Stabilität, Qualität, Zeit, RAM/Swap, tatsächlichen Renderer und ggf. GPU busy zusammen bewerten. Profilentscheidung und Fallback erst danach, keine GPU-Behauptung nur aus Flag.

## 6 · Design-Stichproben
Sieben **identische** kurze Bereiche pro Auflösung mit Langtext (schärfster Layouttest); zusätzlich normale Vergleichsszene in beiden Auflösungen. 16 Jobs statt einzelner Still-Jobs für jede Kombination; je Bereich alle PNGs aus einem Clip, repräsentative Frames unten. Normalvariante der übrigen Szenen nur bei Befund gezielt ergänzen. Keine vollständige 42-s-Preview. Der Vergleich hält Props und Frames konstant; Full-HD/HD sind dieselbe 1920×1080-Composition, kein zweites Layout.

| Szene | Globaler Bereich | Sichtprüfung / besonders relevante Frames |
|---|---|---|
| comparison | 149–181 | 150/179/180: lange Legende, drei Serien, Differenz, SplitView, Übergang zu P |
| proportional | 299–301 | 300: drei Gains, Zielband, Formel, Linienmuster |
| equation | 509–511 | 509/510: vorzeichenbehaftete Flächen, Nullachse, Einheit |
| feedback | 599–601 | 599/600: Rückführung erst ab 2 s, Signal-/Energiepfad |
| clocks | 749–811 | 749/750/779/780/809/810: µs/ms getrennt, Cursorgrenzen und Hold |
| limits | 929–932 | 929/930: Clip-Ereignis, v/u, Band, Formel |
| check | 1168–1172 | 1169/1170: Antwort erst nach Denkpause, Bruch/Einheiten |

~~~bash
for profile in diagnostic-fhd review; do
  for item in comparison:149-181 proportional:299-301 equation:509-511 feedback:599-601 clocks:749-811 limits:929-932 check:1168-1172; do
    scene="${item%:*}"; range="${item#*:}"
    probe DesignPreview "$profile" fixtures/design-preview-long.json "$range" "design-$profile-long-$scene"
  done
  probe DesignPreview "$profile" fixtures/design-preview-normal.json 149-181 "design-$profile-normal-comparison"
done
~~~

Alle sieben Szenen **in beiden Auflösungen** öffnen, insbesondere Legenden-/Achsen-/Titelbreiten, vollständige Texte, Quellenzeilen, Fontfallback, Kontrast, 720p bei tatsächlicher Playergröße, untere 173/115,33 px frei, keine Überlagerung/Clips. Für Vergleich gleiche globale Frame-Nummer/Variante nebeneinander ansehen. Bewegungs-/Revealproben als MP4 abspielen und Framepaare prüfen. Keine echten Messdaten oder fachliche Simulation behaupten. Bei zusätzlichem Bedarf nur gezielte kurze Bereiche (z.B. 209–211, 869–871, 1049–1051, 1257–1259) mit neuen Labels rendern, nicht die Vollpreview.

Graustufen und externe 2-Zeilen-SRT:
~~~bash
mkdir "$E/gray"
for scene in comparison proportional equation feedback clocks limits check; do
  # first decoded frame; for change/reveal use additional mapped PNGs
  ffmpeg -n -v error -i "$E/design-review-long-$scene/frame-000.png" \
    -vf format=gray "$E/gray/$scene.png"
done
# comparison: Clip dauert 33/30 s; SRT-Zeiten sind clip-relativ.
for profile in diagnostic-fhd review; do
  target="out/render-jobs/$profile/$RUN/design-$profile-long-comparison.mp4"
  ffmpeg -n -v error -i "$target" -vf "subtitles=fixtures/design-preview-review.srt" \
    -frames:v 1 "$E/design-$profile-srt-overlay.png"
done
~~~
SRT-Overlay ist lediglich eine abgeleitete lokale Prüf-PNG (nicht als Renderjob oder Veröffentlichung); Originale unverändert. Falls ffmpeg keinen subtitles/libass-Filter hat: externes SRT im vorhandenen Player zuschalten, sichtbare Prüfung dokumentieren, keine Installation. Auch bei vorhandenen PNGs separate SRT im Player prüfen (GUI ggf. auf erlaubten lokalen Rechner übertragen, keine öffentliche Freigabe). Graustufen: Marker, Linienmuster, Schraffur und Labels müssen ohne Farbe unterscheidbar bleiben. Prüfe SRT in 1080p/720p und bei verkleinertem Player, keine Überdeckung. 
## 7 · PWM-Regression und Abschluss
~~~bash
probe Stm32TimerPwm01Branded review docs/episodes/timer-pwm-01/render-props.de.json 145-174 pwm
npm run render:episode -- --composition Stm32TimerPwm01Branded --profile review \
  --props docs/episodes/timer-pwm-01/render-props.de.json --out "out/render-jobs/review/$RUN/pwm.mp4" \
  --frames 145-174 | tee "$E/pwm/reuse.log"
grep -F 'Verifiziert wiederverwendet:' "$E/pwm/reuse.log"
test -z "$(git status --porcelain --untracked-files=all)"
test ! -e out/render-jobs/benchmark/.benchmark-lock
~~~
PWM-Stills und Clip ansehen (Branding/Audio/Übergang, Legacy-Layout). Ergebnisprotokoll mit Head, Host-/Toolstand, tatsächlichen Befehlen, Lauf-/Artefaktpfaden, Abbruch/Lock, Matrix-/Renderer-/Profilbefund, Bild-/Frame-/Auflösungsnachweisen, Fehlern/Schweregrad, offenen Punkten. Keine Freigabe allein aufgrund grüner CI. PNG-Dateien/MP4s nicht in Git einchecken. #19/#20 erst durch Projektleitung abnehmen; finaler Diff/kombinierte CI nach festgelegter Merge-Reihenfolge. 
