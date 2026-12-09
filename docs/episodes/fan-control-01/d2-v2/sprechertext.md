# Sprechertext DE

**D2-v2 · 09.12.2026 · abschließender redaktioneller Entwurf, nicht freigegeben.** #24 / Draft #34, Basis `20db3832ad2acbea1753e0f24dbdcce8922c20db`; [verbindlicher Planer-Re-Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6260109996), [Independent Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6259715139) ergänzend. D1/D2-v1 bleiben erhalten. Nur Planung, kein TTS/Code/Render/Merge/Selbstfreigabe.

Nur Absatztexte sprechen. Kapitel/Abschnittstitel, IDs und Pausen sind Regie. Anrede „Sie“. S04 geschützt; S01-Intro motivierende Leitfrage, S01/S09-Altton nach pegelgleicher Hörprobe. Alle Zahlen Lehrwerte. TTS nach Audio-Plan, nicht pro Satz.

# I. Physikalische und messtechnische Grundlagen

## S01 · Ausgangsfrage

**S01.00 · d2v2-s01-intro**

Reicht ein fest eingestellter Tastgrad aus, um die Drehzahl eines Lüfters zuverlässig zu halten? Unser virtueller Prüfstand macht diese Frage sichtbar.



**S01.01 · s01-a**

Dieser Lüfter dreht sich mit eintausendachthundert Umdrehungen pro Minute. Sein Tastgrad beträgt sechzig Prozent.



**S01.02 · s01-a**

Jetzt verändern wir die Last, während der Tastgrad bleibt, wie er ist. Was erwarten Sie: Bleibt auch die Drehzahl gleich?

*[5 s Denkpause; nicht sprechen]*

**S01.03 · s01-b**

In unserem virtuellen Prüfstand wird der Lüfter langsamer. Die Drehzahl nähert sich einem niedrigeren Wert. Der Ansteuerbefehl hat sich nicht geändert, wohl aber der mechanische Zustand. Dieses Beispiel ist eine Lehrsimulation, keine Messung an einem realen Lüfter.



**S01.04 · s01-b**

Wenn wir eine Drehzahl zuverlässig halten wollen, müssen wir also mehr tun, als einfach ein PWM-Signal vorzugeben. Was fehlt in unserem System? Wir verfolgen zunächst den Weg vom Signal zur Bewegung und anschließend von der Bewegung zurück zum Mikrocontroller.



## S02 · PWM und Trägheit

**S02.01 · d2v2-s02**

Aus dem Timer-Video kennen Sie die PWM. Vier Lüfterleitungen, zwei Aufgaben: Versorgung liefert Energie, Masse ist Rückleiter und Bezugspotential. PWM und Tacho übertragen Informationen. Die Motorelektronik bleibt eine Blackbox.



**S02.02 · d2v2-s02**

Die PWM-Frequenz beträgt nominell fünfundzwanzig Kilohertz. Ihr Kehrwert ergibt vierzig Mikrosekunden Periodendauer. Multipliziert mit dem Tastgrad null Komma sechs erhalten wir vierundzwanzig Mikrosekunden High; sechzehn bleiben für Low.

*[3 s Lesepause; nicht sprechen]*

**S02.03 · d2v2-s02**

Der Tastgrad ist weder Drehzahl noch Motorstrom. Ein Rotor besitzt Trägheit: Ein Drehmomentüberschuss beschleunigt ihn, eine größere Gegenlast kann ihn abbremsen.



**S02.04 · d2v2-s02**

Neuer Versuch ohne Last: Der Tastgrad steigt von vierzig auf sechzig Prozent. Die Drehzahl n steigt verzögert von eintausendzweihundert in Richtung eintausendachthundert.



**S02.05 · d2v2-s02**

Nach der Zeitkonstante Tau, hier null Komma acht Sekunden, sind dreiundsechzig Prozent der Änderung von sechshundert erreicht: rund eintausendfünfhundertneunundsiebzig Umdrehungen pro Minute. Die verbleibende Differenz wird anschließend immer kleiner.

*[3 s Lesepause; nicht sprechen]*

**S02.06 · d2v2-s02**

Reale Lüfter können anders reagieren. Wie messen wir die Drehzahl?



## S03 · Tacho

**S03.01 · d2v2-s03-frage**

Der Tacho liefert zwei Signalperioden pro Umdrehung. Wir sehen die Rotorposition in Zeitlupe und beobachten steigende Flanken. Die erste liefert nur einen Zeitstempel.



