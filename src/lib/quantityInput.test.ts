import { describe, expect, it } from 'vitest';
import { formatServings, parseServingsDraft, sanitizeServingsInput } from './quantityInput';

describe('quantityInput', () => {
  it('keeps servings text clean while typing', () => {
    expect(sanitizeServingsInput('2')).toBe('2');
    expect(sanitizeServingsInput('1.5')).toBe('1.5');
    expect(sanitizeServingsInput('abc')).toBe('');
    expect(sanitizeServingsInput('1..5')).toBe('1.5');
    expect(sanitizeServingsInput('1.234')).toBe('1.23');
    expect(sanitizeServingsInput('.5')).toBe('0.5');
    expect(sanitizeServingsInput('12345')).toBe('123');
    expect(sanitizeServingsInput('-2')).toBe('2');
  });

  it('parses drafts and returns null for empty or non-numeric text', () => {
    expect(parseServingsDraft('1.5')).toBe(1.5);
    expect(parseServingsDraft('0')).toBe(0);
    expect(parseServingsDraft('')).toBeNull();
    expect(parseServingsDraft('  ')).toBeNull();
    expect(parseServingsDraft('abc')).toBeNull();
  });

  it('formats servings without trailing zeros', () => {
    expect(formatServings(1)).toBe('1');
    expect(formatServings(1.5)).toBe('1.5');
    expect(formatServings(0.25)).toBe('0.25');
    expect(formatServings(1.005)).toBe('1');
    expect(formatServings(Number.NaN)).toBe('1');
  });
});
