import { describe, expect, it } from 'vitest';
import type { MealInput } from '../types/nutrition';
import {
  analyzeMeal,
  getItemServings,
  getMealEntries,
  getMealItems,
  normalizeServings,
  resolvePrice,
} from './bioavailability';
import { MAX_SERVINGS, MIN_SERVINGS } from '../types/nutrition';
import { getFood } from '../data/foods';

function meal(overrides: Partial<MealInput> = {}): MealInput {
  return {
    foodIds: ['toor_dal', 'roti_wheat'],
    beverage: 'none',
    prepMethod: 'regular',
    ...overrides,
  };
}

describe('bioavailability: beverage blockers', () => {
  it('reduces estimated absorbed iron by more than 60% when chai replaces no drink', () => {
    const base = analyzeMeal(meal());
    const withChai = analyzeMeal(meal({ beverage: 'chai' }));

    const reduction = (base.estAbsorbedMidMg - withChai.estAbsorbedMidMg) / base.estAbsorbedMidMg;
    expect(reduction).toBeGreaterThan(0.6);
    expect(withChai.activeBlockers.map((b) => b.code)).toContain('tea');
    expect(withChai.activeBlockers.map((b) => b.code)).not.toContain('coffee');
  });

  it('reduces estimated absorbed iron with coffee (less harshly than chai)', () => {
    const base = analyzeMeal(meal());
    const withCoffee = analyzeMeal(meal({ beverage: 'coffee' }));
    const withChai = analyzeMeal(meal({ beverage: 'chai' }));

    expect(withCoffee.estAbsorbedMidMg).toBeLessThan(base.estAbsorbedMidMg);
    expect(withCoffee.estAbsorbedMidMg).toBeGreaterThan(withChai.estAbsorbedMidMg);
    expect(withCoffee.activeBlockers.map((b) => b.code)).toContain('coffee');
    expect(withCoffee.totalRawIronMg).toBeCloseTo(base.totalRawIronMg, 10);
  });

  it('triggers the calcium blocker when milk is taken with the meal', () => {
    const withMilk = analyzeMeal(meal({ beverage: 'milk' }));
    const withoutMilk = analyzeMeal(meal());

    expect(withMilk.totalCalciumMg).toBeGreaterThanOrEqual(200);
    expect(withMilk.activeBlockers.map((b) => b.code)).toContain('calcium');
    expect(withMilk.estAbsorbedMidMg).toBeLessThan(withoutMilk.estAbsorbedMidMg);
  });
});

describe('bioavailability: Vitamin C enhancers', () => {
  it('adding lemon strictly increases estimated absorbed iron on a plant meal', () => {
    const base = analyzeMeal(meal());
    const withLemon = analyzeMeal(meal({ foodIds: ['toor_dal', 'roti_wheat', 'lemon'] }));

    expect(withLemon.estAbsorbedMidMg).toBeGreaterThan(base.estAbsorbedMidMg);
    expect(withLemon.activeBoosters.map((b) => b.code)).toContain('vit_c');
    expect(withLemon.effectivePctMid).toBeGreaterThan(base.effectivePctMid);
  });

  it('adding amla strictly increases estimated absorbed iron on a plant meal', () => {
    const base = analyzeMeal(meal());
    const withAmla = analyzeMeal(meal({ foodIds: ['toor_dal', 'roti_wheat', 'amla'] }));

    expect(withAmla.estAbsorbedMidMg).toBeGreaterThan(base.estAbsorbedMidMg);
    expect(withAmla.estAbsorbedMidMg).toBeGreaterThan(
      analyzeMeal(meal({ foodIds: ['toor_dal', 'roti_wheat', 'lemon'] })).estAbsorbedMidMg,
    );
    expect(withAmla.activeBoosters.map((b) => b.code)).toContain('vit_c');
  });

  it('does not add the Vitamin C booster below 15 mg', () => {
    const result = analyzeMeal({ foodIds: ['methi', 'roti_wheat'], beverage: 'none', prepMethod: 'regular' });
    // Methi brings 12 mg Vitamin C: the gentle 1.18x tier applies, but no booster badge.
    expect(result.totalVitaminCMg).toBe(12);
    expect(result.activeBoosters.map((b) => b.code)).not.toContain('vit_c');
    expect(result.effectivePctMid).toBeCloseTo(0.08 * 0.65 * 1.18 * 100, 6);
  });
});

