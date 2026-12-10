import type { PrototypeLocale } from './locales';

const en = {
  title: 'Search the island waters',
  clue: (row: number, column: number) =>
    `Mara’s sister marked row ${row}, column ${column}. What’s hiding there?`,
  bearings: 'Count rows from the top ↓ and columns from the left →.',
  search: (row: number, column: number) =>
    `Search row ${row}, column ${column}`,
  retry: (row: number, column: number) =>
    `Just waves at row ${row}, column ${column}. Follow the numbers and try another square.`,
  finds: [
    'A little lantern! Mara’s sister hung it on a pole to guide boats through the shallows.',
    'A bottle with a note! “Follow the gulls,” it says, in her sister’s handwriting.',
    'A brass compass! Its needle still points north after all those tides.',
  ],
  again: 'Unfold another chart',
};

const el: typeof en = {
  title: 'Ψάξε γύρω από το νησί',
  clue: (row, column) =>
    `Η αδερφή της Μάρας σημάδεψε τη σειρά ${row}, στήλη ${column}. Τι κρύβεται εκεί;`,
  bearings: 'Μέτρα τις σειρές από πάνω ↓ και τις στήλες από αριστερά →.',
  search: (row, column) => `Ψάξε στη σειρά ${row}, στήλη ${column}`,
  retry: (row, column) =>
    `Μόνο κύματα στη σειρά ${row}, στήλη ${column}. Ακολούθησε τους αριθμούς και δοκίμασε άλλο τετραγωνάκι.`,
  finds: [
    'Ένα φαναράκι! Η αδερφή της Μάρας το κρέμασε σε έναν πάσσαλο για να οδηγεί τις βάρκες στα ρηχά.',
    'Ένα μπουκάλι με σημείωμα! «Ακολούθησε τους γλάρους», γράφει η αδερφή της.',
    'Μια μπρούτζινη πυξίδα! Πέρασαν τόσες παλίρροιες κι η βελόνα της δείχνει ακόμα τον βορρά.',
  ],
  again: 'Ξεδίπλωσε άλλον χάρτη',
};

const de: typeof en = {
  title: 'Suche rund um die Insel',
  clue: (row, column) =>
    `Maras Schwester hat ein Feld markiert: Zeile ${row}, Spalte ${column}. Was liegt dort?`,
  bearings: 'Zähle die Zeilen von oben ↓ und die Spalten von links →.',
  search: (row, column) => `In Zeile ${row}, Spalte ${column} suchen`,
  retry: (row, column) =>
    `Nur Wellen in Zeile ${row}, Spalte ${column}. Folge den Zahlen und such in einem anderen Feld.`,
  finds: [
    'Eine kleine Laterne! Maras Schwester hat sie an eine Stange gehängt. So finden die Boote ihren Weg durchs flache Wasser.',
    'Eine Flaschenpost! „Folge den Möwen“, steht da. Mara erkennt die Schrift ihrer Schwester.',
    'Ein Kompass aus Messing! Nach all den Gezeiten zeigt seine Nadel immer noch nach Norden.',
  ],
  again: 'Eine weitere Karte auffalten',
};

export function treasureChartCopy(locale: PrototypeLocale) {
  return { 'en-GB': en, 'el-GR': el, 'de-DE': de }[locale];
}
