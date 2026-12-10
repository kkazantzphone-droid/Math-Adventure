import { describe, expect, it } from 'vitest';
import { type Difficulty } from '../../src/domain/infinity-galaxy/expedition';
import {
  actInTideglass as act,
  beginTideglass,
  decodeTideglass,
  encodeTideglass,
  tideglassPlan,
  type TideglassAction,
  type TideglassState,
} from '../../src/domain/infinity-galaxy/tideglass';

// Worked routes, mass of one weight, required mass, count and call sign.
// Pin the actual masses as well as their ratio: doubling both would make the
// same saved positions represent a different puzzle.
const routes = [
  ['explorer', 0, [1, 2, 2], 1, 3, 3, 'SLS'],
  ['explorer', 1, [1, 3, 3], 2, 6, 3, 'LSL'],
  ['explorer', 2, [2, 2, 3], 2, 8, 4, 'SSL'],
  ['navigator', 0, [2, 3, 3, 3], 2, 8, 4, 'SLSL'],
  ['navigator', 1, [2, 2, 2, 2, 5], 3, 12, 4, 'SSLL'],
  ['navigator', 2, [3, 3, 3, 4, 4], 4, 20, 5, 'LSLS'],
  ['captain', 0, [3, 3, 3, 5, 5], 4, 20, 5, 'SLLSL'],
  ['captain', 1, [4, 4, 4, 7, 7], 5, 25, 5, 'LSSLS'],
  ['captain', 2, [5, 5, 5, 8, 8], 6, 36, 6, 'SSLSS'],
] as const;

const stages = ['channel', 'lens', 'signal', 'home'] as const;
const fixtureTiers = ['explorer', 'navigator', 'captain'] as const;
function fixtureCode(
  tier: Difficulty,
  chart: number,
  stage: number,
  position: number,
  weights: number,
  sent: number,
) {
  const fields = [
    fixtureTiers.indexOf(tier),
    chart,
    stage,
    position,
    weights,
    sent,
  ];
  return 'IG3-T-' + fields.map((n) => n.toString(36).toUpperCase()).join('-');
}

function step(state: TideglassState, action: TideglassAction) {
  const next = act(Object.freeze(state), action);
  expect(decodeTideglass(encodeTideglass(next))).toEqual(next);
  return next;
}

