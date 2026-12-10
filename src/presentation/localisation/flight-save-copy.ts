import type { PrototypeLocale } from './locales';

const english = {
  label: 'Save or open a game',
  save: 'Save game',
  open: 'Open saved game',
  code: 'Flight code',
  codeHint: 'Write down this code to return here.',
  enter: 'Enter a flight code',
  restore: 'Go to this position',
  download:
    'Download started. Next time, open the saved game file to carry on.',
  pass: 'Keep your flight file. To return, choose Open saved game and select it.',
  loaded: 'Flight restored. You can carry on from here.',
  invalid:
    'This flight could not be opened. Check the file or code and try again.',
  unavailable:
    'The download could not start. You can keep the flight code below.',
  changed: 'Your ship moved. Choose the file again to open it.',
};

const greek: typeof english = {
  label: 'Αποθήκευση ή άνοιγμα παιχνιδιού',
  save: 'Αποθήκευση παιχνιδιού',
  open: 'Άνοιγμα αποθηκευμένου παιχνιδιού',
  code: 'Κωδικός πτήσης',
  codeHint: 'Γράψε αυτόν τον κωδικό για να επιστρέψεις εδώ.',
  enter: 'Γράψε έναν κωδικό πτήσης',
  restore: 'Πήγαινε σε αυτή τη θέση',
  download:
    'Η λήψη ξεκίνησε. Την επόμενη φορά, άνοιξε το αποθηκευμένο αρχείο για να συνεχίσεις.',
  pass: 'Κράτησε το αρχείο της πτήσης σου. Για να συνεχίσεις, πάτησε «Άνοιγμα αποθηκευμένου παιχνιδιού» και διάλεξέ το.',
  loaded: 'Η πτήση άνοιξε. Μπορείς να συνεχίσεις από εδώ.',
  invalid:
    'Η πτήση δεν άνοιξε. Έλεγξε το αρχείο ή τον κωδικό και δοκίμασε ξανά.',
  unavailable:
    'Η λήψη δεν ξεκίνησε. Μπορείς να κρατήσεις τον κωδικό πτήσης που θα βρεις παρακάτω.',
  changed:
    'Το σκάφος σου μετακινήθηκε. Διάλεξε πάλι το αρχείο για να το ανοίξεις.',
};

const german: typeof english = {
  label: 'Spiel speichern oder öffnen',
  save: 'Spiel speichern',
  open: 'Gespeichertes Spiel öffnen',
  code: 'Flugcode',
  codeHint: 'Schreib dir diesen Code auf, um hierher zurückzukehren.',
  enter: 'Flugcode eingeben',
  restore: 'An dieser Stelle weiterspielen',
  download:
    'Der Download wurde gestartet. Öffne beim nächsten Mal die gespeicherte Spieldatei, um weiterzuspielen.',
  pass: 'Bewahre deine Flugdatei auf. Wähle zum Weiterspielen „Gespeichertes Spiel öffnen“ und dann die Datei.',
  loaded: 'Dein Flug ist wieder da. Hier kannst du weiterspielen.',
  invalid:
    'Der Flug konnte nicht geöffnet werden. Prüfe die Datei oder den Code und versuche es noch einmal.',
  unavailable:
    'Der Download konnte nicht starten. Du kannst dir den Flugcode unten aufschreiben.',
  changed:
    'Dein Schiff ist weitergeflogen. Wähle die Datei noch einmal aus, um sie zu öffnen.',
};

export function flightSaveCopy(locale: PrototypeLocale) {
  return { 'en-GB': english, 'el-GR': greek, 'de-DE': german }[locale];
}