describe('bioavailability: soaking and sprouting', () => {
  it('strictly increases estimated absorbed iron on a high-phytate meal', () => {
    const regular = analyzeMeal({
      foodIds: ['chana_kala', 'roti_wheat'],
      beverage: 'none',
      prepMethod: 'regular',
    });
    const sprouted = analyzeMeal({
      foodIds: ['chana_kala', 'roti_wheat'],
      beverage: 'none',
      prepMethod: 'soaked_sprouted',
    });

    expect(sprouted.estAbsorbedMidMg).toBeGreaterThan(regular.estAbsorbedMidMg);
    expect(sprouted.activeBoosters.map((b) => b.code)).toContain('sprouted');
    expect(sprouted.activeBlockers.map((b) => b.code)).toContain('phytate');
  });

  it('changes nothing when no food on the plate can be soaked or sprouted', () => {
    const regular = analyzeMeal({ foodIds: ['roti_wheat', 'lemon'], beverage: 'none', prepMethod: 'regular' });
    const soaked = analyzeMeal({
      foodIds: ['roti_wheat', 'lemon'],
      beverage: 'none',
      prepMethod: 'soaked_sprouted',
    });

    expect(soaked.estAbsorbedMidMg).toBeCloseTo(regular.estAbsorbedMidMg, 12);
    expect(soaked.activeBoosters.map((b) => b.code)).not.toContain('sprouted');
  });

  it('caps the sprouting relief at removing the phytate penalty', () => {
    // Moderate phytate x 0.80 x 1.28 would exceed 1; it must cap at 1.0.
    const soaked = analyzeMeal({ foodIds: ['moong_dal', 'lemon'], beverage: 'none', prepMethod: 'soaked_sprouted' });
    expect(soaked.activeBlockers.map((b) => b.code)).not.toContain('phytate');
    // No phytate penalty left: 8% base x 1.45 (17 mg Vitamin C) = 11.6%.
    expect(soaked.effectivePctMid).toBeCloseTo(0.08 * 1.45 * 100, 6);
  });
});

describe('bioavailability: prices and rupee efficiency', () => {
  it('applies price overrides to total cost and cost per 0.5 mg absorbed iron', () => {
    const base = analyzeMeal(meal());
    const edited = analyzeMeal(
      meal({
        priceOverrides: { toor_dal: 20, roti_wheat: 10 },
      }),
    );

    expect(base.totalCostInr).toBe(18);
    expect(edited.totalCostInr).toBe(30);
    expect(edited.estAbsorbedMidMg).toBeCloseTo(base.estAbsorbedMidMg, 12);
    expect(edited.costPerHalfMgAbsorbedInr).not.toBeNull();
    expect(edited.costPerHalfMgAbsorbedInr as number).toBeCloseTo(
      (30 * 0.5) / edited.estAbsorbedMidMg,
      6,
    );
    expect((edited.costPerHalfMgAbsorbedInr as number) / (base.costPerHalfMgAbsorbedInr as number)).toBeCloseTo(
      30 / 18,
      6,
    );
  });

  it('clamps invalid price overrides safely', () => {
    const chai = getFood('chai');
    const roti = getFood('roti_wheat');
    expect(chai && roti).toBeTruthy();
    if (!chai || !roti) return;

    expect(resolvePrice(chai, { chai: -5 })).toBe(8);
    expect(resolvePrice(chai, { chai: Number.NaN })).toBe(8);
    expect(resolvePrice(chai, { chai: Number.POSITIVE_INFINITY })).toBe(8);
    expect(resolvePrice(chai, { chai: 0 })).toBe(0);
    expect(resolvePrice(chai, { chai: 9999999 })).toBe(100000);

    const zeroCost = analyzeMeal(meal({ priceOverrides: { toor_dal: 0, roti_wheat: 0 } }));
    expect(zeroCost.totalCostInr).toBe(0);
    expect(zeroCost.costPerHalfMgAbsorbedInr).toBe(0);

    const invalidCost = analyzeMeal(meal({ priceOverrides: { toor_dal: -10, roti_wheat: Number.NaN } }));
    expect(invalidCost.totalCostInr).toBe(18);
  });
});

