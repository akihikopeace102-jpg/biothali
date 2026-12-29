import { PRICE_OVERRIDE_CAP_INR } from './bioavailability';

/**
 * Sanitise a price field while the user types.
 * Keeps digits only, allows at most six digits, and clamps to the engine's
 * price-override cap of ₹100,000. An empty string stays empty so the field can
 * be cleared mid-edit; the engine then falls back to the default price.
 */
export function sanitizePriceDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 6);
  if (digits === '') return '';
  return String(Math.min(Number(digits), PRICE_OVERRIDE_CAP_INR));
}
