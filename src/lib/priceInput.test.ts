import { describe, expect, it } from 'vitest';
import { sanitizePriceDigits } from './priceInput';

describe('sanitizePriceDigits', () => {
  it('keeps digits only and drops letters, spaces and symbols', () => {
    expect(sanitizePriceDigits('₹ 1a8.5')).toBe('185');
    expect(sanitizePriceDigits('abc')).toBe('');
    expect(sanitizePriceDigits('12 34')).toBe('1234');
  });

  it('allows an empty draft while editing and keeps zero', () => {
    expect(sanitizePriceDigits('')).toBe('');
    expect(sanitizePriceDigits('0')).toBe('0');
  });

  it('clamps values to the ₹100,000 override cap', () => {
    expect(sanitizePriceDigits('99999')).toBe('99999');
    expect(sanitizePriceDigits('100000')).toBe('100000');
    expect(sanitizePriceDigits('999999')).toBe('100000');
    expect(sanitizePriceDigits('12345678')).toBe('100000');
  });

  it('normalises leading zeros', () => {
    expect(sanitizePriceDigits('007')).toBe('7');
    expect(sanitizePriceDigits('000000')).toBe('0');
  });
});
