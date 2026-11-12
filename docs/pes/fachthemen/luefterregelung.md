# Abgabe 4 – Projekt 1: Lüfterregelung

**Primärquellen:** [Aufgabenblatt 4](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe4.pdf), [Praktikumsanleitung P](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf), Kap. 8 (S. 66–68); [STM32-Datenblatt](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F429-Datasheet.pdf), [Discovery-Boardmanual](https://github.com/thm-pes/materialien/blob/main/Resourcen/discovery-kit_user-manual.pdf).

## Geschlossener Regelkreis – Lernmodell

Soll-Drehzahl `n_soll` → Regler → PWM-Stellgröße → Lüfter/Motor mit Trägheit/Störung → Tacho-Messung → Ist-Drehzahl `n_ist` → Rückkopplung. **Steuerung** (nur Stellgröße) und **Regelung** (Istwert-Rückkopplung) unterscheiden. Kein erfundenes Sprungantwortverhalten oder Modellparameter als Messung ausgeben.

## Öffentliche Hardwarefakten aus P

- **P v1.6, S. 67, Tabelle 2 (am Original-PDF geprüft):** Beim beschriebenen Lüfter: 1 GND (schwarz), 2 **+5 V Lüfterversorgung** (gelb), 3 Tachometer (grün), 4 PWM-Eingang (blau). **Nur für den beschriebenen Kursaufbau**, nicht als allgemeine Vier-Pin-Lüfter-Norm übernehmen; viele andere PC-Lüfter werden mit 12 V betrieben. **Versorgung am Stecker** von der **Pull-up-Spannung am PWM-Eingang** trennen; vor einem realen Anschlussbild Lüftermodell, tatsächliche Versorgung und Schaltung kontrollieren.
- Laut P entstehen **zwei Tachopulse pro Umdrehung**. Damit gilt beim beschriebenen Lüfter: `n [rpm] = 60 · f_tacho [Hz] / 2`. Pulse/Umdrehung bei anderem Lüfter erneut prüfen.
- PWM-Steuereingang: P nennt **21–28 kHz, nominal 25 kHz** und führt das Ansteuern über `GPIO_MODE_AF_OD` mit vom Lüfter bereitgestelltem Pull-up aus (P S. 67–68). **Nie** einen 5-V-Pegel als push-pull-Ausgang des STM32 erzeugen.
- Das Manual erwähnt mögliche Nichtlinearität bzw. Stillstand bei kleinen Duty-Cycles. Das ist **kein quantifiziertes Regelmodell** und nicht für alle Lüfter gültig.

## Geeignete Visualisierungen

1. Unterschied zwischen Tachoausgang (Messsignal) und PWM-Eingang (Steuersignal).
2. Von gezählten Pulsen und Messzeitfenster zu Hz und rpm, mit Einheiten.
3. Feedback-Blockschaltbild mit Störung, Stellgröße und Regelabweichung.
4. Bei einem PI-Regler qualitativ P-/I-Einfluss und Sättigung – ohne frei erfundene reale Kennlinien.

## Vor Produktionsfreigabe

Tatsächlich verwendeten Lüftertyp, Stromversorgung, Transistor-/Open-Drain-Ausgang, Timer-Pin, Tacho-Pull-up, Signalpolarität und vorhandene Verdrahtung verifizieren. Reales PWM-Frequenz-/Duty-Verhalten nicht bloß aus der HAL-Formel ableiten. Keine vollständige Abgabeimplementierung oder Lösung aus nichtöffentlichen Musterlösungen übernehmen.
