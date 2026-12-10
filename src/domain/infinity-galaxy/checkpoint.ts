import type { Landmark, MissionState } from './mission';
import { isReachableVoyage, type VoyageState } from './voyage';
import {
  decodeTideglass,
  encodeTideglass,
  type TideglassState,
} from './tideglass';
import {
  decodeExpedition,
  encodeExpedition,
  type ExpeditionState,
} from './expedition';

export type GalaxyCheckpoint =
  | {
      readonly kind: 'harbour';
      readonly mission: MissionState;
      readonly location: Landmark;
    }
  | { readonly kind: 'voyage'; readonly voyage: VoyageState }
  | { readonly kind: 'expedition'; readonly expedition: ExpeditionState }
  | {
      readonly kind: 'tideglass';
      readonly tideglass: TideglassState;
      readonly atGate?: true;
    };

export function checkpointDifficulty(checkpoint: GalaxyCheckpoint) {
  if (checkpoint.kind === 'expedition') return checkpoint.expedition.difficulty;
  if (checkpoint.kind === 'tideglass') return checkpoint.tideglass.difficulty;
  return null;
}

// These public v1 codes identify authored game positions. Every player at
// the same position receives the same code.
export const MAX_CHECKPOINT_LENGTH = 32;
const landmarks = { dock: 'D', moon: 'M', observatory: 'O' } as const;
const stages: readonly MissionState[] = [
  { lit: false, cargo: 'empty' },
  { lit: false, cargo: 'spark' },
  { lit: false, cargo: 'lantern' },
  { lit: true, cargo: 'empty' },
];

export function encodeCheckpoint(checkpoint: GalaxyCheckpoint): string {
  if (checkpoint.kind === 'tideglass') {
    const code = encodeTideglass(checkpoint.tideglass);
    if (!checkpoint.atGate) return code;
    if (checkpoint.tideglass.stage !== 'home')
      throw new RangeError('invalid_checkpoint');
    return code.replace('IG3-T-', 'IG3-G-');
  }
  if (checkpoint.kind === 'expedition')
    return encodeExpedition(checkpoint.expedition);
  if (checkpoint.kind === 'harbour') {
    const stage = stages.findIndex(
      (value) =>
        value.lit === checkpoint.mission.lit &&
        value.cargo === checkpoint.mission.cargo,
    );
    if (stage < 0 || !Object.hasOwn(landmarks, checkpoint.location))
      throw new RangeError('invalid_checkpoint');
    return `IG1-H-${stage}-${landmarks[checkpoint.location]}`;
  }
  const { chart, sector, position, collected } = checkpoint.voyage;
  if (!isReachableVoyage(checkpoint.voyage))
    throw new RangeError('invalid_checkpoint');
  return `IG1-V-${chart}-${sector}-${position}-${collected}`;
}

export function decodeCheckpoint(code: unknown): GalaxyCheckpoint | null {
  if (typeof code !== 'string' || code.length > MAX_CHECKPOINT_LENGTH)
    return null;
  if (code.startsWith('IG3-T-') || code.startsWith('IG3-G-')) {
    const atGate = code.startsWith('IG3-G-');
    const tideglass = decodeTideglass(
      atGate ? code.replace('IG3-G-', 'IG3-T-') : code,
    );
    if (!tideglass || (atGate && tideglass.stage !== 'home')) return null;
    return atGate
      ? { kind: 'tideglass', tideglass, atGate }
      : { kind: 'tideglass', tideglass };
  }
  if (code.startsWith('IG2-E-')) {
    const expedition = decodeExpedition(code);
    return expedition ? { kind: 'expedition', expedition } : null;
  }
  const harbour = /^IG1-H-([0-3])-([DMO])$/.exec(code);
  if (harbour) {
    const mission = stages[Number(harbour[1])];
    if (!mission || harbour[0] !== code) return null;
    const location: Landmark =
      harbour[2] === 'D' ? 'dock' : harbour[2] === 'M' ? 'moon' : 'observatory';
    return { kind: 'harbour', location, mission: { ...mission } };
  }
  const digits = /^IG1-V-([0-2])-([0-2])-(0|[1-9][0-9]?)-([0-7])$/.exec(code);
  if (!digits || digits[0] !== code) return null;
  const voyage = {
    chart: Number(digits[1]),
    sector: Number(digits[2]),
    position: Number(digits[3]),
    collected: Number(digits[4]),
  };
  return isReachableVoyage(voyage) ? { kind: 'voyage', voyage } : null;
}