**S03.02 · d2v2-s03-frage**

Jetzt folgt die zweite steigende Flanke. Diese beiden Flanken liegen fünfundzwanzig Millisekunden auseinander, entsprechend einer halben Umdrehung. Wie viele Umdrehungen pro Minute sind das?

*[5 s Denkpause; nicht sprechen]*

**S03.03 · d2v2-s03-messung**

Eine ganze Umdrehung dauert fünfzig Millisekunden, also null Komma null fünf Sekunden. Pro Sekunde sind das zwanzig Umdrehungen, mal sechzig ergibt eintausendzweihundert pro Minute.

*[3 s Lesepause; nicht sprechen]*

**S03.04 · d2v2-s03-messung**

Allgemein teilen wir sechzig durch die Periodenzahl p pro Umdrehung und den Flankenabstand Delta t in Sekunden. Quantisierte Zeitstempel liefern eine Schätzung des Intervallmittels, nicht unbedingt der Drehzahl am Intervallende.



**S03.05 · d2v2-s03-messung**

Bei einem beispielhaften Zähltakt von einem Megahertz entsprechen fünfundzwanzig Millisekunden fünfundzwanzigtausend Ticks. Hardware-Capture speichert den Zählerstand zur Flanke. Alternativ liest ein Flankeninterrupt den Timer aus; Latenz beachten.



**S03.06 · d2v2-s03-messung**

Beim Zählerüberlauf rechnen wir von fünfundsechzigtausend über null bis vierundzwanzigtausendvierhundertvierundsechzig. Der Zähler hat fünfundsechzigtausendfünfhundertsechsunddreißig mögliche Zustände. Bis null sind es fünfhundertsechsunddreißig Schritte; danach noch vierundzwanzigtausendvierhundertvierundsechzig. Zusammen fünfundzwanzigtausend Ticks. Voraussetzung: ein bekannter Abstand von weniger als einem Umlauf.

*[3 s Lesepause; nicht sprechen]*

**S03.07 · d2v2-s03-messung**

Ein Timeout ohne neue Flanke markiert den Messwert als veraltet, nicht automatisch als null. Referenz und Filterfenster werden gelöscht. Erst zwei neue passende Flanken liefern wieder ein gültiges Intervall.



**S03.08 · d2v2-s03-messung**

Der Median der drei sortierten Beispielwerte ist eintausendzweihundert. Er unterdrückt einzelne Ausreißer, kann aber verzögern. Der Regler übernimmt den gültigen Messwert am nächsten Tick und hält ihn bis zum folgenden.



## S04 · Steuerung und Regelung

**S04.01 · s04-a**

Wir stellen zwei identische Modelllüfter nebeneinander. Beide starten bei eintausendachthundert Umdrehungen pro Minute und sechzig Prozent Tastgrad. Links bleibt der Ansteuerbefehl fest. Rechts verwenden wir die Drehzahl als Rückmeldung. In diesem Versuch nehmen wir eine idealisierte Istwertmessung an.



**S04.02 · s04-a**

Was ändert sich, wenn beide dieselbe zusätzliche Last erfahren?

*[4 s Denkpause; nicht sprechen]*

**S04.03 · s04-b**

Beide Rotoren werden zunächst langsamer. Links bleibt der Tastgrad gleich.



**S04.04 · s04-b**

Rechts gelangt der Istwert zum Vergleich mit dem Sollwert zurück. Der Abstand zwischen den beiden Werten ist die Regelabweichung: Soll minus Ist. Ist die Drehzahl zu klein, wird dieser Fehler positiv. Der Regler kann den Tastgrad erhöhen. Dadurch verändert sich die Bewegung, und die neue Drehzahl wirkt wiederum auf die nächste Berechnung.



**S04.05 · s04-b**

Der linke Lüfter bleibt bei ungefähr eintausendzweihundert Umdrehungen pro Minute. Der rechte erreicht nach einer kurzen Übergangsphase wieder ungefähr den Sollwert. Dafür benötigt unser Modell nun rund achtzig Prozent Tastgrad.



**S04.06 · s04-b**

Nicht allein die Rückmeldung, sondern auch das gewählte Regelgesetz ist entscheidend. Wie ein solches Gesetz entsteht, sehen wir jetzt.

*[1 s Lesepause; nicht sprechen]*

# II. Das Regelgesetz verstehen

## S05 · P-Regler

### P und bleibender Fehler

