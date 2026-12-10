import { describe, expect, it } from 'vitest';
import {
  beginVoyage,
  continueVoyage,
  isReachableVoyage,
  moveVoyage,
  nextChart,
  sectorComplete,
  voyageBoard,
  voyageCollectedCount,
  voyageNeighbour,
  type Direction,
  type Sector,
  type VoyageBoard,
  type VoyageState,
} from '../../src/domain/infinity-galaxy/voyage';

// Published checkpoint v1 cell positions and pickup order are stable identifiers.
const drawings = [
  [
    'S..*../.##.#./.*.#.E/...*..',
    '..*..E/.#.##./S..#*./......',
    'E..#*./.#..../.*.##./....S.',
  ],
  [
    '..*..S/.#.#../*..#.*/..E...',
    'E..#../..*..#/.#..../S...*.',
    '*....E/.#.#../...*#./S.....',
  ],
  [
    'S.*..#/.#..*./...#../*...E.',
    '..S.#./.*.#../.#..*./...E..',
    '..*.S./.#.#../*..#../..E...',
  ],
] as const;
const sectors = [0, 1, 2] as const;
const directions = ['up', 'down', 'left', 'right'] as const;

interface Pilot {
  readonly position: number;
  readonly cargo: ReadonlySet<number>;
}

// Independent oracle: move by row/column and track cargo as a set of cells.
// It knows nothing of the game's numeric movement offsets or bit operations.
function step(layout: VoyageBoard, pilot: Pilot, direction: Direction): Pilot {
  if (
    pilot.position === layout.exit &&
    pilot.cargo.size === layout.items.length
  )
    return pilot;
  const row =
    Math.floor(pilot.position / layout.width) +
    Number(direction === 'down') -
    Number(direction === 'up');
  const column =
    (pilot.position % layout.width) +
    Number(direction === 'right') -
    Number(direction === 'left');
  if (row < 0 || column < 0 || row >= layout.height || column >= layout.width)
    return pilot;
  const position = row * layout.width + column;
  if (layout.rocks.includes(position)) return pilot;
  const cargo = new Set(pilot.cargo);
  if (layout.items.includes(position)) cargo.add(position);
  return { position, cargo };
}

function cargoMask(layout: VoyageBoard, pilot: Pilot) {
  return layout.items.reduce(
    (sum, cell, i) => sum + (pilot.cargo.has(cell) ? 2 ** i : 0),
    0,
  );
}

function pilotKey(layout: VoyageBoard, pilot: Pilot) {
  return `${pilot.position}:${cargoMask(layout, pilot)}`;
}

function walk(sector: Sector, chart: number) {
  const layout = voyageBoard({ sector, chart });
  const first: Pilot = { position: layout.start, cargo: new Set() };
  const queue = [{ pilot: first, route: [] as Direction[] }];
  const visited = new Set([pilotKey(layout, first)]);
  for (const { pilot, route } of queue) {
    for (const direction of directions) {
      const next = step(layout, pilot, direction);
      const key = pilotKey(layout, next);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ pilot: next, route: [...route, direction] });
      }
    }
  }
  return { visited, queue };
}

