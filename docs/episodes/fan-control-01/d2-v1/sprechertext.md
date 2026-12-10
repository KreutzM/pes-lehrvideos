# Sprechertext DE

**D2-v1 · 09.12.2026 · redaktioneller Entwurf, nicht freigegeben.** Refs #24 / Draft #34. Basis `80179e26104fe01db5309e25abcd9015f2f4af6e`; [verbindlicher Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6258694565). Nur Planung; kein TTS, keine Implementierung, keine Selbstfreigabe. Alte Dateien und Produktionsartefakte unverändert.

Nur Absatztexte sprechen. IDs und Pausen sind Regie. Anrede „Sie“ wie bisher. S04, S01-a/b und S09-a/b wortgleich aus den bestehenden Passagen; S01 erhält eine zusätzliche Einleitung. Zusammenhängende Aufnahmen nach Passage-ID, nicht pro Satz; Altton nach Hörprüfung verwenden. Alle Zahlen sind Lehrwerte, keine realen Tuningparameter.

## S01 · Ausgangsfrage

**S01.00 · d2-s01-intro**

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

**S02.01 · d2-s02-a**

Aus dem Timer-Video kennen Sie bereits die PWM. Jetzt betrachten wir ihre Wirkung auf den Lüfter. Vier Leitungen, zwei Aufgaben: Versorgung und Masse liefern Energie. PWM und Tacho übertragen Informationen. Die interne Motorelektronik bleibt in unserem Lehrmodell eine Blackbox.

**S02.02 · d2-s02-a**

Die PWM-Frequenz beträgt nominell fünfundzwanzig Kilohertz. Ihr Kehrwert ergibt vierzig Mikrosekunden Periodendauer. Multipliziert mit null Komma sechs erhalten wir vierundzwanzig Mikrosekunden High; sechzehn bleiben für Low.

*[3 s Lesepause; nicht sprechen]*

**S02.03 · d2-s02-a**

Der Tastgrad ist nicht die Drehzahl oder der Motorstrom. Ein Rotor besitzt Trägheit. Ein Drehmomentüberschuss beschleunigt ihn; eine größere Gegenlast kann ihn abbremsen.

**S02.04 · d2-s02-b**

Neuer Versuch ohne Last: Wir erhöhen den Tastgrad von vierzig auf sechzig Prozent. Die physikalische Drehzahl n steigt verzögert von eintausendzweihundert in Richtung eintausendachthundert.

**S02.05 · d2-s02-b**

Nach der Zeitkonstante Tau, hier null Komma acht Sekunden, sind dreiundsechzig Prozent der Änderung von sechshundert erreicht: rund eintausendfünfhundertneunundsiebzig Umdrehungen pro Minute. Die verbleibende Differenz wird anschließend immer kleiner.

*[3 s Lesepause; nicht sprechen]*

**S02.06 · d2-s02-b**

Ein realer Lüfter kann anders reagieren. Wie messen wir nun, was die Bewegung tatsächlich macht?

## S03 · Tacho

**S03.01 · d2-s03-a**

Der Tacho liefert zwei Signalperioden pro Umdrehung. Die Markierung zeigt die Rotorposition in Zeitlupe. Wir beobachten steigende Flanken. Die erste liefert nur einen Zeitstempel.

**S03.02 · d2-s03-a**

Jetzt folgt die zweite steigende Flanke. Diese beiden Flanken liegen fünfundzwanzig Millisekunden auseinander, entsprechend einer halben Umdrehung. Wie viele Umdrehungen pro Minute sind das?

*[5 s Denkpause; nicht sprechen]*

**S03.03 · d2-s03-b**

Eine ganze Umdrehung dauert fünfzig Millisekunden, also null Komma null fünf Sekunden. Pro Sekunde sind das zwanzig Umdrehungen, mal sechzig ergibt eintausendzweihundert pro Minute.

*[3 s Lesepause; nicht sprechen]*

**S03.04 · d2-s03-b**