describe('bioavailability: iron accounting', () => {
  it('counts egg iron as non-heme, not heme', () => {
    const eggs = analyzeMeal({ foodIds: ['egg_boiled'], beverage: 'none', prepMethod: 'regular' });
    expect(eggs.hemeIronMg).toBe(0);
    expect(eggs.nonHemeIronMg).toBeCloseTo(1.8, 10);
    expect(eggs.activeBoosters.map((b) => b.code)).not.toContain('heme');
  });

  it('splits mixed chicken iron into 40% heme and 60% non-heme and boosts non-heme uptake', () => {
    const chicken = analyzeMeal({ foodIds: ['chicken_curry'], beverage: 'none', prepMethod: 'regular' });
    expect(chicken.totalRawIronMg).toBeCloseTo(1.3, 10);
    expect(chicken.hemeIronMg).toBeCloseTo(0.52, 10);
    expect(chicken.nonHemeIronMg).toBeCloseTo(0.78, 10);
    expect(chicken.activeBoosters.map((b) => b.code)).toContain('heme');
    expect(chicken.estAbsorbedMidMg).toBeCloseTo(0.52 * 0.23 + 0.78 * 0.08 * 1.25, 10);
  });

  it('keeps the absorption band ordered (min <= mid <= max)', () => {
    const samples: MealInput[] = [
      meal(),
      meal({ beverage: 'chai' }),
      { foodIds: ['chicken_curry', 'roti_wheat', 'amla'], beverage: 'milk', prepMethod: 'regular' },
      { foodIds: ['soy_chunks', 'palak', 'guava'], beverage: 'coffee', prepMethod: 'soaked_sprouted' },
    ];
    for (const input of samples) {
      const result = analyzeMeal(input);
      expect(result.estAbsorbedMinMg).toBeLessThanOrEqual(result.estAbsorbedMidMg + 1e-12);
      expect(result.estAbsorbedMidMg).toBeLessThanOrEqual(result.estAbsorbedMaxMg + 1e-12);
      expect(result.effectivePctMid).toBeGreaterThanOrEqual(1 - 1e-9);
      expect(result.effectivePctMid).toBeLessThanOrEqual(20 + 1e-9);
    }
  });
});

