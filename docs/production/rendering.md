# Lokale Produktionsgrundlage (#18)

## Installation und Bestand

PES bleibt bei Node >=24, npm ci, Remotion 4.0.543, React 19.3.1 und dem
versionierten Lockfile v3. Owli verwendet Node 22, Remotion 4.0.544 und React
19.0.0; keine erzwungene Angleichung ohne Kompatibilitätsnachweis. Die vier
Composition-IDs, Sprachfassungen DE/EN/FR/ES, bestehenden Modelle, Branding,
Audio- und Cue-Zeitachsen bleiben unverändert.

Unter Ubuntu 24.04 mit lokal verfügbarem Node 24, Git, FFmpeg/ffprobe und
Remotion-Browser-Abhängigkeiten im Repository:

    node --version
    npm ci --no-audit --no-fund
    ffprobe -version
    npm run typecheck
    npm run lint
    npm test
    npm run compositions

Remotion lädt seinen gepinnten Standardbrowser bei Bedarf; kein globales
Upgrade, kein npx-Paketdownload, keine Sandbox-Deaktivierung. Die CI benutzt
denselben Node-Major. Keine TTS oder WhisperX-Modelldownloads für diese Tests.
Bei lokalen Browserfehlern Ursache dokumentieren und AGENTS.md beachten.

## Profile und Aufruf

| Profil | Ausgabe | Zeitbasis | Framebereich |
| --- | --- | --- | --- |
| animatic | 1280×720 | 30 fps | explizit, inklusiv |
| review | 1280×720 | 30 fps | explizit, inklusiv |
| master (Master-Kandidat) | 1920×1080 | 30 fps | vollständige Composition |

Animatic und Review sind bewusst zunächst technisch gleich; die Zielwerte
6/15 fps sind **nicht** umgesetzt. Legacy-Props definieren Framepositionen
und Audio-Trims in 30 fps. Die Wrapper-CLI verändert niemals die Composition-FPS,
sondern setzt scale=2/3 für Vorschauen. Ein späterer separater Proxy muss
aus 30-fps-Medien ohne Änderung der Laufzeit oder Audiotonhöhe abgeleitet und
eigenständig provenancegeschützt werden. Kein Master aus Teilframes.
Standardparallelität 2; 1–16 explizit erlaubt. Optionale GL-Wahl angle-egl
oder swangle (kein GPU-Nachweis). H.264/AAC inklusive Audiospur. Die CLI
meldet ausschließlich Entwicklungsrender (is-production=false), auch beim
Profil master. Das Profil bezeichnet nur die technische Zielqualität eines
**Master-Kandidaten**, nicht einen freigegebenen Produktionsmaster. Im Job
stehen artifactRole, isProduction und publicationAuthorized=false; auch die
CLI kennzeichnet den Master-Kandidaten. Eine Veröffentlichung oder ein
lizenzpflichtiger Produktionsrender ist damit nicht autorisiert. Die
Lizenzbedingungen gelten unverändert; eine separate ausdrückliche Freigabe
und ggf. lizenzkonforme Produktionskonfiguration sind nötig. Kein automatischer
Lizenzkey oder Produktionsmodus.

Beispiele (nur kurze Ausschnitte; aus Repository-Wurzel):

    npm run render:episode -- --composition Stm32TimerGrundlagen --profile animatic --props fixtures/render-smoke.json --out out/render-jobs/animatic/timer-smoke.mp4 --frames 0-14
    npm run render:episode -- --composition Stm32TimerPwm01Branded --profile review --props docs/episodes/timer-pwm-01/render-props.de.json --out out/render-jobs/review/pwm-de-smoke.mp4 --frames 145-174
    ffprobe -v error -show_streams -show_format -of json out/render-jobs/review/pwm-de-smoke.mp4

Den zweiten Befehl unverändert wiederholen: verifizierte Wiederverwendung
ohne erneuten Render. Bei geänderten Eingaben neuen Pfad (z.B. review/r02/...)
verwenden. Für EN/FR/ES jeweils passende render-props.<locale>.json und
eigenen Zielnamen wählen. Option --srt DATEI bindet eine separate SRT in
die Provenienz ein; sie wird nicht ins Video gemuxt.