**S05.01 · d2v2-s05-gesetz**

Rechts arbeitete bereits ein PI-Regler. Beginnen wir mit seinem proportionalen Anteil, kurz P.



**S05.02 · d2v2-s05-gesetz**

Der Index k nummeriert Rechenschritte, hier alle fünfzig Millisekunden. Die Drehzahl n entwickelt sich stetig. Im idealisierten Versuch entspricht der Messwert y k der Drehzahl am Rechenzeitpunkt.



**S05.03 · d2v2-s05-gesetz**

Zuerst bilden wir den Fehler e k: Sollwert r minus Messwert y k. Ein zu kleiner Messwert ergibt einen positiven Fehler. Den proportionalen Beitrag P k erhalten wir durch Multiplikation mit der Verstärkung K P. Sie hat hier die Einheit Tastgrad pro Umdrehung pro Minute.

*[2 s Lesepause; nicht sprechen]*

**S05.04 · d2v2-s05-gesetz**

Anschließend addieren wir den Grundtastgrad u null. Sechzig Prozent halten im unbelasteten Modell bereits die gewünschte Drehzahl. Die Summe ist die unbegrenzte Forderung v k. Weil ein Tastgrad nur zwischen null und eins liegen kann, begrenzen wir sie zur tatsächlichen Ausgabe u k.

*[3 s Lesepause; nicht sprechen]*

**S05.05 · d2v2-s05-fehler**

Bei derselben Laständerung erhöht der P-Regler den Tastgrad. Die Drehzahl bleibt bei ungefähr eintausendfünfhundert Umdrehungen pro Minute.



**S05.06 · d2v2-s05-fehler**

Sollwert eintausendachthundert minus Messwert eintausendfünfhundert ergibt dreihundert Umdrehungen pro Minute Fehler. K P gleich eins durch dreitausend ergibt einen Beitrag von null Komma eins, also zehn Prozentpunkten.

*[3 s Lesepause; nicht sprechen]*

**S05.07 · d2v2-s05-fehler**

Zum Grundtastgrad null Komma sechs addieren wir null Komma eins. Null Komma sieben liegt innerhalb der Grenzen: siebzig Prozent Tastgrad.

*[3 s Lesepause; nicht sprechen]*

**S05.07a · d2v2-s05-fehler**

Angenommen, der Lüfter erreicht trotz der Last den Sollwert. Dann wäre der Fehler null, der P-Beitrag verschwände. Übrig blieben sechzig Prozent, zu wenig für die zusätzliche Last. Der verbleibende Fehler liefert also den nötigen Mehrtastgrad.

*[2 s Lesepause; nicht sprechen]*

**S05.08 · d2v2-s05-fehler**

Rechnen wir das nach. Im Gleichgewicht bleibt die Drehzahl konstant. Im linearen Bereich ist sie K mal Tastgrad minus d. K ist der Streckengewinn, hier dreitausend Umdrehungen pro Minute pro Einheit Tastgrad. d ist die äquivalente Laststörung in Umdrehungen pro Minute, kein Drehmoment.



**S05.09 · d2v2-s05-fehler**

Ohne Last gilt hier r gleich K mal u null. Im belasteten Gleichgewicht ist der Tastgrad u null plus K P mal Fehler. Die Drehzahl ist Sollwert minus Fehler. Setzen wir beides in die Streckengleichung ein.

*[3 s Lesepause; nicht sprechen]*

**S05.10 · d2v2-s05-fehler**

Multiplizieren wir die Klammer aus. K mal u null ist gerade r, also kürzt sich der Sollwert heraus. Sammeln wir die Fehlerterme, erhalten wir die Klammer aus eins plus K mal K P, multipliziert mit dem Fehler, gleich d. Division durch diese Klammer liefert die Gleichgewichtsformel. Mit sechshundert geteilt durch zwei sind das dreihundert Umdrehungen pro Minute.

*[4 s Lesepause; nicht sprechen]*

### Verstärkung und Abtastung (Hochgain als Vertiefung)

**S05.11 · d2v2-s05-gain**

Verdoppeln wir K P zweimal bei gleicher Last: von eins durch sechstausend auf eins durch dreitausend und dann eins durch eintausendfünfhundert. Die Fehler sinken von vierhundert über dreihundert auf zweihundert Umdrehungen pro Minute.



**S05.12 · d2v2-s05-gain**

