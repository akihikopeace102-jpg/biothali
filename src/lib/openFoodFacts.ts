import { FALLBACK_SNACKS } from '../data/fallbackSnacks';
import type { PackagedSnack, SnackSearchReason, SnackSearchResult } from '../types/nutrition';

/**
 * Safe Open Food Facts client.
 *
 * - 5 second AbortController timeout.
 * - No API key, no secret, no backend.
 * - Every public call resolves (never throws) and falls back to curated demo snacks.
 * - Parsing treats every field as untrusted and optional.
 */

export const OFF_SEARCH_ENDPOINT = 'https://world.openfoodfacts.org/cgi/search.pl';
export const OFF_TIMEOUT_MS = 5000;
export const OFF_PAGE_SIZE = 6;
export const OFF_FIELDS = 'code,product_name,brands,nova_group,nutriscore_grade,nutriments,image_small_url';

const MAX_SUGAR_G = 100;
const MAX_SODIUM_G_PER_100G = 25;

export class OffSearchError extends Error {
  reason: SnackSearchReason;

  constructor(reason: SnackSearchReason, message: string) {
    super(message);
    this.name = 'OffSearchError';
    this.reason = reason;
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}

function asFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value.trim().replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function parseNovaGroup(raw: unknown): 1 | 2 | 3 | 4 | null {
  const value = asFiniteNumber(raw);
  if (value === 1 || value === 2 || value === 3 || value === 4) return value;
  return null;
}

function parseNutriScore(raw: unknown): 'a' | 'b' | 'c' | 'd' | 'e' | null {
  if (typeof raw !== 'string') return null;
  const grade = raw.trim().toLowerCase();
  if (grade === 'a' || grade === 'b' || grade === 'c' || grade === 'd' || grade === 'e') return grade;
  return null;
}

/**
 * Open Food Facts reports iron_100g in grams per 100 g. Convert to mg only when
 * the value is plausible as grams (0 to below 0.5). Anything else is treated as
 * missing rather than guessed.
 */
export function parseIronMg(raw: unknown): number | null {
  const grams = asFiniteNumber(raw);
  if (grams === null || grams < 0 || grams >= 0.5) return null;
  return roundTo(grams * 1000, 2);
}

/** sodium_100g arrives in grams per 100 g. Convert to mg with a sanity ceiling. */
export function parseSodiumMg(raw: unknown): number | null {
  const grams = asFiniteNumber(raw);
  if (grams === null || grams < 0 || grams > MAX_SODIUM_G_PER_100G) return null;
  return roundTo(grams * 1000, 1);
}

export function parseSugarG(raw: unknown): number | null {
  const value = asFiniteNumber(raw);
  if (value === null || value < 0 || value > MAX_SUGAR_G) return null;
  return roundTo(value, 1);
}

/** Accept only a plausible http(s) thumbnail URL from the API; otherwise omit it. */
export function parseImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (trimmed === '' || trimmed.length > 500) return undefined;
  if (!/^https?:\/\//i.test(trimmed)) return undefined;
  return trimmed;
}

/** Pick a whole-food swap from the curated foods list using simple keyword rules. */
export function pickSwapSuggestion(productName: string, brands = ''): string {
  const text = `${productName} ${brands}`.toLowerCase();
  if (/\b(milk|shake|lassi|curd|yogurt|yoghurt|dahi)\b/.test(text)) return 'milk';
  if (/\b(juice|drink|soda|cola|beverage|squash|syrup)\b|soft drink/.test(text)) return 'guava';
  if (/\b(chips?|crisps?|kurkure|namkeen|bhujia|papad)\b|mixture/.test(text)) return 'chana_kala';
  if (/\b(noodles?|pasta|maggi|ramen|vermicelli)\b/.test(text)) return 'moong_dal';
  if (/\b(biscuits?|cookies?|cake|rusk|wafer|chocolate|candy|sweets?|bakery)\b/.test(text)) return 'jaggery_til';
  if (/\b(cornflakes?|cereal|oats|muesli|granola)\b|corn flake/.test(text)) return 'chana_kala';
  return 'jaggery_til';
}

/** Safely convert one Open Food Facts product object. Returns null when unusable. */
export function parseOffProduct(raw: unknown): PackagedSnack | null {
  const product = asRecord(raw);
  const rawName =
    typeof product.product_name === 'string' && product.product_name.trim() !== ''
      ? product.product_name
      : '';
  const productName = rawName.replace(/\s+/g, ' ').trim();
  if (productName === '') return null;

  const rawBrands = typeof product.brands === 'string' ? product.brands.replace(/\s+/g, ' ').trim() : '';
  const brands = rawBrands !== '' ? rawBrands : 'Brand not listed';
  const rawCode = product.code;
  const code =
    typeof rawCode === 'string' && rawCode.trim() !== ''
      ? rawCode.trim()
      : typeof rawCode === 'number' && Number.isFinite(rawCode)
        ? String(rawCode)
        : 'unknown';

  const nutriments = asRecord(product.nutriments);
  const imageUrl = parseImageUrl(product.image_small_url);

  return {
    code,
    productName,
    brands,
    ...(imageUrl ? { imageUrl } : {}),
    novaGroup: parseNovaGroup(product.nova_group),
    nutriScore: parseNutriScore(product.nutriscore_grade),
    ironPer100gMg: parseIronMg(nutriments.iron_100g),
    sugarPer100gG: parseSugarG(nutriments.sugars_100g ?? nutriments.sugar_100g),
    sodiumPer100gMg: parseSodiumMg(nutriments.sodium_100g),
    source: 'open_food_facts',
    swapSuggestionId: pickSwapSuggestion(productName, brands),
  };
}

/** Build the exact Open Food Facts search URL used by the app. */
export function buildOffSearchUrl(query: string): string {
  const fields = encodeURIComponent(OFF_FIELDS);
  return `${OFF_SEARCH_ENDPOINT}?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=${OFF_PAGE_SIZE}&fields=${fields}`;
}

/** Fetch live matches. Throws OffSearchError on timeout, network, HTTP or parse problems. */
export async function fetchLiveSnacks(
  query: string,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = OFF_TIMEOUT_MS,
): Promise<PackagedSnack[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let response: Response;
    try {
      response = await fetchImpl(buildOffSearchUrl(query), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
    } catch {
      if (controller.signal.aborted) {
        throw new OffSearchError('timeout', 'Open Food Facts did not answer in time.');
      }
      throw new OffSearchError('network', 'Open Food Facts could not be reached.');
    }

    if (!response.ok) {
      throw new OffSearchError('http', `Open Food Facts returned HTTP ${response.status}.`);
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      if (controller.signal.aborted) {
        throw new OffSearchError('timeout', 'Open Food Facts did not answer in time.');
      }
      throw new OffSearchError('invalid', 'Open Food Facts returned an unreadable response.');
    }

    const record = asRecord(payload);
    if (!Array.isArray(record.products)) {
      throw new OffSearchError('invalid', 'Open Food Facts response had no product list.');
    }

    const snacks: PackagedSnack[] = [];
    for (const item of record.products) {
      const parsed = parseOffProduct(item);
      if (parsed) snacks.push(parsed);
      if (snacks.length >= OFF_PAGE_SIZE) break;
    }
    return snacks;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeForMatch(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Pick relevant fallback samples for a query, or all six when nothing matches. */
export function fallbackSnacksFor(query: string): PackagedSnack[] {
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .map((token) => normalizeForMatch(token))
    .filter((token) => token.length >= 3);
  if (tokens.length === 0) return [...FALLBACK_SNACKS];

  const scored = FALLBACK_SNACKS.map((snack, index) => {
    const name = normalizeForMatch(`${snack.productName} ${snack.brands}`);
    const score = tokens.reduce((sum, token) => (name.includes(token) ? sum + 1 : sum), 0);
    return { snack, index, score };
  }).filter((entry) => entry.score > 0);

  if (scored.length === 0) return [...FALLBACK_SNACKS];
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.map((entry) => entry.snack);
}

function fallbackResult(query: string, reason: SnackSearchReason | null): SnackSearchResult {
  return {
    snacks: fallbackSnacksFor(query),
    mode: 'fallback',
    reason,
  };
}

/**
 * Public entry point used by the UI. Always resolves: live data when possible,
 * otherwise curated demo samples with a reason for the friendly banner.
 */
export async function searchSnacks(query: string): Promise<SnackSearchResult> {
  const cleaned = typeof query === 'string' ? query.trim() : '';
  if (cleaned === '') return fallbackResult('', 'empty_query');
  // Browsers report offline immediately; skip a doomed 5 second request.
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return fallbackResult(cleaned, 'network');
  }

  try {
    const live = await fetchLiveSnacks(cleaned);
    if (live.length === 0) return fallbackResult(cleaned, 'no_results');
    return { snacks: live, mode: 'live', reason: null };
  } catch (error) {
    const reason: SnackSearchReason = error instanceof OffSearchError ? error.reason : 'network';
    return fallbackResult(cleaned, reason);
  }
}
