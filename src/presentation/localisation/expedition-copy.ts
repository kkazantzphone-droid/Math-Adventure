import type { PrototypeLocale } from './locales';

const en = {
  hub: 'The Beacon Atlas',
  hubGoal:
    'Four worlds keep the star gate alight. Choose a world and help its crew.',
  count: (n: number) => `${n} of 4 beacons lit`,
  difficulty: {
    explorer: 'Explorer',
    navigator: 'Navigator',
    captain: 'Captain',
  },
  worlds: {
    numeria: 'Planet Numeria',
    crystals: 'Crystal Caverns',
    robots: 'Robot Factory',
    geometry: 'Geometry Islands',
  },
  work: {
    numeria: 'Sail the numbered islands',
    crystals: 'Load the crystal lifts',
    robots: 'Stamp a metal panel',
    geometry: 'Build a turning bridge',
  },
  lit: 'Beacon lit',
  home: 'Back to the atlas',
  launch: 'Fly through the star gate',
  gateReady: 'All four beacons are shining. The gate is open!',
  finale: 'Beyond the star gate',
  quay: 'The lantern boats bob beside the ferry. From the lighthouse, Mara waves the little paper chart.',
  visitMara: 'Visit Mara at the lighthouse',
  signalCall:
    'Tap, tap. A sound travels along the ferry rail. The captain points to a bank of fog where the Tideglass light should be.',
  finaleText:
    'Your scout and the ferry sailed home under the light of all four worlds.',
  replay: 'Explore a new star chart',
  hint: 'Show me a hint',
  closeHint: 'Hide hint',
  solved: 'The beacon is shining! A route on your atlas has lit up.',
  retry: 'Try adjusting the pieces, then launch again.',
  nextLeg: 'The ferry crossed! There is another gap ahead.',
  numeria: 'Find the missing buoy to carry the ferry to the next island.',
  route: 'Island route',
  crossing: (n: number, total: number) => `Crossing ${n} of ${total}`,
  missing: 'missing buoy',
  choose: 'Send a buoy',
  buoy: (n: string) => `Send buoy ${n}`,
  wrongBuoy: 'That buoy breaks the pattern. Try another number.',
  numHint:
    'Compare two neighbouring numbers. Does the route go up or down? Take the same step across the gap.',
  alternateHint:
    'The ferry alternates two step sizes. Compare several jumps, then choose the step that belongs at the gap.',
  cargoClue: (total: number, extra: number) =>
    `Share ${total} crystals between the lifts. The left lift must carry ${extra} more than the right.`,
  cargoHint:
    'Set aside the extra crystals for the left lift. Share the rest equally, then add those extras back.',
  crystalGoal: (l: number, r: number) =>
    `Load ${l} crystals on the left lift and ${r} on the right. Then raise both lifts.`,
  left: 'Left lift',
  right: 'Right lift',
  sendLeft: 'Move one left',
  sendRight: 'Move one right',
  raise: 'Raise the lifts',
  crystalHint:
    'Look at the two loads. Move one crystal from the lift with too many to the lift that needs one.',
  crystalRetry:
    'The lifts need different loads. Compare each load with its target.',
  target: (n: number) => `Target ${n}`,
  robotGoal: (r: number, c: number) =>
    `Set the press to ${r} rows with ${c} bolts in each row. Then stamp the panel.`,
  rows: 'Rows',
  columns: 'Bolts per row',
  total: (n: number) => (n === 1 ? '1 bolt' : `${n} bolts`),
  add: 'Add one',
  remove: 'Remove one',
  stamp: 'Stamp the panel',
  robotHint:
    'A new row adds a whole line of bolts. A new column adds one bolt to every row.',
  pressClue: (total: number, difference: number) =>
    `Stamp ${total} bolts. Each row has ${Math.abs(difference)} ${difference < 0 ? 'fewer' : 'more'} bolts than the number of rows.`,
  pressHint:
    'Try factor pairs for the total. Which pair also has the required difference?',
  robotRetry:
    'The panel has a different shape from the blueprint. Check its rows and the bolts per row.',
  geoGoal:
    'Rotate the bridge pieces until one path joins the lighthouse to the ferry. Then sail across.',
  geoHint:
    'Start at the lighthouse. Follow the lit track and turn the next piece until their openings meet.',
  linked:
    'The pieces are geared in order. Turning one clockwise also turns the next one anticlockwise.',
  linkedHint:
    'Work from the lighthouse to the ferry. Once a piece connects, turn the following piece. The last turns alone.',
  geoRetry:
    'There is a gap in the route. Follow the light from the lighthouse.',
  start: 'Lighthouse',
  finish: 'Ferry',
  cross: 'Cross the bridge',
  turn: (x: number, y: number, ports: string) =>
    `Turn the piece at column ${x}, row ${y}. Openings: ${ports}.`,
  at: (x: number, y: number, port: string) =>
    `column ${x}, row ${y}, opening ${port}`,
  dirs: { up: 'up', down: 'down', left: 'left', right: 'right' },
};