describe('the comet rescue voyage', () => {
  it('distinguishes an off-board direction from a neighbouring asteroid for the pilot controls', () => {
    const start = beginVoyage();
    expect(voyageNeighbour(start, 'left')).toBeNull();
    expect(voyageNeighbour(start, 'up')).toBeNull();
    const east = moveVoyage(start, 'right');
    expect(voyageNeighbour(east, 'left')).toBe(0);
    expect(voyageNeighbour(east, 'down')).toBe(7);
    expect(moveVoyage(east, 'down')).toBe(east);
  });

  for (const [chart, charts] of drawings.entries()) {
    it(`keeps chart ${chart + 1}'s authored cells, choices and complete route playable`, () => {
      let state = beginVoyage(chart);
      for (const sector of sectors) {
        const layout = voyageBoard(state);
        expect([layout.width, layout.height]).toEqual([6, 4]);
        const rows = charts[sector].split('/');
        const cells = rows.join('').split('');
        expect(layout.start).toBe(cells.indexOf('S'));
        expect(layout.exit).toBe(cells.indexOf('E'));
        expect(layout.rocks).toEqual(
          cells.flatMap((cell, index) => (cell === '#' ? [index] : [])),
        );
        expect(layout.items).toEqual(
          cells.flatMap((cell, index) => (cell === '*' ? [index] : [])),
        );
        expect(layout.items).toHaveLength(sector === 0 ? 3 : 2);
        expect(state).toEqual({
          chart,
          sector,
          position: layout.start,
          collected: 0,
        });
        expect(continueVoyage(state)).toBe(state);
        expect(nextChart(state)).toBe(state);
        const { queue } = walk(sector, chart);
        // The player can choose which signal to collect first.
        const firstPickups = new Set(
          queue
            .filter(({ pilot }) => pilot.cargo.size === 1)
            .map(({ pilot }) => [...pilot.cargo][0]),
        );
        expect(firstPickups.size).toBeGreaterThan(1);
        const solution = queue.find(
          ({ pilot }) =>
            pilot.position === layout.exit &&
            pilot.cargo.size === layout.items.length,
        );
        if (!solution) throw new Error('Unsolvable chart');
        const start = state;
        state = solution.route.reduce(moveVoyage, start);
        expect(solution.route.reduce(moveVoyage, start)).toEqual(state);
        expect(sectorComplete(state)).toBe(true);
        expect(isReachableVoyage(state)).toBe(true);
        expect(moveVoyage(state, 'left')).toBe(state);
        const next = continueVoyage(state);
        if (sector === 2) expect(next).toBe(state);
        state = next;
      }
      expect(nextChart(state)).toEqual(beginVoyage((chart + 1) % 3));
    });

    it(`agrees with the coordinate and cargo-set oracle for every pose on chart ${chart + 1}`, () => {
      for (const sector of sectors) {
        const layout = voyageBoard({ chart, sector });
        const { visited, queue } = walk(sector, chart);
        for (
          let position = 0;
          position < layout.width * layout.height;
          position++
        ) {
          for (
            let collected = 0;
            collected < 2 ** layout.items.length;
            collected++
          ) {
            expect(
              isReachableVoyage({ chart, sector, position, collected }),
            ).toBe(visited.has(`${position}:${collected}`));
          }
        }
        for (const { pilot } of queue) {
          const state: VoyageState = Object.freeze({
            chart,
            sector,
            position: pilot.position,
            collected: cargoMask(layout, pilot),
          });
          expect(voyageCollectedCount(state)).toBe(pilot.cargo.size);
          expect(sectorComplete(state)).toBe(
            pilot.position === layout.exit &&
              pilot.cargo.size === layout.items.length,
          );
          for (const direction of directions) {
            const expected = step(layout, pilot, direction);
            const actual = moveVoyage(state, direction);
            expect(actual).toEqual({
              chart,
              sector,
              position: expected.position,
              collected: cargoMask(layout, expected),
            });
            if (expected === pilot) expect(actual).toBe(state);
          }
        }
      }
    });
  }

  it('rejects malformed or unreachable checkpoints without invoking input properties', () => {
    const start = beginVoyage();
    const bad = [
      null,
      [],
      {},
      { ...start, name: '' },
      { ...start, chart: 3 },
      { ...start, sector: -1 },
      { ...start, position: 24 },
      { ...start, position: 0.5 },
      { ...start, collected: '0' },
      { ...start, collected: 8 },
      { ...start, position: 3 },
      { ...start, position: 7 },
      { ...start, collected: Infinity },
      {
        ...start,
        get position() {
          throw new Error('should not run');
        },
      },
    ];
    expect(bad.map(isReachableVoyage)).toEqual(bad.map(() => false));
  });
});
