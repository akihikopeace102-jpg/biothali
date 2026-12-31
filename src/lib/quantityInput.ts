/**
 * Helpers for the per-food servings input. Keeps typed text clean while the
 * user is mid-edit; the engine still clamps the final value.
 */
export function sanitizeServingsInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (cleaned === '') return '';
  const [whole, ...rest] = cleaned.split('.');
  const wholePart = whole.slice(0, 3);
  if (rest.length === 0) return wholePart;
  const decimals = rest.join('').slice(0, 2);
  return `${wholePart === '' ? '0' : wholePart}.${decimals}`;
}

/** Parse a servings draft. Returns null for empty or non-numeric input. */
export function parseServingsDraft(raw: string): number | null {
  if (raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** Display a servings multiplier without trailing zeros: 1, 1.5, 0.25. */
export function formatServings(value: number): string {
  if (!Number.isFinite(value)) return '1';
  return String(Math.round(value * 100) / 100);
}
