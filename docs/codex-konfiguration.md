# Codex auf dem Ubuntu-Server – projektspezifische Konfiguration

Stand: 12.11.2026. Dieses Dokument beschreibt **Soll-Einstellungen**, keine auf dem Server bereits verifizierte Laufzeitkonfiguration.

## Was GitHub konfigurieren kann – und was nicht

- **Versioniert und projektbezogen:** `.codex/config.toml` legt für *dieses* vertrauenswürdige Repository Modell, Reasoning, Sandbox, Netz und Freigabe-Reviewer fest; `AGENTS.md` die Projektarbeitsregeln.
- **Lokal und benutzerspezifisch:** `~/.codex/config.toml`, Vertrauensstatus und CLI-/Sitzungs-Overrides können das effektive Verhalten verändern. GitHub kann weder dein Home-Verzeichnis auf dem Ubuntu-Server ändern noch eine laufende Codex-Sitzung umkonfigurieren.
- **Laufzeit / OS-Sicherheit:** Die Linux-Codex-Sandbox kann das Starten von Chromium mit `Operation not permitted` blockieren. Mehr erlaubte Verzeichnisse oder Netzwerkzugriff allein reparieren diese Systemaufruf-/Sandbox-Beschränkung nicht.

Offizielle Referenzen:
- [Codex Config basics](https://learn.chatgpt.com/docs/config-file/config-basic)
- [Codex Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)
- [Sandbox and approvals](https://learn.chatgpt.com/docs/agent-approvals-security)

## Effektive Einstellungen des Projekts

```toml
model = "gpt-6.1-terra"
model_reasoning_effort = "high"
sandbox_mode = "workspace-write"
approval_policy = "on-request"
approvals_reviewer = "auto_review"

[sandbox_workspace_write]
network_access = true
```

**Begründung:** Codex kann ohne Rückfrage innerhalb dieses Arbeitsverzeichnisses Code ändern, npm-Pakete laden, Diagnosen und Tests ausführen. Für Aktionen außerhalb der zulässigen Sandbox bleibt eine Freigabe vorgesehen, die bei unterstütztem Client von `auto_review` bewertet wird. Für kritische Aktionen kann trotzdem eine manuelle Freigabe oder Ablehnung entstehen. `network_access = true` erlaubt ausgehenden Netzwerkverkehr aus Sandbox-Kommandos; nur in einem von dir vertrauten Projekt einsetzen und niemals unbekannte `npm`-Skripte bedenkenlos ausführen. Das ist **kein** Zugriff auf den ganzen Server.

**Nicht gewählt:** `approval_policy = "never"` würde notwendige Ausnahmefreigaben automatisch verweigern, statt sie sinnvoll zu prüfen. `sandbox_mode = "danger-full-access"` bzw. `--yolo` würde die isolierende Grenze auch für andere Befehle aufheben und ist für einen produktiven Heimserver nicht als Projektstandard angemessen.

## Nach dem Git-Pull auf dem Server

Im Terminal **als dein normaler Ubuntu-Benutzer** (nicht als root):

```bash
cd ~/projects/pes-lehrvideos
git status --short             # lokale, noch nicht gespeicherte Änderungen prüfen
git pull --ff-only             # nur wenn Arbeitsverzeichnis sauber/Änderungen gesichert
codex --version
codex
```

- Codex bei der Vertrauensabfrage für genau dieses Verzeichnis vertrauen; sonst wird `.codex/config.toml` nicht geladen.
- **Neue** Codex-Sitzung starten, damit Projektkonfiguration und `AGENTS.md` eingelesen werden.
- In der Codex-Sitzung `/status` ausführen: Modell, Sandbox-Modus, Approval-Policy und Root-Verzeichnisse prüfen.
- Prüfen, ob `gpt-6.1-terra` mit `high` und `auto_review` von der **tatsächlich installierten CLI (Audit: 0.167.1)** und deinem Konto unterstützt werden. Bei einer Fehlermeldung zu einem unbekannten Schlüssel zuerst die CLI-Version/aktuelle Dokumentation abgleichen, nicht blind auf Vollzugriff wechseln.
- Ein eventuell gesetztes `--model`, `--sandbox`, `--ask-for-approval`, ein Profil oder erzwungene Richtlinien können Projektdefaults übersteuern.

### Falls du Terra projektübergreifend als Standard willst

Das ist eine **bewusste lokale Entscheidung**, keine Änderung dieses Git-Repositories. Prüfe deine bereits vorhandene `~/.codex/config.toml` und ergänze/ändere *bei Bedarf* nur dort:

```toml
model = "gpt-6.1-terra"
```

Nicht ungeprüft die gesamte Benutzerdatei überschreiben. Für PES ist das nicht notwendig, weil die Projektdatei den Modellwert vorgibt, sobald dieses Repository als vertrauenswürdig gilt.

## Chromium/Remotion: sichere Fehlerdiagnose

Codex-Sandbox (normaler Versuch):

```bash
cd ~/projects/pes-lehrvideos
npm run compositions
npx remotion still Stm32TimerGrundlagen /tmp/pes-smoke.png --frame=0
```

1. Wenn Chromium im Codex-Kontext mit `sandbox_host_linux.cc ... Operation not permitted` scheitert: **zuerst** die abweichenden Sandbox-Bedingungen dokumentieren, nicht blind Pakete installieren oder Browser-Sicherheit abschalten.
2. Genau den lokalen Render-/Still-Befehl über die von Codex vorgesehene Freigabestrecke für Ausführung **außerhalb der Codex-Sandbox** prüfen lassen. Mit `approvals_reviewer = "auto_review"` kann ein zulässiger Einzelfall ohne wiederholte manuelle Nachfragen entschieden werden; ein erfolgreicher automatischer Bescheid ist nicht garantiert.
3. Falls nicht unterstützt oder abgelehnt: denselben Befehl kontrolliert in **deinem gewöhnlichen Host-Terminal** als nichtprivilegierter Benutzer ausführen und die Ausgabe visuell prüfen. Keinesfalls `sudo codex`, `--yolo` oder pauschales Chromium `--no-sandbox` als Workaround.
4. Die finale Video-Qualität immer anhand der *tatsächlich* erzeugten Stills/MP4s prüfen, nicht nur anhand bestandener TypeScript-Tests.

Weitere Diagnose in Codex: `/status`; optional `codex sandbox linux <kommando>` gemäß Hilfe der installierten CLI. Ein separater, auf lokale Renderbefehle beschränkter Render-Worker wäre eine längerfristige Alternative, **ist aber noch nicht eingerichtet** und erfordert ein bewusstes Sicherheitsdesign.

## Verifikation nach dem Start

Folgende Schritte kann Codex innerhalb des neuen Projekts selbstständig durchführen:

```bash
npm run typecheck
npm run lint
npm test
npm run compositions
```

Danach einen kurzen Still-Render und die Bildbetrachtung gemäß `AGENTS.md` testen. `npm run render` erzeugt erst beim ausdrücklichen Exportauftrag die vollständige MP4-Datei. Mit `ffprobe` Video-/Audio-Streams prüfen (die derzeitige Timer-Test-Composition ist stumm und benötigt deshalb keine AAC-Tonspur).

**Abgrenzung:** `~/projects/remotion` wird von Hermes-Agent über Telegram genutzt und bleibt unverändert. TTS-API-Keys nur über passende sichere Laufzeitkonfiguration, niemals in `.codex/config.toml` oder `AGENTS.md` hinterlegen.