const el: typeof en = {
  hub: 'Ο χάρτης των φάρων',
  hubGoal:
    'Τέσσερις κόσμοι φωτίζουν την αστρική πύλη. Διάλεξε έναν κόσμο και βοήθησε το πλήρωμά του.',
  count: (n) => `Αναμμένοι φάροι: ${n} από 4`,
  difficulty: {
    explorer: 'Εξερευνητής',
    navigator: 'Πλοηγός',
    captain: 'Καπετάνιος',
  },
  worlds: {
    numeria: 'Πλανήτης Νουμερία',
    crystals: 'Σπήλαια των κρυστάλλων',
    robots: 'Εργοστάσιο των ρομπότ',
    geometry: 'Νησιά της γεωμετρίας',
  },
  work: {
    numeria: 'Ταξίδεψε στα αριθμημένα νησιά',
    crystals: 'Φόρτωσε τους κρυστάλλους',
    robots: 'Σφράγισε μια πλάκα',
    geometry: 'Φτιάξε τη γέφυρα',
  },
  lit: 'Ο φάρος άναψε',
  home: 'Πίσω στον χάρτη',
  launch: 'Πέρασε την αστρική πύλη',
  gateReady: 'Άναψαν και οι τέσσερις φάροι. Η πύλη άνοιξε!',
  finale: 'Πέρα από την αστρική πύλη',
  quay: 'Οι βάρκες με τα φανάρια λικνίζονται δίπλα στο πλοίο. Από τον φάρο, η Μάρα σού κουνά τον μικρό χάρτη.',
  visitMara: 'Πήγαινε στη Μάρα στον φάρο',
  signalCall:
    'Τακ, τακ. Κάτι χτυπάει στο κάγκελο του πλοίου. Ο καπετάνιος δείχνει την ομίχλη. Εκεί θα έπρεπε να φαίνεται ο φάρος.',
  finaleText:
    'Το σκάφος σου και το πλοίο γύρισαν στο λιμάνι. Τέσσερις φωτεινοί κόσμοι δείχνουν τον δρόμο!',
  replay: 'Εξερεύνησε έναν νέο χάρτη',
  hint: 'Δείξε μου ένα στοιχείο',
  closeHint: 'Κρύψε το στοιχείο',
  solved: 'Ο φάρος άναψε! Μια διαδρομή φωτίστηκε στον χάρτη σου.',
  retry: 'Άλλαξε τη διάταξη και δοκίμασε ξανά.',
  nextLeg: 'Το πλοίο πέρασε! Λίγο πιο πέρα λείπει άλλη μία σημαδούρα.',
  numeria:
    'Βρες τη σημαδούρα που λείπει για να περάσει το πλοίο στο επόμενο νησί.',
  route: 'Διαδρομή στα νησιά',
  crossing: (n, t) => `Πέρασμα ${n} από ${t}`,
  missing: 'λείπει μια σημαδούρα',
  choose: 'Στείλε μια σημαδούρα',
  buoy: (n) => `Στείλε τη σημαδούρα ${n}`,
  wrongBuoy: 'Αυτός ο αριθμός αλλάζει το μοτίβο. Δοκίμασε άλλον.',
  numHint:
    'Σύγκρινε δύο διπλανούς αριθμούς. Ανεβαίνουν ή κατεβαίνουν; Κάνε το ίδιο βήμα στο κενό.',
  alternateHint:
    'Το πλοίο εναλλάσσει δύο διαφορετικά βήματα. Σύγκρινε μερικά άλματα για να βρεις ποιο ταιριάζει στο κενό.',
  cargoClue: (total, extra) =>
    `Μοίρασε ${total} κρυστάλλους στα δύο καλάθια. Το αριστερό πρέπει να έχει ${extra} περισσότερους από το δεξί.`,
  cargoHint:
    'Κράτησε στην άκρη τους επιπλέον κρυστάλλους για το αριστερό καλάθι. Μοίρασε τους υπόλοιπους εξίσου και μετά βάλε τους επιπλέον αριστερά.',
  crystalGoal: (l, r) =>
    `Βάλε ${l} κρυστάλλους στο αριστερό καλάθι και ${r} στο δεξί. Μετά ανέβασέ τα και τα δύο.`,
  left: 'Αριστερό καλάθι',
  right: 'Δεξί καλάθι',
  sendLeft: 'Ένας αριστερά',
  sendRight: 'Ένας δεξιά',
  raise: 'Ανέβασε τα καλάθια',
  crystalHint:
    'Δες ποιο καλάθι έχει παραπάνω κρυστάλλους και μετακίνησε έναν στο άλλο.',
  crystalRetry:
    'Τα καλάθια χρειάζονται άλλο φορτίο. Σύγκρινε το καθένα με τον στόχο του.',
  target: (n) => `Στόχος ${n}`,
  robotGoal: (r, c) =>
    `Ρύθμισε την πρέσα για ${r} σειρές με ${c} βίδες σε κάθε σειρά. Μετά σφράγισε την πλάκα.`,
  rows: 'Σειρές',
  columns: 'Βίδες ανά σειρά',
  total: (n) => (n === 1 ? '1 βίδα' : `${n} βίδες`),
  add: 'Πρόσθεσε ένα',
  remove: 'Αφαίρεσε ένα',
  stamp: 'Σφράγισε την πλάκα',
  robotHint:
    'Μια νέα σειρά προσθέτει μια ολόκληρη γραμμή από βίδες. Μια νέα στήλη προσθέτει μία βίδα σε κάθε σειρά.',
  pressClue: (total, difference) =>
    `Σφράγισε ${total} βίδες. Η διαφορά «βίδες ανά σειρά − αριθμός σειρών» πρέπει να είναι ${difference}.`,
  pressHint:
    'Δοκίμασε ζευγάρια αριθμών που δίνουν το σωστό γινόμενο. Ποιο ζευγάρι δίνει και τη σωστή διαφορά;',
  robotRetry:
    'Η πλάκα έχει άλλο σχήμα από το σχέδιο. Μέτρησε τις σειρές και τις βίδες σε κάθε σειρά.',
  geoGoal:
    'Γύρισε τα κομμάτια της γέφυρας για να ενώσεις τον φάρο με το πλοίο. Μετά πέρασε απέναντι.',
  geoHint:
    'Ξεκίνα από τον φάρο. Ακολούθησε τη φωτεινή γραμμή και γύρισε το επόμενο κομμάτι ώστε να ενωθούν τα ανοίγματα.',
  linked:
    'Τα κομμάτια συνδέονται με γρανάζια. Όταν γυρίζεις ένα δεξιόστροφα, το επόμενο γυρίζει αριστερόστροφα.',
  linkedHint:
    'Προχώρα από τον φάρο προς το πλοίο. Μόλις συνδεθεί ένα κομμάτι, γύρισε το επόμενο. Το τελευταίο γυρίζει μόνο του.',
  geoRetry: 'Η διαδρομή έχει ένα κενό. Ακολούθησε το φως από τον φάρο.',
  start: 'Φάρος',
  finish: 'Πλοίο',
  cross: 'Πέρασε τη γέφυρα',
  turn: (x, y, p) =>
    `Γύρισε το κομμάτι στη στήλη ${x}, σειρά ${y}. Ανοίγματα: ${p}.`,
  at: (x, y, p) => `στήλη ${x}, σειρά ${y}, άνοιγμα ${p}`,
  dirs: { up: 'πάνω', down: 'κάτω', left: 'αριστερά', right: 'δεξιά' },
};

