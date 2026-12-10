import { dataRecord, hasKeys } from '../core/data';
import type { Direction } from './voyage';

export const difficulties = ['explorer', 'navigator', 'captain'] as const;
export type Difficulty = (typeof difficulties)[number];
export const worlds = ['numeria', 'crystals', 'robots', 'geometry'] as const;
export type World = (typeof worlds)[number];
const places = ['hub', ...worlds, 'ending'] as const;
type Place = (typeof places)[number];

export interface ExpeditionState {
  readonly difficulty: Difficulty;
  readonly variant: number;
  readonly place: Place;
  readonly beacons: number;
  readonly leg: number;
  readonly left: number;
  readonly rows: number;
  readonly columns: number;
  /** One base-four digit per bridge tile, least significant digit first. */
  readonly rotation: number;
}

export type ExpeditionAction =
  | { readonly type: 'visit'; readonly world: World }
  | { readonly type: 'hub' | 'activate' | 'finale' | 'replay' }
  | { readonly type: 'buoy'; readonly value: number }
  | { readonly type: 'transfer'; readonly to: 'left' | 'right' }
  | {
      readonly type: 'resize';
      readonly axis: 'rows' | 'columns';
      readonly delta: -1 | 1;
    }
  | { readonly type: 'rotate'; readonly tile: number };

const bearing = ['up', 'right', 'down', 'left'] as const;
type Point = { readonly x: number; readonly y: number };
type BridgeTile = Point & { readonly ports: readonly Direction[] };

// Ordered source, movable quarter-turn tiles, destination. The variations
// reflect these routes on the grid; they never change a port using screen pixels.
const paths = [
  [
    [0, 1],
    [1, 1],
    [1, 0],
    [2, 0],
  ],
  [
    [0, 1],
    [1, 1],
    [1, 0],
    [2, 0],
    [3, 0],
    [3, 1],
  ],
  [
    [0, 2],
    [1, 2],
    [1, 1],
    [2, 1],
    [2, 0],
    [3, 0],
    [3, 1],
    [4, 1],
  ],
] as const;

function between(value: unknown, min: number, max: number): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    !Object.is(value, -0) &&
    value >= min &&
    value <= max
  );
}

function towards(from: Point, to: Point): Direction {
  if (from.x !== to.x) return from.x < to.x ? 'right' : 'left';
  return from.y < to.y ? 'down' : 'up';
}

function quarterTurns(direction: Direction, turns: number): Direction {
  return bearing[(bearing.indexOf(direction) + turns) % 4] ?? direction;
}

function bridge(tier: number, variant: number, rotation: number) {
  const drawing = paths[tier] ?? paths[0];
  const width = Math.max(...drawing.map(([x]) => x)) + 1;
  const height = Math.max(...drawing.map(([, y]) => y)) + 1;
  const route = drawing.map(([x, y]) => ({
    x: variant === 1 ? width - 1 - x : x,
    y: variant === 2 ? height - 1 - y : y,
  }));
  const first = route[0];
  const second = route[1];
  const last = route.at(-1);
  const penultimate = route.at(-2);
  if (!first || !second || !last || !penultimate)
    throw new RangeError('invalid_bridge');
  const start = { ...first, port: towards(first, second) };
  const finish = { ...last, port: towards(last, penultimate) };
  const pieces: BridgeTile[] = route.slice(1, -1).map((tile, index) => {
    const previous = route[index];
    const next = route[index + 2];
    if (!previous || !next) throw new RangeError('invalid_bridge');
    const turns = Math.floor(rotation / 4 ** index) % 4;
    return {
      ...tile,
      ports: [
        quarterTurns(towards(tile, previous), turns),
        quarterTurns(towards(tile, next), turns),
      ],
    };
  });
  const cells: BridgeTile[] = [
    { ...start, ports: [start.port] },
    ...pieces,
    { ...finish, ports: [finish.port] },
  ];
  const linked = new Set([0]);
  // Follow physical connections between adjacent cells, including any valid
  // alternative route. A path through only some tiles does not restore the bridge.
  for (const index of linked) {
    const cell = cells[index];
    if (!cell) continue;
    for (const [otherIndex, other] of cells.entries()) {
      if (Math.abs(other.x - cell.x) + Math.abs(other.y - cell.y) !== 1)
        continue;
      if (
        cell.ports.includes(towards(cell, other)) &&
        other.ports.includes(towards(other, cell))
      )
        linked.add(otherIndex);
    }
  }
  return {
    width,
    height,
    start,
    finish,
    tiles: pieces.map((tile, index) => ({
      ...tile,
      connected: linked.has(index + 1),
    })),
    ready: linked.size === cells.length,
  };
}

function blueprint(tier: number, variant: number) {
  const max = 3 + 2 * tier;
  const goalRows = 2 + tier + ((variant + tier) % (max - tier - 1));
  const goalColumns = 2 + tier + ((variant + tier + 1) % (max - tier - 1));
  return { goalRows, goalColumns, max };
}

