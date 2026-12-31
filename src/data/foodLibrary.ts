import type { TranslationKey } from './i18n';
import { FOODS, getCustomFoods } from './foods';
import { IFCT_FOODS } from './ifctFoods';
import type { DietType, FoodCategory, FoodItem } from '../types/nutrition';

/**
 * The full searchable food library: 22 curated cooked staples + 542 IFCT 2017
 * foods (ICMR-NIN) + any custom foods the user added in this browser.
 *
 * Search is plain substring matching over English names, Hindi names, curated
 * Hinglish aliases and IFCT regional names. It is deterministic and local.
 */

export const LIBRARY_FOODS: FoodItem[] = [...FOODS, ...IFCT_FOODS];

/** Food counts shown in the picker. */
export const FOOD_LIBRARY_SIZE = LIBRARY_FOODS.length;
/** Foods shown in the picker: everything except drinks (chosen with Drink). */
export const BROWSE_FOOD_COUNT = LIBRARY_FOODS.filter((food) => food.category !== 'beverage').length;

export type BrowseCategory = FoodCategory | 'all';

export const CATEGORY_LABEL_KEYS: Record<FoodCategory, TranslationKey> = {
  grain: 'categoryGrain',
  legume: 'categoryLegume',
  green: 'categoryGreen',
  enhancer: 'categoryEnhancer',
  animal: 'categoryAnimal',
  fortified_or_misc: 'categoryMisc',
  beverage: 'categoryBeverage',
  vegetable: 'categoryVegetable',
  fruit: 'categoryFruit',
  dairy: 'categoryDairy',
  fish: 'categoryFish',
  nut_seed: 'categoryNutSeed',
  fat: 'categoryFat',
  spice: 'categorySpice',
  sweetener: 'categorySweetener',
};

export interface CategoryOption {
  id: BrowseCategory;
  labelKey: TranslationKey;
}

/** Groups offered in the food picker, in browsing order. */
export const BROWSE_CATEGORIES: CategoryOption[] = [
  { id: 'all', labelKey: 'categoryAll' },
  { id: 'grain', labelKey: 'categoryGrain' },
  { id: 'legume', labelKey: 'categoryLegume' },
  { id: 'vegetable', labelKey: 'categoryVegetable' },
  { id: 'green', labelKey: 'categoryGreen' },
  { id: 'fruit', labelKey: 'categoryFruit' },
  { id: 'dairy', labelKey: 'categoryDairy' },
  { id: 'animal', labelKey: 'categoryAnimal' },
  { id: 'fish', labelKey: 'categoryFish' },
  { id: 'nut_seed', labelKey: 'categoryNutSeed' },
  { id: 'fat', labelKey: 'categoryFat' },
  { id: 'spice', labelKey: 'categorySpice' },
  { id: 'sweetener', labelKey: 'categorySweetener' },
  { id: 'enhancer', labelKey: 'categoryEnhancer' },
  { id: 'fortified_or_misc', labelKey: 'categoryMisc' },
];

/** Categories a user can pick when adding their own food (drinks stay separate). */
export const CUSTOM_FOOD_CATEGORIES: FoodCategory[] = [
  'grain',
  'legume',
  'vegetable',
  'green',
  'fruit',
  'dairy',
  'animal',
  'fish',
  'nut_seed',
  'fat',
  'spice',
  'sweetener',
  'fortified_or_misc',
];

const CURATED_ORDER: ReadonlyMap<string, number> = new Map(FOODS.map((food, index) => [food.id, index]));

/** Lowercase and strip Latin combining marks so "mung" style spelling variants fold together. */
function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '');
}

interface Searchable {
  food: FoodItem;
  full: string;
  nameEn: string;
  nameHi: string;
  aliases: string[];
}

