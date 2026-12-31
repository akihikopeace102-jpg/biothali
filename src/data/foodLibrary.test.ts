import { afterEach, describe, expect, it } from 'vitest';
import { t } from './i18n';
import {
  BROWSE_CATEGORIES,
  BROWSE_FOOD_COUNT,
  FOOD_LIBRARY_SIZE,
  LIBRARY_FOODS,
  searchFoods,
} from './foodLibrary';
import { FOODS, getCustomFoods, getFood, registerCustomFoods } from './foods';
import { IFCT_FOODS } from './ifctFoods';
import type { FoodItem } from '../types/nutrition';

function fakeCustomFood(overrides: Partial<FoodItem> = {}): FoodItem {
  return {
    id: 'custom_testfood',
    name: { en: 'Test Sprout Chaat', hi: 'टेस्ट स्प्राउट चाट' },
    servingLabel: { en: '1 bowl', hi: '1 कटोरी' },
    category: 'vegetable',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 2.5,
    ironType: 'non_heme',
    vitaminCMg: 8,
    proteinG: 4,
    phytateLevel: 'low',
    polyphenolBlocker: false,
    calciumMg: 40,
    defaultPriceInr: 25,
    canSproutOrSoak: false,
    note: { en: 'User entry', hi: 'उपयोगकर्ता प्रविष्टि' },
    source: 'custom',
    ...overrides,
  };
}

afterEach(() => {
  registerCustomFoods([]);
});

describe('IFCT 2017 food library', () => {
  it('loads all 542 foods with unique ids and valid nutrition', () => {
    expect(IFCT_FOODS).toHaveLength(542);
    const ids = new Set(IFCT_FOODS.map((food) => food.id));
    expect(ids.size).toBe(542);

    for (const food of IFCT_FOODS) {
      expect(food.id.startsWith('ifct_')).toBe(true);
      expect(food.source).toBe('ifct2017');
      expect(food.sourceCode).toBeTruthy();
      expect(food.name.en.length).toBeGreaterThan(0);
      expect(food.name.hi.length).toBeGreaterThan(0);
      expect(food.servingLabel.en.length).toBeGreaterThan(0);
      expect(food.dietTags.length).toBeGreaterThan(0);
      expect(Number.isFinite(food.ironMg)).toBe(true);
      expect(Number.isFinite(food.proteinG)).toBe(true);
      expect(Number.isFinite(food.energyKcal)).toBe(true);
      expect(Number.isFinite(food.defaultPriceInr)).toBe(true);
      expect(food.ironMg).toBeGreaterThanOrEqual(0);
      expect(food.proteinG).toBeGreaterThanOrEqual(0);
      expect(food.energyKcal).toBeGreaterThan(0);
      expect(food.defaultPriceInr).toBeGreaterThan(0);
    }
  });

  it('exposes representative IFCT staples with sourced per-serving values', () => {
    const potato = getFood('ifct_f006');
    expect(potato?.name.hi).toBe('आलू');
    expect(potato?.category).toBe('vegetable');
    expect(potato?.ironMg).toBeCloseTo(0.57, 2);
    expect(potato?.defaultPriceInr).toBe(4);
    expect(getFood('ifct_c033')?.name.hi).toBe('पालक');
    expect(getFood('ifct_l002')?.servingLabel.en).toContain('200 ml');
    expect(getFood('ifct_t013')?.name.en).toMatch(/Ghee/i);
    expect(getFood('ifct_t013')?.energyKcal).toBeGreaterThan(0);
    expect(getFood('ifct_not_a_code')).toBeUndefined();
  });

  it('combines curated, IFCT and custom foods in the library', () => {
    expect(FOOD_LIBRARY_SIZE).toBe(FOODS.length + IFCT_FOODS.length);
    expect(FOOD_LIBRARY_SIZE).toBeGreaterThanOrEqual(560);
    expect(LIBRARY_FOODS).toHaveLength(FOOD_LIBRARY_SIZE);
    expect(BROWSE_FOOD_COUNT).toBe(FOOD_LIBRARY_SIZE - 3);
    expect(searchFoods({})).toHaveLength(BROWSE_FOOD_COUNT);
  });
});