function manifest(tier: number, variant: number) {
  const total = 6 + 4 * tier + 2 * variant;
  const extra = tier === 0 ? 0 : tier === 1 ? variant - 1 : variant + 1;
  const targetLeft = total / 2 + extra;
  return { total, targetLeft, targetRight: total - targetLeft };
}

function buoyLeg(tier: number, variant: number, leg: number) {
  const legs = 2 + tier;
  const index = Math.min(leg, legs - 1);
  const length = tier === 2 ? 7 : 5;
  const shortStep = tier === 2 ? 2 + (variant % 2) : tier + 1;
  const longStep = tier === 2 ? 7 - shortStep : shortStep;
  const descending = tier > 0 && (index + variant) % 2 === 1;
  const span = ((length - 1) / 2) * (shortStep + longStep);
  const first = 2 + variant * 3 + index * 2 + (descending ? span : 0);
  const route = Array.from({ length }, (_, i) => {
    const distance =
      Math.floor(i / 2) * (shortStep + longStep) + (i % 2) * shortStep;
    return first + (descending ? -distance : distance);
  });
  const gap = 1 + ((index + variant) % (length - 2));
  const correct = route[gap];
  if (correct === undefined) throw new RangeError('invalid_buoy');
  const sequence = route.map((value, i) => (i === gap ? null : value));
  const shift = (variant + index) % 3;
  // Keep the correct choice sometimes smallest, sometimes largest and sometimes
  // between its neighbours, including the first few counting-by-one routes.
  const candidates = [
    shift === 0 ? correct + 1 : correct - 1,
    correct,
    shift === 1 ? correct - 2 : correct + longStep + 1,
  ];
  return {
    sequence,
    choices: [...candidates.slice(shift), ...candidates.slice(0, shift)],
    correct,
    leg,
    legs,
  };
}

export function beginExpedition(
  difficulty: Difficulty,
  variant = 0,
): ExpeditionState {
  const tier = difficulties.indexOf(difficulty);
  if (tier === -1 || !between(variant, 0, 2))
    throw new RangeError('invalid_expedition');
  const { total } = manifest(tier, variant);
  const tileCount = 2 + 2 * tier;
  let rotation = 0;
  for (let i = 0; i < tileCount; i++)
    rotation += (1 + ((i + variant) % 3)) * 4 ** i;
  return {
    difficulty,
    variant,
    place: 'hub',
    beacons: 0,
    leg: 0,
    left: total,
    rows: 1,
    columns: 1,
    rotation,
  };
}

// A lighthouse checkpoint needs only its difficulty and chart to revisit the
// gate. These are solved controls for that chart, with every bridge tile aligned.
export function completedExpeditionGate(
  difficulty: Difficulty,
  variant: number,
): ExpeditionState {
  const start = beginExpedition(difficulty, variant);
  const tier = difficulties.indexOf(difficulty);
  const { goalRows, goalColumns } = blueprint(tier, variant);
  return {
    ...start,
    place: 'ending',
    beacons: 15,
    leg: buoyLeg(tier, variant, 0).legs,
    left: manifest(tier, variant).targetLeft,
    rows: goalRows,
    columns: goalColumns,
    rotation: 0,
  };
}

function bit(world: World) {
  return 1 << worlds.indexOf(world);
}
export function hasBeacon(state: ExpeditionState, world: World): boolean {
  return (state.beacons & bit(world)) !== 0;
}

export function expeditionView(state: ExpeditionState) {
  const tier = difficulties.indexOf(state.difficulty);
  const { variant, left, rows, columns } = state;
  const { total, targetLeft, targetRight } = manifest(tier, variant);
  const { goalRows, goalColumns, max } = blueprint(tier, variant);
  const { sequence, correct, choices, leg, legs } = buoyLeg(
    tier,
    variant,
    state.leg,
  );
  return {
    beaconCount: worlds.filter((world) => hasBeacon(state, world)).length,
    canLaunch: state.beacons === 15,
    numeria: {
      sequence: hasBeacon(state, 'numeria')
        ? sequence.map((number) => number ?? correct)
        : sequence,
      choices,
      leg,
      legs,
    },
    crystals: {
      total,
      left,
      right: total - left,
      targetLeft,
      targetRight,
      leftSurplus: targetLeft - targetRight,
      ready: left === targetLeft,
    },
    robots: {
      rows,
      columns,
      goalRows,
      goalColumns,
      stampTotal: goalRows * goalColumns,
      columnDifference: goalColumns - goalRows,
      max,
      ready: rows === goalRows && columns === goalColumns,
    },
    geometry: bridge(tier, variant, state.rotation),
  };
}

