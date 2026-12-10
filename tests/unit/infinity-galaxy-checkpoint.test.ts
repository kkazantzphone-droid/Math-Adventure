import { describe, expect, it } from 'vitest';
import {
  decodeCheckpoint,
  encodeCheckpoint,
  MAX_CHECKPOINT_LENGTH,
  type GalaxyCheckpoint,
} from '../../src/domain/infinity-galaxy/checkpoint';
import type { MissionState } from '../../src/domain/infinity-galaxy/mission';
import {
  beginVoyage,
  moveVoyage,
  sectorComplete,
  type Direction,
} from '../../src/domain/infinity-galaxy/voyage';
import { readFlightFile } from '../../src/ui/infinity-galaxy/flight-save-file';
import { portableDocument } from '../../src/ui/infinity-galaxy/portable/document';
import {
  actInExpedition,
  beginExpedition,
  completedExpeditionGate,
  difficulties,
} from '../../src/domain/infinity-galaxy/expedition';

describe('Infinity Galaxy v1 flight codes', () => {
  it('round-trips every harbour stage and destination without adding fields', () => {
    const stages: MissionState[] = [
      { lit: false, cargo: 'empty' },
      { lit: false, cargo: 'spark' },
      { lit: false, cargo: 'lantern' },
      { lit: true, cargo: 'empty' },
    ];
    const codes = new Set<string>();
    for (const mission of stages) {
      for (const location of ['dock', 'moon', 'observatory'] as const) {
        const checkpoint: GalaxyCheckpoint = {
          kind: 'harbour',
          mission,
          location,
        };
        const code = encodeCheckpoint(checkpoint);
        codes.add(code);
        expect(decodeCheckpoint(code)).toEqual(checkpoint);
      }
    }
    expect(codes.size).toBe(12);
    expect(codes.has('IG1-H-3-O')).toBe(true);
  });

  it('restores a partially collected voyage and a finished sector', () => {
    // Chart 0, sector 0. Take the upper beacon, lower beacons, then reach the ferry gate.
    const route: Direction[] = [
      'right',
      'right',
      'right',
      'left',
      'left',
      'left',
      'down',
      'down',
      'right',
      'down',
      'right',
      'right',
      'right',
      'right',
      'up',
    ];
    let voyage = beginVoyage();
    for (const direction of route) {
      voyage = moveVoyage(voyage, direction);
      const state: GalaxyCheckpoint = { kind: 'voyage', voyage };
      const code = encodeCheckpoint(state);
      expect(code.length).toBeLessThanOrEqual(MAX_CHECKPOINT_LENGTH);
      expect(decodeCheckpoint(code)).toEqual(state);
    }
    expect(sectorComplete(voyage)).toBe(true);
    expect(encodeCheckpoint({ kind: 'voyage', voyage })).toBe('IG1-V-0-0-17-7');
  });

  it('refuses unknown formats, noncanonical numbers and impossible positions', () => {
    for (const code of [
      null,
      {},
      [],
      '',
      'IG1-H-4-D',
      'IG1-H-3-X',
      'IG2-H-0-D',
      'IG1-H-0-D\n',
      ' IG1-H-0-D',
      'IG1-H-0-D-',
      'IG1-H-00-D',
      'IG1-V-0-0-00-0',
      'IG1-V-3-0-0-0',
      'IG1-V-0-3-0-0',
      'IG1-V-0-0-99-0',
      'IG1-V-0-0-7-0',
      'IG1-V-0-0-3-0',
      'IG1-V-0-1-12-7',
      'IG1-V-0-0-0-8',
      'IG1-V-0-0-0-0-extra',
      'IG1-H-0-D'.padEnd(5000, 'X'),
    ])
      expect(decodeCheckpoint(code)).toBeNull();
  });
});

