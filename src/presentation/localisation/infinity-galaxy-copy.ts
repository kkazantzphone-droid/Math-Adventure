import type { PrototypeLocale } from './locales';

const english = {
  sceneMotion: 'Scene motion',
  systemMotionOff: 'Motion off (device setting)',
  title: 'Infinity Galaxy',
  exit: 'Leave the galaxy',
  travel: 'Fly to',
  destinations: {
    dock: 'Star Harbour',
    moon: 'Spark Moon',
    observatory: 'The Observatory',
  },
  stageHints: {
    findSpark:
      'Nine sparks are waiting at the harbour. Fly to Spark Moon to find one more.',
    buildLantern: 'Bring your spark back to Star Harbour to build a lantern.',
    lightObservatory:
      'Take your lantern to the Observatory. Nine lanterns are already there.',
    complete:
      'Ten lanterns with ten sparks each. All 100 sparks shine, and a comet glows above the harbour!',
  },
  interactions: {
    collect: 'Pick up the spark',
    build: 'Build the lantern',
    light: 'Light the Observatory',
    look: 'Look around',
  },
  observations: {
    dock: 'This is the lantern workshop. One lantern holds ten sparks.',
    moon: 'Look among the moon rocks. This is where the sparks grow.',
    observatory: 'The big telescope points out into the galaxy.',
  },
  inventoryLabel: 'On your ship',
  inventory: {
    empty: 'Empty hold',
    spark: 'One spark',
    lantern: 'One lantern',
  },
  harbourLights: (count: number) =>
    `${count === 1 ? '1 spark' : `${count} sparks`} at the harbour`,
  observatoryLanterns: (count: number) =>
    `${count === 1 ? '1 lantern' : `${count} lanterns`} at the Observatory`,
  keyboard: 'Use the arrow keys to fly and Enter or Space to explore.',
  lit: 'The Observatory is glowing!',
  inspectLantern: 'Inside the lantern',
  insideLantern: (count: number) =>
    `${count} sparks in one lantern. Count five in each row.`,
  atlas: 'Open star atlas',
  atlasClose: 'Close star atlas',
  atlasText: {
    title: 'Star Atlas',
    intro:
      'Zoom out to see ten copies of your view. Zoom in to look at just one.',
    count: 'Stars in view',
    one: 'One star fills the lens.',
    ten: 'Each point is one star.',
    hundred: 'Ten groups of ten stars.',
    thousand: 'Ten groups of a hundred stars.',
    unitKey: (size: string) => `One symbol stands for ${size} stars.`,
    mapGroups: (count: string, size: string) =>
      `${count} groups of ${size} stars.`,
    power: (exponent: number) => `Ten to the power of ${exponent}`,
    out: 'Zoom out ×10',
    in: 'Zoom in ÷10',
    widest: 'This is the widest view in your atlas.',
  },
};

const greek: typeof english = {
  sceneMotion: 'Κίνηση σκηνής',
  systemMotionOff: 'Κίνηση ανενεργή (ρύθμιση συσκευής)',
  title: 'Ο Γαλαξίας του Απείρου',
  exit: 'Έξοδος από τον γαλαξία',
  travel: 'Πέτα προς',
  destinations: {
    dock: 'Αστρολίμανο',
    moon: 'Φεγγάρι της Σπίθας',
    observatory: 'Αστεροσκοπείο',
  },
  stageHints: {
    findSpark:
      'Εννέα σπίθες σε περιμένουν στο Αστρολίμανο. Πέτα στο Φεγγάρι της Σπίθας για να βρεις άλλη μία.',
    buildLantern:
      'Φέρε τη σπίθα σου στο Αστρολίμανο για να φτιάξεις ένα φανάρι.',
    lightObservatory:
      'Πήγαινε το φανάρι σου στο Αστεροσκοπείο. Σε περιμένουν ήδη εννέα φανάρια.',
    complete:
      'Δέκα φανάρια με δέκα σπίθες στο καθένα. Λάμπουν και οι 100 σπίθες! Ένας κομήτης φωτίζει τον ουρανό πάνω από το Αστρολίμανο.',
  },
  interactions: {
    collect: 'Πάρε τη σπίθα',
    build: 'Φτιάξε το φανάρι',
    light: 'Φώτισε το Αστεροσκοπείο',
    look: 'Κοίτα γύρω σου',
  },
  observations: {
    dock: 'Εδώ φτιάχνουμε φανάρια. Κάθε φανάρι χωράει δέκα σπίθες.',
    moon: 'Κοίτα ανάμεσα στα βράχια του φεγγαριού. Εδώ γεννιούνται οι σπίθες.',
    observatory: 'Το μεγάλο τηλεσκόπιο κοιτάζει βαθιά μέσα στον γαλαξία.',
  },
  inventoryLabel: 'Στο σκάφος σου',
  inventory: {
    empty: 'Άδειο αμπάρι',
    spark: 'Μία σπίθα',
    lantern: 'Ένα φανάρι',
  },
  harbourLights: (count) =>
    `${count} ${count === 1 ? 'σπίθα' : 'σπίθες'} στο Αστρολίμανο`,
  observatoryLanterns: (count) =>
    `${count} ${count === 1 ? 'φανάρι' : 'φανάρια'} στο Αστεροσκοπείο`,
  keyboard: 'Πέτα με τα βελάκια. Πάτησε Enter ή διάστημα για να εξερευνήσεις.',
  lit: 'Το Αστεροσκοπείο λάμπει!',
  inspectLantern: 'Μέσα στο φανάρι',
  insideLantern: (count) =>
    `${count} σπίθες σε ένα φανάρι. Μέτρα πέντε σε κάθε σειρά.`,
  atlas: 'Άνοιξε τον χάρτη των αστεριών',
  atlasClose: 'Κλείσε τον χάρτη των αστεριών',
  atlasText: {
    title: 'Ο χάρτης των αστεριών',
    intro:
      'Πήγαινε πιο μακριά για να δεις δέκα ίδιες ομάδες. Πλησίασε για να δεις μόνο μία.',
    count: 'Αστέρια που βλέπεις',
    one: 'Ένα αστέρι γεμίζει τον φακό.',
    ten: 'Κάθε φωτεινό σημείο είναι ένα αστέρι.',
    hundred: 'Δέκα ομάδες με δέκα αστέρια η καθεμία.',
    thousand: 'Δέκα ομάδες με εκατό αστέρια η καθεμία.',
    unitKey: (size) => `Ένα σύμβολο δείχνει ${size} αστέρια.`,
    mapGroups: (count, size) => `${count} ομάδες με ${size} αστέρια η καθεμία.`,
    power: (exponent) => `Δέκα υψωμένο στη δύναμη ${exponent}`,
    out: 'Πιο μακριά ×10',
    in: 'Πιο κοντά ÷10',
    widest: 'Εδώ βλέπεις ολόκληρο τον χάρτη σου.',
  },
};

