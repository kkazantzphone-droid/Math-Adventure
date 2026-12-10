import type { PrototypeLocale } from './locales';

const en = {
  title: 'The Tideglass Lighthouse',
  enter: 'Follow the signal',
  returnToGate: 'Back to the Infinity Gate',
  keeper: 'Mara, the lighthouse keeper',
  stageTitle: {
    channel: 'A tapping in the fog',
    lens: 'The crooked lens',
    signal: 'A message made of light',
    home: 'The last boat home',
  },
  story: {
    channel:
      'Can you hear me tapping the brass rail? I’m Mara. The boats can’t see my lamp in the fog. Bring your scout across to my jetty!',
    lens: 'You found me! Look where the light falls. Right on my boots! Put weights in that basket. As it goes down, the lens goes up.',
    signal:
      'I can see the first sail! The crews know our harbour signal by heart. Here, you can work the lamp shutter.',
    home: 'Even the smallest boat is tied up now. Its sailor has brought us a biscuit tin. I know that blue lid! My sister used to keep her maps in there.',
  },
  openTin: 'Open the biscuit tin',
  closeTin: 'Close the biscuit tin',
  discovery:
    'It’s a tide chart! My sister has drawn a tiny island and written “Here” beside it. Look out to sea. Right where she put her pencil, one more light blinks.',
  chart: 'Sea chart',
  channel: 'Channel',
  position: 'Scout',
  destination: 'Jetty',
  weights: 'Weights',
  target: 'Target',
  signal: 'Signal',
  harbour: 'Harbour',
  lighthouse: 'Lighthouse',
  next: 'Next',
  signalPattern: 'Harbour signal',
  currentSignal: 'Your reply',
  distanceUnit: 'NM',
  channelGoal: (distance: number) =>
    `Land at the jetty exactly ${distance} nautical miles from the harbour. You can use either move more than once.`,
  channelProgress: (position: number, distance: number) =>
    `${position} of ${distance} nautical miles`,
  sail: (distance: number) =>
    `Sail ${distance} nautical ${distance === 1 ? 'mile' : 'miles'}`,
  resetChannel: 'Return to the start',
  channelStuck:
    'Both moves would carry you past the jetty. Return to the start and try a different route.',
  lensGoal: (unit: number, target: number) =>
    `Each weight is ${unit} kg. Load ${target} kg altogether, then aim the light.`,
  lensProgress: (weights: number, unit: number) =>
    `${weights} ${weights === 1 ? 'weight' : 'weights'} × ${unit} kg`,
  addWeight: 'Add one weight',
  removeWeight: 'Take one off',
  focus: 'Aim the light',
  lensMismatch:
    'The lens still tilts. Compare your load with the target and adjust the weights.',
  signalGoal:
    'Send the flashes in order, from left to right. Take as long as you like between flashes.',
  signalProgress: (sent: number, total: number) =>
    `${sent} of ${total} flashes sent`,
  short: 'Short flash',
  long: 'Long flash',
  signalMismatch:
    'Let’s send the whole signal again. Look at the first flash on the card.',
};

