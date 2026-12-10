export const revealAnchors = {
  "S02.04": {
    "dutyStep": {
      "de": "Der Tastgrad steigt",
      "en": "The duty cycle rises"
    }
  },
  "S03.01": {
    "firstTimestamp": {
      "de": "Die erste liefert",
      "en": "The first edge gives us"
    }
  },
  "S03.07": {
    "clearWindow": {
      "de": "Referenz und Filterfenster",
      "en": "Clear the reference timestamp"
    },
    "validAgain": {
      "de": "Erst zwei neue",
      "en": "It takes two new matching edges"
    }
  },
  "S03.08": {
    "sampleReading": {
      "de": "Der Regler übernimmt",
      "en": "The controller takes"
    }
  },
  "S05.05": {
    "pSettled": {
      "de": "Die Drehzahl bleibt bei ungefähr",
      "en": "The speed settles"
    }
  },
  "S05.13": {
    "alternatingSigns": {
      "de": "Beide wechseln das Vorzeichen",
      "en": "Both alternate in sign"
    }
  },
  "S05.15": {
    "reachesLimit": {
      "de": "die Begrenzung",
      "en": "reaches saturation"
    },
    "linearLimit": {
      "de": "Die lineare Rechnung",
      "en": "The linear calculation"
    }
  },
  "S06.05": {
    "loadRemains": {
      "de": "Die zusätzliche Last bleibt",
      "en": "The extra load is still there"
    }
  },
  "S06.07": {
    "bandWidth": {
      "de": "Zwei Prozent des Sollwerts",
      "en": "Two percent of the setpoint"
    }
  },
  "S06.10": {
    "settlingTradeoff": {
      "de": "Schnelles Einschwingen",
      "en": "Fast settling and small overshoot"
    }
  },
  "S07.01": {
    "tachoClock": {
      "de": "fünfundzwanzig Millisekunden",
      "en": "twenty-five milliseconds"
    },
    "sampleClock": {
      "de": "fünfzig Millisekunden",
      "en": "fifty millisecond sampling interval"
    }
  },
  "S07.05": {
    "edgeInterrupt": {
      "de": "Ein Tacho-Flankeninterrupt",
      "en": "A tachometer edge interrupt"
    }
  },
  "S07.06": {
    "writeDuty": {
      "de": "schreibt den Tastgrad",
      "en": "writes the duty cycle"
    },
    "displayRate": {
      "de": "Anzeige langsamer",
      "en": "Update the display"
    }
  },
  "S07.07": {
    "interruptedRead": {
      "de": "Ein Interrupt kann",
      "en": "An interrupt can change"
    }
  },
  "S08.03": {
    "negativeError": {
      "de": "Der Fehler wird negativ",
      "en": "The error becomes negative"
    },
    "stillSaturated": {
      "de": "Ohne Schutz bleibt",
      "en": "Without protection"
    }
  },
  "S08.06": {
    "upperLimit": {
      "de": "Ist die Forderung mindestens eins",
      "en": "If the request is at least one"
    },
    "releaseIntegral": {
      "de": "Ein negativer Fehler darf",
      "en": "A negative error"
    }
  },
  "S08.07": {
    "otherwiseIntegrate": {
      "de": "Sonst integrieren wir",
      "en": "Otherwise, integrate"
    }
  },
  "S09.05": {
    "afterOneSecond": {
      "de": "Nach einer Sekunde",
      "en": "After one second"
    }
  },
  "S09.06": {
    "linearOverlap": {
      "de": "Im linearen, ungesättigten Modell",
      "en": "In the linear, unsaturated model"
    }
  },
  "S09.08": {
    "tachometerSummary": {
      "de": "Tacho misst ereignisabhängig",
      "en": "the tachometer reports"
    },
    "timerSummary": {
      "de": "der Reglertimer bestimmt",
      "en": "The controller timer"
    },
    "piSummary": {
      "de": "P reagiert",
      "en": "P responds"
    },
    "experimentSummary": {
      "de": "Variieren Sie",
      "en": "In your simulation"
    }
  }
} as const;

export type RevealKey = {
  [Beat in keyof typeof revealAnchors]: keyof (typeof revealAnchors)[Beat];
}[keyof typeof revealAnchors];
