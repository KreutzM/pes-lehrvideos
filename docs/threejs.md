# Three.js in Remotion

Im Projekt sind die folgenden Versionen fest eingetragen; `npm ci` installiert sie anhand von `package-lock.json`:

| Paket | Version | Aufgabe |
| --- | --- | --- |
| `three` | 0.187.0 | 3D-Geometrie, Materialien und Beleuchtung |
| `@react-three/fiber` | 9.8.2 | React-Anbindung für Three.js |
| `@remotion/three` | 4.0.543 | Einbindung in Remotions Frame-Timeline |
| `@types/three` | 0.187.0 | TypeScript-Typen, Entwicklungsabhängigkeit |

Die Remotion-Paketversion bleibt einheitlich auf 4.0.543. `@react-three/drei` ist nicht installiert; zusätzliche Hilfsbibliotheken erst bei konkretem Bedarf ergänzen.

## Eine 3D-Szene entwickeln

3D-Inhalte gehören in `ThreeCanvas` aus `@remotion/three`. Breite und Höhe kommen aus `useVideoConfig()`. Eine beleuchtete Szene benötigt passende Lichtquellen. Animationen werden aus `useCurrentFrame()` berechnet; `useFrame()`, laufende CSS-Timer und selbstständig animierende Shader sind für deterministische Videoexports ungeeignet.

Das folgende Beispiel illustriert die Verwendung und ist noch keine registrierte Composition:

```tsx
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export const Example3D = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height}>
      <ambientLight intensity={0.4}/>
      <directionalLight position={[5, 5, 5]} intensity={0.8}/>
      <mesh rotation={[0, frame / fps * 0.5, 0]}>
        <boxGeometry args={[2, 2, 2]}/>
        <meshStandardMaterial color="#5ce0bb"/>
      </mesh>
    </ThreeCanvas>
  );
};
```

Bei `Sequence` innerhalb von `ThreeCanvas` immer `layout="none"` verwenden: Ein HTML-Wrapper ist dort kein gültiges 3D-Objekt. Fachmodelle bleiben reine TypeScript-Funktionen in `src/models/`; geometrische Darstellung und Frame-Timing werden getrennt davon entwickelt. Produktionsszenen behalten 1920×1080 bei 30 fps.

## Rendern und Prüfen

Remotion empfiehlt für Three.js den Chromium-Renderer ANGLE. Beim ersten tatsächlichen 3D-Render zunächst gezielt pro Aufruf testen, z. B. nach Registrierung einer Composition:

```bash
npx remotion still <Composition-ID> out/three-check.png --frame=0 --gl=angle
```

Die bestehende globale Renderkonfiguration wurde durch die Installation nicht geändert. Für Node-API-Aufrufe die entsprechende Option `chromiumOptions: {gl: 'angle'}` explizit übergeben; `remotion.config.ts` gilt nicht für direkte Node-API-Aufrufe. Keine Chromium-Sandbox pauschal deaktivieren.

Installationsprüfung: Paketbaum ohne Peer-Konflikte, Three.js-Geometrie und `ThreeCanvas` importierbar; Typecheck, Lint, bestehende 25 Tests und Composition-Erkennung erfolgreich. **Ein tatsächlicher WebGL-/3D-Render wurde noch nicht geprüft.** Das Beispiel oben wurde nicht als eigene Szene gerendert. Bei der ersten 3D-Szene passende Stills erzeugen, tatsächlich betrachten und die Renderbarkeit auf diesem Rechner bestätigen. Diese Installation ändert keine bestehenden Episoden.

Quellen: [Remotion: Three.js-Integration](https://www.remotion.dev/docs/three), [lokale 3D-Anleitung](../.agents/skills/remotion-markup/3d.md).

## Diagnostischer Smoke (#19)

PesThreeSmoke ist eine synthetische, registrierte 120-Frame-Szene (1080p30)
mit reinem Frame-/Posevertrag, 2D-Overlay und einer R3F-eigenen Kamera.
Keine GLB-Datei, kein asynchroner Loader, keine externen Texturen, kein
Postprocessing oder Schatten. Declarative R3F-Geometrien und Materialien
werden beim Unmount vom R3F-Reconciler freigegeben, ThreeCanvas verwaltet
den Kontext. Keine primitive-Objekte, globalen GPU-Ressourcen oder manuelle
zweite WebGLRenderer-Instanz; tatsächliche Stabilität über Wiederholungen
und Browserprozesse bleibt zu prüfen.

Owli-Referenz: [model.tsx](https://github.com/KreutzM/owli-ai-videocast/blob/main/video/src/model.tsx)
setzt AnimationMixer.setTime absolut, trennt Kamera/Viewport/Overlay und
gibt Geometrien, Materialien und Renderer beim Abbau frei (inkl.
verspätetem Loader-Callback). Hier bewusst keine GLB-Ladepipeline kopiert.
Die [DH-Endprüfung](https://github.com/KreutzM/owli-ai-videocast/blob/main/episodes/industrierobotik-denavit-hartenberg/de/final-visual-review.md)
und [Robotik-Endprüfung](https://github.com/KreutzM/owli-ai-videocast/blob/main/episodes/industrierobotik-grundlagen/de/final-visual-review.md)
zeigen zeit-/projektionsbasierte Kontrollen, tatsächliche Stills und
Provenienz; keine vergleichbaren GPU-Benchmarkzahlen für dieselbe Szene.
Der feste Smoke-Props-Vertrag ist absichtlich nicht als Studio-Designsystem
editierbar. Der neue abgesicherte Aufruf und Messmethodik stehen in
[three-benchmark.md](production/three-benchmark.md); die älteren Beispiele
oben sind historisch, keine Provenienz- oder Hardwarebeschleunigungsgarantie.
