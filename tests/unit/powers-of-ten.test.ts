import { describe, expect, it } from 'vitest';
import {
  MAX_TEN_EXPONENT,
  powerOfTen,
} from '../../src/domain/math/powers-of-ten';

describe('the powers-of-ten workshop', () => {
  it('represents every supported power as one followed by that many zeroes', () => {
    expect(MAX_TEN_EXPONENT).toBe(18);
    for (let exponent = 0; exponent <= 18; exponent += 1) {
      const expected = BigInt('1' + '0'.repeat(exponent));
      expect(powerOfTen(exponent)).toEqual({ ok: true, value: expected });
    }
  });

  it.each([-1, 19, Number.MAX_SAFE_INTEGER])(
    'rejects the out-of-workshop exponent %s',
    (exponent) => {
      expect(powerOfTen(exponent)).toEqual({
        ok: false,
        error: { code: 'range_exceeded' },
      });
    },
  );

  it.each([null, '2', 2n, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    'rejects the malformed exponent %s',
    (exponent) => {
      expect(powerOfTen(exponent)).toEqual({
        ok: false,
        error: { code: 'invalid_input' },
      });
    },
  );
});
