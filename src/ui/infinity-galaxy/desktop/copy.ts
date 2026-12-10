import type { PrototypeLocale } from '../../../presentation/localisation/locales';

const english = {
  language: 'Language',
  premise:
    'Pilot your scout, rescue the star ferry and set course for four worlds of mathematical puzzles.',
  choose: 'Choose your ship',
  slotHint: 'Each ship keeps its own adventure on this computer.',
  slots: { comet: 'Comet', moon: 'Crescent', sun: 'Sunbeam' },
  empty: 'New flight',
  damaged: 'Save could not be read',
  newer: 'Saved by a newer game',
  unavailable: 'Local save unavailable',
  difficulty: 'Puzzle difficulty',
  levels: { explorer: 'Explorer', navigator: 'Navigator', captain: 'Captain' },
  levelHint: {
    explorer: 'Count small groups and turn a two-piece bridge.',
    navigator: 'Plan longer routes and find rows and columns for your robot.',
    captain: 'Find alternating patterns and repair bridges with linked gears.',
  },
  pause: 'Pause',
  paused: 'Flight paused',
  controls: 'How to play',
  controlHint:
    'Click or tap to choose. Use Tab to move between controls and Enter or Space to activate them. With the flight scene or rescue chart focused, use the arrows to pilot. Press Esc to pause or resume.',
  start: 'Start the story',
  free: 'Explore the four worlds',
  resume: 'Continue flight',
  restart: 'Start a new flight',
  replace:
    'Your next choice will replace this ship’s saved flight. Your other ships will keep their places.',
  keep: 'Keep this flight',
  replaceStory: 'Replace and start the story',
  replaceFree: 'Replace and explore',
  busy: 'This ship is open in another window. Choose another ship or return to that window.',
  changed:
    'This save changed. Choose the ship again to see its current flight.',
  locked:
    'This save is protected. Choose another ship, or play with a flight code.',
  failed:
    'The game could not update this ship’s save. Keep your flight code or use Save game.',
  manual: 'Use Save game or your flight code to return to this position.',
  saved: 'Progress saved on this computer',
  conflict:
    'This save changed outside the game. Keep your current flight with Save game or a flight code.',
  retry: 'Try saving again',
  guest: 'Play with a flight code',
  leaveWarning: 'Keep your flight code before returning to the ship selection.',
  menu: 'Return to ship selection',
  stay: 'Keep playing',
  harbour: 'Star Harbour',
  rescue: 'Ferry rescue',
  worlds: 'World expedition',
};
const greek: typeof english = {
  language: 'Γλώσσα',
  premise:
    'Πέτα με το σκάφος σου, σώσε το αστροπλοίο και εξερεύνησε τέσσερις κόσμους με μαθηματικούς γρίφους.',
  choose: 'Διάλεξε το σκάφος σου',
  slotHint: 'Κάθε σκάφος κρατά τη δική του περιπέτεια σε αυτόν τον υπολογιστή.',
  slots: { comet: 'Κομήτης', moon: 'Μισοφέγγαρο', sun: 'Ηλιαχτίδα' },
  empty: 'Νέα πτήση',
  damaged: 'Η αποθήκευση δεν διαβάζεται',
  newer: 'Αποθήκευση από νεότερη έκδοση',
  unavailable: 'Η αποθήκευση δεν είναι διαθέσιμη',
  difficulty: 'Δυσκολία γρίφων',
  levels: {
    explorer: 'Εξερευνητής',
    navigator: 'Πλοηγός',
    captain: 'Καπετάνιος',
  },
  levelHint: {
    explorer: 'Μέτρα μικρές ομάδες και γύρισε τα δύο κομμάτια μιας γέφυρας.',
    navigator:
      'Σχεδίασε μεγαλύτερες διαδρομές και βρες γραμμές και στήλες για το ρομπότ σου.',
    captain:
      'Βρες εναλλάξ μοτίβα και επισκεύασε γέφυρες με συνδεδεμένα γρανάζια.',
  },
  pause: 'Παύση',
  paused: 'Η πτήση σε παύση',
  controls: 'Πώς παίζεται',
  controlHint:
    'Διάλεξε με κλικ ή άγγιγμα. Με το Tab μετακινείσαι ανάμεσα στα κουμπιά. Με Enter ή διάστημα επιλέγεις. Στη σκηνή πτήσης ή στον χάρτη διάσωσης πιλοτάρεις με τα βέλη. Πάτησε Esc για παύση ή συνέχεια.',
  start: 'Ξεκίνα την ιστορία',
  free: 'Εξερεύνησε τους τέσσερις κόσμους',
  resume: 'Συνέχισε την πτήση',
  restart: 'Ξεκίνα νέα πτήση',
  replace:
    'Η επόμενη επιλογή σου θα αντικαταστήσει την αποθηκευμένη πτήση αυτού του σκάφους. Τα άλλα σκάφη θα κρατήσουν τη θέση τους.',
  keep: 'Κράτησε αυτή την πτήση',
  replaceStory: 'Αντικατάσταση και έναρξη ιστορίας',
  replaceFree: 'Αντικατάσταση και εξερεύνηση',
  busy: 'Αυτό το σκάφος είναι ανοιχτό σε άλλο παράθυρο. Διάλεξε άλλο σκάφος ή γύρισε σε εκείνο το παράθυρο.',
  changed:
    'Η αποθηκευμένη πτήση άλλαξε. Διάλεξε ξανά το σκάφος για να δεις πού βρίσκεται.',
  locked:
    'Αυτή η αποθήκευση προστατεύεται. Διάλεξε άλλο σκάφος ή παίξε με κωδικό πτήσης.',
  failed:
    'Η πτήση δεν αποθηκεύτηκε σε αυτό το σκάφος. Κράτησε τον κωδικό πτήσης ή πάτησε «Αποθήκευση παιχνιδιού».',
  manual:
    'Για να επιστρέψεις εδώ, πάτησε «Αποθήκευση παιχνιδιού» ή κράτησε τον κωδικό πτήσης.',
  saved: 'Η πρόοδος αποθηκεύτηκε στον υπολογιστή',
  conflict:
    'Η αποθήκευση άλλαξε έξω από το παιχνίδι. Κράτησε την πτήση σου με την «Αποθήκευση παιχνιδιού» ή τον κωδικό πτήσης.',
  retry: 'Δοκίμασε ξανά την αποθήκευση',
  guest: 'Παίξε με κωδικό πτήσης',
  leaveWarning: 'Κράτησε τον κωδικό πτήσης πριν γυρίσεις στην επιλογή σκάφους.',
  menu: 'Επιστροφή στα σκάφη',
  stay: 'Συνέχισε να παίζεις',
  harbour: 'Αστρολίμανο',
  rescue: 'Διάσωση αστροπλοίου',
  worlds: 'Εξερεύνηση κόσμων',
};
const german: typeof english = {
  language: 'Sprache',
  premise:
    'Fliege mit deinem Raumschiff, rette die Sternenfähre und entdecke vier Welten voller Mathe-Rätsel.',
  choose: 'Wähle dein Schiff',
  slotHint:
    'Jedes Schiff speichert sein eigenes Abenteuer auf diesem Computer.',
  slots: { comet: 'Komet', moon: 'Mondsichel', sun: 'Sonnenstrahl' },
  empty: 'Neuer Flug',
  damaged: 'Spielstand nicht lesbar',
  newer: 'Spielstand einer neueren Version',
  unavailable: 'Speichern nicht verfügbar',
  difficulty: 'Schwierigkeit der Rätsel',
  levels: { explorer: 'Entdecker', navigator: 'Navigator', captain: 'Kapitän' },
  levelHint: {
    explorer: 'Zähle kleine Gruppen und drehe die zwei Teile einer Brücke.',
    navigator:
      'Plane längere Routen und finde Zeilen und Spalten für deinen Roboter.',
    captain:
      'Entdecke wechselnde Muster und repariere Brücken mit gekoppelten Zahnrädern.',
  },
  pause: 'Pause',
  paused: 'Flug pausiert',
  controls: 'Spielsteuerung',
  controlHint:
    'Wähle per Klick oder Berührung. Mit Tab wechselst du zwischen den Bedienelementen. Enter oder die Leertaste wählt aus. Ist die Flugszene oder Rettungskarte fokussiert, steuerst du mit den Pfeiltasten. Esc pausiert den Flug oder setzt ihn fort.',
  start: 'Geschichte starten',
  free: 'Die vier Welten erkunden',
  resume: 'Flug fortsetzen',
  restart: 'Neuen Flug beginnen',
  replace:
    'Deine nächste Wahl ersetzt den gespeicherten Flug dieses Schiffs. Die anderen Schiffe behalten ihren Spielstand.',
  keep: 'Diesen Flug behalten',
  replaceStory: 'Ersetzen und Geschichte starten',
  replaceFree: 'Ersetzen und erkunden',
  busy: 'Dieses Schiff ist in einem anderen Fenster geöffnet. Wähle ein anderes Schiff oder kehre zu diesem Fenster zurück.',
  changed:
    'Dieser Spielstand hat sich geändert. Wähle das Schiff erneut, um den aktuellen Flug zu sehen.',
  locked:
    'Dieser Spielstand ist geschützt. Wähle ein anderes Schiff oder spiele mit einem Flugcode.',
  failed:
    'Der Flug konnte nicht gespeichert werden. Schreib dir deinen Flugcode auf oder wähle „Spiel speichern“.',
  manual:
    'Mit „Spiel speichern“ oder deinem Flugcode kannst du hierher zurückkehren.',
  saved: 'Fortschritt auf diesem Computer gespeichert',
  conflict:
    'Dieser Spielstand wurde außerhalb des Spiels geändert. Behalte deinen Flug mit „Spiel speichern“ oder dem Flugcode.',
  retry: 'Speichern erneut versuchen',
  guest: 'Mit Flugcode spielen',
  leaveWarning:
    'Schreib dir deinen Flugcode auf, bevor du zur Schiffsauswahl zurückkehrst.',
  menu: 'Zur Schiffsauswahl',
  stay: 'Weiterspielen',
  harbour: 'Sternenhafen',
  rescue: 'Rettung der Sternenfähre',
  worlds: 'Weltenreise',
};
export const desktopCopy = (locale: PrototypeLocale) =>
  ({ 'el-GR': greek, 'en-GB': english, 'de-DE': german })[locale];
