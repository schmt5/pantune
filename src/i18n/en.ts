import type { MicrophoneErrorKind } from '../audio/microphone'
import type { DisplayMode } from '../core/evaluate'
import type { Status } from '../core/status'
import type { MeasurementSource } from '../data/db'

/** Every text of the app in English. The other languages have the same shape. */
export const en = {
  pageTitle: 'Handpan tuner online | Pantune',
  cancel: 'Cancel',
  notFound: 'not found',
  notMeasured: 'not measured',
  measuring: 'Measuring…',
  toneFields: 'Tone fields',
  selectField: 'Select a tone field',
  strikes: (count: number) => `${count} ${count === 1 ? 'strike' : 'strikes'}`,
  fieldsMeasured: (measured: number, total: number) => `${measured} of ${total} fields measured`,

  /** Status of a tone field within a sentence. */
  statusText: { good: 'in tune', slight: 'slightly off', bad: 'off' } satisfies Record<Status, string>,
  /** Status of a tone field on its own. */
  statusLabel: { good: 'In tune', slight: 'Slightly off', bad: 'Off' } satisfies Record<Status, string>,
  notMeasuredLabel: 'Not measured',
  colours: 'Colours',
  /** Whether a strike brought a partial nearer to its target. */
  trend: { closer: 'closer', further: 'further off' },

  mode: {
    label: 'Compare with',
    names: { target: 'Target', harmonic: 'Harmonic' } satisfies Record<DisplayMode, string>,
    descriptions: {
      target: 'Every partial against its own target.',
      harmonic: 'F1 against its target, F2 and F3 against 2 × and 3 × the measured F1.',
    } satisfies Record<DisplayMode, string>,
  },

  topbar: {
    allInstruments: 'All instruments',
    listening: 'Recording',
    stop: 'Stop',
    language: 'Language',
    settings: 'Settings',
    newInstrument: 'New handpan',
  },

  intro: {
    title: 'Handpan tuner',
    text: 'Pantune measures with your microphone how well each tone field is tuned.',
    steps: ['Tap a tone field.', 'Tap “Record”.', 'Strike the field and let it ring.'],
    values: 'After the strike you see here how well it is tuned.',
    example: 'See an example',
  },

  example: {
    name: 'Example',
    title: 'Example of a measurement',
    simulated: 'Simulated strikes',
    hint: 'Nothing is saved.',
    measure: 'Measure yours',
  },

  about: {
    title: 'Pantune: online tuner for handpans',
    lead: 'Pantune checks in the browser whether your handpan is in tune. All you need is a microphone, for example the one in your phone. Pantune is free and needs no account.',
    partialsTitle: 'Three tones per field: F1, F2 and F3',
    partialsText:
      'A tone field does not sound with one tone only, but with several partials. Pantune measures the three most important ones with a single strike and shows how many cents each is off:',
    partials: [
      'F1 is the fundamental, for example D4.',
      'F2 is the octave, twice the frequency.',
      'F3 is the fifth above the octave, three times the frequency.',
    ],
    stepsTitle: 'How to measure your handpan',
    steps: [
      'Set the scale and reference pitch with “New handpan”, or start with the D Kurd in 440 Hz.',
      'Tap the tone field you want to check, then “Record”.',
      'Strike the field and let it ring. Mute the neighbouring fields.',
      'The colour shows whether the field is in tune, slightly off or off.',
    ],
    scalesTitle: 'Scales and their notes',
    scalesText: 'Pantune knows these handpans with 9 notes, each with A4 = 440 Hz or 432 Hz:',
    questionsTitle: 'Common questions',
    questions: [
      {
        question: 'Can I tune my handpan myself?',
        answer:
          'You can check yourself whether it is out of tune. Retuning is done with a hammer. It takes a lot of experience and can damage the instrument, so leave it to a professional.',
      },
      {
        question: 'Are my recordings stored?',
        answer:
          'No. The sound is analysed on your device only and is not sent anywhere. The measured values stay on your device too. We count visits to this website with Cloudflare Web Analytics.',
      },
      {
        question: 'Does Pantune work without internet?',
        answer: 'Yes. After the first visit Pantune also works offline, and you can install it like an app.',
      },
    ],
    /** Their answers end with `contact` and the link to the maker. */
    contactQuestions: [
      {
        question: 'My handpan is not listed. What can I do?',
        answer: 'Pantune is a new project, and we are happy to add more handpans. Tell us which scale and notes yours has.',
      },
      {
        question: 'I would like a change or an improvement. Is that possible?',
        answer: 'Yes, we are open to extensions and look forward to your ideas.',
      },
    ],
    contact: 'Contact us through',
  },

  madeBy: 'Made by',

  update: {
    ready: 'A new version of Pantune is ready.',
    later: 'Later',
    reload: 'Reload',
  },

  missing: {
    instrument: 'This instrument does not exist',
    session: 'This session does not exist',
    hint: 'It may have been deleted.',
    toInstruments: 'Show instruments',
  },

  install: {
    title: 'Install Pantune',
    benefit: 'to keep your instruments and strikes safe and to use it offline.',
    ios: 'In Safari, tap Share, then “Add to Home Screen”.',
    iosSettings: 'To install on iPhone or iPad: in Safari, tap Share, then “Add to Home Screen”.',
    install: 'Install',
    notNow: 'Not now',
  },

  settings: {
    title: 'Settings',
    developerMode: 'Developer mode',
    developerModeHint: 'Shows frequencies in Hz, raw data and test strikes.',
    storage: 'Storage',
    storageHint: 'Instruments and strikes are stored on this device only.',
    storageKept: 'The browser keeps them permanently.',
    storageAtRisk:
      'The browser may delete them when space runs low, or on iPhone after a week without use. Installing Pantune on the home screen prevents that.',
    done: 'Done',
  },

  instruments: {
    title: 'Instruments',
    subtitle: 'Pick the handpan you are tuning.',
    lastSession: (date: string) => `Last session ${date}`,
    notTuned: 'Not tuned yet',
    edit: 'Edit',
    delete: 'Delete',
    deleteTitle: (name: string) => `Delete ${name}?`,
    deleteText: 'All tuning sessions and strikes of this instrument will be deleted. This cannot be undone.',
    deleteConfirm: 'Delete instrument',
  },

  instrumentForm: {
    editTitle: 'Edit instrument',
    newTitle: 'New handpan',
    name: 'Name',
    namePlaceholder: 'e.g. customer or serial number',
    scale: 'Scale',
    scaleFixed: 'The scale cannot be changed after creating the instrument.',
    referencePitch: 'Reference pitch',
    referenceChanged: 'Earlier strikes keep the reference they were measured with.',
    save: 'Save',
    create: 'Create handpan',
  },

  sessions: {
    title: 'Sessions',
    subtitle: 'Earlier sessions can be looked at, but not changed.',
    emptyTitle: 'No sessions yet',
    emptyText: 'A session starts with the first strike on this instrument.',
    startTuning: 'Start tuning',
    current: 'Current',
    backTo: (instrument: string) => `${instrument} sessions`,
    readOnly: 'Read only',
    pickField: 'Tap a field to see its strikes in this session.',
  },

  tuning: {
    pickField: 'Tap the field you want to tune, then “Record”. Strike the field and let it ring.',
    session: 'Session',
    today: (time: string) => `Today’s session, started ${time}`,
    from: (date: string) => `Session from ${date}`,
    noSession: 'No session yet',
    savedHere: 'strikes are saved here',
    startsWithStrike: 'It starts with your first strike, and all strikes are saved in it.',
    pastSessions: 'Past sessions',
    newSession: 'Start new session',
  },

  listen: {
    errors: {
      denied: 'Pantune needs your microphone to measure tones.',
      unavailable: 'No microphone found. Connect one and try again.',
      unsupported: 'This browser cannot record audio here. Open Pantune over HTTPS.',
      failed: 'The microphone could not be started.',
    } satisfies Record<MicrophoneErrorKind, string>,
    deniedHint: 'If the browser does not ask again, allow the microphone in its site settings.',
    allow: 'Allow microphone',
    tryAgain: 'Try again',
    off: 'Ready',
    offHint: 'Records until you stop it.',
    starting: 'Starting…',
    start: 'Record',
    stop: 'Stop',
    on: 'Recording',
    onHint: 'Select the field you want to tune.',
    measuring: (note: string) => `Measuring ${note}…`,
    measuringHint: 'Keep quiet until the result appears.',
    interruptedHint: 'Interrupted too early. Let the tone ring for about 2 seconds after the strike.',
    strike: (note: string) => `Strike ${note} and let it ring`,
    strikeHint: 'Mute neighbouring fields for a clean reading.',
  },

  board: {
    selectForSpectrum: 'Select a tone field to see its spectrum.',
    noSpectrum: 'No spectrum to show yet.',
    noStrikes: (note: string) => `No strikes on ${note} in this session yet.`,
    noMatch: 'No matching tone detected.',
    noMatchHint: (note: string) => `Make sure you struck ${note} and let it ring.`,
    letItRing: 'Measuring… let it ring.',
  },

  history: {
    label: (note: string) => `Strikes on ${note} in this session`,
    shown: (number: number, count: number) => `Strike ${number} of ${count}`,
    showLatest: 'Show latest',
    onlyOne: 'The curves start with the second strike.',
    key: 'Up is sharp, down is flat, green zone: in tune.',
    strike: (number: number, time: string, values: string) => `Strike ${number}, ${time}: ${values}`,
  },

  spectrum: {
    whole: 'Bottom: the whole tone.',
    zooms: (range: number) => `Zooms: ±${range} cents around each target.`,
    line: {
      target: 'Line: target.',
      harmonic: 'Line: multiple of the measured F1 (F1: target).',
    } satisfies Record<DisplayMode, string>,
    zone: 'Green zone: in tune.',
  },

  developer: {
    title: 'Developer',
    simulate: 'Simulate strike',
    playTone: 'Play test tone',
    echoCancellation: 'echo cancellation',
    noiseSuppression: 'noise suppression',
    autoGain: 'auto gain',
    partial: 'Partial',
    targetHz: 'Target Hz',
    referenceHz: 'Reference Hz',
    measuredHz: 'Measured Hz',
    cents: 'Cents',
    expected: 'Expected',
    snr: 'SNR dB',
    level: 'Level dBFS',
    source: 'Source',
    sources: { microphone: 'microphone', simulation: 'simulation' } satisfies Record<MeasurementSource, string>,
    reference: 'reference',
    expectedHint: 'Expected: deviations the test strike was built with (Target mode)',
  },
}

export type Messages = typeof en