describe('user-held flight files', () => {
  it('keeps ongoing lighthouse signals, homecomings and post-home gates distinct in both save formats', async () => {
    const prefix = 'IG3-T-0-0-';
    const active = decodeCheckpoint(prefix + '2-5-3-1');
    expect(active).toMatchObject({
      kind: 'tideglass',
      tideglass: { stage: 'signal', sent: 1 },
    });
    const home = decodeCheckpoint(prefix + '3-5-3-3');
    const quay = decodeCheckpoint('IG3-G-0-0-3-5-3-3');
    expect(home).toMatchObject({
      kind: 'tideglass',
      tideglass: { stage: 'home' },
    });
    expect(quay).toEqual({ ...home, atGate: true });
    const bundled = { css: '', licenses: '', js: '' };
    for (const position of [active, home, quay]) {
      if (!position) throw new Error('missing fixture checkpoint');
      const code = encodeCheckpoint(position);
      expect(await readFlightFile(new Blob([code]))).toEqual(position);
      expect(
        await readFlightFile(
          new Blob([portableDocument(bundled, 'el-GR', code)]),
        ),
      ).toEqual(position);
    }
    expect(decodeCheckpoint('IG3-G-0-0-2-5-3-1')).toBeNull();
    if (active?.kind !== 'tideglass')
      throw new Error('missing signal checkpoint');
    expect(() => encodeCheckpoint({ ...active, atGate: true })).toThrow(
      'invalid_checkpoint',
    );
  });

  it('restores a solved gate and its next star chart on all nine return routes', () => {
    for (const difficulty of difficulties) {
      for (const variant of [0, 1, 2]) {
        const expedition = completedExpeditionGate(difficulty, variant);
        const saved: GalaxyCheckpoint = { kind: 'expedition', expedition };
        expect(expedition).toMatchObject({
          difficulty,
          variant,
          place: 'ending',
          beacons: 15,
        });
        expect(decodeCheckpoint(encodeCheckpoint(saved))).toEqual(saved);
        expect(actInExpedition(expedition, { type: 'replay' })).toEqual(
          beginExpedition(difficulty, (variant + 1) % 3),
        );
      }
    }
  });
  it('round-trips an IG2 expedition in both a portable file and a short code', async () => {
    const expedition = actInExpedition(beginExpedition('captain', 2), {
      type: 'visit',
      world: 'geometry',
    });
    const saved: GalaxyCheckpoint = {
      kind: 'expedition',
      expedition: actInExpedition(expedition, { type: 'rotate', tile: 5 }),
    };
    const code = encodeCheckpoint(saved);
    expect(code.startsWith('IG2-E-')).toBe(true);
    expect(code.length).toBeGreaterThan(20);
    expect(code.length).toBeLessThanOrEqual(MAX_CHECKPOINT_LENGTH);
    expect(decodeCheckpoint(code)).toEqual(saved);
    expect(await readFlightFile(new Blob([code]))).toEqual(saved);
    expect(
      await readFlightFile(
        new Blob([
          `<!doctype html>\n<!--INFINITY-GALAXY-CHECKPOINT:${code}-->\n<html></html>`,
        ]),
      ),
    ).toEqual(saved);
  });
  const code = 'IG1-H-1-M';
  const state = {
    kind: 'harbour',
    location: 'moon',
    mission: { lit: false, cargo: 'spark' },
  };
  const marker = `<!doctype html>\n<!--INFINITY-GALAXY-CHECKPOINT:${code}-->\n`;
  it('accepts a plain checkpoint and just the marked prefix of a playable file', async () => {
    for (const text of [
      code,
      code + '\n',
      code + '\r\n',
      marker + '<html>game</html>',
    ]) {
      expect(await readFlightFile(new Blob([text]))).toEqual(state);
    }
    class HeaderOnly extends Blob {
      override text(): Promise<string> {
        throw new Error('Full file read');
      }
      override slice(start?: number, end?: number, contentType?: string) {
        expect(start).toBe(0);
        expect(end).toBe(128);
        return super.slice(start, end, contentType);
      }
    }
    expect(
      await readFlightFile(new HeaderOnly([marker, 'Z'.repeat(500_000)])),
    ).toEqual(state);
  });
  it('rejects empty or unrelated files and oversized plain files', async () => {
    for (const text of [
      '',
      'ordinary HTML',
      code + '\nextra',
      code + '\n\n',
      'x' + marker,
      marker.replace('IG1-H-1-M', 'IG1-H-8-M'),
      marker.replace('-->', 'other-->'),
      code + ' '.repeat(400),
    ]) {
      expect(await readFlightFile(new Blob([text]))).toBeNull();
    }
  });
});
