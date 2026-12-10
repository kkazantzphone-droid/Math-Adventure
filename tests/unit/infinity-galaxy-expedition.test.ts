import { describe, expect, it } from 'vitest';
import {
  actInExpedition as act,
  beginExpedition,
  decodeExpedition,
  difficulties,
  encodeExpedition,
  expeditionView as view,
  hasBeacon,
  isReachableExpedition,
  worlds,
  type ExpeditionAction,
  type ExpeditionState,
  type World,
} from '../../src/domain/infinity-galaxy/expedition';
import type { Direction } from '../../src/domain/infinity-galaxy/voyage';

function step(state: ExpeditionState, action: ExpeditionAction) {
  const next = act(Object.freeze(state), action);
  expect(isReachableExpedition(next)).toBe(true);
  expect(decodeExpedition(encodeExpedition(next))).toEqual(next);
  return next;
}

function solve(state: ExpeditionState, world: World) {
  state = step(state, { type: 'visit', world });
  switch (world) {
    case 'numeria':
      while (!hasBeacon(state, world)) {
        const { sequence, choices } = view(state).numeria;
        const a = sequence[0],
          b = sequence.at(-1);
        if (typeof a !== 'number' || typeof b !== 'number')
          throw new Error('Unmarked sequence ends');
        const gap = sequence.indexOf(null);
        const anchor = gap >= 2 ? gap - 2 : gap + 2;
        const shown = sequence[anchor];
        if (typeof shown !== 'number') throw new Error('Missing second buoy');
        const twoSteps = (2 * (b - a)) / (sequence.length - 1);
        const missing = shown + ((gap - anchor) / 2) * twoSteps;
        expect(choices.filter((number) => number === missing)).toHaveLength(1);
        expect(step(state, { type: 'buoy', value: missing - 1 })).toBe(state);
        state = step(state, { type: 'buoy', value: missing });
      }
      break;
    case 'crystals': {
      const { total, targetLeft, targetRight, leftSurplus } =
        view(state).crystals;
      expect(targetLeft + targetRight).toBe(total);
      const requestedLeft = (total + leftSurplus) / 2;
      expect(step(state, { type: 'activate' })).toBe(state);
      while (state.left !== requestedLeft) {
        state = step(state, {
          type: 'transfer',
          to: state.left > requestedLeft ? 'right' : 'left',
        });
        const { left, right } = view(state).crystals;
        expect(left + right).toBe(total);
      }
      state = step(state, { type: 'activate' });
      break;
    }
    case 'robots': {
      const { stampTotal, columnDifference, max } = view(state).robots;
      const candidates = Array.from({ length: max }, (_, i) => i + 1).filter(
        (rows) =>
          rows * (rows + columnDifference) === stampTotal &&
          rows + columnDifference >= 1 &&
          rows + columnDifference <= max,
      );
      expect(candidates).toHaveLength(1);
      const rowCount = candidates[0];
      if (rowCount === undefined) throw new Error('Impossible blueprint');
      const expected = { rows: rowCount, columns: rowCount + columnDifference };
      for (const axis of ['rows', 'columns'] as const) {
        while (state[axis] < expected[axis])
          state = step(state, { type: 'resize', axis, delta: 1 });
      }
      state = step(state, { type: 'activate' });
      break;
    }
    case 'geometry': {
      // Reconstruct the path from the cells' map coordinates. Compare unordered
      // pairs of compass ports rather than reading the game's connectivity flag.
      const { start, tiles, finish } = view(state).geometry;
      const path = [start, ...tiles, finish];
      for (const [index, cell] of tiles.entries()) {
        const before = path[index],
          after = path[index + 2];
        if (!before || !after) throw new Error('Missing endpoint');
        const needed = [before, after]
          .map((point): Direction => {
            expect(
              Math.abs(cell.x - point.x) + Math.abs(cell.y - point.y),
            ).toBe(1);
            if (point.y < cell.y) return 'up';
            if (point.y > cell.y) return 'down';
            return point.x < cell.x ? 'left' : 'right';
          })
          .sort()
          .join();
        for (let turn = 0; turn < 4; turn++) {
          const ports = view(state).geometry.tiles[index]?.ports ?? [];
          if ([...ports].sort().join() === needed) break;
          state = step(state, { type: 'rotate', tile: index });
        }
      }
      expect(view(state).geometry.tiles.every((tile) => tile.connected)).toBe(
        true,
      );
      state = step(state, { type: 'activate' });
      break;
    }
  }
  expect(hasBeacon(state, world)).toBe(true);
  expect(step(state, { type: 'activate' })).toBe(state);
  return step(state, { type: 'hub' });
}

