import { describe, expect, it } from 'vitest';
import {
  isTreasureCell,
  nextTreasureRound,
  treasureChart,
} from '../../src/domain/infinity-galaxy/treasure-chart';

// Independently drawn maps. Letters locate the first, second and third
// discoveries. Read them directly by row and column, without a cell index.
const maps = {
  explorer: [
    ['.A.', 'C..', '..B'],
    ['..B', '.C.', 'A..'],
    ['B..', '..A', '.C.'],
  ],
  navigator: [
    ['..A.', '...B', 'C...'],
    ['B...', '..C.', '...A'],
    ['...B', '.A..', '.C..'],
  ],
  captain: [
    ['..B.', '....', '.C..', 'A...'],
    ['C...', '...A', '....', '.B..'],
    ['....', 'B...', '..A.', '...C'],
  ],
} as const;

describe('Mara’s treasure charts', () => {
  for (const tier of ['explorer', 'navigator', 'captain'] as const) {
    for (const [chart, map] of maps[tier].entries()) {
      it(`pinpoints every discovery on ${tier} chart ${chart + 1} after any number of misses`, () => {
        let round = 0;
        for (const letter of 'ABC') {
          const plan = treasureChart(tier, chart, round);
          expect([plan.rows, plan.columns]).toEqual([
            map.length,
            map[0].length,
          ]);
          let matches = 0;
          for (const [y, line] of map.entries()) {
            for (const [x, cell] of [...line].entries()) {
              const found = isTreasureCell(plan, y + 1, x + 1);
              expect(found).toBe(cell === letter);
              if (!found) continue;
              matches++;
              expect(plan.goal).toEqual({ row: y + 1, column: x + 1 });
            }
          }
          expect(matches).toBe(1);
          expect(isTreasureCell(plan, plan.goal.row, plan.goal.column)).toBe(
            true,
          );
          expect(treasureChart(tier, chart, round)).toEqual(plan);
          round = nextTreasureRound(round);
        }
        expect(round).toBe(0);
      });
    }
  }

  it('rejects invalid charts, rounds and off-grid guesses', () => {
    const plan = treasureChart('navigator', 0, 0);
    for (const index of [-1, -0, 0.5, 3, NaN, Infinity]) {
      expect(() => treasureChart('navigator', index, 0)).toThrow(
        'invalid_treasure_chart',
      );
      expect(() => treasureChart('navigator', 0, index)).toThrow(
        'invalid_treasure_chart',
      );
      expect(() => nextTreasureRound(index)).toThrow('invalid_treasure_round');
    }
    for (const value of [-1, 0, 0.5, 5, NaN, Infinity]) {
      expect(isTreasureCell(plan, value, plan.goal.column)).toBe(false);
      expect(isTreasureCell(plan, plan.goal.row, value)).toBe(false);
    }
  });
});
