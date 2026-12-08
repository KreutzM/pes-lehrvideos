# Sprechertext DE · redaktioneller Entwurf

Neun zusammenhängende Passagen mit stabilen IDs S01–S09. Eckige Regiehinweise nicht sprechen. Charon als vorgesehene Stimme, Kostenfreigabe separat; natürliche Aussprache PWM, Duty Cycle, Tacho, P I, T a; Zahlen/Einheiten aussprechen. Zeitfenster siehe Storyboard, keine geschätzten Wortzeitmarken. Denkpausen nach Aufnahme und Alignment verbindlich einplanen.

## S01 · Ausgangsfrage

Dieser Lüfter dreht sich mit eintausendachthundert Umdrehungen pro Minute. Sein Tastgrad beträgt sechzig Prozent. Jetzt verändern wir die Last, während der Tastgrad bleibt, wie er ist. Was erwarten Sie: Bleibt auch die Drehzahl gleich?

[Denkpause]

In unserem virtuellen Prüfstand wird der Lüfter langsamer. Die Drehzahl nähert sich einem niedrigeren Wert. Der Ansteuerbefehl hat sich nicht geändert, wohl aber der mechanische Zustand. Dieses Beispiel ist eine Lehrsimulation, keine Messung an einem realen Lüfter.

Wenn wir eine Drehzahl zuverlässig halten wollen, müssen wir also mehr tun, als einfach ein PWM-Signal vorzugeben. Was fehlt in unserem System? Wir verfolgen zunächst den Weg vom Signal zur Bewegung und anschließend von der Bewegung zurück zum Mikrocontroller.

## S02 · PWM und Trägheit

Im vorherigen Video haben wir gesehen, wie ein Timer ein PWM-Signal erzeugt. Bei diesem Typ von Lüfter bleiben die Versorgungsleitungen von der Steuerleitung getrennt. Der Lüfter enthält seine eigene Motorelektronik. Über die Steuerleitung teilen wir ihr mit, wie stark sie den Motor ansteuern soll.

Bei den hier betrachteten Lüftern beträgt die nominelle PWM-Frequenz fünfundzwanzig Kilohertz. Eine Periode dauert damit vierzig Mikrosekunden. Bei sechzig Prozent Tastgrad liegt der Eingang in unserem idealisierten Signal vierundzwanzig Mikrosekunden auf High. Das ist noch keine Aussage über die Drehzahl oder den tatsächlichen Motorstrom.

Ein Rotor besitzt mechanische Trägheit. Ein Drehmomentüberschuss beschleunigt ihn; eine größere Gegenlast kann ihn abbremsen. Für unser Lehrmodell fassen wir das dynamische Verhalten in einer Zeitkonstante zusammen. Erhöhen wir den Tastgrad, nähert sich die Drehzahl allmählich einem neuen Wert. Nach einer Zeitkonstante ist ungefähr dreiundsechzig Prozent der Änderung vollzogen. Ein realer Lüfter kann eine andere Kennlinie und mehrere dynamische Zeitkonstanten besitzen. Wie messen wir nun, was die Bewegung tatsächlich macht?

## S03 · Tacho

Beim beschriebenen Lüfter liefert der Tacho zwei Signalperioden pro Umdrehung. Die Markierung auf der Welle zeigt uns in dieser Zeitlupe, wo sich der Rotor befindet. Zwei aufeinanderfolgende steigende Flanken entsprechen im idealisierten Bild einer halben Umdrehung. Die erste Flanke gibt uns zunächst nur einen Zeitstempel.

Zwischen den nächsten beiden gleichgerichteten Flanken vergehen fünfundzwanzig Millisekunden. Wie viele Umdrehungen pro Minute sind das?

[Denkpause]

Für eine ganze Umdrehung brauchen wir die doppelte Zeit, also fünfzig Millisekunden. Eine Sekunde enthält zwanzig solcher Umdrehungen. Multiplizieren wir mit sechzig, erhalten wir eintausendzweihundert Umdrehungen pro Minute. Allgemein teilen wir sechzig durch die Pulszahl pro Umdrehung und durch die Zeit zwischen gleichen Flanken in Sekunden. Bei veränderlicher Drehzahl erhalten wir damit den Mittelwert über dieses Intervall.