function searchable(food: FoodItem): Searchable {
  const nameEn = fold(food.name.en);
  const nameHi = fold(food.name.hi);
  const aliases = (food.aliases ?? []).map(fold);
  const parts = [
    nameEn,
    nameHi,
    ...aliases,
    fold(food.localNames ?? ''),
    fold(food.sourceCode ?? ''),
  ];
  return { food, full: parts.join(' | '), nameEn, nameHi, aliases };
}

/** Relevance score for one food; -1 means it does not match every token. */
function scoreMatch(entry: Searchable, query: string, tokens: string[]): number {
  for (const token of tokens) {
    if (!entry.full.includes(token)) return -1;
  }

  const { food, nameEn, nameHi, aliases } = entry;
  let score = food.popularity ?? 0;

  if (food.source === undefined || food.source === 'curated') score += 30;
  if (food.source === 'custom') score += 35;

  if (nameEn === query || nameHi === query) score += 120;
  else if (aliases.includes(query)) score += 100;
  else if (nameEn.startsWith(query) || nameHi.startsWith(query)) score += 70;
  else if (aliases.some((alias) => alias.startsWith(query))) score += 55;
  else if (nameEn.includes(query) || nameHi.includes(query)) score += 35;
  else if (aliases.some((alias) => alias.includes(query))) score += 20;

  for (const token of tokens) {
    if (nameEn.includes(token) || nameHi.includes(token)) score += 4;
    else if (aliases.some((alias) => alias.includes(token))) score += 2;
  }
  return score;
}

function dietAllows(food: FoodItem, diet: DietType | 'all'): boolean {
  if (diet === 'all') return true;
  return food.dietTags.includes(diet);
}

export interface FoodSearchOptions {
  query?: string;
  category?: BrowseCategory;
  diet?: DietType | 'all';
  /** Off by default: drinks are chosen with the Drink control. */
  includeBeverages?: boolean;
  limit?: number;
}

/**
 * Search the whole library. Every whitespace-separated token must appear
 * somewhere in the food's names, aliases, regional names or IFCT code.
 * With no query, everyday curated foods come first, then popular IFCT foods.
 */
export function searchFoods(options: FoodSearchOptions = {}): FoodItem[] {
  const query = fold((options.query ?? '').trim()).replace(/\s+/g, ' ');
  const tokens = query.split(' ').filter(Boolean);
  const category = options.category ?? 'all';
  const diet = options.diet ?? 'all';
  const includeBeverages = options.includeBeverages === true;

  const entries: Searchable[] = [];
  for (const food of [...FOODS, ...IFCT_FOODS, ...getCustomFoods()]) {
    if (!includeBeverages && food.category === 'beverage') continue;
    if (category !== 'all' && food.category !== category) continue;
    if (!dietAllows(food, diet)) continue;
    entries.push(searchable(food));
  }

  if (tokens.length === 0) {
    entries.sort((a, b) => {
      const curatedA = CURATED_ORDER.get(a.food.id);
      const curatedB = CURATED_ORDER.get(b.food.id);
      if (curatedA !== undefined && curatedB === undefined) return -1;
      if (curatedB !== undefined && curatedA === undefined) return 1;
      if (curatedA !== undefined && curatedB !== undefined) return curatedA - curatedB;
      const popDiff = (b.food.popularity ?? 0) - (a.food.popularity ?? 0);
      if (popDiff !== 0) return popDiff;
      return a.food.name.en.localeCompare(b.food.name.en);
    });
    const list = entries.map((entry) => entry.food);
    return options.limit !== undefined ? list.slice(0, options.limit) : list;
  }

  const scored: Array<{ food: FoodItem; score: number }> = [];
  for (const entry of entries) {
    const score = scoreMatch(entry, query, tokens);
    if (score >= 0) scored.push({ food: entry.food, score });
  }
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.food.name.en.localeCompare(b.food.name.en);
  });
  const list = scored.map((item) => item.food);
  return options.limit !== undefined ? list.slice(0, options.limit) : list;
}
