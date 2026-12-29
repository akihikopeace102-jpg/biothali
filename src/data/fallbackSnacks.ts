import type { PackagedSnack } from '../types/nutrition';

/**
 * Six curated, illustrative packaged-snack samples used when the Open Food Facts
 * API is unreachable, slow (over 5 seconds) or returns nothing. These are teaching
 * examples, not live product records. Values are approximate per 100 g.
 */
export const FALLBACK_SNACKS: PackagedSnack[] = [
  {
    code: 'demo-001',
    productName: 'Glucose Biscuits',
    brands: 'Illustrative sample (not a live product record)',
    novaGroup: 4,
    nutriScore: 'e',
    ironPer100gMg: 1.2,
    sugarPer100gG: 24,
    sodiumPer100gMg: 320,
    source: 'offline_fallback',
    swapSuggestionId: 'jaggery_til',
  },
  {
    code: 'demo-002',
    productName: 'Instant Masala Noodles',
    brands: 'Illustrative sample (not a live product record)',
    novaGroup: 4,
    nutriScore: 'd',
    ironPer100gMg: 2.0,
    sugarPer100gG: 4.5,
    sodiumPer100gMg: 1100,
    source: 'offline_fallback',
    swapSuggestionId: 'moong_dal',
  },
  {
    code: 'demo-003',
    productName: 'Sugary Fruit Drink',
    brands: 'Illustrative sample (not a live product record)',
    novaGroup: 4,
    nutriScore: 'e',
    ironPer100gMg: 0,
    sugarPer100gG: 11,
    sodiumPer100gMg: 15,
    source: 'offline_fallback',
    swapSuggestionId: 'guava',
  },
  {
    code: 'demo-004',
    productName: 'Fortified Corn Flakes',
    brands: 'Illustrative sample (not a live product record)',
    novaGroup: 3,
    nutriScore: 'b',
    ironPer100gMg: 8.0,
    sugarPer100gG: 8,
    sodiumPer100gMg: 480,
    source: 'offline_fallback',
    swapSuggestionId: 'chana_kala',
  },
  {
    code: 'demo-005',
    productName: 'Salted Potato Chips',
    brands: 'Illustrative sample (not a live product record)',
    novaGroup: 4,
    nutriScore: 'd',
    ironPer100gMg: 1.4,
    sugarPer100gG: 0.6,
    sodiumPer100gMg: 620,
    source: 'offline_fallback',
    swapSuggestionId: 'jaggery_til',
  },
  {
    code: 'demo-006',
    productName: 'Flavoured Milk Drink',
    brands: 'Illustrative sample (not a live product record)',
    novaGroup: 4,
    nutriScore: 'd',
    ironPer100gMg: 0.1,
    sugarPer100gG: 10,
    sodiumPer100gMg: 50,
    source: 'offline_fallback',
    swapSuggestionId: 'milk',
  },
];

/** Quick search chips. Queries stay in English because Open Food Facts indexes mostly English terms. */
export const EXAMPLE_SNACK_QUERIES: Array<{ query: string; label: { en: string; hi: string } }> = [
  { query: 'biscuits', label: { en: 'Biscuits', hi: 'बिस्किट' } },
  { query: 'instant noodles', label: { en: 'Noodles', hi: 'नूडल्स' } },
  { query: 'potato chips', label: { en: 'Chips', hi: 'चिप्स' } },
  { query: 'cornflakes', label: { en: 'Cornflakes', hi: 'कॉर्नफ्लेक्स' } },
  { query: 'fruit drink', label: { en: 'Fruit drink', hi: 'फ्रूट ड्रिंक' } },
  { query: 'flavoured milk', label: { en: 'Flavoured milk', hi: 'फ़्लेवर्ड दूध' } },
];