Ein Timer mit einem beispielhaften Zähltakt von einem Megahertz zählt in fünfundzwanzig Millisekunden fünfundzwanzigtausend Schritte. Ein Hardware-Capture kann den Zählerstand zur Flanke speichern. Alternativ kann ein Flankeninterrupt den freien Timer auslesen; dann ist die Interruptlatenz zu beachten. Ein Zählerüberlauf darf die Zeitdifferenz nicht verfälschen. Kommen keine Flanken mehr, ist der letzte Messwert irgendwann veraltet. Ein Medianfilter kann einzelne Ausreißer unterdrücken, braucht aber mehrere gültige Messwerte. Jetzt können wir eine gemessene Drehzahl in den Wirkungsablauf zurückführen.

## S04 · Steuerung und Regelung

Wir stellen zwei identische Modelllüfter nebeneinander. Beide starten bei eintausendachthundert Umdrehungen pro Minute und sechzig Prozent Tastgrad. Links bleibt der Ansteuerbefehl fest. Rechts verwenden wir die Drehzahl als Rückmeldung. In diesem Versuch nehmen wir eine idealisierte Istwertmessung an. Was ändert sich, wenn beide dieselbe zusätzliche Last erfahren?

[Denkpause]

Beide Rotoren werden zunächst langsamer. Links bleibt der Tastgrad gleich. Rechts gelangt der Istwert zum Vergleich mit dem Sollwert zurück. Der Abstand zwischen den beiden Werten ist die Regelabweichung: Soll minus Ist. Ist die Drehzahl zu klein, wird dieser Fehler positiv. Der Regler kann den Tastgrad erhöhen. Dadurch verändert sich die Bewegung, und die neue Drehzahl wirkt wiederum auf die nächste Berechnung.

Der linke Lüfter bleibt bei ungefähr eintausendzweihundert Umdrehungen pro Minute. Der rechte erreicht nach einer kurzen Übergangsphase wieder ungefähr den Sollwert. Dafür benötigt unser Modell nun rund achtzig Prozent Tastgrad. Nicht allein die Rückmeldung, sondern auch das gewählte Regelgesetz ist entscheidend. Wie ein solches Gesetz entsteht, sehen wir jetzt.

## S05 · P-Anteil

Beginnen wir mit der einfachsten Reaktion auf einen Fehler. Wir nehmen einen festen Grundtastgrad und addieren einen Anteil, der proportional zur Regelabweichung ist. Die Proportionalkonstante heißt K P. Sie übersetzt einen Drehzahlfehler in einen zusätzlichen Tastgrad.

Bei der gleichen Laständerung bleibt unser Modell mit diesem P-Regler bei ungefähr eintausendfünfhundert Umdrehungen pro Minute stehen. Warum nicht bei eintausendachthundert? Der zusätzliche Tastgrad muss im belasteten Zustand erhalten bleiben. Er entsteht hier aber nur, solange eine Regelabweichung vorhanden ist.

Setzen wir für den stationären Zustand die Stellgröße in die vereinfachte Streckengleichung ein. Unser Grundtastgrad passte genau zum unbelasteten Sollwert. Die verbleibende Abweichung ist daher die äquivalente Laststörung geteilt durch eins plus Streckenverstärkung mal K P. In diesem Beispiel bleiben dreihundert Umdrehungen pro Minute.

Verdoppeln wir die kleine Proportionalverstärkung zweimal, bei unveränderter Last und ohne Integralanteil. Die verbleibenden Fehler sind vierhundert, dreihundert und zweihundert Umdrehungen pro Minute. Mehr Verstärkung hilft hier. Das kontinuierliche Modell erster Ordnung bleibt dabei stabil.

Jetzt verkleinern wir die Störung und wählen zwei wesentlich größere P-Verstärkungen. Unser digitaler Regler rechnet weiterhin alle fünfzig Millisekunden. Welche Antwort klingt ab?

