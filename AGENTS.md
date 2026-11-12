# Projektregeln

- Fachliche Aussagen anhand des STM32F429-Referenzhandbuchs RM0090 und weiterer Primärquellen prüfen; Annahmen, Betriebsarten, Einheiten und Quellen dokumentieren. Keine erfundenen Messwerte.
- Simulationen als reine, deterministische TypeScript-Funktionen ohne Remotion-Abhängigkeit implementieren; Grenzfälle testen. Signalverläufe müssen mathematisch zu Parametern und Zeitbasis passen.
- Wiederverwendbare React-Komponenten von Episoden und Remotion-Timing trennen, damit sie auch in interaktiven Anwendungen nutzbar bleiben. Ein gemeinsames Designsystem und konsistente Farben, Kontrast und Beschriftungen verwenden.
- Animationen deterministisch aus Frames ableiten; Zeitlupe und Vereinfachungen kennzeichnen. Keine CSS-Animationen für Render-Timing.
- Standardformat 1920×1080 bei 30 fps; Texte bei Darstellung in Full HD gut lesbar halten, typischerweise mindestens 30 px, und sichere Bildränder berücksichtigen.
- Sprechertexte und Storyboards je Episode dokumentieren. Audioqualität, Synchronisation und Nutzungsrechte prüfen. TTS-Backends austauschbar halten; keine Schlüssel oder persönlichen Zugangsdaten einchecken und keine kostenpflichtigen Dienste ohne Auftrag nutzen.
- TypeScript strikt halten, Funktionen klein und testbar gestalten. Vor Commit Tests, Lint, Typprüfung und relevante Renderprüfungen ausführen. Quellen und Entscheidungen dokumentieren.
- Git-Status und Diff prüfen, bestehende Änderungen respektieren; keine Force-Pushes. Generierte Medien und Abhängigkeiten nicht versionieren.
- Für Remotion-Arbeiten die projektlokalen offiziellen Skills unter .agents/skills heranziehen.
