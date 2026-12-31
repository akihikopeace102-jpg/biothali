import { describe, expect, it } from 'vitest';
import {
  CUSTOM_FOODS_STORAGE_KEY,
  MAX_CUSTOM_FOODS,
  loadCustomFoods,
  makeCustomFood,
  saveCustomFoods,
  type CustomFoodInput,
  type StorageLike,
} from './customFoods';

const BASE: CustomFoodInput = {
  name: '  Homemade Idli  ',
  servingLabel: '2 idlis (120 g)',
  category: 'grain',
  dietKind: 'veg',
  ironMg: 1.2,
  proteinG: 4.5,
  vitaminCMg: 0,
  calciumMg: 30,
  energyKcal: 160,
  fiberG: 1.2,
  priceInr: 18,
  phytateLevel: 'moderate',
};

class MemoryStorage implements StorageLike {
  map = new Map<string, string>();
  failWrites = false;
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    if (this.failWrites) throw new Error('QuotaExceeded');
    this.map.set(key, value);
  }
}

describe('custom foods: makeCustomFood', () => {
  it('builds a labelled custom food with trimmed names and diet tags', () => {
    const food = makeCustomFood(BASE, { now: 1700000000000, nonce: 'idli1' });
    expect(food.id).toBe('custom_idli1');
    expect(food.source).toBe('custom');
    expect(food.name).toEqual({ en: 'Homemade Idli', hi: 'Homemade Idli' });
    expect(food.servingLabel.en).toBe('2 idlis (120 g)');
    expect(food.category).toBe('grain');
    expect(food.dietTags).toEqual(['vegetarian', 'eggetarian', 'mixed']);
    expect(food.ironType).toBe('non_heme');
    expect(food.ironMg).toBe(1.2);
    expect(food.proteinG).toBe(4.5);
    expect(food.energyKcal).toBe(160);
    expect(food.fiberG).toBe(1.2);
    expect(food.defaultPriceInr).toBe(18);
    expect(food.phytateLevel).toBe('moderate');
    expect(food.note.en).toContain('estimates');
    expect(food.servingG).toBeUndefined();
  });

  it('uses a bilingual default serving label when none is given', () => {
    const food = makeCustomFood({ ...BASE, servingLabel: '   ' }, { nonce: 'x1' });
    expect(food.servingLabel).toEqual({ en: '1 serving', hi: '1 सर्विंग' });
  });

  it('maps egg and non-veg diet kinds safely', () => {
    const egg = makeCustomFood({ ...BASE, dietKind: 'egg' }, { nonce: 'egg1' });
    expect(egg.dietTags).toEqual(['eggetarian', 'mixed']);
    expect(egg.ironType).toBe('non_heme');

    const meat = makeCustomFood({ ...BASE, dietKind: 'nonveg' }, { nonce: 'meat1' });
    expect(meat.dietTags).toEqual(['mixed']);
    expect(meat.ironType).toBe('mixed_heme');

    const zeroIron = makeCustomFood({ ...BASE, ironMg: 0, dietKind: 'nonveg' }, { nonce: 'zero1' });
    expect(zeroIron.ironType).toBe('none');
  });

  it('clamps unreasonable numbers and rejects empty names or drink categories', () => {
    const food = makeCustomFood(
      {
        ...BASE,
        name: 'x'.repeat(200),
        ironMg: 1e12,
        proteinG: Number.NaN,
        calciumMg: -5,
        priceInr: Number.POSITIVE_INFINITY,
        phytateLevel: 'nonsense' as CustomFoodInput['phytateLevel'],
      },
      { nonce: 'clamp1' },
    );
    expect(food.name.en.length).toBeLessThanOrEqual(80);
    expect(food.ironMg).toBe(10000);
    expect(food.proteinG).toBe(0);
    expect(food.calciumMg).toBe(0);
    expect(food.defaultPriceInr).toBe(0);
    expect(food.phytateLevel).toBe('low');

    expect(() => makeCustomFood({ ...BASE, name: '   ' })).toThrow();
    expect(() =>
      makeCustomFood({ ...BASE, category: 'beverage' }),
    ).toThrow();
  });

  it('generates unique ids even without an explicit nonce', () => {
    const a = makeCustomFood(BASE);
    const b = makeCustomFood(BASE);
    expect(a.id).not.toBe(b.id);
    expect(a.id).toMatch(/^custom_[a-z0-9_]+$/);
  });
});

describe('custom foods: storage', () => {
  it('saves and loads custom foods through a storage implementation', () => {
    const storage = new MemoryStorage();
    const food = makeCustomFood(BASE, { nonce: 'idli2' });
    saveCustomFoods([food], storage);
    expect(storage.getItem(CUSTOM_FOODS_STORAGE_KEY)).toContain('custom_idli2');
    const loaded = loadCustomFoods(storage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0]).toEqual(food);
  });

  it('returns an empty list for missing, corrupt or non-array storage', () => {
    const storage = new MemoryStorage();
    expect(loadCustomFoods(storage)).toEqual([]);
    storage.map.set(CUSTOM_FOODS_STORAGE_KEY, '{not json');
    expect(loadCustomFoods(storage)).toEqual([]);
    storage.map.set(CUSTOM_FOODS_STORAGE_KEY, JSON.stringify({ id: 'custom_x' }));
    expect(loadCustomFoods(storage)).toEqual([]);
  });

  it('drops tampered, duplicate and built-in-colliding entries and caps the list', () => {
    const storage = new MemoryStorage();
    const good = makeCustomFood(BASE, { nonce: 'good1' });
    const badId = { ...good, id: 'ifct_f006' };
    const badSource = { ...good, id: 'custom_bad2', source: 'curated' };
    const badCategory = { ...good, id: 'custom_bad3', category: 'beverage' };
    const badName = { ...good, id: 'custom_bad4', name: { en: '  ', hi: 'x' } };
    storage.map.set(
      CUSTOM_FOODS_STORAGE_KEY,
      JSON.stringify([null, 'x', good, good, badId, badSource, badCategory, badName]),
    );
    const loaded = loadCustomFoods(storage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('custom_good1');

    const many = Array.from({ length: MAX_CUSTOM_FOODS + 5 }, (_, index) =>
      makeCustomFood(BASE, { nonce: `bulk${index}` }),
    );
    saveCustomFoods(many, storage);
    expect(loadCustomFoods(storage)).toHaveLength(MAX_CUSTOM_FOODS);
  });

  it('never throws when storage is unavailable or full', () => {
    const storage = new MemoryStorage();
    storage.failWrites = true;
    const food = makeCustomFood(BASE, { nonce: 'nofail' });
    expect(() => saveCustomFoods([food], storage)).not.toThrow();
    expect(loadCustomFoods(null)).toEqual([]);
    expect(() => saveCustomFoods([food], null)).not.toThrow();
  });
});