describe('food search', () => {
  it('finds potato and other everyday foods by English, Hindi and Hinglish', () => {
    const byAloo = searchFoods({ query: 'aloo' });
    expect(byAloo.length).toBeGreaterThan(0);
    expect(byAloo[0].name.en).toMatch(/Potato/i);
    expect(byAloo.some((food) => food.id === 'ifct_f006')).toBe(true);

    const byHindi = searchFoods({ query: 'आलू' });
    expect(byHindi[0].id).toBe('ifct_f006');

    expect(searchFoods({ query: 'palak' }).some((food) => food.id === 'ifct_c033' || food.name.en === 'Palak')).toBe(
      true,
    );
    expect(searchFoods({ query: 'paneer' }).some((food) => food.id === 'ifct_l003')).toBe(true);
    expect(searchFoods({ query: 'poha' }).some((food) => food.id === 'ifct_a011')).toBe(true);
  });

  it('requires every query token and returns nothing for gibberish', () => {
    const both = searchFoods({ query: 'potato brown' });
    expect(both.some((food) => food.id === 'ifct_f006')).toBe(true);
    for (const food of both) {
      const haystack = `${food.name.en} ${food.name.hi} ${(food.aliases ?? []).join(' ')} ${food.localNames ?? ''}`.toLowerCase();
      expect(haystack).toContain('potato');
      expect(haystack).toContain('brown');
    }
    expect(searchFoods({ query: 'zzzznotafood' })).toEqual([]);
  });

  it('filters by category and diet, and hides drinks by default', () => {
    const vegetables = searchFoods({ category: 'vegetable' });
    expect(vegetables.length).toBeGreaterThan(40);
    expect(vegetables.every((food) => food.category === 'vegetable')).toBe(true);
    expect(vegetables.some((food) => food.id === 'ifct_f006')).toBe(true);

    const vegOnly = searchFoods({ query: 'rohu', diet: 'vegetarian' });
    expect(vegOnly.some((food) => food.id === 'ifct_s006')).toBe(false);
    const mixed = searchFoods({ query: 'rohu', diet: 'mixed' });
    expect(mixed.some((food) => food.id === 'ifct_s006')).toBe(true);
    expect(mixed.every((food) => food.dietTags.includes('mixed'))).toBe(true);

    const noDrinks = searchFoods({});
    expect(noDrinks.some((food) => food.category === 'beverage')).toBe(false);
    const withDrinks = searchFoods({ includeBeverages: true });
    expect(withDrinks.some((food) => food.category === 'beverage')).toBe(true);
  });

  it('puts everyday curated foods first when there is no query', () => {
    const results = searchFoods({});
    expect(results[0].id).toBe('roti_wheat');
    const firstIfctIndex = results.findIndex((food) => food.source === 'ifct2017');
    const lastCuratedIndex = results.reduce((last, food, index) => (food.source === 'curated' ? index : last), -1);
    expect(firstIfctIndex).toBeGreaterThan(lastCuratedIndex);
  });

  it('respects a result limit without changing ordering', () => {
    const all = searchFoods({ category: 'vegetable' });
    const limited = searchFoods({ category: 'vegetable', limit: 5 });
    expect(limited).toEqual(all.slice(0, 5));
  });

  it('finds custom foods and removes them after unregistering', () => {
    registerCustomFoods([fakeCustomFood()]);
    const results = searchFoods({ query: 'sprout chaat' });
    expect(results[0].id).toBe('custom_testfood');
    expect(getFood('custom_testfood')?.name.en).toBe('Test Sprout Chaat');
    expect(getCustomFoods()).toHaveLength(1);

    registerCustomFoods([]);
    expect(searchFoods({ query: 'sprout chaat' })).toEqual([]);
    expect(getFood('custom_testfood')).toBeUndefined();
  });
});

describe('browse categories', () => {
  it('has a translated label in both languages for every category', () => {
    for (const category of BROWSE_CATEGORIES) {
      for (const lang of ['en', 'hi'] as const) {
        const label = t(lang, category.labelKey);
        expect(label).not.toBe(category.labelKey);
        expect(label.length).toBeGreaterThan(0);
      }
    }
  });
});