Allgemein teilen wir sechzig durch die Pulszahl p pro Umdrehung und den Flankenabstand Delta t in Sekunden. Das liefert die mittlere Drehzahl über das Intervall.

**S03.05 · d2-s03-b**

Bei einem beispielhaften Zähltakt von einem Megahertz entsprechen fünfundzwanzig Millisekunden fünfundzwanzigtausend Ticks. Hardware-Capture speichert den Zählerstand zur Flanke. Alternativ liest ein Flankeninterrupt den Timer aus; Latenz beachten.

**S03.06 · d2-s03-c**

Beim Zählerüberlauf rechnen wir von fünfundsechzigtausend über null bis vierundzwanzigtausendvierhundertvierundsechzig. Der Zähler hat fünfundsechzigtausendfünfhundertsechsunddreißig mögliche Zustände. Bis null sind es fünfhundertsechsunddreißig Schritte; danach noch vierundzwanzigtausendvierhundertvierundsechzig. Zusammen fünfundzwanzigtausend Ticks. Voraussetzung: ein bekannter Abstand von weniger als einem Umlauf.

*[3 s Lesepause; nicht sprechen]*

**S03.07 · d2-s03-c**

Kommen keine Flanken mehr, markiert ein Timeout den Messwert als veraltet, nicht automatisch als null. Erst zwei neue passende Flanken liefern wieder ein gültiges Intervall.

**S03.08 · d2-s03-c**

Ein Medianfilter wählt aus den drei sortierten Beispielwerten den mittleren: eintausendzweihundert. Er unterdrückt einzelne Ausreißer, kann aber verzögern. Nun können wir die gemessene Drehzahl zurückführen.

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

## S05 · P-Regler

**S05.01 · d2-s05-a**

Im letzten Versuch arbeitete rechts bereits ein PI-Regler. Um das Regelgesetz zu verstehen, betrachten wir zunächst nur den proportionalen Anteil, kurz P.

**S05.02 · d2-s05-a**

Der Index k nummeriert die diskreten Rechenschritte, hier alle fünfzig Millisekunden. Die Drehzahl n entwickelt sich stetig. Der übernommene Messwert y k entspricht im idealisierten Regelversuch der Drehzahl am Rechenzeitpunkt.

**S05.03 · d2-s05-a**

Zuerst bilden wir den Fehler e k: Sollwert r minus Messwert y k. Ein zu kleiner Messwert ergibt einen positiven Fehler. Den proportionalen Beitrag P k erhalten wir durch Multiplikation mit der Verstärkung K P. Sie hat hier die Einheit Tastgrad pro Umdrehung pro Minute.

*[2 s Lesepause; nicht sprechen]*

**S05.04 · d2-s05-a**

Anschließend addieren wir den Grundtastgrad u null. Das ergibt die unbegrenzte Forderung v k. Weil ein Tastgrad nur zwischen null und eins liegen kann, begrenzen wir sie zur tatsächlichen Ausgabe u k.

*[3 s Lesepause; nicht sprechen]*

**S05.05 · d2-s05-b**

Bei gleicher Laständerung erhöht der P-Regler den Tastgrad. Beobachten Sie die Kurve: Die Drehzahl bleibt bei ungefähr eintausendfünfhundert Umdrehungen pro Minute.

**S05.06 · d2-s05-b**

Sollwert eintausendachthundert minus Messwert eintausendfünfhundert ergibt dreihundert Umdrehungen pro Minute Fehler. K P gleich eins durch dreitausend ergibt einen Beitrag von null Komma eins, also zehn Prozentpunkten.

*[3 s Lesepause; nicht sprechen]*

**S05.07 · d2-s05-b**

Zum Grundtastgrad null Komma sechs addieren wir null Komma eins. Null Komma sieben liegt innerhalb der Grenzen: siebzig Prozent Tastgrad. Bei Fehler null entfiele der P-Beitrag.

*[3 s Lesepause; nicht sprechen]*

**S05.08 · d2-s05-b**

