import type { Direction } from '../../domain/infinity-galaxy/voyage';
import type { PrototypeLocale } from './locales';

interface SectorCopy {
  title: string;
  task: string;
  item: string;
  destination: string;
  pickup: string;
  ready: string;
  finished: string;
  next: string;
}

interface VoyageCopy {
  sectors: readonly [SectorCopy, SectorCopy, SectorCopy];
  directions: Record<Direction, string>;
  steer: string;
  map: string;
  controls: string;
  routeGuide: string;
  arrived: string;
  open: string;
  rock: string;
  edge: string;
  blocked: string;
  edgeHint: string;
  nearby: string;
  keepCollecting: string;
  at: (column: number, row: number) => string;
}

const english: VoyageCopy = {
  sectors: [
    {
      title: 'The Comet Passage',
      task: 'Fly through the three beacons to light them, then reach the jump gate.',
      item: 'Route beacon',
      destination: 'Jump gate',
      pickup: 'A beacon shines!',
      ready: 'All three beacons are lit. Fly to the jump gate.',
      finished: 'The gate is open. The ferry’s signal is coming through!',
      next: 'Fly through the gate',
    },
    {
      title: 'The Crystal Drift',
      task: 'Pick up both power cells, then take them to the stranded ferry.',
      item: 'Power cell',
      destination: 'Ferry',
      pickup: 'Power cell aboard!',
      ready: 'Both cells are aboard. Take them to the ferry.',
      finished: 'The ferry has power again! It can follow you home.',
      next: 'Guide the ferry home',
    },
    {
      title: 'The Homeward Channel',
      task: 'Guide the ferry past both channel buoys, then dock at Star Harbour.',
      item: 'Channel buoy',
      destination: 'Star Harbour',
      pickup: 'A channel buoy lights up!',
      ready: 'The channel is lit. Bring the ferry to Star Harbour.',
      finished:
        'You brought the ferry home! Both crews are safe in Star Harbour.',
      next: 'Fly another rescue route',
    },
  ],
  directions: { up: 'Up', right: 'Right', down: 'Down', left: 'Left' },
  steer: 'Use the arrow keys or tap the next square.',
  map: 'Flight map',
  controls: 'Steer your ship',
  routeGuide: 'Read the map',
  arrived: 'You reached your destination!',
  open: 'clear space',
  rock: 'asteroid',
  edge: 'edge of the map',
  blocked: 'An asteroid is in the way. Try going around it.',
  edgeHint: 'This is the edge of the map. Try another direction.',
  nearby: 'Choose a square beside your ship. You can fly one square at a time.',
  keepCollecting: 'There is more to collect before you can leave.',
  at: (column, row) => `Column ${column}, row ${row}`,
};

const greek: VoyageCopy = {
  sectors: [
    {
      title: 'Το πέρασμα του κομήτη',
      task: 'Πέρασε από τα τρία φανάρια για να τα ανάψεις. Μετά πέτα ως την πύλη.',
      item: 'Φανάρι',
      destination: 'Πύλη',
      pickup: 'Άναψε ένα φανάρι!',
      ready: 'Και τα τρία φανάρια άναψαν. Πέτα ως την πύλη.',
      finished: 'Η πύλη άνοιξε. Έφτασε το σήμα από το πλοίο!',
      next: 'Πέρασε την πύλη',
    },
    {
      title: 'Το νεφέλωμα των κρυστάλλων',
      task: 'Μάζεψε τις δύο μπαταρίες και πήγαινέ τες στο πλοίο που περιμένει βοήθεια.',
      item: 'Μπαταρία',
      destination: 'Πλοίο',
      pickup: 'Πήρες μια μπαταρία!',
      ready: 'Έχεις και τις δύο μπαταρίες. Πήγαινέ τες στο πλοίο.',
      finished: 'Το πλοίο έχει πάλι ρεύμα! Τώρα μπορεί να σε ακολουθήσει.',
      next: 'Οδήγησε το πλοίο στο λιμάνι',
    },
    {
      title: 'Ο δρόμος για το λιμάνι',
      task: 'Οδήγησε το πλοίο και από τις δύο σημαδούρες. Μετά φτάσε μαζί του στο Αστρολίμανο.',
      item: 'Σημαδούρα',
      destination: 'Αστρολίμανο',
      pickup: 'Άναψε μια σημαδούρα!',
      ready: 'Ο δρόμος φωτίστηκε. Οδήγησε το πλοίο στο Αστρολίμανο.',
      finished:
        'Έφερες το πλοίο στο Αστρολίμανο! Και τα δύο πληρώματα είναι ασφαλή.',
      next: 'Νέα διαδρομή διάσωσης',
    },
  ],
  directions: { up: 'Πάνω', right: 'Δεξιά', down: 'Κάτω', left: 'Αριστερά' },
  steer: 'Χρησιμοποίησε τα βέλη ή πάτησε ένα διπλανό τετράγωνο.',
  map: 'Χάρτης πτήσης',
  controls: 'Πιλοτάρισε το σκάφος',
  routeGuide: 'Διάβασε τον χάρτη',
  arrived: 'Έφτασες στον προορισμό σου!',
  open: 'ελεύθερο πέρασμα',
  rock: 'αστεροειδής',
  edge: 'άκρη του χάρτη',
  blocked: 'Υπάρχει ένας αστεροειδής μπροστά. Βρες πέρασμα γύρω του.',
  edgeHint: 'Εδώ τελειώνει ο χάρτης. Δοκίμασε άλλη κατεύθυνση.',
  nearby: 'Πάτησε ένα τετράγωνο δίπλα στο σκάφος. Πετάς ένα τετράγωνο τη φορά.',
  keepCollecting: 'Χρειάζεται να περάσεις από τα υπόλοιπα σημεία πριν φύγεις.',
  at: (column, row) => `Στήλη ${column}, σειρά ${row}`,
};