const el: typeof en = {
  title: 'Ο Φάρος της Παλίρροιας',
  enter: 'Ακολούθησε το σήμα',
  returnToGate: 'Πίσω στην Πύλη του Απείρου',
  keeper: 'Μάρα, η φαροφύλακας',
  stageTitle: {
    channel: 'Χτύποι στην ομίχλη',
    lens: 'Ο στραβός φακός',
    signal: 'Ένα μήνυμα από φως',
    home: 'Το τελευταίο καΐκι',
  },
  story: {
    channel:
      'Με ακούς που χτυπάω το μπρούντζινο κάγκελο; Είμαι η Μάρα. Μέσα στην ομίχλη τα καΐκια δεν βλέπουν το φως του φάρου. Έλα με το σκάφος σου ως τον μόλο μου!',
    lens: 'Με βρήκες! Για δες πού πέφτει το φως. Φωτίζει τις μπότες μου! Βάλε βάρη στο καλάθι. Όσο κατεβαίνει το καλάθι, τόσο ανεβαίνει ο φακός.',
    signal:
      'Βλέπω κιόλας ένα πανί! Οι ναυτικοί ξέρουν απέξω το σήμα του λιμανιού. Σειρά σου να τους στείλεις το μήνυμα με τον φάρο.',
    home: 'Έδεσε και το πιο μικρό καΐκι. Ο ναύτης του μας έφερε ένα κουτί από μπισκότα. Το ξέρω αυτό το μπλε καπάκι! Εκεί φύλαγε τους χάρτες της η αδερφή μου.',
  },
  openTin: 'Άνοιξε το κουτί',
  closeTin: 'Κλείσε το κουτί',
  discovery:
    'Ένας ναυτικός χάρτης! Η αδερφή μου σχεδίασε ένα νησάκι και δίπλα έγραψε «Εδώ». Για κοίτα στο πέλαγος. Εκεί ακριβώς αναβοσβήνει άλλο ένα φως.',
  chart: 'Ναυτικός χάρτης',
  channel: 'Πέρασμα',
  position: 'Σκάφος',
  destination: 'Μόλος',
  weights: 'Βάρη',
  target: 'Στόχος',
  signal: 'Σήμα',
  harbour: 'Λιμάνι',
  lighthouse: 'Φάρος',
  next: 'Επόμενο',
  signalPattern: 'Σήμα του λιμανιού',
  currentSignal: 'Το δικό σου σήμα',
  distanceUnit: 'ν.μ.',
  channelGoal: (distance) =>
    `Δέσε στον μόλο, ακριβώς ${distance} ναυτικά μίλια από το λιμάνι. Μπορείς να κάνεις την ίδια κίνηση όσες φορές θέλεις.`,
  channelProgress: (position, distance) =>
    `${position} από ${distance} ναυτικά μίλια`,
  sail: (distance) =>
    `Προχώρα ${distance} ${distance === 1 ? 'ναυτικό μίλι' : 'ναυτικά μίλια'}`,
  resetChannel: 'Πίσω στην αφετηρία',
  channelStuck:
    'Και οι δύο κινήσεις σε πάνε πιο πέρα από τον μόλο. Γύρνα στην αφετηρία και δοκίμασε άλλη διαδρομή.',
  lensGoal: (unit, target) =>
    `Κάθε βάρος ζυγίζει ${unit} ${unit === 1 ? 'κιλό' : 'κιλά'}. Φόρτωσε συνολικά ${target} κιλά και στρέψε το φως στη θάλασσα.`,
  lensProgress: (weights, unit) =>
    `${weights} ${weights === 1 ? 'βάρος' : 'βάρη'} × ${unit} ${unit === 1 ? 'κιλό' : 'κιλά'}`,
  addWeight: 'Βάλε ένα βάρος',
  removeWeight: 'Βγάλε ένα βάρος',
  focus: 'Στρέψε το φως',
  lensMismatch:
    'Ο φακός γέρνει ακόμη. Κοίτα πόσα κιλά χρειάζονται και άλλαξε τα βάρη.',
  signalGoal:
    'Στείλε τις λάμψεις με τη σειρά, από αριστερά προς τα δεξιά. Μπορείς να περιμένεις όσο θέλεις ανάμεσα στις λάμψεις.',
  signalProgress: (sent, total) => `Έστειλες ${sent} από ${total} λάμψεις`,
  short: 'Σύντομη λάμψη',
  long: 'Παρατεταμένη λάμψη',
  signalMismatch:
    'Πάμε πάλι από την αρχή. Κοίτα την πρώτη λάμψη στην κάρτα του λιμανιού.',
};