Warum bleibt ein Fehler? Im stationären Zustand ändert sich die Drehzahl nicht mehr. Im linearen Bereich ist sie K mal Tastgrad minus d. K ist der Streckengewinn, hier dreitausend Umdrehungen pro Minute pro Einheit Tastgrad. d ist die äquivalente Laststörung in Umdrehungen pro Minute, kein Drehmoment.

**S05.09 · d2-s05-b**

Ohne Last gilt r gleich K mal u null. Setzen wir im Gleichgewicht u null plus K P mal Fehler als Tastgrad und Sollwert minus Fehler als Drehzahl ein.

*[2 s Lesepause; nicht sprechen]*

**S05.10 · d2-s05-b**

Der Sollwert kürzt sich heraus. Sammeln wir die Fehlerterme, erhalten wir die Klammer aus eins plus K mal K P, multipliziert mit dem Fehler, gleich d. Division durch diese Klammer liefert die Gleichgewichtsformel. Mit sechshundert geteilt durch zwei sind das dreihundert Umdrehungen pro Minute.

*[4 s Lesepause; nicht sprechen]*

**S05.11 · d2-s05-c**

Verdoppeln wir K P zweimal, bei gleicher Last und ohne I-Anteil: von eins durch sechstausend auf eins durch dreitausend und dann eins durch eintausendfünfhundert. Die Fehler sinken von vierhundert über dreihundert auf zweihundert Umdrehungen pro Minute. Mehr Verstärkung hilft hier.

**S05.12 · d2-s05-c**

Jetzt ein neuer Versuch: kleinere Laststörung von einhundert Umdrehungen pro Minute, gleiche Abtastzeit. Wir wählen die beiden viel höheren P-Verstärkungen null Komma null null acht und null Komma null eins zwei. Welche Antwort klingt ab?

*[4 s Denkpause; nicht sprechen]*

**S05.13 · d2-s05-d**

Die ersten fünf Rechenpunkte zeigen die Abweichung vom jeweiligen Gleichgewicht, nicht von null Drehzahl. Beide wechseln das Vorzeichen. Nur bei der kleineren Verstärkung schrumpft der Betrag.

**S05.14 · d2-s05-d**

Der Faktor pro Rechenschritt heißt z: ungefähr minus null Komma fünf eins fünf beziehungsweise minus eins Komma zwei vier zwei. Negativ bedeutet Vorzeichenwechsel. Ein Betrag unter eins dämpft; ein Betrag über eins verstärkt im ungesättigten linearen Bereich.

*[3 s Lesepause; nicht sprechen]*

**S05.15 · d2-s05-d**

Im Drehzahl- und Tastgradplot erreicht die größere Verstärkung nach null Komma sechs fünf Sekunden die Begrenzung. Die lineare Rechnung gilt dann nicht mehr. Der kontinuierliche lineare P-Kreis erster Ordnung bleibt dagegen stabil.

**S05.16 · d2-s05-d**

Wie behalten wir einen zusätzlichen Tastgrad, wenn der Fehler verschwindet? Dazu benötigen wir einen Speicher.

## S06 · I-Anteil und PI

**S06.01 · d2-s06-a**

Zurück zum ursprünglichen Lastversuch, diesmal mit PI-Regler. Ein länger bestehender Fehler soll stärker wirken. Wir betrachten deshalb die Fläche zwischen Fehlerkurve und Nullachse.

**S06.02 · d2-s06-a**

Unterhalb des Sollwerts wächst die positive Fehlerfläche in Umdrehungen pro Minute mal Sekunden. Die Integralkonstante K I wandelt sie in einen Tastgradbeitrag um. Wir nennen diesen Speicher I.

*[3 s Lesepause; nicht sprechen]*

**S06.03 · d2-s06-a**

Wir addieren P- und I-Anteil zum Grundtastgrad. P reagiert auf die aktuelle Abweichung. Solange der Fehler positiv ist, wächst der I-Speicher.

**S06.04 · d2-s06-a**

Kurz überschreitet die Drehzahl den Sollwert. Der negative Fehler zieht Fläche und damit etwas vom I-Beitrag ab.

