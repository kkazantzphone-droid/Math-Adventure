import { dataRecord, hasKeys } from '../core/data';

export type Direction = 'up' | 'down' | 'left' | 'right';
export type Sector = 0 | 1 | 2;

export interface VoyageState {
  readonly chart: number;
  readonly sector: Sector;
  readonly position: number;
  /** One bit per pickup, in the board's row-major item order. */
  readonly collected: number;
}

export interface VoyageBoard {
  readonly width: number;
  readonly height: number;
  readonly start: number;
  readonly exit: number;
  readonly rocks: readonly number[];
  readonly items: readonly number[];
}

function board(...rows: [string, string, string, string]): VoyageBoard {
  const cells = rows.join('');
  const rocks: number[] = [];
  const items: number[] = [];
  for (let position = 0; position < cells.length; position++) {
    if (cells[position] === '#') rocks.push(position);
    if (cells[position] === '*') items.push(position);
  }
  return Object.freeze({
    width: rows[0].length,
    height: rows.length,
    start: cells.indexOf('S'),
    exit: cells.indexOf('E'),
    items: Object.freeze(items),
    rocks: Object.freeze(rocks),
  });
}

// Each v1 chart leads through the beacon field, ferry repair and home channel.
// Checkpoints refer to these layouts and to the row-major order of their items.
const charts = [
  [
    board('S..*..', '.##.#.', '.*.#.E', '...*..'),
    board('..*..E', '.#.##.', 'S..#*.', '......'),
    board('E..#*.', '.#....', '.*.##.', '....S.'),
  ],
  [
    board('..*..S', '.#.#..', '*..#.*', '..E...'),
    board('E..#..', '..*..#', '.#....', 'S...*.'),
    board('*....E', '.#.#..', '...*#.', 'S.....'),
  ],
  [
    board('S.*..#', '.#..*.', '...#..', '*...E.'),
    board('..S.#.', '.*.#..', '.#..*.', '...E..'),
    board('..*.S.', '.#.#..', '*..#..', '..E...'),
  ],
] as const;

const sectors = [0, 1, 2] as const;
const directions = ['up', 'down', 'left', 'right'] as const;

export function voyageBoard(state: Pick<VoyageState, 'chart' | 'sector'>) {
  const layout = charts[state.chart]?.[state.sector];
  if (!layout) throw new RangeError('Unknown voyage chart or sector');
  return layout;
}

function beginSector(chart: number, sector: Sector): VoyageState {
  return {
    chart,
    sector,
    position: voyageBoard({ chart, sector }).start,
    collected: 0,
  };
}

export function beginVoyage(chart = 0): VoyageState {
  return beginSector(chart, 0);
}

export function voyageCollectedCount(state: VoyageState): number {
  return voyageBoard(state).items.filter((_, index) =>
    Boolean(state.collected & (1 << index)),
  ).length;
}

export function sectorComplete(state: VoyageState): boolean {
  const layout = voyageBoard(state);
  return (
    state.position === layout.exit &&
    state.collected === (1 << layout.items.length) - 1
  );
}

export function voyageNeighbour(
  state: VoyageState,
  direction: Direction,
): number | null {
  const { width, height } = voyageBoard(state);
  const column = state.position % width;
  if (
    (direction === 'left' && column === 0) ||
    (direction === 'right' && column === width - 1)
  )
    return null;
  const offsets = { up: -width, down: width, left: -1, right: 1 };
  const position = state.position + offsets[direction];
  return position < 0 || position >= width * height ? null : position;
}

export function moveVoyage(
  state: VoyageState,
  direction: Direction,
): VoyageState {
  if (sectorComplete(state)) return state;
  const { rocks, items } = voyageBoard(state);
  const position = voyageNeighbour(state, direction);
  if (position === null || rocks.includes(position)) return state;
  const pickup = items.indexOf(position);
  const collected =
    pickup === -1 ? state.collected : state.collected | (1 << pickup);
  return { ...state, position, collected };
}

export function continueVoyage(state: VoyageState): VoyageState {
  if (!sectorComplete(state) || state.sector === 2) return state;
  return beginSector(state.chart, state.sector === 0 ? 1 : 2);
}

export function nextChart(state: VoyageState): VoyageState {
  if (state.sector !== 2 || !sectorComplete(state)) return state;
  return beginVoyage((state.chart + 1) % charts.length);
}

function poseKey(position: number, collected: number): string {
  return `${position}/${collected}`;
}

// Even plausible coordinates and cargo can be impossible together (for
// example, standing on an uncollected beacon). Enumerate these tiny finite
// charts once, using exactly the same rules as ordinary play.
function reachablePoses(chart: number, sector: Sector): ReadonlySet<string> {
  const start = beginSector(chart, sector);
  const queue = [start];
  const visited = new Set([poseKey(start.position, start.collected)]);
  for (const previous of queue) {
    for (const direction of directions) {
      const next = moveVoyage(previous, direction);
      const key = poseKey(next.position, next.collected);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push(next);
      }
    }
  }
  return visited;
}
const reachable = charts.map((_, chart) =>
  sectors.map((sector) => reachablePoses(chart, sector)),
);

export function isReachableVoyage(value: unknown): value is VoyageState {
  const record = dataRecord(value, 4);
  if (!record || !hasKeys(record, ['chart', 'sector', 'position', 'collected']))
    return false;
  const { chart, sector, position, collected } = record;
  if (
    typeof chart !== 'number' ||
    typeof sector !== 'number' ||
    typeof position !== 'number' ||
    typeof collected !== 'number' ||
    ![chart, sector, position, collected].every(Number.isSafeInteger)
  )
    return false;
  return reachable[chart]?.[sector]?.has(poseKey(position, collected)) === true;
}