const german: typeof english = {
  sceneMotion: 'Bewegung im Bild',
  systemMotionOff: 'Bewegung aus (Geräteeinstellung)',
  title: 'Galaxie der Unendlichkeit',
  exit: 'Die Galaxie verlassen',
  travel: 'Fliege nach',
  destinations: {
    dock: 'Sternenhafen',
    moon: 'Funkenmond',
    observatory: 'Sternwarte',
  },
  stageHints: {
    findSpark:
      'Im Sternenhafen warten neun Funken. Fliege zum Funkenmond und finde noch einen.',
    buildLantern: 'Bring deinen Funken zum Sternenhafen und bau eine Laterne.',
    lightObservatory:
      'Bring deine Laterne zur Sternwarte. Dort warten schon neun Laternen.',
    complete:
      'Zehn Laternen mit je zehn Funken. Alle 100 Funken leuchten und ein Komet strahlt über dem Sternenhafen!',
  },
  interactions: {
    collect: 'Den Funken mitnehmen',
    build: 'Die Laterne bauen',
    light: 'Die Sternwarte erleuchten',
    look: 'Umschauen',
  },
  observations: {
    dock: 'Hier bauen wir Laternen. In jede Laterne passen zehn Funken.',
    moon: 'Schau zwischen die Mondsteine. Hier wachsen die Funken.',
    observatory: 'Das große Teleskop blickt tief in die Galaxie.',
  },
  inventoryLabel: 'An Bord',
  inventory: {
    empty: 'Leerer Frachtraum',
    spark: 'Ein Funke',
    lantern: 'Eine Laterne',
  },
  harbourLights: (count) =>
    `${count} ${count === 1 ? 'Funke' : 'Funken'} im Sternenhafen`,
  observatoryLanterns: (count) =>
    `${count} ${count === 1 ? 'Laterne' : 'Laternen'} in der Sternwarte`,
  keyboard:
    'Fliege mit den Pfeiltasten. Drücke die Eingabe- oder Leertaste zum Erkunden.',
  lit: 'Die Sternwarte leuchtet!',
  inspectLantern: 'In der Laterne',
  insideLantern: (count) =>
    `${count} Funken in einer Laterne. Zähle fünf in jeder Reihe.`,
  atlas: 'Sternenatlas öffnen',
  atlasClose: 'Sternenatlas schließen',
  atlasText: {
    title: 'Dein Sternenatlas',
    intro:
      'Zoome heraus und sieh zehn gleiche Gruppen. Zoome hinein, um nur eine anzusehen.',
    count: 'Sterne im Blick',
    one: 'Ein Stern füllt das Blickfeld.',
    ten: 'Jeder Punkt ist ein Stern.',
    hundred: 'Zehn Gruppen mit je zehn Sternen.',
    thousand: 'Zehn Gruppen mit je hundert Sternen.',
    unitKey: (size) => `Ein Zeichen steht für ${size} Sterne.`,
    mapGroups: (count, size) => `${count} Gruppen mit je ${size} Sternen.`,
    power: (exponent) => `Zehn hoch ${exponent}`,
    out: 'Herauszoomen ×10',
    in: 'Hineinzoomen ÷10',
    widest: 'Jetzt siehst du den ganzen Sternenatlas.',
  },
};

const packs = { 'en-GB': english, 'el-GR': greek, 'de-DE': german };
export function galaxyCopy(locale: PrototypeLocale) {
  return packs[locale];
}