[Denkpause]

Die Abweichung vom jeweiligen Gleichgewicht wechselt bei beiden von Schritt zu Schritt das Vorzeichen. Mit dem Faktor minus null Komma fünf eins fünf wird sie kleiner. Mit minus eins Komma zwei vier zwei wächst sie zunächst. Bei der größeren Verstärkung erreicht die Stellgröße schon nach etwa null Komma sechs fünf Sekunden ihre Grenze. Die tatsächliche Stellgröße bleibt begrenzt; das lineare Wachstum gilt nicht mehr. Das ist eine Folge dieses abgetasteten Lehrmodells, keine allgemeine Instabilität des kontinuierlichen P-Reglers. Wie behalten wir eine zusätzliche Stellgröße, wenn der Fehler null wird?

## S06 · I-Anteil und PI

Dazu betrachten wir nicht nur die Höhe des Fehlers, sondern auch die Fläche zwischen seiner Kurve und der Nullachse. Solange die Ist-Drehzahl unter dem Sollwert liegt, wächst die positive Fehlerfläche. Liegt sie darüber, wird Fläche wieder abgezogen.

Das Integral dieser vorzeichenbehafteten Abweichung, multipliziert mit der Integralkonstante K I, liefert einen weiteren Stellgrößenbeitrag. Die Fläche hat die Einheit Umdrehungen pro Minute mal Sekunden. Die Integralkonstante rechnet sie in einen dimensionslosen Tastgradbeitrag um.

Wir addieren den P-Anteil und diesen I-Anteil zum Grundtastgrad. Jetzt beobachten wir erneut dieselbe Laständerung. Der P-Anteil reagiert auf die aktuelle Abweichung. Der I-Anteil wächst über die Zeit und bleibt auch dann erhalten, wenn der Fehler wieder null ist. In unserem Beispiel sind am Ende rund zwanzig zusätzliche Prozentpunkte notwendig.

Die Drehzahl kann dabei kurz über dem Sollwert liegen. Eine negative Abweichung verringert dann den I-Anteil.

Halten wir nun K P fest und wiederholen genau die gleiche Laständerung mit drei verschiedenen Integralkonstanten. Welche Kurve reagiert schnell, welche überschwingt?

[Denkpause]

Wir markieren ein Band von plus oder minus zwei Prozent um den Sollwert. Das sind sechsunddreißig Umdrehungen pro Minute. Bei der kleinen Integralkonstante bleibt die Drehzahl erst ab dem Tick bei sechzehn Komma neun Sekunden bis zum Ende unseres zwanzig Sekunden langen Versuchs im Band. Beim mittleren Wert sind es eins Komma neun, beim großen eins Komma sechs Sekunden. Das sind Abtastzeitpunkte, keine exakt gemessenen kontinuierlichen Einschwingzeiten.

Dafür überschwingt der große Wert um rund dreiundsechzig Umdrehungen pro Minute, der mittlere nur um rund zwölf. Der kleine überschwingt hier nicht. Keine der drei Stellgrößen erreicht die Sättigung. Der mittlere Wert ist in diesem Beispiel ein Kompromiss aus Geschwindigkeit und Überschwingen, kein allgemeines Optimum. Wie setzen wir das Integral digital um?

## S07 · Digitaler Regler

Ein Mikrocontroller führt die Regelrechnung zu einzelnen Zeitpunkten aus. Wir wählen hier für das Lehrmodell einen Abstand von fünfzig Millisekunden. Dies ist die Abtastzeit des Reglers, T a. Sie ist weder die vierzig Mikrosekunden lange PWM-Periode noch der von der Drehzahl abhängige Tachoabstand.

Für jeden Rechenschritt nähern wir die Fehlerfläche durch ein Rechteck an. Seine Höhe ist die zuletzt bestimmte Regelabweichung, seine Breite die Abtastzeit. Am nächsten Rechenzeitpunkt ergänzen wir den I-Speicher um das Produkt aus K I, Abtastzeit und Fehler. Die ausgegebene Stellgröße bleibt zwischen den Rechenzeitpunkten im Modell konstant. Bei einem ereignisgesteuerten Regler müsste man gegebenenfalls den tatsächlichen Abstand verwenden.

