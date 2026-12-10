import type { PrototypeLocale } from './locales';

const english = {
  goal: 'Bring the star ferry home',
  home: 'The ferry is home!',
  route: 'Rescue route',
  stops: ['Observatory', 'Comet trail', 'Ferry rescue', 'Home port'],
  harbour: {
    empty:
      'The ferry is missing. Fly to Spark Moon and pick up the spark to wake the telescope.',
    spark: 'Carry the spark to Star Harbour and build a lantern.',
    lantern: 'Fly the lantern to the Observatory and light the telescope.',
  },
  launchHint:
    'The telescope has spotted the ferry! Follow the comet to reach it.',
  launch: 'Follow the comet',
  jump: 'Telescope already lit? Continue at the comet',
  openWorlds: 'Open the four world charts',
  sectors: [
    'Fly over three navigation beacons to light them, then reach the jump gate.',
    'Find both engine cells, then bring them to the stranded ferry.',
    'Guide the ferry past both channel buoys and into the harbour.',
  ],
  ready: [
    'The beacons are in place. Fly on to the ferry.',
    'The ferry has power. Guide it home.',
  ],
  finished:
    'You brought the ferry home! Its captain has charts for four worlds. Light their beacons to open the Infinity Gate.',
};

const greek: typeof english = {
  goal: 'Φέρε το αστροπλοίο στο λιμάνι',
  home: 'Το αστροπλοίο έφτασε στο λιμάνι!',
  route: 'Η διαδρομή της διάσωσης',
  stops: ['Αστεροσκοπείο', 'Κομήτης', 'Διάσωση', 'Λιμάνι'],
  harbour: {
    empty:
      'Το αστροπλοίο χάθηκε. Πέτα στο Φεγγάρι της Σπίθας και πάρε τη σπίθα για να ανάψει το τηλεσκόπιο.',
    spark: 'Πήγαινε τη σπίθα στο Αστρολίμανο και φτιάξε ένα φανάρι.',
    lantern: 'Πήγαινε το φανάρι στο Αστεροσκοπείο και άναψε το τηλεσκόπιο.',
  },
  launchHint:
    'Το τηλεσκόπιο εντόπισε το αστροπλοίο! Ακολούθησε τον κομήτη για να το βρεις.',
  launch: 'Ακολούθησε τον κομήτη',
  jump: 'Άναψες ήδη το τηλεσκόπιο; Συνέχισε από τον κομήτη',
  openWorlds: 'Άνοιξε τον χάρτη των τεσσάρων κόσμων',
  sectors: [
    'Πέρασε από τα τρία φανάρια για να τα ανάψεις και μετά πέτα ως την πύλη.',
    'Βρες και τις δύο μπαταρίες και πήγαινέ τες στο αστροπλοίο που περιμένει βοήθεια.',
    'Πέρασε μαζί με το αστροπλοίο από τις δύο σημαδούρες και οδήγησέ το στο λιμάνι.',
  ],
  ready: [
    'Οι φάροι είναι στη θέση τους. Πέτα προς το αστροπλοίο.',
    'Η μηχανή άναψε. Οδήγησε το αστροπλοίο στο λιμάνι.',
  ],
  finished:
    'Έφερες το αστροπλοίο στο λιμάνι! Ο καπετάνιος έχει χάρτες για τέσσερις κόσμους. Άναψε τους φάρους τους για να ανοίξει η Πύλη του Απείρου.',
};

const german: typeof english = {
  goal: 'Bring die Sternenfähre nach Hause',
  home: 'Die Fähre ist im Heimathafen!',
  route: 'Rettungsroute',
  stops: ['Sternwarte', 'Kometenpfad', 'Rettung', 'Heimathafen'],
  harbour: {
    empty:
      'Die Fähre wird vermisst. Flieg zum Funkenmond und hol den Funken für das Teleskop.',
    spark: 'Bring den Funken zum Sternenhafen und baue eine Laterne.',
    lantern:
      'Flieg mit der Laterne zur Sternwarte und bring das Teleskop zum Leuchten.',
  },
  launchHint:
    'Das Teleskop hat die Fähre entdeckt! Folge dem Kometen, um sie zu erreichen.',
  launch: 'Dem Kometen folgen',
  jump: 'Leuchtet das Teleskop schon? Weiter zum Kometen',
  openWorlds: 'Karte der vier Welten öffnen',
  sectors: [
    'Flieg über drei Leuchtfeuer, um sie einzuschalten. Flieg dann zum Sprungtor.',
    'Finde beide Energiezellen und bring sie zur gestrandeten Fähre.',
    'Begleite die Fähre über beide Fahrwassertonnen in den Hafen.',
  ],
  ready: [
    'Die Leuchtfeuer sind bereit. Flieg weiter zur Fähre.',
    'Die Fähre hat wieder Strom. Bring sie nach Hause.',
  ],
  finished:
    'Die Fähre ist zu Hause! Ihr Kapitän hat Karten für vier Welten. Entzünde ihre Leuchtfeuer und öffne das Tor zur Unendlichkeit.',
};

const copy = { 'en-GB': english, 'el-GR': greek, 'de-DE': german };
export const campaignCopy = (locale: PrototypeLocale) => copy[locale];