export function actInExpedition(
  state: ExpeditionState,
  action: ExpeditionAction,
): ExpeditionState {
  if (state.place === 'ending')
    return action.type === 'replay'
      ? beginExpedition(state.difficulty, (state.variant + 1) % 3)
      : state;
  if (state.place === 'hub') {
    if (action.type === 'visit') return { ...state, place: action.world };
    if (action.type === 'finale' && state.beacons === 15)
      return { ...state, place: 'ending' };
    return state;
  }
  if (action.type === 'hub') return { ...state, place: 'hub' };
  if (hasBeacon(state, state.place)) return state;
  const tier = difficulties.indexOf(state.difficulty);
  const { variant } = state;
  switch (state.place) {
    case 'numeria': {
      const { correct, legs } = buoyLeg(tier, variant, state.leg);
      if (action.type !== 'buoy' || action.value !== correct) return state;
      const leg = state.leg + 1;
      return {
        ...state,
        leg,
        beacons: leg === legs ? state.beacons | bit('numeria') : state.beacons,
      };
    }
    case 'crystals': {
      const { total, targetLeft } = manifest(tier, variant);
      if (action.type === 'transfer') {
        const left = state.left + (action.to === 'left' ? 1 : -1);
        return between(left, 0, total) ? { ...state, left } : state;
      }
      if (action.type !== 'activate' || state.left !== targetLeft) return state;
      break;
    }
    case 'robots': {
      const { max, goalRows, goalColumns } = blueprint(tier, variant);
      if (action.type === 'resize') {
        const next = state[action.axis] + action.delta;
        return between(next, 1, max)
          ? { ...state, [action.axis]: next }
          : state;
      }
      if (
        action.type !== 'activate' ||
        state.rows !== goalRows ||
        state.columns !== goalColumns
      )
        return state;
      break;
    }
    case 'geometry': {
      const tileCount = 2 + 2 * tier;
      if (action.type === 'rotate' && between(action.tile, 0, tileCount - 1)) {
        const unit = 4 ** action.tile;
        const turns = Math.floor(state.rotation / unit) % 4;
        let rotation = state.rotation + (turns === 3 ? -3 : 1) * unit;
        if (tier === 2 && action.tile < tileCount - 1) {
          const nextUnit = unit * 4;
          const nextTurns = Math.floor(rotation / nextUnit) % 4;
          rotation += (nextTurns === 0 ? 3 : -1) * nextUnit;
        }
        return { ...state, rotation };
      }
      if (
        action.type !== 'activate' ||
        !bridge(tier, variant, state.rotation).ready
      )
        return state;
      break;
    }
  }
  return { ...state, beacons: state.beacons | bit(state.place) };
}

export function isReachableExpedition(
  value: unknown,
): value is ExpeditionState {
  const keys = [
    'difficulty',
    'variant',
    'place',
    'beacons',
    'leg',
    'left',
    'rows',
    'columns',
    'rotation',
  ];
  const row = dataRecord(value, keys.length);
  if (!row || !hasKeys(row, keys)) return false;
  const difficulty = difficulties.find((d) => d === row.difficulty);
  const place = places.find((p) => p === row.place);
  const { variant, beacons, leg, left, rows, columns, rotation } = row;
  if (
    !difficulty ||
    !place ||
    !between(variant, 0, 2) ||
    !between(beacons, 0, 15)
  )
    return false;
  const tier = difficulties.indexOf(difficulty);
  const { total, targetLeft } = manifest(tier, variant);
  const { max, goalRows, goalColumns } = blueprint(tier, variant);
  if (
    !between(leg, 0, 2 + tier) ||
    !between(left, 0, total) ||
    !between(rows, 1, max) ||
    !between(columns, 1, max) ||
    !between(rotation, 0, 4 ** (2 + 2 * tier) - 1)
  )
    return false;
  // Every individual control position is reachable before its beacon is lit.
  // Lighting fixes that world's controls in a solved position.
  return (
    (place !== 'ending' || beacons === 15) &&
    Boolean(beacons & bit('numeria')) === (leg === 2 + tier) &&
    (!(beacons & bit('crystals')) || left === targetLeft) &&
    (!(beacons & bit('robots')) ||
      (rows === goalRows && columns === goalColumns)) &&
    (!(beacons & bit('geometry')) || bridge(tier, variant, rotation).ready)
  );
}

export function encodeExpedition(state: ExpeditionState): string {
  if (!isReachableExpedition(state)) throw new RangeError('invalid_checkpoint');
  return (
    'IG2-E-' +
    [
      difficulties.indexOf(state.difficulty),
      state.variant,
      places.indexOf(state.place),
      state.beacons,
      state.leg,
      state.left,
      state.rows,
      state.columns,
      state.rotation,
    ]
      .map((n) => n.toString(36).toUpperCase())
      .join('-')
  );
}

export function decodeExpedition(code: string): ExpeditionState | null {
  if (code.length > 32 || !code.startsWith('IG2-E-')) return null;
  const fields = code.slice(6).split('-');
  if (
    fields.length !== 9 ||
    fields.some((field) => !/^(?:0|[1-9A-Z][0-9A-Z]{0,2})$/.test(field))
  )
    return null;
  const [level, variant, area, beacons, leg, left, rows, columns, rotation] =
    fields.map((s) => Number.parseInt(s, 36));
  const state = {
    difficulty: difficulties[level ?? -1],
    variant,
    place: places[area ?? -1],
    beacons,
    leg,
    left,
    rows,
    columns,
    rotation,
  };
  return isReachableExpedition(state) && encodeExpedition(state) === code
    ? state
    : null;
}