describe('bioavailability: empty plate and edge cases', () => {
  it('shows clean zeros and N/A instead of NaN or Infinity for an empty plate', () => {
    const empty = analyzeMeal({ foodIds: [], beverage: 'none', prepMethod: 'regular' });

    expect(empty.totalRawIronMg).toBe(0);
    expect(empty.estAbsorbedMidMg).toBe(0);
    expect(empty.effectivePctMid).toBe(0);
    expect(empty.efficiencyTier).toBe('low');
    expect(empty.costPerHalfMgAbsorbedInr).toBeNull();
    expect(empty.cheapestUpgrade).toBeNull();
    expect(empty.activeBlockers).toEqual([]);
    expect(empty.activeBoosters).toEqual([]);

    const numericValues = [
      empty.totalRawIronMg,
      empty.hemeIronMg,
      empty.nonHemeIronMg,
      empty.totalVitaminCMg,
      empty.totalProteinG,
      empty.totalCalciumMg,
      empty.totalCostInr,
      empty.estAbsorbedMinMg,
      empty.estAbsorbedMidMg,
      empty.estAbsorbedMaxMg,
      empty.effectivePctMid,
    ];
    for (const value of numericValues) {
      expect(Number.isFinite(value)).toBe(true);
    }
  });

  it('ignores unknown food ids, dedupes repeated ids and never double-counts beverages', () => {
    const once = analyzeMeal({ foodIds: ['roti_wheat'], beverage: 'none', prepMethod: 'regular' });
    const messy = analyzeMeal({
      foodIds: ['roti_wheat', 'roti_wheat', 'not_a_food', 'chai'],
      beverage: 'none',
      prepMethod: 'regular',
    });
    expect(messy.totalRawIronMg).toBeCloseTo(once.totalRawIronMg, 12);
    expect(messy.totalCostInr).toBe(once.totalCostInr);

    const chaiAsFoodAndDrink = getMealItems({
      foodIds: ['roti_wheat', 'chai'],
      beverage: 'chai',
      prepMethod: 'regular',
    });
    expect(chaiAsFoodAndDrink.filter((item) => item.id === 'chai')).toHaveLength(1);
    expect(chaiAsFoodAndDrink.reduce((sum, item) => sum + item.calciumMg, 0)).toBe(80);
  });

  it('returns null cost efficiency when absorbed iron is below 0.05 mg', () => {
    // Milk alone has no iron.
    const milkOnly = analyzeMeal({ foodIds: [], beverage: 'milk', prepMethod: 'regular' });
    expect(milkOnly.estAbsorbedMidMg).toBe(0);
    expect(milkOnly.costPerHalfMgAbsorbedInr).toBeNull();
    expect(milkOnly.activeBlockers).toEqual([]);
  });

  it('lists no blockers or boosters on a zero-iron plate, even with chai', () => {
    const chaiOnly = analyzeMeal({ foodIds: [], beverage: 'chai', prepMethod: 'regular' });
    expect(chaiOnly.totalRawIronMg).toBe(0);
    expect(chaiOnly.estAbsorbedMidMg).toBe(0);
    expect(chaiOnly.activeBlockers).toEqual([]);
    expect(chaiOnly.activeBoosters).toEqual([]);
    expect(chaiOnly.cheapestUpgrade).toBeNull();
  });

  it('classifies efficiency tiers at 5% and 10% boundaries', () => {
    // Dal + roti + chai: 0.08 x 0.65 x 0.25 = 1.3% -> low.
    expect(analyzeMeal(meal({ beverage: 'chai' })).efficiencyTier).toBe('low');
    // Moong dal + lemon (soaked): 8% x 1.45 = 11.6% -> high.
    const high = analyzeMeal({
      foodIds: ['moong_dal', 'lemon'],
      beverage: 'none',
      prepMethod: 'soaked_sprouted',
    });
    expect(high.efficiencyTier).toBe('high');
    // Chana + roti sprouted: 8% x (0.65 x 1.28) = 6.656% -> moderate.
    const moderate = analyzeMeal({
      foodIds: ['chana_kala', 'roti_wheat'],
      beverage: 'none',
      prepMethod: 'soaked_sprouted',
    });
    expect(moderate.efficiencyTier).toBe('moderate');
  });
});