describe('the four-world beacon expedition', () => {
  for (const [tier, difficulty] of difficulties.entries()) {
    for (const variant of [0, 1, 2]) {
      it(`restores the full expedition on ${difficulty}, chart ${variant + 1}, then opens a different chart`, () => {
        let state = beginExpedition(difficulty, variant);
        expect(view(state).numeria.legs).toBe(2 + tier);
        expect(view(state).geometry.tiles.length).toBe(2 + 2 * tier);
        expect(view(state).robots.max).toBe(3 + 2 * tier);
        const order = [
          ...worlds.slice(variant + 1),
          ...worlds.slice(0, variant + 1),
        ];
        for (const [index, world] of order.entries()) {
          expect(step(state, { type: 'finale' })).toBe(state);
          state = solve(state, world);
          expect(view(state).beaconCount).toBe(index + 1);
        }
        expect(view(state).canLaunch).toBe(true);
        const ending = step(state, { type: 'finale' });
        expect(ending.place).toBe('ending');
        expect(step(ending, { type: 'hub' })).toBe(ending);
        expect(step(ending, { type: 'replay' })).toEqual(
          beginExpedition(difficulty, (variant + 1) % 3),
        );
      });
    }
  }

  it('shows the filled final buoy on completion, on a return visit and after restoring the route', () => {
    let route = act(beginExpedition('explorer'), {
      type: 'visit',
      world: 'numeria',
    });
    route = act(route, { type: 'buoy', value: 3 });
    expect(view(route).numeria.sequence).toEqual([4, 5, null, 7, 8]);
    route = act(route, { type: 'buoy', value: 6 });
    const filled = [4, 5, 6, 7, 8];
    expect(view(route).numeria.sequence).toEqual(filled);
    route = act(act(route, { type: 'hub' }), {
      type: 'visit',
      world: 'numeria',
    });
    expect(view(route).numeria.sequence).toEqual(filled);
    const restored = decodeExpedition(encodeExpedition(route));
    if (!restored) throw new Error('Missing saved route');
    expect(view(restored).numeria.sequence).toEqual(filled);
  });

  it('retains independent mid-puzzle settings when visiting another world and reversing moves', () => {
    const start = beginExpedition('captain', 2);
    let crystals = step(start, { type: 'visit', world: 'crystals' });
    expect(step(crystals, { type: 'transfer', to: 'left' })).toBe(crystals);
    crystals = step(crystals, { type: 'transfer', to: 'right' });
    const partial = step(crystals, { type: 'hub' });
    let robot = step(partial, { type: 'visit', world: 'robots' });
    expect(step(robot, { type: 'resize', axis: 'columns', delta: -1 })).toBe(
      robot,
    );
    robot = step(robot, { type: 'resize', axis: 'rows', delta: 1 });
    const geom = step(step(robot, { type: 'hub' }), {
      type: 'visit',
      world: 'geometry',
    });
    expect(step(geom, { type: 'rotate', tile: 6 })).toBe(geom);
    let rotated = geom;
    for (let i = 0; i < 4; i++)
      rotated = step(rotated, { type: 'rotate', tile: 3 });
    expect(rotated).toEqual(geom);
    const loaded = decodeExpedition(encodeExpedition(rotated));
    if (!loaded) throw new Error('Lost partial state');
    let returned = step(step(loaded, { type: 'hub' }), {
      type: 'visit',
      world: 'crystals',
    });
    expect(returned.left).toBe(crystals.left);
    expect(returned.rows).toBe(2);
    returned = step(returned, { type: 'transfer', to: 'left' });
    expect(returned.left).toBe(start.left);
  });

  it('rejects a transposed factory blueprint even with exactly the same number of stamps', () => {
    let robot = act(beginExpedition('explorer'), {
      type: 'visit',
      world: 'robots',
    });
    const { goalRows, goalColumns } = view(robot).robots;
    for (let i = 1; i < goalColumns; i++)
      robot = act(robot, { type: 'resize', axis: 'rows', delta: 1 });
    for (let i = 1; i < goalRows; i++)
      robot = act(robot, { type: 'resize', axis: 'columns', delta: 1 });
    expect(robot.rows * robot.columns).toBe(goalRows * goalColumns);
    expect(view(robot).robots.ready).toBe(false);
    expect(act(robot, { type: 'activate' })).toBe(robot);
  });

  it('lets Captain gears counter-rotate the neighbouring tile and reach all 4,096 bridge positions', () => {
    const start = act(beginExpedition('captain'), {
      type: 'visit',
      world: 'geometry',
    });
    const rotated = act(start, { type: 'rotate', tile: 0 });
    expect(rotated.rotation % 4).toBe((start.rotation + 1) % 4);
    expect(Math.floor(rotated.rotation / 4) % 4).toBe(
      (Math.floor(start.rotation / 4) + 3) % 4,
    );
    expect(Math.floor(rotated.rotation / 16)).toBe(
      Math.floor(start.rotation / 16),
    );
    const reachable = new Set([start.rotation]);
    for (const rotation of reachable) {
      for (let tile = 0; tile < 6; tile++)
        reachable.add(
          act({ ...start, rotation }, { type: 'rotate', tile }).rotation,
        );
    }
    expect(reachable.size).toBe(4096);
  });

  it('rejects impossible beacon masks, invalid tuning, oversized rotations and noncanonical codes', () => {
    const start = beginExpedition('explorer');
    const code = encodeExpedition(start);
    expect(code).toBe('IG2-E-0-0-0-0-0-6-1-1-9');
    const invalid = [
      { ...start, place: 'ending' },
      { ...start, beacons: 1 },
      { ...start, leg: 2 },
      { ...start, beacons: 2 },
      { ...start, beacons: 4 },
      { ...start, beacons: 8 },
      { ...start, beacons: 16 },
      { ...start, rotation: 16 },
      { ...start, variant: 3 },
      { ...start, left: 7 },
      { ...start, rows: 4 },
      { ...start, columns: 0 },
      { ...start, extra: '' },
      { ...start, place: 'port' },
      { ...start, variant: -0 },
      {
        ...start,
        get rows() {
          throw new Error('getter called');
        },
      },
    ];
    for (const candidate of invalid)
      expect(isReachableExpedition(candidate)).toBe(false);
    for (const candidate of [
      code + '\n',
      code + '-0',
      code.toLowerCase(),
      code.replace('-6-', '-06-'),
      code.replace('-6-', '-7-'),
      code.replace('IG2-E-0-0-0', 'IG2-E-0-0-5'),
    ])
      expect(decodeExpedition(candidate)).toBeNull();
  });
});
