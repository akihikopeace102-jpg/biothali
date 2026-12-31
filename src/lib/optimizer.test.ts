import { describe, expect, it } from 'vitest';
import { getFood } from '../data/foods';
import type { DietType, ProfileId } from '../types/nutrition';
import { optimizeDailyPlan } from './optimizer';

const DIETS: DietType[] = ['vegetarian', 'eggetarian', 'mixed'];
const PROFILES: ProfileId[] = ['adolescent_girl', 'adolescent_boy', 'child', 'adult_woman'];

describe('optimizer: budget discipline', () => {
  it('never exceeds budgetInr when budget is at least ₹55 (default prices)', () => {
    for (const diet of DIETS) {
      for (const profile of PROFILES) {
        for (let budget = 55; budget <= 250; budget += 5) {
          const plan = optimizeDailyPlan(budget, diet, profile);
          expect(plan.withinBudget).toBe(true);
          expect(plan.totalCostInr).toBeLessThanOrEqual(budget + 1e-9);
          expect(plan.meals).toHaveLength(3);
          expect(plan.meals.map((m) => m.slot)).toEqual(['breakfast', 'lunch', 'dinner']);
          expect(plan.budgetInr).toBe(budget);
        }
      }
    }
  });

  it('reports meal costs, totals and absorbed iron consistently', () => {
    const plan = optimizeDailyPlan(90, 'vegetarian', 'adolescent_girl');
    const sumCost = plan.meals.reduce((sum, meal) => sum + meal.analysis.totalCostInr, 0);
    const sumRaw = plan.meals.reduce((sum, meal) => sum + meal.analysis.totalRawIronMg, 0);
    const sumAbsorbed = plan.meals.reduce((sum, meal) => sum + meal.analysis.estAbsorbedMidMg, 0);
    const sumProtein = plan.meals.reduce((sum, meal) => sum + meal.analysis.totalProteinG, 0);

    expect(plan.totalCostInr).toBeCloseTo(sumCost, 9);
    expect(plan.totalRawIronMg).toBeCloseTo(sumRaw, 9);
    expect(plan.totalEstAbsorbedMidMg).toBeCloseTo(sumAbsorbed, 9);
    expect(plan.totalProteinG).toBeCloseTo(sumProtein, 9);
  });

  it('is deterministic across repeated calls', () => {
    const first = optimizeDailyPlan(120, 'eggetarian', 'adolescent_boy');
    const second = optimizeDailyPlan(120, 'eggetarian', 'adolescent_boy');
    expect(second).toEqual(first);
  });

  it('respects price overrides in the plan total', () => {
    const base = optimizeDailyPlan(150, 'vegetarian', 'adult_woman');
    // Make every food very cheap: a larger or equal plan should now fit a tiny budget.
    const cheapOverrides: Record<string, number> = {};
    for (const id of [
      'roti_wheat',
      'rice_white',
      'poha',
      'ragi_roti',
      'bajra_roti',
      'toor_dal',
      'moong_dal',
      'chana_kala',
      'rajma',
      'soy_chunks',
      'palak',
      'methi',
      'lemon',
      'amla',
      'guava',
      'tomato_salad',
      'egg_boiled',
      'chicken_curry',
      'jaggery_til',
    ]) {
      cheapOverrides[id] = 1;
    }
    const cheap = optimizeDailyPlan(15, 'vegetarian', 'adult_woman', cheapOverrides);
    expect(cheap.withinBudget).toBe(true);
    expect(cheap.totalCostInr).toBeLessThanOrEqual(15 + 1e-9);
    expect(base.meals).toHaveLength(3);
    expect(cheap.meals).toHaveLength(3);
  });
});

describe('optimizer: diet safety', () => {
  it('returns strictly vegetarian foods when dietType is vegetarian', () => {
    for (const budget of [40, 55, 90, 150, 250]) {
      const plan = optimizeDailyPlan(budget, 'vegetarian', 'adolescent_girl');
      for (const meal of plan.meals) {
        for (const foodId of meal.foodIds) {
          const food = getFood(foodId);
          expect(food).toBeDefined();
          expect(food?.dietTags).toContain('vegetarian');
          expect(foodId).not.toBe('egg_boiled');
          expect(foodId).not.toBe('chicken_curry');
        }
      }
    }
  });

  it('never uses chicken for eggetarian and allows egg', () => {
    for (const budget of [40, 90, 250]) {
      const plan = optimizeDailyPlan(budget, 'eggetarian', 'adolescent_boy');
      const ids = plan.meals.flatMap((meal) => meal.foodIds);
      expect(ids).not.toContain('chicken_curry');
      for (const id of ids) {
        const food = getFood(id);
        expect(food?.dietTags).toContain('eggetarian');
      }
    }
  });

  it('allows only diet-valid foods for mixed diets too', () => {
    for (const budget of [40, 60, 90, 150]) {
      const plan = optimizeDailyPlan(budget, 'mixed', 'adult_woman');
      for (const meal of plan.meals) {
        for (const id of meal.foodIds) {
          const food = getFood(id);
          expect(food?.dietTags).toContain('mixed');
        }
      }
    }
  });
});