*[5 s Lesepause; nicht sprechen]*

**S06.05 · d2-s06-b**

Am Ende ist der Fehler nahezu null. Dennoch bleiben rund zwanzig zusätzliche Prozentpunkte im I-Speicher erhalten: insgesamt achtzig Prozent Tastgrad. Bei Fehler null kommt keine Fläche hinzu.

*[3 s Lesepause; nicht sprechen]*

**S06.06 · d2-s06-b**

Wir vergleichen drei Integralkonstanten bei festem K P und gleicher Last: eins durch zwölftausend, eins durch eintausendzweihundert und eins durch dreihundert. Welche Kurve erreicht den Sollwertbereich schnell, welche überschwingt?

*[4 s Denkpause; nicht sprechen]*

**S06.07 · d2-s06-c**

Wir betrachten zwanzig Modellsekunden auf gemeinsamen Achsen. Zwei Prozent des Sollwerts sind sechsunddreißig Umdrehungen pro Minute. Das ist die halbe Breite unseres Toleranzbandes.

**S06.08 · d2-s06-c**

Entscheidend ist der letzte Abtastwert außerhalb des Bands. Danach bleiben alle Abtastwerte bis zwanzig Sekunden im Band: ab sechzehn Komma neun beim kleinen, eins Komma neun beim mittleren und eins Komma sechs Sekunden beim großen I-Wert. Das sind diskrete Kennwerte, keine exakt kontinuierlichen Einschwingzeiten.

*[3 s Lesepause; nicht sprechen]*

**S06.09 · d2-s06-c**

Im gemeinsamen Drei-Sekunden-Zoom überschwingt der mittlere Wert um rund zwölf, der große um dreiundsechzig Umdrehungen pro Minute. Der kleine überschwingt hier nicht.

**S06.10 · d2-s06-c**

Die maximalen Tastgrade liegen bei rund neunundsiebzig, zweiundachtzig und neunundachtzig Prozent; keiner erreicht die Sättigung. Hier besteht ein Zielkonflikt zwischen schnellem Einschwingen und kleinem Überschwingen. Der mittlere I-Wert ist ein Kompromiss, kein allgemeines Optimum. Wie setzen wir das Flächenprinzip digital um?

## S07 · Digitaler Regler

**S07.01 · d2-s07-a**

Drei verschiedene Zeitbasen: vierzig Mikrosekunden PWM-Periode, fünfundzwanzig Millisekunden Tachoabstand bei eintausendzweihundert Umdrehungen pro Minute und fünfzig Millisekunden Abtastzeit T a. Die Zoommaßstäbe unterscheiden sich.

**S07.02 · d2-s07-a**

Am Rechenschritt k übernehmen wir einen gültigen Messwert, berechnen den Fehler und die Stellgröße mit dem bisherigen I-Speicher. Er enthält nur abgeschlossene Intervalle.

**S07.03 · d2-s07-a**

Für den folgenden Zeitraum nähern wir die Fehlerfläche durch ein Rechteck an. Höhe ist e k, Breite T a. Multipliziert mit K I ergibt sich der Speicherzuwachs. Bei rund einhundertneunundsechzig Umdrehungen pro Minute Fehler sind das mit unserer Abtastzeit und K I ungefähr null Komma null null sieben, also null Komma sieben Prozentpunkte.

*[4 s Lesepause; nicht sprechen]*

**S07.04 · d2-s07-a**

Am nächsten Tick addieren wir diesen Zuwachs zu I k. Erst die nächste Stellgröße verwendet I k plus eins. Dazwischen bleibt der Tastgrad konstant, die Drehzahl entwickelt sich weiter.

**S07.05 · d2-s07-b**

Im Mikrocontroller liefert ein Potentiometer über den Analog-Digital-Wandler den Sollwert. Ein Tacho-Flankeninterrupt erfasst den Zeitstempel eines laufenden Timers. Daraus gewinnen wir einen Messwert mit Gültigkeitsstatus.

**S07.06 · d2-s07-b**

