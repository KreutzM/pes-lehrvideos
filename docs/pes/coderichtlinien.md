# PES – Coderichtlinien und Codequalität

**Quelle:** [Praktikumsanleitung P](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf), Kap. **1.3** (Bewertungskriterien, S. 4–5) und **2** (Coderichtlinien, S. 6–11). Dies sind die **Vorgaben für studentische C-/HAL-Abgaben**, nicht automatisch die Stilregeln für React-/TypeScript-Code des Lehrvideo-Repositories.

## Funktionale Module

- Ein Modul bildet einen **abgeschlossenen, wiederverwendbaren Funktionsbereich** aus `.h` (öffentliche Schnittstelle) und `.c` (Definitionen/Implementation).
- Nichtöffentliche Funktionen und Modulzustände als `static` kapseln; öffentliche Deklarationen in den Header, Header gegen Mehrfacheinbindung schützen.
- `main` bevorzugt für Initialisierung, Deinitialisierung und Ablaufsteuerung, nicht für große Hardwaretreiber oder Geschäftslogik.
- Hardwarenahe Zugriffe und übergeordnete Logik innerhalb der Module trennen. Peripheriebelegung und Abhängigkeiten dokumentieren.

## Namen und Datentypen

- Worttrennung über Unterstriche und grundsätzlich **Kleinschreibung**: `gueltige_schreibweise`.
- Öffentliche Funktionen führen **Modulpräfix**, z. B. `joystick_get_up_state()`; private Funktionen im C-Modul bleiben `static`.
- Standard-Variablen beginnen nach P mit Datentyppräfix (z. B. `u8_`, `s32_`); modulglobale Namen zusätzlich mit `g_` und nach Möglichkeit `static`.
- Präprozessormakros und -konstanten großgeschrieben und modulpräfigiert.
- Eigene Typen kleingeschrieben mit abschließendem `_t`; bevorzugt Typen mit ausdrücklicher Breite wie `uint8_t`, `int32_t`, oder selbstdefinierte bzw. HAL-Typen.

## Doxygen und Nachvollziehbarkeit

- Modulbeschreibung: Zweck, Nutzung, Autor/Datum und belegte Hardware-/Peripherieressourcen.
- Funktionen: Aufgabe, Parameter, Rückgabewert, Vor-/Nachbedingungen, Nebenwirkungen.
- Variablen/Parameter: sinnvoller Wertebereich und **Einheiten**.
- Nicht triviale Entwurfsentscheidungen erläutern, aber keine Kommentare wie „i wird inkrementiert“.
- PDF-Antworten, Schaltbildbezüge und Architekturüberlegungen sind von den C-Quellen zu unterscheiden.

## Nebenläufigkeit und Robustheit

Gemäß Bewertungskriterien P S. 5: konkurrierende Zugriffe bedenken; aus einer ISR veränderte Variablen passend als `volatile` deklarieren; ISR kurz halten; Warnungen beseitigen; Laufzeitfehler behandeln. **Zusatzprüfung:** `volatile` allein garantiert keine Atomizität oder Synchronisation – kritische Datenzugriffe separat prüfen.

## Für Lehrvideos

- Richtlinien immer anhand des Originalkapitels erklären, **nicht nur eine kopierbare Musterlösung zeigen**.
- Gut: kleines Gegenbeispiel zur überladenen `main()`, danach sinnvolle Modulgrenzen; Lebensdauer, Scope und Ressourcen als Animation.
- Trenne im Video ausdrücklich **studentischen C-Stil laut Kurs** vom **TypeScript-Stil des Video-Werkzeugs**; beide müssen nicht identisch sein.
- Keine internen Bewertungspunkte oder Dozentenkommentare publizieren. Die hier genannten Anforderungen stammen aus dem öffentlichen Dokument.
