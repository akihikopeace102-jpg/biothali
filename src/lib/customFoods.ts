import { CUSTOM_FOOD_CATEGORIES } from '../data/foodLibrary';
import { FOOD_BY_ID, IFCT_BY_ID } from '../data/foods';
import type { DietType, FoodCategory, FoodItem } from '../types/nutrition';

/**
 * User-added foods (home dishes that are not in IFCT 2017, family recipes,
 * packaged items). They live only in this browser's localStorage and never
 * leave the device. Values are entered by the user and labelled as estimates.
 */

export const CUSTOM_FOODS_STORAGE_KEY = 'biothali.customFoods.v1';
export const MAX_CUSTOM_FOODS = 200;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type CustomDietKind = 'veg' | 'egg' | 'nonveg';

export interface CustomFoodInput {
  name: string;
  servingLabel?: string;
  category: FoodCategory;
  dietKind: CustomDietKind;
  ironMg: number;
  proteinG: number;
  vitaminCMg: number;
  calciumMg: number;
  energyKcal: number;
  fiberG?: number;
  priceInr: number;
  phytateLevel: FoodItem['phytateLevel'];
}

const PHYTATE_LEVELS: ReadonlyArray<FoodItem['phytateLevel']> = ['none', 'low', 'moderate', 'high'];
const IRON_TYPES: ReadonlyArray<FoodItem['ironType']> = ['non_heme', 'mixed_heme', 'none'];
const DIET_VALUES: ReadonlyArray<DietType> = ['vegetarian', 'eggetarian', 'mixed'];

let sequence = 0;

function clampNumber(value: number | undefined, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0;
  return Math.min(max, Math.round(value * 100) / 100);
}

function dietFor(kind: CustomDietKind): { dietTags: DietType[]; ironType: FoodItem['ironType'] } {
  if (kind === 'veg') {
    return { dietTags: ['vegetarian', 'eggetarian', 'mixed'], ironType: 'non_heme' };
  }
  if (kind === 'egg') {
    return { dietTags: ['eggetarian', 'mixed'], ironType: 'non_heme' };
  }
  return { dietTags: ['mixed'], ironType: 'mixed_heme' };
}

/**
 * Build a FoodItem from a custom food form. Values are rounded and capped for
 * sanity. Throws a plain Error when the name is empty or the category is not
 * one of the plate categories.
 */
