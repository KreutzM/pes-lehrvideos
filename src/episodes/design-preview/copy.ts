/** Preview only. Production localization belongs to episode authoring. */
export const previewCopy = {
  status:'Synthetische Testdaten', detail:'Keine Messung · kein M2-Modell',
  missing:'–', source:'Design-Fixture #20 · Zahlen frei gewählt · keine Hardwareaussage.',
  longSource:'Design-Fixture #20 · frei gewählte numerische Beispieldaten · keine Aussage über reale Hardware.',
  titles:{
    comparison:'Gleiche Ausgangslage, zwei Systeme',
    proportional:'P-Regler: Einfluss der Verstärkung',
    equation:'Fehler und Vorzeichen verstehen',
    feedback:'Information und Energie unterscheiden',
    clocks:'Drei getrennte Zeitfenster',
    limits:'Forderung und Stellgröße trennen',
    check:'Wissen überprüfen',
  },
  longTitles:{
    comparison:'Gleiche Ausgangslage bei zwei unterschiedlichen Systemen',
    proportional:'Proportionaler Regler: Einfluss unterschiedlicher Verstärkungen',
    equation:'Regelabweichung und ihr Vorzeichen gemeinsam verstehen',
    feedback:'Informationsfluss und Energieversorgung klar unterscheiden',
    clocks:'Drei getrennte Zeitfenster mit verschiedenen Zeitmaßstäben',
    limits:'Unbegrenzte Forderung und begrenzte Stellgröße trennen',
    check:'Das erworbene Wissen anhand einer Frage überprüfen',
  },
} as const;
