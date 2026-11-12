# Abgabe 5 – Projekt 2: Wetterstation (I²C, BME280, CAN)

**Primärquellen:** [Aufgabenblatt 5](https://github.com/thm-pes/materialien/blob/main/Aufgabenblaetter/abgabe5.pdf), [Praktikumsanleitung P](https://github.com/thm-pes/materialien/blob/main/Praktikumsanleitung-PES.pdf) Kap. 9 (S. 69–76), [BME280 Datenblatt](https://github.com/thm-pes/materialien/blob/main/Resourcen/BME280_datenblatt.pdf), [BME280-Breakout-Schaltplan](https://github.com/thm-pes/materialien/blob/main/Resourcen/BME280-Environmental-Sensor-Schematic.pdf), [I²C-Einführung](https://github.com/thm-pes/materialien/blob/main/Resourcen/Understanding_the_I2C_bus.pdf), [RM0090](https://github.com/thm-pes/materialien/blob/main/Resourcen/STM32F4-Reference-Manual.pdf).

## Lernmodell

BME280 erfasst **Temperatur, Luftfeuchtigkeit und Luftdruck** → STM32 liest Register über I²C → Bosch-Kompensations-/Treiberlogik erzeugt physikalische Messwerte → STM32 bildet Kommunikationsnachricht → CAN-Bus verbindet die Gruppen-/Sensorknoten. Verfügbarkeit und tatsächlich verwendetes Nachrichtenschema aus aktueller Aufgabenstellung prüfen.

## I²C

- Synchroner Bus mit **SCL** (Takt) und **SDA** (Daten), Start-/Stop-Bedingung bei SCL = HIGH, ACK/NACK, adressierte Transaktionen.
- **Open-Drain/Open-Collector mit Pull-ups** auf SDA/SCL; keiner der Teilnehmer treibt aktiv HIGH. Spannung, Pull-up-Werte und AF/Pinverfügbarkeit im konkreten Aufbau prüfen.
- P beschreibt 100 kHz Standardmode und 400 kHz Fastmode, im Kurskontext jedoch Standardmode; keine tatsächlich eingestellte Busfrequenz erfinden.
- **Chip und Breakout unterscheiden:** Laut Bosch-Datenblatt betragen die Maximalwerte für **VDD und VDDIO des nackten BME280-Chips 3,6 V**. Eine mögliche **3,3-/5-V-Versorgung des Breakout-Moduls** setzt passende Zusatzbeschaltung (z. B. Pegelwandler/Regler) voraus; sie bedeutet **keine 5-V-Toleranz der Sensorpins**. Vor konkreten I²C-Pegelbildern das veröffentlichte Breakout-Schaltbild und die tatsächlich verbaute Modulrevision hinsichtlich Pull-ups, CS-/SDO- und Versorgungspfad prüfen.
- Sensorregister-Rohwerte sind noch **keine fertigen SI-Messwerte**. Bosch-Treiber benötigt nach Datenblatt geeignete Register-Lese-/Schreib-Callbacks und Wartefunktion; Kompensationsalgorithmen aus der Bibliothek beziehen.

## CAN

- **CAN ist Nachrichten-/Identifier-orientiert**, nicht über physische Teilnehmeradressen adressiert; Identifier beeinflussen auch die Arbitrierung. Broadcastcharakter und Filterbank-Prinzip erklären.
- Busübertragung über **CAN_H/CAN_L** und passenden Transceiver; Datenlink-Controller und physikalischen Bus **nicht** in einem CPU-Pin zusammenfallen lassen.
- Bei `bxCAN` Empfangsfilter, RX-FIFO und TX-Mailboxen unterscheiden; Interrupt-/Fehlerbehandlung bei Bedarf zeigen.
- P enthält im CAN-Konfigurationsabschnitt eine Formulierung zu „GPIO … Open-Drain“. Für eine konkrete CAN-Pinkonfiguration **nicht ungeprüft übernehmen**: tatsächliche AF- und Output-Type-Vorgaben des STM32 für CAN_TX/CAN_RX gegen RM, Datasheet und HAL prüfen. I²C-Open-Drain-Regeln sind nicht automatisch CAN-Regeln.

## Visualisierungs- und Testideen

1. I²C-Start, Slave-Adresse, Datenbytes, ACK, Stop über SCL/SDA als deterministisches Logikdiagramm.
2. Sensorrohwert → Register → Herstellerkompensation → Einheit; keine erfundenen Kalibrierwerte.
3. CAN-Arbitrierung an identifizierten Nachrichten, Filterentscheidung und Empfangs-FIFO.
4. Zwei Wetterknoten tauschen definierte **Beispielnachrichten** aus, explizit als Simulation gekennzeichnet.

**Nicht übernehmen:** konkrete BME280-Adresse, Kanal-/Pinmapping, CAN-Bitrate, Identifier-Layout oder vorhandenen gemeinsamen Busaufbau ohne aktuelle Originalquellen. Keine vollständige Projektlösung bereitstellen.