Jetzt ein neuer Versuch: kleinere Laststörung von einhundert Umdrehungen pro Minute, gleiche Abtastzeit. Zwei viel höhere P-Verstärkungen: null Komma null null acht und null Komma null eins zwei. Zu große digitale Korrekturschritte können die Drehzahl abwechselnd auf beide Seiten des rechnerischen Gleichgewichts treiben. Welche Antwort klingt ab?

*[4 s Denkpause; nicht sprechen]*

**S05.13 · d2v2-s05-abtastung**

Wir betrachten die ersten fünf Rechenpunkte als Abweichung vom jeweiligen rechnerischen Gleichgewicht. Links: plus vier, minus zwei Komma null sechs, plus eins Komma null sechs. Rechts: plus zwei Komma sieben, minus drei Komma drei sechs, plus vier Komma eins sieben. Beide wechseln das Vorzeichen. Links schrumpft der Betrag, rechts wächst er.

*[3 s Lesepause; nicht sprechen]*

**S05.14 · d2v2-s05-abtastung**

Der Faktor pro Rechenschritt heißt z: ungefähr minus null Komma fünf eins fünf beziehungsweise minus eins Komma zwei vier zwei. Negativ bedeutet Vorzeichenwechsel. Ein Betrag unter eins dämpft; ein Betrag über eins verstärkt im ungesättigten linearen Bereich.

*[3 s Lesepause; nicht sprechen]*

**S05.15 · d2v2-s05-abtastung**

Im Drehzahl- und Tastgradplot erreicht die größere Verstärkung nach null Komma sechs fünf Sekunden die Begrenzung. Die lineare Rechnung gilt dann nicht mehr. Im idealen kontinuierlichen Modell erster Ordnung wäre ein linearer, ungesättigter P-Kreis mit positiver Verstärkung dagegen stabil.



**S05.16 · d2v2-s05-abtastung**

Wie behalten wir den Mehrtastgrad bei verschwindendem Fehler? Dazu benötigen wir einen Speicher.



## S06 · I-Anteil und PI

### I-Gedächtnis

**S06.01 · d2v2-s06-speicher**

Zurück zum ursprünglichen Lastversuch mit PI-Regler. Ein länger bestehender Fehler soll stärker wirken. Dazu betrachten wir die Fläche zwischen Fehlerkurve und Nullachse.



**S06.02 · d2v2-s06-speicher**

Unterhalb des Sollwerts wächst die positive Fehlerfläche in Umdrehungen pro Minute mal Sekunden. K I wandelt sie in einen Tastgradbeitrag um. Je größer K I, desto stärker wirkt dieselbe Fläche. Den Speicher nennen wir I.

*[3 s Lesepause; nicht sprechen]*

**S06.03 · d2v2-s06-speicher**

Zum Grundtastgrad addieren wir P und I. P reagiert auf die aktuelle Abweichung. Solange der Fehler positiv ist, wächst hier der I-Speicher.



**S06.04 · d2v2-s06-speicher**

Kurz überschreitet die Drehzahl den Sollwert. Der negative Fehler zieht Fläche und damit etwas vom I-Beitrag ab.

*[3 s ruhige Lesepause; anschließend 5 s stummer Modellfortlauf; nicht sprechen]*

**S06.05 · d2v2-s06-speicher**

Am Ende ist der Fehler nahezu null. Die zusätzliche Last bleibt bestehen. Deshalb brauchen wir weiterhin rund zwanzig Prozentpunkte mehr als den Grundtastgrad. Dieser Mehrtastgrad steckt im I-Speicher: insgesamt achtzig Prozent. Bei Fehler null kommt keine Fläche hinzu.

*[3 s Lesepause; nicht sprechen]*

### Vergleich der Integralkonstanten

**S06.06 · d2v2-s06-vergleich**

Wir vergleichen drei Integralkonstanten bei festem K P und gleicher Last: eins durch zwölftausend, eins durch eintausendzweihundert und eins durch dreihundert. Welche Kurve erreicht den Sollwertbereich schnell, welche überschwingt?

*[4 s Denkpause; nicht sprechen]*

**S06.07 · d2v2-s06-vergleich**

Wir betrachten zwanzig Modellsekunden. Zwei Prozent des Sollwerts sind sechsunddreißig Umdrehungen pro Minute: die halbe Breite unseres Toleranzbandes.



**S06.08 · d2v2-s06-vergleich**