const de: typeof en = {
  hub: 'Der Leuchtfeueratlas',
  hubGoal:
    'Vier Welten beleuchten das Sternentor. Wähle eine Welt und hilf ihrer Besatzung.',
  count: (n) => `${n} von 4 Leuchtfeuern an`,
  difficulty: {
    explorer: 'Entdecker',
    navigator: 'Navigator',
    captain: 'Kapitän',
  },
  worlds: {
    numeria: 'Planet Numeria',
    crystals: 'Kristallhöhlen',
    robots: 'Roboterfabrik',
    geometry: 'Geometrieinseln',
  },
  work: {
    numeria: 'Zu den Zahleninseln fahren',
    crystals: 'Die Kristallkörbe beladen',
    robots: 'Eine Platte stanzen',
    geometry: 'Die Brücke bauen',
  },
  lit: 'Leuchtfeuer an',
  home: 'Zurück zum Atlas',
  launch: 'Durch das Sternentor fliegen',
  gateReady: 'Alle vier Leuchtfeuer strahlen. Das Tor ist offen!',
  finale: 'Jenseits des Sternentors',
  quay: 'Die Laternenboote schaukeln neben der Fähre. Vom Leuchtturm aus winkt Mara dir mit der kleinen Seekarte.',
  visitMara: 'Mara am Leuchtturm besuchen',
  signalCall:
    'Klopf, klopf. Das Geräusch wandert am Geländer der Fähre entlang. Der Kapitän zeigt auf eine Nebelbank. Dort müsste der Gezeitenleuchtturm leuchten.',
  finaleText:
    'Dein Raumschiff und die Fähre sind wieder zu Hause. Vier leuchtende Welten weisen euch den Weg!',
  replay: 'Eine neue Sternenkarte erkunden',
  hint: 'Zeig mir einen Tipp',
  closeHint: 'Tipp ausblenden',
  solved: 'Das Leuchtfeuer strahlt! Eine Route auf deinem Atlas leuchtet.',
  retry: 'Verändere die Teile und versuche es noch einmal.',
  nextLeg: 'Die Fähre ist übergesetzt! Weiter vorne fehlt noch eine Boje.',
  numeria:
    'Finde die fehlende Boje, damit die Fähre zur nächsten Insel fahren kann.',
  route: 'Inselroute',
  crossing: (n, t) => `Überfahrt ${n} von ${t}`,
  missing: 'fehlende Boje',
  choose: 'Eine Boje losschicken',
  buoy: (n) => `Boje ${n} losschicken`,
  wrongBuoy: 'Diese Boje passt nicht zur Folge. Probiere eine andere Zahl.',
  numHint:
    'Vergleiche zwei benachbarte Zahlen. Steigen oder fallen sie? Gehe an der Lücke denselben Schritt.',
  alternateHint:
    'Die Fähre wechselt zwischen zwei Schrittweiten. Vergleiche mehrere Sprünge, um den nächsten Schritt an der Lücke zu finden.',
  cargoClue: (total, extra) =>
    `Verteile ${total} Kristalle auf die Körbe. Im linken Korb sollen ${extra} mehr liegen als im rechten.`,
  cargoHint:
    'Lege die zusätzlichen Kristalle für den linken Korb beiseite. Teile den Rest gleichmäßig auf und gib die übrigen Kristalle nach links.',
  crystalGoal: (l, r) =>
    `Lege ${l} Kristalle in den linken Korb und ${r} in den rechten. Ziehe dann beide Körbe hoch.`,
  left: 'Linker Korb',
  right: 'Rechter Korb',
  sendLeft: 'Einen nach links',
  sendRight: 'Einen nach rechts',
  raise: 'Körbe hochziehen',
  crystalHint:
    'Schau, welcher Korb zu viele Kristalle hat. Lege einen davon in den anderen Korb.',
  crystalRetry:
    'Die Lasten stimmen noch nicht. Vergleiche jeden Korb mit seinem Ziel.',
  target: (n) => `Ziel ${n}`,
  robotGoal: (r, c) =>
    `Stelle die Presse auf ${r} Reihen mit je ${c} Bolzen ein. Stanze dann die Platte.`,
  rows: 'Reihen',
  columns: 'Bolzen pro Reihe',
  total: (n) => `${n} Bolzen`,
  add: 'Eins mehr',
  remove: 'Eins weniger',
  stamp: 'Platte stanzen',
  robotHint:
    'Eine neue Reihe fügt eine ganze Linie von Bolzen hinzu. Eine neue Spalte fügt jeder Reihe einen Bolzen hinzu.',
  pressClue: (total, difference) =>
    `Stanze ${total} Bolzen. Die Differenz „Bolzen pro Reihe − Anzahl der Reihen“ soll ${difference} sein.`,
  pressHint:
    'Probiere Zahlenpaare, deren Produkt die Gesamtzahl ergibt. Welches Paar hat auch die richtige Differenz?',
  robotRetry:
    'Die Platte hat eine andere Form als die Vorlage. Prüfe die Reihen und die Bolzen pro Reihe.',
  geoGoal:
    'Drehe die Brückenteile, bis ein Weg den Leuchtturm mit der Fähre verbindet. Fahre dann hinüber.',
  geoHint:
    'Beginne am Leuchtturm. Folge der hellen Spur und drehe das nächste Teil, bis sich die Öffnungen treffen.',
  linked:
    'Zahnräder verbinden die Teile. Drehst du eines im Uhrzeigersinn, dreht sich das nächste gegen den Uhrzeigersinn.',
  linkedHint:
    'Gehe vom Leuchtturm zur Fähre. Ist ein Teil verbunden, drehe das nächste. Das letzte dreht sich allein.',
  geoRetry: 'Der Weg hat noch eine Lücke. Folge dem Licht vom Leuchtturm aus.',
  start: 'Leuchtturm',
  finish: 'Fähre',
  cross: 'Über die Brücke fahren',
  turn: (x, y, p) => `Teil drehen in Spalte ${x}, Reihe ${y}. Öffnungen: ${p}.`,
  at: (x, y, p) => `Spalte ${x}, Reihe ${y}, Öffnung ${p}`,
  dirs: { up: 'oben', down: 'unten', left: 'links', right: 'rechts' },
};

export function expeditionCopy(locale: PrototypeLocale) {
  return { 'el-GR': el, 'en-GB': en, 'de-DE': de }[locale];
}
