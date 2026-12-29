import type { Messages } from './en'

/** Every text of the app in German, in Swiss spelling (“ss”, «…»). */
export const de: Messages = {
  pageTitle: 'Handpan stimmen: Online-Stimmgerät | Pantune',
  cancel: 'Abbrechen',
  notFound: 'nicht gefunden',
  notMeasured: 'nicht gemessen',
  measuring: 'Messung läuft…',
  toneFields: 'Tonfelder',
  selectField: 'Wähle ein Tonfeld',
  strikes: (count) => `${count} ${count === 1 ? 'Schlag' : 'Schläge'}`,
  fieldsMeasured: (measured, total) => `${measured} von ${total} Feldern gemessen`,

  statusText: { good: 'gestimmt', slight: 'leicht verstimmt', bad: 'verstimmt' },
  statusLabel: { good: 'Gestimmt', slight: 'Leicht verstimmt', bad: 'Verstimmt' },
  notMeasuredLabel: 'Nicht gemessen',
  colours: 'Farben',
  trend: { closer: 'näher', further: 'weiter weg' },

  mode: {
    label: 'Vergleich',
    names: { target: 'Sollwert', harmonic: 'Harmonisch' },
    descriptions: {
      target: 'Jeder Teilton im Vergleich mit seinem eigenen Sollwert.',
      harmonic: 'F1 im Vergleich mit dem Sollwert, F2 und F3 mit 2 × und 3 × dem gemessenen F1.',
    },
  },

  topbar: {
    allInstruments: 'Alle Instrumente',
    listening: 'Aufnahme',
    stop: 'Stopp',
    language: 'Sprache',
    settings: 'Einstellungen',
    newInstrument: 'Neues Handpan',
  },

  intro: {
    title: 'Handpan stimmen',
    text: 'Pantune misst mit dem Mikrofon, wie gut jedes Tonfeld gestimmt ist.',
    steps: ['Tippe auf ein Tonfeld.', 'Tippe auf «Aufnehmen».', 'Schlag das Feld an und lass es ausklingen.'],
    values: 'Hier siehst du nach dem Schlag, wie gut es gestimmt ist.',
    example: 'Beispiel ansehen',
  },

  example: {
    name: 'Beispiel',
    title: 'Beispiel einer Messung',
    simulated: 'Simulierte Schläge',
    hint: 'Nichts wird gespeichert.',
    measure: 'Selbst messen',
  },

  about: {
    title: 'Pantune: Online-Stimmgerät für Handpans',
    lead: 'Mit Pantune prüfst du im Browser, ob dein Handpan gestimmt ist. Du brauchst nur ein Mikrofon, zum Beispiel das deines Handys. Pantune ist kostenlos und braucht kein Konto.',
    partialsTitle: 'Drei Töne pro Tonfeld: F1, F2 und F3',
    partialsText:
      'Ein Tonfeld klingt nicht nur mit einem Ton, sondern mit mehreren Teiltönen. Pantune misst mit einem Schlag die drei wichtigsten und zeigt für jeden die Abweichung in Cent:',
    partials: [
      'F1 ist der Grundton, zum Beispiel D4.',
      'F2 ist die Oktave, also die doppelte Frequenz.',
      'F3 ist die Quinte über der Oktave, also die dreifache Frequenz.',
    ],
    stepsTitle: 'So misst du dein Handpan',
    steps: [
      'Stell mit «Neues Handpan» die Skala und den Referenzton ein, oder beginne mit dem D Kurd in 440 Hz.',
      'Tippe auf das Tonfeld, das du prüfen möchtest, und dann auf «Aufnehmen».',
      'Schlag das Feld an und lass es ausklingen. Dämpfe dabei die Nachbarfelder.',
      'Die Farbe zeigt, ob das Feld gestimmt, leicht verstimmt oder verstimmt ist.',
    ],
    scalesTitle: 'Skalen und ihre Töne',
    scalesText: 'Pantune kennt diese Handpans mit 9 Tönen, jeweils mit A4 = 440 Hz oder 432 Hz:',
    questionsTitle: 'Häufige Fragen',
    questions: [
      {
        question: 'Kann ich mein Handpan selbst stimmen?',
        answer:
          'Ob es verstimmt ist, kannst du selbst prüfen. Nachgestimmt wird ein Handpan mit dem Hammer. Das braucht viel Erfahrung und kann das Instrument beschädigen, deshalb ist es Sache einer Fachperson.',
      },
      {
        question: 'Werden meine Aufnahmen gespeichert?',
        answer:
          'Nein. Der Ton wird nur auf deinem Gerät ausgewertet und nicht verschickt. Auch die Messwerte bleiben auf deinem Gerät. Die Besuche dieser Website zählen wir mit Cloudflare Web Analytics.',
      },
      {
        question: 'Funktioniert Pantune ohne Internet?',
        answer: 'Ja. Nach dem ersten Besuch läuft Pantune auch offline, und du kannst es wie eine App installieren.',
      },
    ],
    contactQuestions: [
      {
        question: 'Mein Handpan ist nicht aufgelistet. Was kann ich tun?',
        answer: 'Pantune ist ein neues Projekt, und wir ergänzen gerne weitere Handpans. Schreib uns, welche Skala und welche Töne deines hat.',
      },
      {
        question: 'Ich wünsche mir eine Anpassung oder Verbesserung. Ist das möglich?',
        answer: 'Ja, wir sind offen für Erweiterungen und freuen uns über deine Ideen.',
      },
    ],
    contact: 'Kontaktiere uns über',
  },

  madeBy: 'Gemacht von',

  update: {
    ready: 'Eine neue Version von Pantune ist bereit.',
    later: 'Später',
    reload: 'Neu laden',
  },

  missing: {
    instrument: 'Dieses Instrument gibt es nicht',
    session: 'Diese Session gibt es nicht',
    hint: 'Möglicherweise wurde der Eintrag gelöscht.',
    toInstruments: 'Instrumente zeigen',
  },

  install: {
    title: 'Installiere Pantune,',
    benefit: 'damit deine Instrumente und Schläge sicher gespeichert bleiben und die App auch offline läuft.',
    ios: 'Tippe in Safari auf «Teilen», dann auf «Zum Home-Bildschirm».',
    iosSettings: 'So installierst du auf iPhone oder iPad: Tippe in Safari auf «Teilen», dann auf «Zum Home-Bildschirm».',
    install: 'Installieren',
    notNow: 'Nicht jetzt',
  },

  settings: {
    title: 'Einstellungen',
    developerMode: 'Entwicklermodus',
    developerModeHint: 'Zeigt Frequenzen in Hz, Rohdaten und Testschläge.',
    storage: 'Speicher',
    storageHint: 'Instrumente und Schläge werden nur auf diesem Gerät gespeichert.',
    storageKept: 'Der Browser behält sie dauerhaft.',
    storageAtRisk:
      'Der Browser kann sie löschen, wenn der Speicherplatz knapp wird, auf dem iPhone auch nach einer Woche ohne Nutzung. Ist Pantune auf dem Home-Bildschirm installiert, passiert das nicht.',
    done: 'Fertig',
  },

  instruments: {
    title: 'Instrumente',
    subtitle: 'Wähle das Handpan, das du stimmst.',
    lastSession: (date) => `Letzte Session ${date}`,
    notTuned: 'Noch nicht gestimmt',
    edit: 'Bearbeiten',
    delete: 'Löschen',
    deleteTitle: (name) => `${name} löschen?`,
    deleteText:
      'Alle Sessions und Schläge dieses Instruments werden gelöscht. Das lässt sich nicht rückgängig machen.',
    deleteConfirm: 'Instrument löschen',
  },

  instrumentForm: {
    editTitle: 'Instrument bearbeiten',
    newTitle: 'Neues Handpan',
    name: 'Name',
    namePlaceholder: 'z. B. Kunde oder Seriennummer',
    scale: 'Skala',
    scaleFixed: 'Die Skala lässt sich nach dem Erstellen nicht mehr ändern.',
    referencePitch: 'Referenzton',
    referenceChanged: 'Frühere Schläge behalten den Referenzton, mit dem sie gemessen wurden.',
    save: 'Speichern',
    create: 'Handpan erstellen',
  },

  sessions: {
    title: 'Sessions',
    subtitle: 'Frühere Sessions kannst du ansehen, aber nicht ändern.',
    emptyTitle: 'Noch keine Sessions',
    emptyText: 'Eine Session beginnt mit dem ersten Schlag auf diesem Instrument.',
    startTuning: 'Stimmen beginnen',
    current: 'Aktuell',
    backTo: (instrument) => `Sessions von ${instrument}`,
    readOnly: 'Nur ansehen',
    pickField: 'Tippe auf ein Feld, um seine Schläge in dieser Session zu sehen.',
  },

  tuning: {
    pickField: 'Tippe auf das Feld, das du stimmen möchtest, dann auf «Aufnehmen». Schlag das Feld an und lass es ausklingen.',
    session: 'Session',
    today: (time) => `Heutige Session, begonnen um ${time}`,
    from: (date) => `Session vom ${date}`,
    noSession: 'Noch keine Session',
    savedHere: 'Schläge werden hier gespeichert',
    startsWithStrike: 'Sie beginnt mit deinem ersten Schlag, und alle Schläge werden darin gespeichert.',
    pastSessions: 'Frühere Sessions',
    newSession: 'Neue Session starten',
  },

  listen: {
    errors: {
      denied: 'Pantune braucht dein Mikrofon, um Töne zu messen.',
      unavailable: 'Kein Mikrofon gefunden. Schliess eines an und versuch es nochmals.',
      unsupported: 'Dieser Browser kann hier keinen Ton aufnehmen. Öffne Pantune über HTTPS.',
      failed: 'Das Mikrofon konnte nicht gestartet werden.',
    },
    deniedHint: 'Falls der Browser nicht mehr fragt, erlaube das Mikrofon in seinen Website-Einstellungen.',
    allow: 'Mikrofon erlauben',
    tryAgain: 'Nochmals versuchen',
    off: 'Bereit',
    offHint: 'Die Aufnahme läuft, bis du sie stoppst.',
    starting: 'Startet…',
    start: 'Aufnehmen',
    stop: 'Stopp',
    on: 'Aufnahme läuft',
    onHint: 'Wähle das Feld, das du stimmen möchtest.',
    measuring: (note) => `${note} wird gemessen…`,
    measuringHint: 'Bleib leise, bis das Ergebnis erscheint.',
    interruptedHint: 'Zu früh unterbrochen. Lass den Ton nach dem Schlag etwa 2 Sekunden klingen.',
    strike: (note) => `Schlag ${note} an und lass es ausklingen`,
    strikeHint: 'Dämpfe die Nachbarfelder für eine saubere Messung.',
  },

  board: {
    selectForSpectrum: 'Wähle ein Tonfeld, um sein Spektrum zu sehen.',
    noSpectrum: 'Noch kein Spektrum vorhanden.',
    noStrikes: (note) => `In dieser Session gibt es noch keine Schläge auf ${note}.`,
    noMatch: 'Kein passender Ton erkannt.',
    noMatchHint: (note) => `Prüf, ob du ${note} angeschlagen hast, und lass es ausklingen.`,
    letItRing: 'Messung läuft… lass es ausklingen.',
  },

  history: {
    label: (note) => `Schläge auf ${note} in dieser Session`,
    shown: (number, count) => `Schlag ${number} von ${count}`,
    showLatest: 'Neuesten zeigen',
    onlyOne: 'Die Kurven beginnen mit dem zweiten Schlag.',
    key: 'Oben ist zu hoch, unten zu tief, grüne Zone: gestimmt.',
    strike: (number, time, values) => `Schlag ${number}, ${time}: ${values}`,
  },

  spectrum: {
    whole: 'Unten: der ganze Ton.',
    zooms: (range) => `Ausschnitte: ±${range} Cent um jeden Sollwert.`,
    line: {
      target: 'Linie: Sollwert.',
      harmonic: 'Linie: Vielfaches des gemessenen F1 (bei F1: Sollwert).',
    },
    zone: 'Grüne Zone: gestimmt.',
  },

  developer: {
    title: 'Entwickler',
    simulate: 'Schlag simulieren',
    playTone: 'Testton abspielen',
    echoCancellation: 'Echounterdrückung',
    noiseSuppression: 'Rauschunterdrückung',
    autoGain: 'automatische Verstärkung',
    partial: 'Teilton',
    targetHz: 'Sollwert Hz',
    referenceHz: 'Referenz Hz',
    measuredHz: 'Gemessen Hz',
    cents: 'Cent',
    expected: 'Erwartet',
    snr: 'SNR dB',
    level: 'Pegel dBFS',
    source: 'Quelle',
    sources: { microphone: 'Mikrofon', simulation: 'Simulation' },
    reference: 'Referenzton',
    expectedHint: 'Erwartet: Abweichungen, mit denen der Testschlag erzeugt wurde (Modus «Sollwert»)',
  },
}
