import { describe, expect, it } from 'vitest';
import { beginExpedition } from '../../src/domain/infinity-galaxy/expedition';
import { encodeCheckpoint } from '../../src/domain/infinity-galaxy/checkpoint';
import {
  inspectSlot,
  readSlot,
  slotKey,
  writeSlot,
} from '../../src/ui/infinity-galaxy/desktop/slots';

class FixtureStore {
  data = new Map<string, string>();
  denyRead = false;
  denyWrite = false;
  getItem(key: string) {
    if (this.denyRead) throw Error('disabled');
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.denyWrite) throw Error('quota');
    this.data.set(key, value);
  }
}
const starter = 'IG1-H-0-D';
const spark = 'IG1-H-1-M';

describe('local desktop flight slots', () => {
  it('resumes lighthouse codes at their own difficulty and protects a different ship', () => {
    const storage = new FixtureStore();
    const code = 'IG3-T-1-0-0-3-0-0';
    const saved = writeSlot(storage, 'moon', null, 'navigator', code);
    expect(saved.kind).toBe('saved');
    expect(readSlot(storage, 'moon')).toMatchObject({
      kind: 'ready',
      checkpoint: {
        kind: 'tideglass',
        tideglass: { difficulty: 'navigator', position: 3 },
      },
    });
    expect(writeSlot(storage, 'comet', null, 'captain', code)).toEqual({
      kind: 'failed',
    });
    expect(readSlot(storage, 'comet')).toEqual({ kind: 'empty' });
    const quay = 'IG3-G-0-0-3-5-3-3';
    expect(writeSlot(storage, 'sun', null, 'explorer', quay).kind).toBe(
      'saved',
    );
    expect(readSlot(storage, 'sun')).toMatchObject({
      kind: 'ready',
      checkpoint: { atGate: true },
    });
  });
  it('resumes each ship independently using only schema, difficulty and game position', () => {
    const storage = new FixtureStore();
    const one = writeSlot(storage, 'comet', null, 'explorer', starter);
    expect(one.kind).toBe('saved');
    if (one.kind !== 'saved') throw Error('fixture');
    expect(JSON.parse(one.raw)).toEqual({
      version: 1,
      difficulty: 'explorer',
      code: starter,
    });
    expect(writeSlot(storage, 'moon', null, 'captain', spark).kind).toBe(
      'saved',
    );
    expect(writeSlot(storage, 'comet', one.raw, 'explorer', spark).kind).toBe(
      'saved',
    );
    expect(readSlot(storage, 'comet')).toMatchObject({
      kind: 'ready',
      difficulty: 'explorer',
      code: spark,
    });
    expect(readSlot(storage, 'moon')).toMatchObject({
      kind: 'ready',
      difficulty: 'captain',
      code: spark,
    });
    expect(readSlot(storage, 'sun')).toEqual({ kind: 'empty' });
  });
  it('refuses malformed, newer, oversized, unexpected-field and mismatched settings without rewriting them', () => {
    const storage = new FixtureStore();
    const world = encodeCheckpoint({
      kind: 'expedition',
      expedition: beginExpedition('captain'),
    });
    const fixtures = [
      ['{"version":2}', 'newer'],
      ['x'.repeat(513), 'damaged'],
      ['[1,2]', 'damaged'],
      ['{', 'damaged'],
      [
        JSON.stringify({ version: 1, difficulty: 'other', code: starter }),
        'damaged',
      ],
      [
        JSON.stringify({
          version: 1,
          difficulty: 'explorer',
          code: starter,
          score: 1,
        }),
        'damaged',
      ],
      [
        JSON.stringify({
          version: 1,
          difficulty: 'explorer',
          code: 'IG1-V-0-0-99-0',
        }),
        'damaged',
      ],
      [
        JSON.stringify({ version: 1, difficulty: 'explorer', code: world }),
        'damaged',
      ],
    ] as const;
    for (const [invalid, kind] of fixtures) {
      storage.setItem(slotKey('moon'), invalid);
      expect(inspectSlot(invalid).kind).toBe(kind);
      expect(writeSlot(storage, 'moon', invalid, 'captain', world)).toEqual({
        kind: 'conflict',
      });
      expect(storage.getItem(slotKey('moon'))).toBe(invalid);
    }
    expect(writeSlot(storage, 'sun', null, 'explorer', world)).toEqual({
      kind: 'failed',
    });
    expect(writeSlot(storage, 'sun', null, 'captain', world).kind).toBe(
      'saved',
    );
  });
  it('does not silently replace a changed, cleared or newly occupied slot', () => {
    const storage = new FixtureStore();
    const initial = writeSlot(storage, 'comet', null, 'explorer', starter);
    if (initial.kind !== 'saved') throw Error('fixture');
    const moved = writeSlot(storage, 'comet', initial.raw, 'explorer', spark);
    if (moved.kind !== 'saved') throw Error('fixture');
    expect(
      writeSlot(storage, 'comet', initial.raw, 'explorer', starter),
    ).toEqual({ kind: 'conflict' });
    expect(writeSlot(storage, 'comet', null, 'navigator', starter)).toEqual({
      kind: 'conflict',
    });
    expect(storage.getItem(slotKey('comet'))).toBe(moved.raw);
    storage.data.clear();
    expect(writeSlot(storage, 'comet', moved.raw, 'explorer', spark)).toEqual({
      kind: 'conflict',
    });
    expect(storage.getItem(slotKey('comet'))).toBeNull();
  });
  it('preserves a previous save on storage failures and allows a later clean retry', () => {
    const storage = new FixtureStore();
    const one = writeSlot(storage, 'comet', null, 'navigator', starter);
    if (one.kind !== 'saved') throw Error('fixture');
    storage.denyWrite = true;
    expect(writeSlot(storage, 'comet', one.raw, 'navigator', spark)).toEqual({
      kind: 'failed',
    });
    expect(storage.getItem(slotKey('comet'))).toBe(one.raw);
    expect(writeSlot(storage, 'comet', one.raw, 'navigator', starter)).toEqual(
      one,
    );
    storage.denyRead = true;
    expect(readSlot(storage, 'comet')).toEqual({ kind: 'unavailable' });
    expect(writeSlot(storage, 'comet', one.raw, 'navigator', spark)).toEqual({
      kind: 'failed',
    });
    storage.denyRead = storage.denyWrite = false;
    expect(writeSlot(storage, 'comet', one.raw, 'navigator', spark).kind).toBe(
      'saved',
    );
    expect(readSlot(null, 'comet')).toEqual({ kind: 'unavailable' });
  });
});