Master-Kandidaten für TimerIntro und die PWM-Kompositionen benötigen explizite
30-fps-Props, Dauer, nichtleere Sprecherclips und Sections (Array); PWM
zusätzlich die vollständige Kapitelreihenfolge und benötigte Zeitanker.
Clip-, Part-, Section- und Cue-Frames werden auf Typ, Grenzen und Konsistenz
geprüft. Historische Rundungsdifferenzen von einem Frame zwischen Clip-Ende
und Part-Länge sowie überlappende Cue-Wortbereiche bleiben erlaubt.
Ausgerichtete PWM-Zeitachsen (auch Vorschauen mit Cues) benötigen die
vollständige Kapitelreihenfolge ab Frame 0. Die vom Renderer benötigten
Cue-Intervalle müssen innerhalb der jeweiligen Sprecherpassage liegen;
innerhalb jeder Kapitelgruppe müssen die Startframes streng aufsteigen.
Wortintervalle dürfen sich weiterhin überlappen; die Original-Props werden
nicht verändert. Vorschauen ohne Cues erhalten keine zusätzlichen
Narrationspflichten. Tatsächlich verwendete Audioquellen werden für Master-Kandidaten mit ffprobe auf Audio
und ausreichende Quelldauer inklusive Trim geprüft (ein Frame Rundung).
Die vier derzeitigen Branded-PWM-Produktionen benötigen explizites Branding
und eine Förder-Narration, die in den Abspann passt; stumme Abspann-Vorschauen
bleiben zulässig. Keine allgemeine Pflicht für jedes künftige Branding.
Stm32TimerGrundlagen bleibt die stumme Demo-Ausnahme. Nur PWM (gebrandet und
ungebrandet) akzeptiert locale de/en/fr/es. Für ungebrandete PWM-Props aus
vorhandenen Sprachfassungen die Branding-Felder entfernen, die Fach- und
Audiozeitachse unverändert lassen. Fehlende Narration kann bei Vorschauen
zulässig sein; AAC allein beweist weder Sprache noch korrekten Sprechertext.

Pflichtargumente: --composition ID, --profile NAME, --props JSON, --out MP4.
Vorschau erfordert --frames START-END; Master verbietet --frames. Optionale
Argumente: --srt, --gl, --concurrency. Keine beliebigen Remotion-Flags.
Pfade sind repositoryrelativ, ohne Leerzeichen, Symlinks oder Traversal.
Props/SRT: docs/episodes/, docs/branding/untertitel/, fixtures/,
out/props/, out/tts-aligned/, out/fr-production/, out/es-production/.
Ausgaben: out/render-jobs/<profile>/...mp4; keine Schreibzugriffe auf alte
Medien. Neue Composition-IDs und ihre Medien-/Metadatenverträge müssen
explizit in scripts/render/job.ts registriert und getestet werden.

Die alten npm-Skripte render und render:branded bleiben mit denselben
Composition-IDs und Ausgabeorten verfügbar. Die globale Config verbietet
nun Überschreiben; bei vorhandener Datei neuen Zielpfad wählen.
Diese Roh-CLI-Pfade (auch Studio/still) haben **keine** Provenienzgarantie.

## Provenienz und Bestandsschutz

Neben jeder neuen MP4 liegt NAME.mp4.provenance.json (Schema 1):
Git-HEAD, SHA-256 aller erfassten Dateien (sortierte relative Pfade),
effektiver Renderjob einschließlich Composition, Profil, Framebereich,
Auflösung, 30 fps, GL, Parallelität und Codec; Node, Remotion/CLI/Renderer,
Plattform/Architektur, Remotion-Standardbrowser-Version soweit abrufbar
plus SHA-256 seiner Binärdatei und repositoryrelativer Browserpfad, expliziter
Chrome-Modus headless-shell; der geprüfte Browserpfad und derselbe Modus werden
an die Render-CLI übergeben. ffprobe und lokale FFmpeg-Version soweit
abrufbar; finale Ausgabe SHA-256. Das Paket-Lockfile bindet auch die
Remotion-Compositor-Version, lokale FFmpeg-Version ist Diagnose und nicht
die Behauptung, dass Remotion dieses Binary nutzt.

Konservative Erfassung: tatsächliche Inhalte sämtlicher regulärer Dateien
unter src/, public/, scripts/render/ plus package.json, package-lock.json,
remotion.config.ts, tsconfig.json und explizite Props/SRT. Auch uncommittete
und untracked Quellen und ignorierte public/tts-generated/-Medien werden
erfasst. Modelle/Parameter sind durch Quell- und Props-Hashes gebunden.
Zusätzlich werden alle aus clips/narrationSrc benötigten Medien und die
registrierten Branding-Logos ausdrücklich auf Existenz geprüft, auch wenn
sie außerhalb der gewählten Teilframes liegen. Keine Remote-Medien,
keine unbekannten Props, keine Symlinks. Keine Traversierung von node_modules,
.git oder out/ (außer ausdrücklich gewählten Props/SRT). Versteckte und
secret-typische Pfade werden abgelehnt, nicht gehasht; keine Secrets in die
Eingabeverzeichnisse legen. Keine Roh-Props oder Umgebungsvariablen im
Sidecar. Der Wrapper übergibt eine deterministisch leere temporäre Env-Datei
und entfernt REMOTION_*-Variablen aus dem Render-Kindprozess. Remotion lädt
dadurch nicht implizit .env/.env.local und reicht keine REMOTION_*-Secrets
an die Composition weiter. Diese Regel ist Teil des Jobs; andere lokale
Systemumgebung bleibt eine dokumentierte Reproduzierbarkeitsgrenze. Die Abdeckung gilt für den geprüften lokalen Composition-Vertrag;
neue externe/dynamische Abhängigkeiten müssen vor Verwendung registriert
werden. Änderungen anderer Sprachassets invalidieren bewusst auch den
Cache des aktuellen Jobs.