const german: VoyageCopy = {
  sectors: [
    {
      title: 'Die Kometenpassage',
      task: 'Fliege zu den drei Leuchtfeuern, um sie anzuzünden. Fliege dann zum Sprungtor.',
      item: 'Leuchtfeuer',
      destination: 'Sprungtor',
      pickup: 'Ein Leuchtfeuer leuchtet!',
      ready: 'Alle drei Leuchtfeuer sind an. Fliege zum Sprungtor.',
      finished: 'Das Tor ist offen. Jetzt kommt das Signal der Fähre an!',
      next: 'Durch das Tor fliegen',
    },
    {
      title: 'Der Kristallnebel',
      task: 'Sammle beide Energiezellen ein und bringe sie zur gestrandeten Fähre.',
      item: 'Energiezelle',
      destination: 'Fähre',
      pickup: 'Eine Energiezelle ist an Bord!',
      ready: 'Beide Zellen sind an Bord. Bringe sie zur Fähre.',
      finished: 'Die Fähre hat wieder Strom! Sie kann dir nach Hause folgen.',
      next: 'Die Fähre nach Hause führen',
    },
    {
      title: 'Die Heimfahrt',
      task: 'Führe die Fähre zu beiden Bojen und lege dann im Sternenhafen an.',
      item: 'Boje',
      destination: 'Sternenhafen',
      pickup: 'Eine Boje leuchtet!',
      ready: 'Der Weg ist beleuchtet. Bringe die Fähre zum Sternenhafen.',
      finished:
        'Du hast die Fähre nach Hause gebracht! Beide Besatzungen sind sicher im Sternenhafen.',
      next: 'Eine andere Rettungsroute fliegen',
    },
  ],
  directions: { up: 'Oben', right: 'Rechts', down: 'Unten', left: 'Links' },
  steer: 'Nutze die Pfeiltasten oder tippe auf ein Nachbarfeld.',
  map: 'Flugkarte',
  controls: 'Schiff steuern',
  routeGuide: 'Karte lesen',
  arrived: 'Du hast dein Ziel erreicht!',
  open: 'freier Weg',
  rock: 'Asteroid',
  edge: 'Kartenrand',
  blocked: 'Ein Asteroid liegt im Weg. Fliege um ihn herum.',
  edgeHint: 'Hier ist der Kartenrand. Versuche eine andere Richtung.',
  nearby: 'Wähle ein Feld neben deinem Schiff. Du fliegst ein Feld pro Zug.',
  keepCollecting: 'Es fehlen noch Stationen, bevor du weiterfliegen kannst.',
  at: (column, row) => `Spalte ${column}, Reihe ${row}`,
};

export function rescueVoyageCopy(locale: PrototypeLocale): VoyageCopy {
  return { 'el-GR': greek, 'en-GB': english, 'de-DE': german }[locale];
}