Entscheidend ist der letzte Abtastwert außerhalb des Bands. Beim mittleren I-Wert folgt auf eins Komma acht fünf der Tick bei eins Komma neun Sekunden. Von dort bleiben alle Abtastwerte bis zwanzig Sekunden im Band. Beim kleinen I-Wert gilt das ab sechzehn Komma neun, beim großen ab eins Komma sechs Sekunden. Das sind diskrete Kennwerte für diesen Horizont.

*[3 s Lesepause; nicht sprechen]*

**S06.09 · d2v2-s06-vergleich**

Im gemeinsamen Drei-Sekunden-Zoom überschwingt der mittlere Wert um rund zwölf, der große um dreiundsechzig Umdrehungen pro Minute. Der kleine überschwingt hier nicht.



**S06.10 · d2v2-s06-vergleich**

Die maximalen Tastgrade liegen bei rund neunundsiebzig, zweiundachtzig und neunundachtzig Prozent; keiner erreicht die Sättigung. Schnelles Einschwingen und kleines Überschwingen stehen hier im Zielkonflikt. Der mittlere I-Wert ist ein Kompromiss, kein allgemeines Optimum. Wie setzen wir das digital um?



# III. Digitale Umsetzung und praktische Grenzen

## S07 · Digitaler Regler

**S07.01 · d2v2-s07**

Drei Zeitbasen: vierzig Mikrosekunden PWM-Periode, fünfundzwanzig Millisekunden Tachoabstand bei eintausendzweihundert Umdrehungen pro Minute und fünfzig Millisekunden Abtastzeit T a. PWM läuft selbstständig, Tachoflanken kommen ereignisabhängig, der Reglertimer gibt den Rechentakt vor. Die Zoommaßstäbe unterscheiden sich.



**S07.02 · d2v2-s07**

Am Tick k übernehmen wir einen gültigen Messwert und berechnen Fehler und Stellgröße mit dem bisherigen I-Speicher. Er enthält nur abgeschlossene Intervalle.



**S07.03 · d2v2-s07**

Für den folgenden Zeitraum nähern wir die Fehlerfläche durch ein Rechteck an. Höhe ist e k, Breite T a. Das ergibt rund acht Komma vier sechs Umdrehungen pro Minute mal Sekunden. Multipliziert mit K I, hier eins durch eintausendzweihundert, ergibt sich ein Speicherzuwachs von rund null Komma null null sieben, also null Komma sieben Prozentpunkte.

*[4 s Lesepause; nicht sprechen]*

**S07.04 · d2v2-s07**

Zwischen diesen beiden Ticks bleibt der Tastgrad konstant, die Drehzahl entwickelt sich weiter. Das nennt man Halteglied nullter Ordnung. Am nächsten Tick addieren wir den Zuwachs: aus rund null Komma eins zwei neun wird null Komma eins drei sechs. Die nächste Stellgröße verwendet diesen Speicher und den neuen Fehler.

*[3 s Lesepause; nicht sprechen]*

**S07.05 · d2v2-s07**

Ein Potentiometer liefert über den Analog-Digital-Wandler den Sollwert. Ein Tacho-Flankeninterrupt erfasst den Zeitstempel eines laufenden Timers. Daraus gewinnen wir einen Messwert mit Gültigkeitsstatus.



**S07.06 · d2v2-s07**

Ein separater Timer startet die Regelrechnung. Die CPU liest Messwert und Status konsistent und schreibt den Tastgrad an den autonomen PWM-Timer. Anzeige langsamer, Interrupts kurz.



**S07.07 · d2v2-s07**

Liegt der abgetastete Messwert über dem Sollwert, ist der Fehler negativ. Ein Interrupt kann zwischen zwei Zugriffen Messwert und Status ändern. Volatile allein garantiert keinen kohärenten Snapshot. Bei variabler Abtastzeit brauchen wir den tatsächlichen Abstand. Jetzt zur Begrenzung.



## S08 · Grenzen und Windup

**S08.01 · d2v2-s08-versuch**

Absichtlich unerreichbares Modellziel: dreitausendsechshundert Umdrehungen pro Minute. Maximal sind hier dreitausend möglich. Die Forderung beträgt eins Komma zwei, die Ausgabe ist auf eins begrenzt.



**S08.02 · d2v2-s08-versuch**

Ohne Schutz wächst bei positivem Fehler der I-Speicher weiter, obwohl der Tastgrad nicht mehr steigen kann. Das nennen wir Windup.



**S08.03 · d2v2-s08-versuch**