Bei vorhandener MP4 **oder** Sidecar wird nur eine reguläre, nichtleere
Datei mit exakt passendem vollständigem Record und Ausgabehash akzeptiert.
Neue Ausgaben entstehen in einem eigenen temporären Verzeichnis neben
dem Ziel. Remotion-Erfolg und ffprobe (Codec, Auflösung, Framezahl,
30 fps, AAC, Startzeiten, Stream-Dauern und konsistente PTS/Zeitbasen) sind
erforderlich; Eingaben werden erneut gehasht. Erwartete Bilddauer ist
Framezahl/30 mit 1 ms Toleranz, Bildstart nahe null (1 ms). Audio-Start,
-Dauer und -Ende müssen innerhalb von höchstens zwei AAC-Blöcken (2048 Samples)
plus 1 ms liegen, begrenzt auf die halbe Ausschnittsdauer. Fehlende Zeitfelder
werden nicht akzeptiert. Diese technische Prüfung erkennt keinen semantischen
Sprachversatz innerhalb der Spur und ersetzt keine Hörprüfung. Hardlinks
publizieren MP4 und Sidecar einzeln atomar und exklusiv; **keine**
gemeinsame Zwei-Dateien-Transaktion. Konkurrenz/Abbruch kann ein Orphan
hinterlassen. Niemals automatisch löschen, reparieren oder überschreiben;
prüfen, sichern, neuen Zielpfad wählen. Eigene temporäre Dateien werden
bei normalen Fehlern entfernt; nach Prozessabbruch ggf. verwaiste
.render-* Verzeichnisse nach manueller Prüfung sichern/entfernen.

Keine Bitidentitätsgarantie über Hosts oder geänderte Fonts, Treiber,
Systembibliotheken, npm-installierte Dateien, Browser-Nebendateien oder
Umgebung. Lockfile-Installation und unveränderte lokale Toolchain werden
vorausgesetzt. Vorher/nachher-Hash erkennt persistente Änderungen, nicht
Änderungen mit zwischenzeitlicher Wiederherstellung. Keine Garantie gegen
absichtlich konkurrierende Manipulation des Dateisystems. Nicht gleichzeitig
Quellen oder Assets bearbeiten. Kein Ersatz für fachliche und audiovisuelle
Prüfung; ffprobe weist keine semantische A/V-Synchronität nach.

## Backup, Wiederherstellung und Hostabnahme

Git-Commit/Lockfile, freigegebene WAVs, Aufnahme-/Alignment-Manifeste, Props,
SRT/VTT, Lizenz-/Quellnachweise, freigegebene MP4s jeweils mit Sidecars und
Prüfprotokoll in getrenntem lokalem Backup sichern. Nicht versionierte
public/tts-generated/ und relevante out/tts-*/ bzw. out/props/ explizit
mit sichern; keine Secrets. Keine Master in Git. Wiederherstellung:
passenden Commit separat auschecken, npm ci, Medien aus Backup auf ursprüngliche
relative Pfade zurücklegen, Hashes/Manifest prüfen. Wiederverwendung nur
bei vollständiger Übereinstimmung; sonst neuer Reviewpfad. WhisperX-Umgebung
und Cache siehe [audio-alignment.md](../audio-alignment.md); keine neue
TTS-Generierung. Die Render-CLI verändert diese Pipeline nicht.

Hostabnahme separat nach Review: git status --short; git rev-parse HEAD;
Node-/Tool-Versionen notieren; kurze DE/EN/FR/ES-Stichproben an Branding,
Fachübergang und gesprochenen Cues, ffprobe und tatsächliche Sicht-/Hörprüfung
bei 30 fps, Vergleich mit vorhandenen freigegebenen Referenzen.
Wiederholung/Bestandsschutz prüfen (nur Wegwerfziele); keine Vollrender.
CI-Smoke erzeugt lediglich eine 1-s-Stichprobe, nicht alle Sprachfassungen
und keine visuelle Prüfung. GPU/3D-Benchmark folgt in #19.