describe('bioavailability: smartest next move', () => {
  it('prioritises skipping chai when chai is the active blocker', () => {
    const withChai = analyzeMeal(meal({ beverage: 'chai' }));
    const upgrade = withChai.cheapestUpgrade;

    expect(upgrade).not.toBeNull();
    if (!upgrade) return;
    expect(upgrade.foodId).toBe('chai');
    expect(upgrade.costAddedInr).toBe(-8);
    expect(upgrade.projectedGainMg).toBeGreaterThan(0);

    const applied = analyzeMeal(meal({ beverage: 'none' }));
    expect(applied.estAbsorbedMidMg - withChai.estAbsorbedMidMg).toBeCloseTo(upgrade.projectedGainMg, 2);
    expect(applied.totalCostInr).toBeLessThan(withChai.totalCostInr);
  });

  it('suggests a Vitamin C enhancer for a plain plant meal', () => {
    const base = analyzeMeal(meal());
    const upgrade = base.cheapestUpgrade;

    expect(upgrade).not.toBeNull();
    if (!upgrade) return;
    expect(['lemon', 'amla', 'tomato_salad', 'guava']).toContain(upgrade.foodId);
    expect(upgrade.costAddedInr).toBeGreaterThanOrEqual(0);
    expect(upgrade.projectedGainMg).toBeGreaterThan(0);
    expect(upgrade.message.en.length).toBeGreaterThan(10);
    expect(upgrade.message.hi.length).toBeGreaterThan(10);

    const applied = analyzeMeal(meal({ foodIds: ['toor_dal', 'roti_wheat', upgrade.foodId] }));
    expect(applied.estAbsorbedMidMg).toBeGreaterThan(base.estAbsorbedMidMg);
  });

  it('never reports a negative zero or a saving when chai is priced at ₹0', () => {
    const freeChai = analyzeMeal(
      meal({
        beverage: 'chai',
        priceOverrides: { chai: 0 },
      }),
    );
    const upgrade = freeChai.cheapestUpgrade;
    expect(upgrade).not.toBeNull();
    if (!upgrade) return;
    expect(upgrade.foodId).toBe('chai');
    expect(upgrade.costAddedInr).toBe(0);
    expect(Object.is(upgrade.costAddedInr, -0)).toBe(false);
    expect(upgrade.message.en).not.toContain('saves');
    expect(upgrade.message.hi).not.toContain('बचेंगे');
    expect(upgrade.message.en).toContain('0.16');
  });

  it('does not suggest an enhancer that is already on the plate', () => {
    const withLemon = analyzeMeal(meal({ foodIds: ['toor_dal', 'roti_wheat', 'lemon'] }));
    expect(withLemon.cheapestUpgrade?.foodId).not.toBe('lemon');
  });

  it('returns a deterministic upgrade across repeated calls', () => {
    const first = analyzeMeal(meal());
    const second = analyzeMeal(meal());
    expect(second).toEqual(first);
  });
});


