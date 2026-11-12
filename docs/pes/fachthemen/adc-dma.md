# Abgabe 2 – ADC und DMA

**Primärquellen:** [Aufgabenblatt 2](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe2.pdf); [Praktikumsanleitung P](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf), Kap. 7.4–7.5 (S. 37–45); [RM0090](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F4-Reference-Manual.pdf), ADC/DMA/RCC; [STM32F429 Datasheet](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F429-Datasheet.pdf); [Analog Test Board Schaltplan](https://github.com/thm-pes/materialien/blob/main/Resourcen/Analog-Test-Board-Schematic.pdf).

## ADC: Signalmodell

- Analoge Spannung am Eingang → Sample-and-Hold → Quantisierung → digitaler Code. Für idealisierte unipolare N-Bit-Wandlung: `code ≈ V_in / V_ref · (2^N−1)` mit ausdrücklich festgelegtem Rundungs-/Sättigungsmodell; dies ist eine **didaktische Näherung**, kein unbesehenes Register-/Fehlerverhalten.
- Die Praktikumsanleitung nennt den 12-Bit-ADC mit auswählbarer Auflösung, Sampling Time, ADC-Clock und Channel-Konfiguration. GPIO-Pin auf `GPIO_MODE_ANALOG`; **keine unreflektierten Pull-up-/Pull-down-Pegel** auf analoger Leitung (P S. 38).
- Zwischen MCU-GPIO-Pin, ADC-Kanal und externer Potentiometer-/Analog-Test-Board-Verbindung unterscheiden; konkrete Kanalnummern nur mit DS/Schaltplan angeben.
- **Sampling Time ≠ gesamte Wandlungszeit.** Zusätzlich Umwandlungsschritte und ADC-Clock berücksichtigen; Formel aus der tatsächlich gewählten Konfiguration herleiten.

## DMA: Datenpfad

- ADC-Konversionen erzeugen DMA-Anfragen; DMA überträgt Daten aus Peripherieregister in Speicher **ohne CPU-Kopie für jedes einzelne Sample**.
- DMA-Stream/Channel, Request Mapping, Datenbreite, Adress-Inkrement, Bufferlänge und Normal/Circular Mode müssen zum STM32F429 passen. Das exakte Mapping in den Tabellen des RM und in der genutzten HAL-API nachprüfen.
- Für Ringpuffer erklären: ADC schreibt fortlaufend, CPU liest ggf. gleichzeitig. Validität des Pufferzustands, Halb-/Volltransferereignisse und Synchronisation sind eigenständige Themen.
- Mittelwert/FIR-Filter nur über tatsächlich verfügbare Samples rechnen. Bei Überlauf/Summenbreite und Indexarithmetik sorgfältig sein; keine unbewiesene atomare Datenübergabe behaupten.

## Animationen und Modelltests

1. Kontinuierliche Eingangsspannung mit Referenz `V_ref` und Quantisierungsstufen; Grenzfälle 0 V, nahe `V_ref`, Out-of-Range.
2. ADC-Start → Sample → Convert → Datenregister.
3. Polling vs. DMA: CPU-Zeit und Datenpfad als **qualitative** Gegenüberstellung, nicht als erfundene Benchmarks.
4. Circular Buffer: Schreibindex, lesender Task, Pufferumschlag; Half-/Full-Events.
5. Testfälle: N-Bit-Sättigung, Puffer-Wrap, fester DMA-Datenbreite, Summenüberlauf und Unterschied von Sample Time / Gesamtkonversionszeit.

**Nicht vorwegnehmen:** konkretes Stream-/Channel-Mapping, ADC-Pin des Potentiometers oder abgegabefertigen Filtercode ohne Prüfung der aktuellen Aufgabenstellung und Originalschaltpläne.