Ein separater Timer startet die Regelrechnung. Die CPU liest einen konsistenten Messwert mit Status und schreibt den Tastgrad an den autonomen PWM-Timer. Die Anzeige läuft langsamer. Interrupts bleiben kurz.

**S07.07 · d2-s07-b**

Oberhalb des Sollwerts muss der Fehler negativ sein. Volatile allein garantiert keinen konsistenten Snapshot. Bei variabler Abtastzeit wäre der tatsächliche Abstand nötig. Jetzt zur Begrenzung der Stellgröße.

## S08 · Grenzen und Windup

**S08.01 · d2-s08-a**

Absichtlich unerreichbares Modellziel: dreitausendsechshundert Umdrehungen pro Minute. Maximal sind hier dreitausend möglich. Anfangs beträgt die Forderung eins Komma zwei; die Ausgabe ist auf eins begrenzt.

**S08.02 · d2-s08-a**

Ohne Schutz wächst bei positivem Fehler der I-Speicher weiter, obwohl der Tastgrad nicht mehr steigen kann. Diesen Überschuss nennen wir Windup.

**S08.03 · d2-s08-b**

Nach vier Modellsekunden senken wir den Sollwert auf eintausendachthundert. Der Fehler wird negativ. Ohne Schutz bleibt der I-Speicher so groß, dass die PWM weiterhin hundert Prozent ausgibt.

*[2 s Lesepause; nicht sprechen]*

**S08.04 · d2-s08-b**

Mit Schutz ist der Speicher kleiner; die Ausgabe fällt unmittelbar auf rund zweiundvierzig Prozent. Später unterschreitet die Drehzahl hier sogar kurz den Sollwert.

**S08.05 · d2-s08-b**

Nach sechs Modellsekunden sehen wir: Ohne Schutz bleibt die PWM noch bei hundert Prozent. Erst genügend negative Fehlerfläche ermöglicht später eine Rücknahme; das zeigt dieser Ausschnitt noch nicht.

*[3 s Lesepause; nicht sprechen]*

**S08.06 · d2-s08-c**

Anti-Windup verhindert weiteres Aufladen nach außen. Ist die Forderung mindestens eins und der Fehler positiv, halten wir den I-Speicher. Ein negativer Fehler darf ihn dagegen abbauen.

**S08.07 · d2-s08-c**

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

**S09.04 · d2-s09-c**

Ja, der Fehler ist negativ. Die Abnahme des I-Speichers wirkt der oberen Begrenzung entgegen.

**S09.05 · d2-s09-c**

Wann können wir Ergebnisse auf andere Sollwerte übertragen? Zwei PI-Versuche ohne Last: Sollwertsprünge von eintausendachthundert auf eintausendneunhundert und auf zweitausend. Nach einer Sekunde sind es etwa eintausendachthundertdreiundneunzig und eintausendneunhundertsechsundachtzig Umdrehungen pro Minute.

**S09.06 · d2-s09-c**

Der zweite Sprung ist doppelt so groß. Teilen wir die Drehzahländerung durch die Sollwertänderung, liegen die Kurven im linearen, ungesättigten Modell übereinander.

*[3 s Lesepause; nicht sprechen]*

**S09.07 · d2-s09-c**

Beim Windup-Versuch war v bereits eins Komma zwei, u aber eins. Bei Sättigung gilt die lineare Skalierung nicht; reale Lüfter können zusätzlich arbeitspunktabhängig reagieren.

**S09.08 · d2-s09-c**

Zusammengefasst: PWM steuert an, Trägheit verzögert die Bewegung, Tacho misst sie, P reagiert auf den Fehler, I speichert seine Fläche. Der Regler rechnet im eigenen Zeitraster. Variieren Sie in Ihrer vorgesehenen Simulation jeweils nur einen Parameter und prüfen Sie am realen Aufbau Signale, Kennlinie und Dynamik getrennt. Unser Prüfstand liefert Lehrmodellwerte, keine Messung.

*[3 s Lesepause; nicht sprechen]*