describe('optimizer: graceful edge cases', () => {
  it('handles an ultra-tight budget (₹20) without throwing and flags withinBudget false', () => {
    const plan = optimizeDailyPlan(20, 'vegetarian', 'adolescent_girl');
    expect(plan.withinBudget).toBe(false);
    expect(plan.budgetInr).toBe(20);
    expect(plan.meals).toHaveLength(3);
    expect(plan.totalCostInr).toBeCloseTo(52, 6);
    expect(plan.warnings.length).toBeGreaterThanOrEqual(1);
    expect(plan.warnings[0].en).toContain('₹52');
    expect(plan.warnings[0].en).toContain('₹32');
    expect(plan.warnings[0].hi).toContain('₹52');
    // The lowest-cost triple is returned rather than an empty or broken plan.
    expect(plan.totalEstAbsorbedMidMg).toBeGreaterThan(0);
  });

  it('handles ₹40 and ₹0 and negative and NaN budgets without throwing', () => {
    for (const budget of [40, 0, -50, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => optimizeDailyPlan(budget, 'mixed', 'child')).not.toThrow();
      const plan = optimizeDailyPlan(budget, 'mixed', 'child');
      expect(Number.isFinite(plan.totalCostInr)).toBe(true);
      expect(plan.meals).toHaveLength(3);
      if (budget < 52) {
        expect(plan.withinBudget).toBe(false);
      }
    }
  });

  it('accepts the maximum slider budget of ₹250 and returns a finite plan', () => {
    const plan = optimizeDailyPlan(250, 'mixed', 'adolescent_boy');
    expect(plan.withinBudget).toBe(true);
    expect(plan.totalCostInr).toBeLessThanOrEqual(250);
    expect(Number.isFinite(plan.totalEstAbsorbedMidMg)).toBe(true);
    expect(Number.isFinite(plan.totalRawIronMg)).toBe(true);
    expect(Number.isFinite(plan.totalProteinG)).toBe(true);
    expect(plan.warnings.every((warning) => warning.en.length > 0 && warning.hi.length > 0)).toBe(true);
  });

  it('soaks or sprouts legume and millet slots when possible', () => {
    const plan = optimizeDailyPlan(90, 'vegetarian', 'adolescent_girl');
    for (const meal of plan.meals) {
      const hasSproutable = meal.foodIds.some((id) => getFood(id)?.canSproutOrSoak === true);
      expect(meal.prepMethod).toBe(hasSproutable ? 'soaked_sprouted' : 'regular');
    }
  });
});


describe('optimizer: broader nutrition and flexible foods', () => {
  it('sums energy, calcium, vitamin C, fibre, zinc and folate across the three meals', () => {
    const plan = optimizeDailyPlan(120, 'vegetarian', 'adolescent_girl');
    const sum = (pick: (analysis: (typeof plan.meals)[number]['analysis']) => number) =>
      plan.meals.reduce((total, meal) => total + pick(meal.analysis), 0);
    expect(plan.totalEnergyKcal).toBeCloseTo(sum((a) => a.totalEnergyKcal), 9);
    expect(plan.totalCalciumMg).toBeCloseTo(sum((a) => a.totalCalciumMg), 9);
    expect(plan.totalVitaminCMg).toBeCloseTo(sum((a) => a.totalVitaminCMg), 9);
    expect(plan.totalFiberG).toBeCloseTo(sum((a) => a.totalFiberG), 9);
    expect(plan.totalZincMg).toBeCloseTo(sum((a) => a.totalZincMg), 9);
    expect(plan.totalFolateUg).toBeCloseTo(sum((a) => a.totalFolateUg), 9);
    expect(plan.totalEnergyKcal).toBeGreaterThan(0);
    expect(plan.totalCalciumMg).toBeGreaterThan(0);
    expect(plan.totalVitaminCMg).toBeGreaterThan(0);
    expect(plan.totalFiberG).toBeGreaterThan(0);
  });

  it('keeps every chosen food valid and diet-safe across profiles and budgets', () => {
    for (const diet of DIETS) {
      for (const profile of PROFILES) {
        for (const budget of [55, 90, 150, 250]) {
          const plan = optimizeDailyPlan(budget, diet, profile);
          for (const meal of plan.meals) {
            expect(meal.foodIds.length).toBeGreaterThan(0);
            for (const id of meal.foodIds) {
              const food = getFood(id);
              expect(food).toBeDefined();
              expect(food?.dietTags).toContain(diet);
              expect(Number.isFinite(food?.ironMg)).toBe(true);
            }
          }
        }
      }
    }
  });

  it('keeps the cheapest triple at ₹52 and every new template within diet rules', () => {
    const tight = optimizeDailyPlan(20, 'vegetarian', 'adolescent_girl');
    expect(tight.totalCostInr).toBeCloseTo(52, 6);
    for (const diet of DIETS) {
      const plan = optimizeDailyPlan(250, diet, 'adult_woman');
      expect(plan.withinBudget).toBe(true);
      expect(plan.meals).toHaveLength(3);
      for (const meal of plan.meals) {
        for (const id of meal.foodIds) {
          expect(getFood(id)?.dietTags).toContain(diet);
        }
      }
    }
  });
});
