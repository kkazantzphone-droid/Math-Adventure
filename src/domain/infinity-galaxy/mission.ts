export type Landmark = 'dock' | 'moon' | 'observatory';
export type Cargo = 'empty' | 'spark' | 'lantern';

export type MissionState =
  | { readonly cargo: Cargo; readonly lit: false }
  | { readonly cargo: 'empty'; readonly lit: true };

export const initialMission: MissionState = Object.freeze({
  cargo: 'empty',
  lit: false,
});

export function interactAt(
  state: MissionState,
  landmark: Landmark,
): MissionState {
  if (state.lit) return state;
  if (landmark === 'moon' && state.cargo === 'empty')
    return { cargo: 'spark', lit: false };
  if (landmark === 'dock' && state.cargo === 'spark')
    return { cargo: 'lantern', lit: false };
  if (landmark === 'observatory' && state.cargo === 'lantern')
    return { cargo: 'empty', lit: true };
  return state;
}

export function missionInventory(state: MissionState) {
  const lightsPerLantern = 10;
  const observatoryLanterns = state.lit ? 10 : 9;
  return {
    // The rack empties when its nine lights and the carried spark are packed.
    dockLights: state.cargo === 'lantern' || state.lit ? 0 : 9,
    observatoryLanterns,
    lightsPerLantern,
    observatoryLights: observatoryLanterns * lightsPerLantern,
  } as const;
}