describe('bioavailability: per-food servings', () => {
  it('normalizes missing, tiny, huge and invalid servings safely', () => {
    expect(normalizeServings(undefined)).toBe(1);
    expect(normalizeServings(Number.NaN)).toBe(1);
    expect(normalizeServings(0)).toBe(1);
    expect(normalizeServings(-4)).toBe(1);
    expect(normalizeServings(0.001)).toBe(MIN_SERVINGS);
    expect(normalizeServings(1.236)).toBe(1.24);
    expect(normalizeServings(2)).toBe(2);
    expect(normalizeServings(999)).toBe(MAX_SERVINGS);
    expect(getItemServings({ foodIds: [], beverage: 'none', prepMethod: 'regular', servings: { roti_wheat: 2.5 } }, 'roti_wheat')).toBe(2.5);
    expect(getItemServings({ foodIds: [], beverage: 'none', prepMethod: 'regular' }, 'roti_wheat')).toBe(1);
  });

  it('leaves a meal without servings identical to the old behaviour', () => {
    const base = analyzeMeal(meal());
    const withOnes = analyzeMeal(meal({ servings: { toor_dal: 1, roti_wheat: 1 } }));
    expect(withOnes).toEqual(base);
  });

  it('scales iron, cost, protein, energy and absorbed iron by servings', () => {
    const base = analyzeMeal(meal());
    const doubled = analyzeMeal(meal({ servings: { toor_dal: 2 } }));
    const dal = getFood('toor_dal')!;

    expect(doubled.totalRawIronMg).toBeCloseTo(base.totalRawIronMg + dal.ironMg, 9);
    expect(doubled.totalCostInr).toBeCloseTo(base.totalCostInr + dal.defaultPriceInr, 9);
    expect(doubled.totalProteinG).toBeCloseTo(base.totalProteinG + dal.proteinG, 9);
    expect(doubled.totalEnergyKcal).toBeCloseTo(base.totalEnergyKcal + (dal.energyKcal ?? 0), 9);
    expect(doubled.totalFiberG).toBeCloseTo(base.totalFiberG + (dal.fiberG ?? 0), 9);
    expect(doubled.estAbsorbedMidMg).toBeGreaterThan(base.estAbsorbedMidMg);
  });

  it('scales half servings and clamps extreme values', () => {
    const base = analyzeMeal(meal());
    const half = analyzeMeal(meal({ servings: { toor_dal: 0.5 } }));
    const dal = getFood('toor_dal')!;
    expect(half.totalRawIronMg).toBeCloseTo(base.totalRawIronMg - dal.ironMg / 2, 9);
    expect(half.totalCostInr).toBeCloseTo(base.totalCostInr - dal.defaultPriceInr / 2, 9);

    const huge = analyzeMeal(meal({ servings: { toor_dal: 999 } }));
    const maxed = analyzeMeal(meal({ servings: { toor_dal: MAX_SERVINGS } }));
    expect(huge.totalRawIronMg).toBeCloseTo(maxed.totalRawIronMg, 9);
    expect(huge.totalRawIronMg).toBeLessThan(1e6);
  });

  it('scales selected beverages and price overrides with their servings', () => {
    const mealWithChai: MealInput = {
      foodIds: ['toor_dal', 'roti_wheat'],
      beverage: 'chai',
      prepMethod: 'regular',
    };
    const base = analyzeMeal(mealWithChai);
    const chai = getFood('chai')!;
    const chaiPrice = resolvePrice(chai, undefined);
    const doubled = analyzeMeal({ ...mealWithChai, servings: { chai: 2 } });
    expect(doubled.totalCostInr).toBeCloseTo(base.totalCostInr + chaiPrice, 9);

    const overridden = analyzeMeal({
      ...mealWithChai,
      priceOverrides: { chai: 10 },
      servings: { chai: 3 },
    });
    expect(overridden.totalCostInr).toBeCloseTo(base.totalCostInr - chaiPrice + 30, 9);
  });

  it('lists entries with dedupe, valid foods only and the beverage last', () => {
    const input: MealInput = {
      foodIds: ['toor_dal', 'roti_wheat', 'toor_dal', 'not_a_food', 'chai'],
      beverage: 'milk',
      prepMethod: 'regular',
      servings: { toor_dal: 1.5, milk: 2, chai: 5, missing: 9 },
    };
    const entries = getMealEntries(input);
    expect(entries.map((entry) => entry.food.id)).toEqual(['toor_dal', 'roti_wheat', 'milk']);
    expect(entries.find((entry) => entry.food.id === 'toor_dal')?.servings).toBe(1.5);
    expect(entries.find((entry) => entry.food.id === 'roti_wheat')?.servings).toBe(1);
    expect(entries.find((entry) => entry.food.id === 'milk')?.servings).toBe(2);
    // getMealItems keeps its old contract: no drink unless it is the beverage.
    expect(getMealItems(input).map((food) => food.id)).toEqual(['toor_dal', 'roti_wheat', 'milk']);
  });

  it('adds IFCT 2017 and custom foods to the plate totals', () => {
    const potatoMeal: MealInput = {
      foodIds: ['ifct_f006', 'ifct_f006', 'unknown_food'],
      beverage: 'none',
      prepMethod: 'regular',
      servings: { ifct_f006: 2 },
    };
    const result = analyzeMeal(potatoMeal);
    const potato = getFood('ifct_f006')!;
    expect(result.totalRawIronMg).toBeCloseTo(potato.ironMg * 2, 9);
    expect(result.totalCostInr).toBeCloseTo(potato.defaultPriceInr * 2, 9);
    expect(result.totalEnergyKcal).toBeCloseTo((potato.energyKcal ?? 0) * 2, 9);
    expect(result.totalProteinG).toBeCloseTo(potato.proteinG * 2, 9);
  });
});