export function makeCustomFood(
  input: CustomFoodInput,
  options: { now?: number; nonce?: string } = {},
): FoodItem {
  const name = String(input.name ?? '').trim().replace(/\s+/g, ' ').slice(0, 80);
  if (!name) throw new Error('Food name is required');
  if (!CUSTOM_FOOD_CATEGORIES.includes(input.category)) {
    throw new Error('Unknown food category');
  }

  const ironMg = clampNumber(input.ironMg, 10000);
  const { dietTags, ironType: baseIronType } = dietFor(input.dietKind);
  const ironType: FoodItem['ironType'] = ironMg > 0 ? baseIronType : 'none';
  const label = String(input.servingLabel ?? '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const phytateLevel = PHYTATE_LEVELS.includes(input.phytateLevel) ? input.phytateLevel : 'low';
  const now = options.now ?? Date.now();
  sequence += 1;
  const nonce = (options.nonce ?? `${now.toString(36)}${sequence.toString(36)}`).replace(/[^a-z0-9]/gi, '').toLowerCase();

  return {
    id: `custom_${nonce || 'food'}${options.nonce ? '' : `_${sequence.toString(36)}`}`,
    name: { en: name, hi: name },
    servingLabel: label ? { en: label, hi: label } : { en: '1 serving', hi: '1 सर्विंग' },
    category: input.category,
    dietTags,
    ironMg,
    ironType,
    vitaminCMg: clampNumber(input.vitaminCMg, 10000),
    proteinG: clampNumber(input.proteinG, 500),
    phytateLevel,
    polyphenolBlocker: false,
    calciumMg: clampNumber(input.calciumMg, 20000),
    defaultPriceInr: clampNumber(input.priceInr, 100000),
    canSproutOrSoak: false,
    note: {
      en: 'Your own entry. Values are estimates you entered in this browser, not lab measurements.',
      hi: 'यह आपकी ख़ुद की प्रविष्टि है। मान आपने इस ब्राउज़र में भरे हैं, ये प्रयोगशाला की जाँच नहीं हैं।',
    },
    energyKcal: clampNumber(input.energyKcal, 10000),
    fatG: 0,
    carbsG: 0,
    fiberG: clampNumber(input.fiberG, 500),
    zincMg: 0,
    folateUg: 0,
    phytateMg: 0,
    source: 'custom',
    aliases: [],
    popularity: 85,
  };
}

function safeString(value: unknown, max = 100): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function safeNumber(value: unknown, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return 0;
  return Math.min(max, Math.round(value * 100) / 100);
}

/** Validate one stored entry; returns null when it cannot be trusted. */
function sanitizeStoredFood(raw: unknown): FoodItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  if (typeof item.id !== 'string' || !/^custom_[a-z0-9_]+$/.test(item.id)) return null;
  if (item.source !== 'custom') return null;
  if (typeof item.category !== 'string' || !CUSTOM_FOOD_CATEGORIES.includes(item.category as FoodCategory)) {
    return null;
  }
  if (!item.name || typeof item.name !== 'object') return null;
  const name = item.name as Record<string, unknown>;
  const nameEn = safeString(name.en, 80);
  const nameHi = safeString(name.hi, 80) || nameEn;
  if (!nameEn) return null;
  if (!item.servingLabel || typeof item.servingLabel !== 'object') return null;
  const label = item.servingLabel as Record<string, unknown>;
  const labelEn = safeString(label.en, 60) || '1 serving';
  const labelHi = safeString(label.hi, 60) || labelEn;
  if (!Array.isArray(item.dietTags)) return null;
  const dietTags = (item.dietTags as unknown[]).filter((tag): tag is DietType =>
    typeof tag === 'string' && DIET_VALUES.includes(tag as DietType),
  );
  if (dietTags.length === 0) return null;
  if (typeof item.ironType !== 'string' || !IRON_TYPES.includes(item.ironType as FoodItem['ironType'])) {
    return null;
  }
  if (
    typeof item.phytateLevel !== 'string' ||
    !PHYTATE_LEVELS.includes(item.phytateLevel as FoodItem['phytateLevel'])
  ) {
    return null;
  }
  const note =
    item.note && typeof item.note === 'object'
      ? {
          en: safeString((item.note as Record<string, unknown>).en, 240) || 'Your own entry.',
          hi: safeString((item.note as Record<string, unknown>).hi, 240) || 'आपकी ख़ुद की प्रविष्टि।',
        }
      : { en: 'Your own entry.', hi: 'आपकी ख़ुद की प्रविष्टि।' };
  const aliases = Array.isArray(item.aliases)
    ? (item.aliases as unknown[])
        .filter((alias): alias is string => typeof alias === 'string')
        .map((alias) => alias.trim().slice(0, 60))
        .filter(Boolean)
        .slice(0, 20)
    : [];

  return {
    id: item.id,
    name: { en: nameEn, hi: nameHi },
    servingLabel: { en: labelEn, hi: labelHi },
    category: item.category as FoodCategory,
    dietTags,
    ironMg: safeNumber(item.ironMg, 10000),
    ironType: item.ironType as FoodItem['ironType'],
    vitaminCMg: safeNumber(item.vitaminCMg, 10000),
    proteinG: safeNumber(item.proteinG, 500),
    phytateLevel: item.phytateLevel as FoodItem['phytateLevel'],
    polyphenolBlocker: false,
    calciumMg: safeNumber(item.calciumMg, 20000),
    defaultPriceInr: safeNumber(item.defaultPriceInr, 100000),
    canSproutOrSoak: false,
    note,
    energyKcal: safeNumber(item.energyKcal, 10000),
    fatG: safeNumber(item.fatG, 500),
    carbsG: safeNumber(item.carbsG, 1000),
    fiberG: safeNumber(item.fiberG, 500),
    zincMg: safeNumber(item.zincMg, 1000),
    folateUg: safeNumber(item.folateUg, 100000),
    phytateMg: safeNumber(item.phytateMg, 100000),
    source: 'custom',
    aliases,
    popularity: 85,
  };
}

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    // Private browsing or blocked storage: custom foods stay in memory only.
  }
  return null;
}

export function loadCustomFoods(storage: StorageLike | null = defaultStorage()): FoodItem[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(CUSTOM_FOODS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const foods: FoodItem[] = [];
    const seen = new Set<string>();
    for (const entry of parsed) {
      const food = sanitizeStoredFood(entry);
      if (!food || seen.has(food.id)) continue;
      if (FOOD_BY_ID.has(food.id) || IFCT_BY_ID.has(food.id)) continue;
      seen.add(food.id);
      foods.push(food);
      if (foods.length >= MAX_CUSTOM_FOODS) break;
    }
    return foods;
  } catch {
    return [];
  }
}

export function saveCustomFoods(
  foods: FoodItem[],
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(CUSTOM_FOODS_STORAGE_KEY, JSON.stringify(foods.slice(0, MAX_CUSTOM_FOODS)));
  } catch {
    // Storage full or blocked: the foods still work for this session.
  }
}
