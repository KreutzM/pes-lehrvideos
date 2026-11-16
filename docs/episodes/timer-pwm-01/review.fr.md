# Französische Fassung – Arbeitsstand

Noch keine Produktionsfassung: Die Vorschau verwendet englische Render-Props mit `locale: fr`; weder die Zeitachse noch der Ton sind französisch. Diese Props sind ausschließlich für eine vorläufige Layoutprüfung geeignet.

Betrachtete Frames: 100, 1000, 1900, 2300, 2800, 3800, 4437–4438, 5000, 6200, 6221–6222, 6326–6327, 7400, 8600, 9000 und 9600. Die beiden Paare zeigen CNT 3 → 4 und 9 → 0 mit dazu passenden HIGH-/LOW-Zuständen; 4437–4438 zeigt den Schritt an der zehnten Eingangsflanke. Keine abgeschnittenen Texte in diesen Bildern erkannt. Diese Auswahl ersetzt keine Prüfung aller Zustände oder der endgültigen Timeline.

Die TTS-Aufnahmen, Charon-Hörprobe, Wortzeiten, Untertitel, reproduzierbaren Produktions-Props und der MP4-Export fehlen. Der OpenRouter-Schlüssel war in der Arbeitsumgebung nicht vorhanden. Französische Sprach- und Förderkommunikation sowie Aussprache und Bild-Ton-Synchronität benötigen menschliche Prüfung. Vor Veröffentlichung sind Förderrichtlinien und Sonderauflagen des Zuwendungsbescheids zu prüfen.

## Quellenabgleich zum Übersetzungsentwurf

Am 16.11.2026 wurde der aktuelle Stand von `thm-pes/materialien` als Commit `12546f264bcb6344c556079c9c6b95085731464f` ermittelt. Das originale Aufgabenblatt 3 (S. 1–2) und die Praktikumsanleitung v1.6 (Kap. 7.6, Druckseiten 46–53) wurden erneut gelesen. Die Anleitung beschreibt TIM1 an APB2, die 168-MHz-Kurskonfiguration, PSC+1 und die PWM-/GPIO-Konfiguration; der FR-Text trennt diese Kurskonfiguration vom angenommenen 1-MHz-Modell. Das Aufgabenblatt nennt „Cortex-M4 Timer“; die fachlich präzise Unterscheidung im Sprechertext ordnet TIM1 der STM32-Peripherie und Cortex-M4 dem Prozessorkern zu. Für den Hardwarepfad und Registerdetails gelten weiterhin die im Storyboard dokumentierten Primärquellen RM0090, Datenblatt und Schaltpläne. Dieser Abgleich ersetzt weder die abschließende Fachfreigabe noch die Prüfung des gesprochenen Takes.

## TTS-Katalog

Am 16.11.2026 lieferte der öffentliche OpenRouter-Speech-Katalog (`GET https://openrouter.ai/api/v1/models?output_modalities=speech`) das Modell `google/gemini-3.8-flash-tts` mit `Charon` und `Kore` in `supported_voices`. Die allgemeine Modellliste ohne Speech-Filter enthielt es bei diesem Abruf nicht. Katalogeintrag und verfügbare Stimme belegen weder erfolgreiche Synthese noch natürliche französische Aussprache; die beauftragte Hörprobe bleibt offen.

Ergänzend wurden die Originaldateien desselben Material-Commits geprüft: RM0090 Rev. 5, § 17.3.10, PDF-S. 529–530, bestätigt die Abhängigkeit von ARR/CCR, die Ausgangsfreigaben und für aufwärtszählenden PWM Mode 1 `OCxREF = HIGH` bei `CNT < CCRx`. Das STM32F429-Datenblatt DocID024030 Rev. 2, PDF-S. 76 (Alternate Functions), führt für PE11 TIM1_CH2 und FMC_D8 auf; PDF-S. 57 nennt ebenfalls TIM1_CH2. Diese Angaben stützen das übersetzte Modell und den Ressourcenkonflikt, belegen aber keine aktive Konfiguration einer konkreten Firmware.

Der französische WhisperX-Adapter wurde lokal mit `VOXPOPULI_ASR_BASE_10K_FR` auf CPU initialisiert; das 360-MiB-Modell wurde in den ignorierten Cache geladen und meldete `fr / torchaudio`. Ein Alignment mit französischer Sprache wurde damit noch nicht durchgeführt.
