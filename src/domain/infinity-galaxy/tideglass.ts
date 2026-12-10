import { dataRecord, hasKeys } from '../core/data';
import { difficulties, type Difficulty } from './expedition';

const stages = ['channel', 'lens', 'signal', 'home'] as const;
export type TideglassPulse = 'short' | 'long';
export interface TideglassState {
  readonly difficulty: Difficulty;
  readonly chart: 0 | 1 | 2;
  readonly stage: (typeof stages)[number];
  readonly position: number;
  readonly weights: number;
  readonly sent: number;
}

export type TideglassAction =
  | { readonly type: 'sail'; readonly distance: number }
  | {
      readonly type: 'reset-channel' | 'add-weight' | 'remove-weight' | 'focus';
    }
  | { readonly type: 'pulse'; readonly pulse: TideglassPulse };

function chartPlan(
  distance: number,
  steps: [number, number],
  unit: number,
  target: number,
  signal: TideglassPulse[],
) {
  return Object.freeze({
    distance,
    steps: Object.freeze(steps),
    unit,
    target,
    maxWeights: target / unit + 2,
    signal: Object.freeze(signal),
  });
}

// The IG3-T checkpoint identifies these particular routes, masses and call signs.
const S = 'short';
const L = 'long';
const plans = {
  explorer: [
    chartPlan(5, [1, 2], 1, 3, [S, L, S]),
    chartPlan(7, [1, 3], 2, 6, [L, S, L]),
    chartPlan(7, [2, 3], 2, 8, [S, S, L]),
  ],
  navigator: [
    chartPlan(11, [2, 3], 2, 8, [S, L, S, L]),
    chartPlan(13, [2, 5], 3, 12, [S, S, L, L]),
    chartPlan(17, [3, 4], 4, 20, [L, S, L, S]),
  ],
  captain: [
    chartPlan(19, [3, 5], 4, 20, [S, L, L, S, L]),
    chartPlan(26, [4, 7], 5, 25, [L, S, S, L, S]),
    chartPlan(31, [5, 8], 6, 36, [S, S, L, S, S]),
  ],
} as const;

function isChart(value: unknown): value is TideglassState['chart'] {
  return Object.is(value, 0) || value === 1 || value === 2;
}

export function tideglassPlan(difficulty: Difficulty, chart: number) {
  if (!difficulties.includes(difficulty) || !isChart(chart))
    throw new RangeError('invalid_tideglass_chart');
  return plans[difficulty][chart];
}

export function beginTideglass(
  difficulty: Difficulty,
  chart: number,
): TideglassState {
  if (!difficulties.includes(difficulty) || !isChart(chart))
    throw new RangeError('invalid_tideglass_chart');
  return {
    difficulty,
    chart,
    stage: 'channel',
    position: 0,
    weights: 0,
    sent: 0,
  };
}

export function actInTideglass(
  state: TideglassState,
  action: TideglassAction,
): TideglassState {
  const plan = tideglassPlan(state.difficulty, state.chart);
  switch (state.stage) {
    case 'channel': {
      if (action.type === 'reset-channel' && state.position !== 0)
        return { ...state, position: 0 };
      if (action.type !== 'sail' || !plan.steps.includes(action.distance))
        return state;
      const position = state.position + action.distance;
      if (position > plan.distance) return state;
      return {
        ...state,
        position,
        stage: position === plan.distance ? 'lens' : 'channel',
      };
    }
    case 'lens':
      if (action.type === 'add-weight' && state.weights < plan.maxWeights)
        return { ...state, weights: state.weights + 1 };
      if (action.type === 'remove-weight' && state.weights > 0)
        return { ...state, weights: state.weights - 1 };
      if (action.type === 'focus' && state.weights * plan.unit === plan.target)
        return { ...state, stage: 'signal' };
      return state;
    case 'signal': {
      if (action.type !== 'pulse') return state;
      if (action.pulse !== plan.signal[state.sent])
        return state.sent === 0 ? state : { ...state, sent: 0 };
      const sent = state.sent + 1;
      return {
        ...state,
        sent,
        stage: sent === plan.signal.length ? 'home' : 'signal',
      };
    }
    case 'home':
      return state;
  }
}

function bounded(value: unknown, maximum: number): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    !Object.is(value, -0) &&
    value >= 0 &&
    value <= maximum
  );
}

function reachable(value: unknown): value is TideglassState {
  const keys = ['difficulty', 'chart', 'stage', 'position', 'weights', 'sent'];
  const row = dataRecord(value, keys.length);
  if (!row || !hasKeys(row, keys)) return false;
  const { chart, stage, position, weights, sent } = row;
  const difficulty = difficulties.find((level) => level === row.difficulty);
  if (!difficulty || !isChart(chart)) return false;
  const plan = tideglassPlan(difficulty, chart);
  if (
    !bounded(position, plan.distance) ||
    !bounded(weights, plan.maxWeights) ||
    !bounded(sent, plan.signal.length)
  )
    return false;
  if (stage === 'channel') {
    if (position === plan.distance || weights !== 0 || sent !== 0) return false;
    // Both strides are positive. A sum of strides that ends here cannot have
    // overshot the landing on its way.
    const [short, long] = plan.steps;
    for (let rest = position; rest >= 0; rest -= long)
      if (rest % short === 0) return true;
    return false;
  }
  if (position !== plan.distance) return false;
  if (stage === 'lens') return sent === 0;
  if (weights * plan.unit !== plan.target) return false;
  return (
    (stage === 'signal' && sent < plan.signal.length) ||
    (stage === 'home' && sent === plan.signal.length)
  );
}

export function encodeTideglass(state: TideglassState): string {
  if (!reachable(state)) throw new RangeError('invalid_checkpoint');
  const fields = [
    difficulties.indexOf(state.difficulty),
    state.chart,
    stages.indexOf(state.stage),
    state.position,
    state.weights,
    state.sent,
  ];
  return 'IG3-T-' + fields.map((n) => n.toString(36).toUpperCase()).join('-');
}

export function decodeTideglass(code: unknown): TideglassState | null {
  if (
    typeof code !== 'string' ||
    code.length !== 17 ||
    !/^IG3-T-[0-2]-[0-2]-[0-3]-[0-9A-Z]-[0-9A-Z]-[0-9A-Z]$/.test(code)
  )
    return null;
  const [tier, chart, stage, position, weights, sent] = code
    .slice(6)
    .split('-')
    .map((field) => Number.parseInt(field, 36));
  const state = {
    difficulty: difficulties[tier ?? -1],
    chart,
    stage: stages[stage ?? -1],
    position,
    weights,
    sent,
  };
  return reachable(state) ? state : null;
}