Nach vier Modellsekunden senken wir den Sollwert auf eintausendachthundert. Der Fehler wird negativ. Ohne Schutz bleibt der I-Speicher so groß, dass die PWM weiterhin hundert Prozent ausgibt.

*[2 s Lesepause; nicht sprechen]*

**S08.04 · d2v2-s08-versuch**

Mit Schutz ist der Speicher kleiner; die Ausgabe fällt unmittelbar auf rund zweiundvierzig Prozent. Später unterschreitet die Drehzahl hier sogar kurz den Sollwert.



**S08.05 · d2v2-s08-versuch**

Nach sechs Modellsekunden fordert der Regler ohne Schutz noch etwas mehr als hundert Prozent. Deshalb bleibt die Ausgabe begrenzt.

*[3 s Lesepause; nicht sprechen]*

**S08.05a · d2v2-s08-versuch**

Schon beim nächsten Rechenschritt, bei sechs Komma null fünf Sekunden, fällt die Forderung unter eins. Erst jetzt sinkt auch ohne Schutz der Tastgrad, auf rund siebenundneunzig Komma fünf Prozent.

*[3 s Lesepause; nicht sprechen]*

**S08.05b · d2v2-s08-versuch**

Mit Anti-Windup war das schon beim Sollwertrücksprung möglich. Wir verfolgen beide Kurven bis zwölf Modellsekunden. Beide nähern sich dem Sollwert.

*[3 s Lesepause; nicht sprechen]*

**S08.06 · d2v2-s08-regel**

Anti-Windup verhindert weiteres Aufladen nach außen. Ist die Forderung mindestens eins und der Fehler positiv, halten wir den I-Speicher. Ein negativer Fehler darf ihn dagegen abbauen.



**S08.07 · d2v2-s08-regel**

An der unteren Grenze gilt das umgekehrte Prinzip: Forderung höchstens null und negativer Fehler, dann halten. Sonst integrieren wir. Das garantiert keine Stabilität. Jetzt sind Sie gefragt.



## S09 · Transfer

**S09.01 · s09-a**

Zwischen zwei steigenden Tachoflanken messen Sie fünfzehn Millisekunden. Welche Drehzahl ergibt sich bei zwei Perioden pro Umdrehung?

*[8 s Denkpause; nicht sprechen]*

**S09.02 · s09-b**

Zweitausend Umdrehungen pro Minute.

*[3 s Lesepause; nicht sprechen]*

**S09.03 · s09-b**

Die Ist-Drehzahl liegt oberhalb des Sollwerts, die Stellgröße an der oberen Grenze. Darf der I-Anteil sinken?

*[5 s Denkpause; nicht sprechen]*

**S09.04 · d2v2-s09-transfer**

Ja, der Fehler ist negativ. Der I-Speicher darf abnehmen. Dadurch kann auch der Tastgrad wieder unter die obere Grenze sinken.



**S09.05 · d2v2-s09-transfer**

Zwei PI-Versuche ohne Last: Sollwertsprünge von eintausendachthundert auf eintausendneunhundert und auf zweitausend. Nach einer Sekunde sind es etwa eintausendachthundertdreiundneunzig und eintausendneunhundertsechsundachtzig Umdrehungen pro Minute.



**S09.06 · d2v2-s09-transfer**

Der zweite Sprung ist doppelt so groß. Teilen wir die Drehzahländerung durch die Sollwertänderung: dreiundneunzig durch einhundert beziehungsweise einhundertsechsundachtzig durch zweihundert. Beide ergeben rund null Komma neun drei. Im linearen, ungesättigten Modell liegen die normierten Kurven übereinander.

*[3 s Lesepause; nicht sprechen]*

**S09.07 · d2v2-s09-transfer**

Im Windup-Versuch war v schon eins Komma zwei, u aber eins. Bei Sättigung gilt die lineare Skalierung nicht; reale Lüfter können zusätzlich arbeitspunktabhängig reagieren.



**S09.08 · d2v2-s09-transfer**

PWM steuert an, Trägheit verzögert die Bewegung, Tacho misst ereignisabhängig, der Reglertimer bestimmt den Rechentakt. P reagiert auf den Fehler, I speichert seine Fläche. Variieren Sie in Ihrer Simulation jeweils nur einen Parameter und prüfen Sie am realen Aufbau Signale, Kennlinie und Dynamik getrennt. Dies waren Lehrmodellwerte, keine Messung.

*[3 s Lesepause; nicht sprechen]*