describe('the Tideglass Lighthouse', () => {
  for (const [
    tier,
    chart,
    moves,
    unit,
    requiredMass,
    balance,
    signal,
  ] of routes) {
    it(`sails, balances and guides the fleet home on ${tier} chart ${chart + 1}`, () => {
      const plan = tideglassPlan(tier, chart);
      let state = beginTideglass(tier, chart);
      const distance = moves.reduce((sum: number, n: number) => sum + n, 0);
      expect(plan.distance).toBe(distance);
      expect(new Set(plan.steps)).toEqual(new Set(moves));
      expect(plan.unit).toBe(unit);
      expect(plan.target).toBe(requiredMass);
      expect(step(state, { type: 'focus' })).toBe(state);
      expect(
        step(step(state, { type: 'sail', distance: moves[0] }), {
          type: 'reset-channel',
        }),
      ).toEqual(state);
      let position = 0;
      for (const stride of moves) {
        state = step(state, { type: 'sail', distance: stride });
        position += stride;
        expect(state.position).toBe(position);
        expect(state.stage).toBe(position === distance ? 'lens' : 'channel');
      }
      expect(step(state, { type: 'reset-channel' })).toBe(state);
      expect(step(state, { type: 'remove-weight' })).toBe(state);
      for (let count = 0; count <= balance + 2; count++) {
        expect(state.weights).toBe(count);
        if (count !== balance)
          expect(step(state, { type: 'focus' })).toBe(state);
        const next = step(state, { type: 'add-weight' });
        if (count === balance + 2) expect(next).toBe(state);
        state = next;
      }
      state = step(step(state, { type: 'remove-weight' }), {
        type: 'remove-weight',
      });
      expect(state.weights * plan.unit).toBe(plan.target);
      state = step(state, { type: 'focus' });
      expect(state.stage).toBe('signal');
      for (const [i, symbol] of [...signal].entries()) {
        const incorrect = step(state, {
          type: 'pulse',
          pulse: symbol === 'S' ? 'long' : 'short',
        });
        expect(incorrect).toEqual({ ...state, sent: 0 });
        state = step(state, {
          type: 'pulse',
          pulse: symbol === 'S' ? 'short' : 'long',
        });
        expect(state.sent).toBe(i + 1);
        expect(state.stage).toBe(i === signal.length - 1 ? 'home' : 'signal');
      }
      expect(step(state, { type: 'reset-channel' })).toBe(state);
      expect(step(state, { type: 'pulse', pulse: 'short' })).toBe(state);
      expect(step(state, { type: 'remove-weight' })).toBe(state);
    });

    it(`admits exactly reachable checkpoint combinations on ${tier} chart ${chart + 1}`, () => {
      const distance = moves.reduce((sum: number, n: number) => sum + n, 0);
      const positions = new Set([0]);
      for (const position of positions) {
        for (const stride of new Set(moves)) {
          if (position + stride < distance) positions.add(position + stride);
        }
      }
      const wrong: string[] = [];
      for (const [area, stage] of stages.entries()) {
        for (let position = 0; position <= distance + 1; position++) {
          for (let weight = 0; weight <= balance + 3; weight++) {
            for (let sent = 0; sent <= signal.length + 1; sent++) {
              const expected =
                area === 0
                  ? positions.has(position) && weight === 0 && sent === 0
                  : position === distance &&
                    (area === 1
                      ? weight <= balance + 2 && sent === 0
                      : weight === balance &&
                        (area === 2
                          ? sent < signal.length
                          : sent === signal.length));
              const code = fixtureCode(
                tier,
                chart,
                area,
                position,
                weight,
                sent,
              );
              const decoded = decodeTideglass(code);
              if (expected !== Boolean(decoded)) wrong.push(code);
              if (decoded) {
                expect(decoded).toEqual({
                  difficulty: tier,
                  chart,
                  stage,
                  position,
                  weights: weight,
                  sent,
                });
                expect(encodeTideglass(decoded)).toBe(code);
              }
            }
          }
        }
      }
      expect(wrong).toEqual([]);
    });
  }

  it('lets a boat return to harbour from a dead end and ignores invalid strides', () => {
    const start = beginTideglass('explorer', 2);
    let boat = start;
    for (let n = 0; n < 3; n++)
      boat = step(boat, { type: 'sail', distance: 2 });
    expect(boat.position).toBe(6);
    for (const distance of [2, 3, 1, -1, 0, 0.5, NaN, Infinity])
      expect(step(boat, { type: 'sail', distance })).toBe(boat);
    expect(step(boat, { type: 'reset-channel' })).toEqual(start);
  });

  it('rejects malformed, oversized, noncanonical and cross-version inputs', () => {
    const start = beginTideglass('explorer', 0);
    const valid = 'IG3-T-0-0-0-0-0-0';
    expect(encodeTideglass(start)).toBe(valid);
    for (const input of [
      null,
      123,
      [],
      {},
      '',
      'IG1-H-0-D',
      'IG2-E-0-0-0-0-0-6-1-1-A',
      valid + '\n',
      ' ' + valid,
      valid.toLowerCase(),
      valid.replace('-0-', '-00-'),
      valid.replace('-0-', '-3-'),
      'IG3-T-0-3-0-0-0-0',
      'IG3-T-0-0-4-0-0-0',
      'IG3-T-0-0-0-+-0-0',
      'IG3-T-0-0-0-Z-0-0',
      'IG3-T-0-0-0-０-0-0',
      valid.repeat(100),
    ])
      expect(decodeTideglass(input)).toBeNull();
    const dangerous = {
      ...start,
      get position(): number {
        throw new Error('getter invoked');
      },
    };
    for (const corrupt of [
      { ...start, chart: -0 },
      { ...start, position: -0 },
      { ...start, weights: 0.5 },
      { ...start, extra: true },
      { ...start, stage: 'home' },
      dangerous,
    ])
      expect(() => encodeTideglass(corrupt as TideglassState)).toThrow(
        'invalid_checkpoint',
      );
    for (const chart of [-0, 3, -1, 0.5, NaN])
      expect(() => beginTideglass('captain', chart)).toThrow(
        'invalid_tideglass_chart',
      );
  });
});
