import {
  checkpointDifficulty,
  decodeCheckpoint,
  type GalaxyCheckpoint,
} from '../../../domain/infinity-galaxy/checkpoint';
import {
  difficulties,
  type Difficulty,
} from '../../../domain/infinity-galaxy/expedition';

export const slotIds = ['comet', 'moon', 'sun'] as const;
export type SlotId = (typeof slotIds)[number];
export const slotKey = (id: SlotId) => 'math-adventure.desktop.flight.v1.' + id;
export type Slot =
  | { kind: 'empty' }
  | { kind: 'unavailable' | 'damaged' | 'newer' }
  | {
      kind: 'ready';
      raw: string;
      difficulty: Difficulty;
      code: string;
      checkpoint: GalaxyCheckpoint;
    };
type SlotStorage = Pick<Storage, 'getItem' | 'setItem'>;

function isDifficulty(value: unknown): value is Difficulty {
  return difficulties.some((difficulty) => difficulty === value);
}

function validate(code: unknown, difficulty: Difficulty) {
  const checkpoint = decodeCheckpoint(code);
  if (!checkpoint) return null;
  const level = checkpointDifficulty(checkpoint);
  if (level && level !== difficulty) return null;
  return checkpoint;
}

export function inspectSlot(raw: string | null): Slot {
  if (raw === null) return { kind: 'empty' };
  if (raw.length > 512) return { kind: 'damaged' };
  try {
    const record: unknown = JSON.parse(raw);
    if (
      !record ||
      typeof record !== 'object' ||
      Array.isArray(record) ||
      !('version' in record)
    )
      return { kind: 'damaged' };
    if (typeof record.version === 'number' && record.version > 1)
      return { kind: 'newer' };
    if (
      record.version !== 1 ||
      Object.keys(record).length !== 3 ||
      !('difficulty' in record) ||
      !isDifficulty(record.difficulty) ||
      !('code' in record) ||
      typeof record.code !== 'string'
    )
      return { kind: 'damaged' };
    const checkpoint = validate(record.code, record.difficulty);
    if (!checkpoint) return { kind: 'damaged' };
    return {
      kind: 'ready',
      raw,
      code: record.code,
      difficulty: record.difficulty,
      checkpoint,
    };
  } catch {
    return { kind: 'damaged' };
  }
}

export function readSlot(storage: SlotStorage | null, id: SlotId): Slot {
  if (!storage) return { kind: 'unavailable' };
  try {
    return inspectSlot(storage.getItem(slotKey(id)));
  } catch {
    return { kind: 'unavailable' };
  }
}

type WriteResult =
  { kind: 'saved'; raw: string } | { kind: 'failed' | 'conflict' };

/** Call under the exclusive flight lock. Compare again on every write so that
 * clearing or replacing the key outside this session cannot revive stale state. */
export function writeSlot(
  storage: SlotStorage | null,
  id: SlotId,
  expected: string | null,
  difficulty: Difficulty,
  code: string,
): WriteResult {
  if (!storage || !isDifficulty(difficulty) || !validate(code, difficulty))
    return { kind: 'failed' };
  try {
    const previous = storage.getItem(slotKey(id));
    if (previous !== expected) return { kind: 'conflict' };
    const slot = inspectSlot(previous);
    if (slot.kind !== 'ready' && slot.kind !== 'empty')
      return { kind: 'conflict' };
    if (
      slot.kind === 'ready' &&
      slot.difficulty === difficulty &&
      slot.code === code
    )
      return { kind: 'saved', raw: slot.raw };
    const raw = JSON.stringify({ version: 1, difficulty, code });
    storage.setItem(slotKey(id), raw);
    return { kind: 'saved', raw };
  } catch {
    return { kind: 'failed' };
  }
}

export type SlotLock = { release: () => void };
/** Held for the entire visit. Closing or navigating the host also frees it. */
export async function acquireSlot(
  id: SlotId,
): Promise<SlotLock | 'busy' | 'unavailable'> {
  if (!navigator.locks) return 'unavailable';
  return new Promise((resolve) => {
    void navigator.locks
      .request(slotKey(id), { ifAvailable: true }, (lock) => {
        if (!lock) {
          resolve('busy');
          return;
        }
        return new Promise<void>((release) => resolve({ release }));
      })
      .catch(() => resolve('unavailable'));
  });
}
