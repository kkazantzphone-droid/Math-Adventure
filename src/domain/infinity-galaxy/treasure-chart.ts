import type { Difficulty } from './expedition';

// Each line marks three successive discoveries on one lighthouse chart.
// Locations are indexed across the top row first, starting at zero.
const maps = {
  explorer: {
    rows: 3,
    columns: 3,
    locations: [
      [1, 8, 3],
      [6, 2, 4],
      [5, 0, 7],
    ],
  },
  navigator: {
    rows: 3,
    columns: 4,
    locations: [
      [2, 7, 8],
      [11, 0, 6],
      [5, 3, 9],
    ],
  },
  captain: {
    rows: 4,
    columns: 4,
    locations: [
      [12, 2, 9],
      [7, 13, 0],
      [10, 4, 15],
    ],
  },
} as const;

function isIndex(value: number): value is 0 | 1 | 2 {
  return Object.is(value, 0) || value === 1 || value === 2;
}

export interface TreasureChart {
  readonly rows: number;
  readonly columns: number;
  readonly goal: { readonly row: number; readonly column: number };
}

/** Child-facing rows count down from one and columns count right from one. */
export function treasureChart(
  difficulty: Difficulty,
  chart: number,
  round: number,
): TreasureChart {
  if (!Object.hasOwn(maps, difficulty) || !isIndex(chart) || !isIndex(round))
    throw new RangeError('invalid_treasure_chart');
  const { rows, columns, locations } = maps[difficulty];
  const cell = locations[chart][round];
  return {
    rows,
    columns,
    goal: {
      row: 1 + Math.floor(cell / columns),
      column: 1 + (cell % columns),
    },
  };
}

export function isTreasureCell(
  chart: TreasureChart,
  row: number,
  column: number,
): boolean {
  return row === chart.goal.row && column === chart.goal.column;
}

export function nextTreasureRound(round: number): number {
  if (!isIndex(round)) throw new RangeError('invalid_treasure_round');
  return (round + 1) % 3;
}
