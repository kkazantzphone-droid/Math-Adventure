import { failure, type DomainResult } from '../core/result';
import { integerPower } from './powers';

/** Inclusive upper limit for the reversible, whole-number Explore workshop. */
export const MAX_TEN_EXPONENT = 18;

export function powerOfTen(exponent: unknown): DomainResult<bigint> {
  if (typeof exponent !== 'number' || !Number.isSafeInteger(exponent))
    return failure('invalid_input');
  if (exponent < 0 || exponent > MAX_TEN_EXPONENT)
    return failure('range_exceeded');
  return integerPower(10n, exponent);
}