const de: typeof en = {
  title: 'Der Gezeitenleuchtturm',
  enter: 'Dem Signal folgen',
  returnToGate: 'Zurück zum Tor zur Unendlichkeit',
  keeper: 'Mara, die Leuchtturmwärterin',
  stageTitle: {
    channel: 'Ein Klopfen im Nebel',
    lens: 'Die schiefe Linse',
    signal: 'Eine Nachricht aus Licht',
    home: 'Das letzte Boot legt an',
  },
  story: {
    channel:
      'Hörst du mich ans Messinggeländer klopfen? Ich bin Mara. Die Boote können mein Licht im Nebel nicht sehen. Komm mit deinem Schiff zu meinem Steg!',
    lens: 'Du hast mich gefunden! Schau mal, wohin die Lampe leuchtet. Genau auf meine Stiefel! Leg Gewichte in den Korb. Wenn er sinkt, hebt sich die Linse.',
    signal:
      'Ich sehe schon ein Segel! Die Seeleute kennen unser Hafensignal auswendig. Du darfst die Blende an der Lampe bedienen.',
    home: 'Jetzt liegt auch das kleinste Boot am Steg. Der Matrose hat uns eine Keksdose mitgebracht. Den blauen Deckel kenne ich! In dieser Dose hat meine Schwester früher ihre Karten aufbewahrt.',
  },
  openTin: 'Keksdose öffnen',
  closeTin: 'Keksdose schließen',
  discovery:
    'Eine Seekarte! Meine Schwester hat eine winzige Insel eingezeichnet und „Hier“ danebengeschrieben. Schau aufs Meer. Genau an dieser Stelle blinkt noch ein Licht.',
  chart: 'Seekarte',
  channel: 'Fahrrinne',
  position: 'Schiff',
  destination: 'Steg',
  weights: 'Gewichte',
  target: 'Ziel',
  signal: 'Signal',
  harbour: 'Hafen',
  lighthouse: 'Leuchtturm',
  next: 'Weiter',
  signalPattern: 'Hafensignal',
  currentSignal: 'Deine Antwort',
  distanceUnit: 'sm',
  channelGoal: (distance) =>
    `Leg am Steg an. Er ist genau ${distance} Seemeilen vom Hafen entfernt. Du kannst jeden Zug mehrmals machen.`,
  channelProgress: (position, distance) =>
    `${position} von ${distance} Seemeilen`,
  sail: (distance) =>
    `${distance} ${distance === 1 ? 'Seemeile' : 'Seemeilen'} fahren`,
  resetChannel: 'Zurück zum Start',
  channelStuck:
    'Mit beiden Zügen fährst du am Steg vorbei. Kehre zum Start zurück und versuche einen anderen Weg.',
  lensGoal: (unit, target) =>
    `Jedes Gewicht wiegt ${unit} kg. Lege insgesamt ${target} kg auf und richte das Licht aus.`,
  lensProgress: (weights, unit) =>
    `${weights} ${weights === 1 ? 'Gewicht' : 'Gewichte'} × ${unit} kg`,
  addWeight: 'Ein Gewicht auflegen',
  removeWeight: 'Ein Gewicht abnehmen',
  focus: 'Licht ausrichten',
  lensMismatch:
    'Die Linse hängt noch schief. Vergleiche die aufgelegten Gewichte mit dem Zielgewicht.',
  signalGoal:
    'Sende die Lichtzeichen der Reihe nach von links nach rechts. Lass dir zwischen den Zeichen so viel Zeit, wie du möchtest.',
  signalProgress: (sent, total) => `${sent} von ${total} Zeichen gesendet`,
  short: 'Kurzer Lichtblitz',
  long: 'Langer Lichtblitz',
  signalMismatch:
    'Senden wir das ganze Signal noch einmal. Schau dir das erste Lichtzeichen auf der Karte an.',
};

const copy = { 'en-GB': en, 'el-GR': el, 'de-DE': de };
export const tideglassCopy = (locale: PrototypeLocale) => copy[locale];