Im Mikrocontroller laufen die Aufgaben getrennt. Im Praktikum gibt ein Potentiometer über den Analog-Digital-Wandler die Soll-Drehzahl vor. Ein Eingang erfasst Tachoereignisse. Ein Zeitstempel macht die Periodenmessung möglich. Der Regler liest einen konsistenten, gültigen Messwert und schreibt seinen Tastgrad an den PWM-Timer. Die Anzeige benötigt nicht bei jeder Flanke eine Aktualisierung. Interrupts sollen kurz bleiben.

Achten Sie auch auf das Vorzeichen: Eine Drehzahl oberhalb des Sollwerts muss eine negative Regelabweichung ergeben. Erproben Sie nach dem Video die Parameter einzeln an Ihrer vorgesehenen Simulation und später am Aufbau. Und schließlich hat der Tastgrad eine physikalische Grenze.

## S08 · Grenzen und Windup

Wir geben dem Lehrmodell jetzt absichtlich einen Sollwert, der außerhalb seiner erreichbaren Drehzahl liegt. Der Regler fordert eine immer größere Stellgröße. Der PWM-Tastgrad kann aber nicht über hundert Prozent steigen. Wir müssen die berechnete Forderung von der tatsächlich ausgegebenen Stellgröße unterscheiden.

Wenn der I-Anteil während dieser Sättigung immer weiter anwächst, sammelt er einen Überschuss an. Dies nennt man Integrator-Windup. Senken wir den Sollwert wieder, ist die Regelabweichung negativ. Trotzdem kann der gespeicherte I-Anteil die Stellgröße zunächst weiterhin an der oberen Grenze halten. Erst wenn genügend negative Fehlerfläche hinzugekommen ist, kann der Regler die Ansteuerung wieder zurücknehmen.

Eine einfache Anti-Windup-Idee ist, das weitere Aufladen an der Grenze zu verhindern. Bei oberer Sättigung und positivem Fehler halten wir den I-Speicher. Ein negativer Fehler darf ihn dagegen abbauen. An der unteren Grenze gilt das umgekehrte Prinzip. Das kann die Erholung nach einer Sättigung verbessern. Es ersetzt jedoch weder die Wahl geeigneter Reglerparameter noch eine Prüfung des realen Systems.

## S09 · Transfer

Zum Schluss drei kurze Prüfungen. Zwischen zwei steigenden Tachoflanken messen Sie fünfzehn Millisekunden. Wie groß ist die Drehzahl bei zwei Perioden pro Umdrehung?

[Denkpause]

Zweitausend Umdrehungen pro Minute. Zweite Frage: Die Ist-Drehzahl ist größer als der Sollwert, und die Stellgröße liegt an der oberen Grenze. Darf der I-Anteil kleiner werden?

[Denkpause]

Ja. Der Fehler ist negativ; der Speicher darf sich entladen. Zwei Sollwertsprünge im selben Lehrmodell: von achtzehnhundert auf neunzehnhundert und auf zweitausend. Teilen wir die Drehzahländerung jeweils durch die Sollwertänderung, liegen die Kurven im linearen, ungesättigten Fall übereinander. Bei Sättigung gilt das nicht, wie eben gesehen. Ein realer Lüfter kann sich an verschiedenen Arbeitspunkten zusätzlich anders verhalten. Und warum haben wir drei verschiedene Zeitbasen? Der PWM-Timer erzeugt das Steuersignal. Die Tachoperiode folgt der Bewegung. Die Regler-Abtastzeit bestimmt, wann wir rechnen. Zusammen bilden diese Funktionen einen geschlossenen Wirkungsablauf. Die Werte unseres Prüfstands waren illustrative Modellwerte. Für einen realen Aufbau müssen wir die Kennlinie, die elektrischen Signale und das dynamische Verhalten getrennt überprüfen.
