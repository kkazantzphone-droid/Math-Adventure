import { describe, expect, it } from 'vitest';
import {
  initialMission,
  interactAt,
  missionInventory,
  type Landmark,
  type MissionState,
} from '../../src/domain/infinity-galaxy/mission';

const waiting = { cargo: 'empty', lit: false } as const;
const carryingSpark = { cargo: 'spark', lit: false } as const;
const carryingLantern = { cargo: 'lantern', lit: false } as const;
const complete = { cargo: 'empty', lit: true } as const;

describe('the sleeping observatory mission', () => {
  it('starts with an empty ship and an unlit observatory', () => {
    expect(initialMission).toEqual(waiting);
    expect(Object.isFrozen(initialMission)).toBe(true);
  });

  it('defines what each of the three landmarks does at all four stages', () => {
    const visits = ['moon', 'dock', 'observatory'] as const;
    const cases = [
      [waiting, [carryingSpark, waiting, waiting]],
      [carryingSpark, [carryingSpark, carryingLantern, carryingSpark]],
      [carryingLantern, [carryingLantern, carryingLantern, complete]],
      [complete, [complete, complete, complete]],
    ] as const;
    for (const [state, expected] of cases) {
      expect(visits.map((landmark) => interactAt(state, landmark))).toEqual(
        expected,
      );
    }
  });

  it('preserves all one hundred lights as cargo changes location and unit', () => {
    const fixtures = [
      // Lights on moon, on dock, in ship; lanterns at lens; lights at lens.
      [waiting, 1, 9, 0, 9, 90],
      [carryingSpark, 0, 9, 1, 9, 90],
      [carryingLantern, 0, 0, 10, 9, 90],
      [complete, 0, 0, 0, 10, 100],
    ] as const;
    for (const [state, moon, dock, ship, lanterns, lens] of fixtures) {
      const inventory = missionInventory(state);
      expect(inventory).toEqual({
        dockLights: dock,
        observatoryLanterns: lanterns,
        lightsPerLantern: 10,
        observatoryLights: lens,
      });
      expect(
        moon + inventory.dockLights + ship + inventory.observatoryLights,
      ).toBe(100);
    }
  });

  it('can finish after backtracking and repeated visits without collecting twice', () => {
    const detour: Landmark[] = [
      'observatory',
      'dock',
      'moon',
      'moon',
      'observatory',
      'dock',
      'dock',
      'moon',
      'observatory',
      'moon',
      'dock',
      'observatory',
    ];
    const final = detour.reduce<MissionState>(interactAt, initialMission);
    expect(final).toEqual(complete);
    expect(missionInventory(final).observatoryLights).toBe(100);
    expect(initialMission).toEqual(waiting);
  });
});
