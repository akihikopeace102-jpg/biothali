import { getFood } from '../data/foods';
import { formatInr, formatMg } from '../data/i18n';
import {
  MAX_SERVINGS,
  MIN_SERVINGS,
  type BeverageId,
  type EfficiencyTier,
  type FoodItem,
  type MealAnalysis,
  type MealInput,
} from '../types/nutrition';

/**
 * BioThali deterministic bioavailability engine.
 *
 * Every output is a conservative, literature-derived directional estimate for
 * educational meal planning. It is NOT a clinical measurement, NOT a diagnosis,
 * and NOT a replacement for prescribed iron and folic acid (IFA) supplements.
 *
 * The rules below are deliberately simple, transparent and side-effect free.
 * Source anchors: NIH StatPearls (heme 15% to 35%), Hurrell & Egli (non-heme 2% to
 * 20%), PMC9219084 (tea, Vitamin C, phytates and polyphenols).
 */

const HEME_BASE = { min: 0.15, mid: 0.23, max: 0.30 } as const;
const HEME_CALCIUM_FACTOR = 0.85;
const NON_HEME_BASE = 0.08;
const NON_HEME_MIN_CLAMP = 0.01;
const NON_HEME_MAX_CLAMP = 0.2;
const NON_HEME_BAND_LOW = 0.008;
const NON_HEME_BAND_HIGH = 0.22;
const CALCIUM_THRESHOLD_MG = 200;
const CALCIUM_NON_HEME_FACTOR = 0.82;
const SPROUT_RELIEF = 1.28;
const HEME_MEAL_BOOST = 1.25;
const CHAI_FACTOR = 0.25; // conservative 75% reduction (cited tea study: more than 85%)
const COFFEE_FACTOR = 0.45; // conservative 55% reduction

const PHYTATE_FACTOR: Record<FoodItem['phytateLevel'], number> = {
  none: 1,
  low: 1,
  moderate: 0.8,
  high: 0.65,
};

const PHYTATE_RANK: Record<FoodItem['phytateLevel'], number> = {
  none: 0,
  low: 1,
  moderate: 2,
  high: 3,
};

/** Upper bound for a single serving price override (sanity clamp for bad input). */
export const PRICE_OVERRIDE_CAP_INR = 100000;

const ENHANCER_UPGRADE_ORDER = ['lemon', 'amla', 'tomato_salad', 'guava'] as const;

type Blocker = MealAnalysis['activeBlockers'][number];
type Booster = MealAnalysis['activeBoosters'][number];
type Upgrade = NonNullable<MealAnalysis['cheapestUpgrade']>;

export interface MealEntry {
  food: FoodItem;
  /** Multiplier against the food's default serving; 1 means one serving. */
  servings: number;
}

interface CoreAnalysis {
  totalRawIronMg: number;
  hemeIronMg: number;
  nonHemeIronMg: number;
  totalVitaminCMg: number;
  totalProteinG: number;
  totalCalciumMg: number;
  totalCostInr: number;
  totalEnergyKcal: number;
  totalFatG: number;
  totalCarbsG: number;
  totalFiberG: number;
  totalZincMg: number;
  totalFolateUg: number;
  estAbsorbedMinMg: number;
  estAbsorbedMaxMg: number;
  estAbsorbedMidMg: number;
  effectivePctMid: number;
  efficiencyTier: EfficiencyTier;
  costPerHalfMgAbsorbedInr: number | null;
  activeBlockers: Blocker[];
  activeBoosters: Booster[];
}

function safeNumber(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

/**
 * Resolve the price of one serving. Invalid, negative or non-finite overrides
 * fall back to the default price; huge overrides are capped for sanity.
 */
export function resolvePrice(item: FoodItem, priceOverrides?: Record<string, number>): number {
  const override = priceOverrides ? priceOverrides[item.id] : undefined;
  if (typeof override === 'number' && Number.isFinite(override) && override >= 0) {
    return Math.min(override, PRICE_OVERRIDE_CAP_INR);
  }
  return item.defaultPriceInr;
}

/**
 * Normalise a servings value: default 1, rounded to 2 decimals, clamped to
 * [MIN_SERVINGS, MAX_SERVINGS]. Non-finite, zero and negative values fall back
 * to 1 so bad input can never wipe out a food or blow up the totals.
 */
export function normalizeServings(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 1;
  const rounded = Math.round(value * 100) / 100;
  return Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, rounded));
}

/** The servings multiplier for one item id in a meal (missing or invalid means 1). */
export function getItemServings(input: MealInput, id: string): number {
  return normalizeServings(input.servings?.[id]);
}

/**
 * Resolve the foods on the plate plus the selected beverage, each with its
 * servings multiplier. Unknown IDs are ignored, duplicate IDs are counted once,
 * and beverage-category foods are only counted through `input.beverage` so they
 * can never double-count.
 */
export function getMealEntries(input: MealInput): MealEntry[] {
  const seen = new Set<string>();
  const entries: MealEntry[] = [];

  for (const id of input.foodIds) {
    if (typeof id !== 'string' || seen.has(id)) continue;
    const food = getFood(id);
    if (!food || food.category === 'beverage') continue;
    seen.add(id);
    entries.push({ food, servings: getItemServings(input, food.id) });
  }

  const beverage: BeverageId = input.beverage;
  if (beverage === 'chai' || beverage === 'coffee' || beverage === 'milk') {
    const drink = getFood(beverage);
    if (drink && !seen.has(drink.id)) {
      seen.add(drink.id);
      entries.push({ food: drink, servings: getItemServings(input, drink.id) });
    }
  }

  return entries;
}

/** The foods alone, without their quantity, kept for existing callers. */
export function getMealItems(input: MealInput): FoodItem[] {
  return getMealEntries(input).map((entry) => entry.food);
}

function tierForPct(effectivePctMid: number): EfficiencyTier {
  if (effectivePctMid < 5) return 'low';
  if (effectivePctMid < 10) return 'moderate';
  return 'high';
}

function computeCore(input: MealInput): CoreAnalysis {
  const entries = getMealEntries(input);

  let totalRawIronMg = 0;
  let hemeIronMg = 0;
  let nonHemeIronMg = 0;
  let totalVitaminCMg = 0;
  let totalProteinG = 0;
  let totalCalciumMg = 0;
  let totalCostInr = 0;
  let totalEnergyKcal = 0;
  let totalFatG = 0;
  let totalCarbsG = 0;
  let totalFiberG = 0;
  let totalZincMg = 0;
  let totalFolateUg = 0;

  let worstPhytate: FoodItem['phytateLevel'] = 'none';
  let hasSproutable = false;

  for (const entry of entries) {
    const item = entry.food;
    const servings = entry.servings;
    const iron = safeNumber(item.ironMg) * servings;
    totalRawIronMg += iron;
    if (item.ironType === 'mixed_heme') {
      // Conservative simplification for mixed animal dishes: 40% heme, 60% non-heme.
      hemeIronMg += iron * 0.4;
      nonHemeIronMg += iron * 0.6;
    } else {
      // 'non_heme' foods and tiny amounts in 'none' foods are all non-heme iron.
      nonHemeIronMg += iron;
    }
    totalVitaminCMg += safeNumber(item.vitaminCMg) * servings;
    totalProteinG += safeNumber(item.proteinG) * servings;
    totalCalciumMg += safeNumber(item.calciumMg) * servings;
    totalCostInr += resolvePrice(item, input.priceOverrides) * servings;
    totalEnergyKcal += safeNumber(item.energyKcal) * servings;
    totalFatG += safeNumber(item.fatG) * servings;
    totalCarbsG += safeNumber(item.carbsG) * servings;
    totalFiberG += safeNumber(item.fiberG) * servings;
    totalZincMg += safeNumber(item.zincMg) * servings;
    totalFolateUg += safeNumber(item.folateUg) * servings;
    if (PHYTATE_RANK[item.phytateLevel] > PHYTATE_RANK[worstPhytate]) {
      worstPhytate = item.phytateLevel;
    }
    if (item.canSproutOrSoak) hasSproutable = true;
  }

  // --- Heme iron ---------------------------------------------------------
  const calciumActive = totalCalciumMg >= CALCIUM_THRESHOLD_MG;
  const hemeFactor = calciumActive ? HEME_CALCIUM_FACTOR : 1;
  const hemeMin = hemeIronMg * HEME_BASE.min * hemeFactor;
  const hemeMid = hemeIronMg * HEME_BASE.mid * hemeFactor;
  const hemeMax = hemeIronMg * HEME_BASE.max * hemeFactor;

  // --- Non-heme iron -----------------------------------------------------
  let rate = NON_HEME_BASE;

  // 1. Phytate penalty, softened for free by soaking or sprouting.
  let phytateFactor = PHYTATE_FACTOR[worstPhytate];
  let sproutedActive = false;
  if (phytateFactor < 1) {
    if (input.prepMethod === 'soaked_sprouted' && hasSproutable) {
      phytateFactor = Math.min(1, phytateFactor * SPROUT_RELIEF);
      sproutedActive = true;
    }
  }
  rate *= phytateFactor;
  const phytateActive = phytateFactor < 1;

  // 2. Vitamin C (ascorbic acid) in the same meal.
  const vitaminCActive = totalVitaminCMg >= 15;
  if (totalVitaminCMg >= 75) rate *= 2.1;
  else if (totalVitaminCMg >= 30) rate *= 1.7;
  else if (totalVitaminCMg >= 15) rate *= 1.45;
  else if (totalVitaminCMg >= 8) rate *= 1.18;

  // 3. Heme iron in the same meal modestly boosts non-heme uptake.
  const hemeActive = hemeIronMg > 0;
  if (hemeActive) rate *= HEME_MEAL_BOOST;

  // 4. Beverage polyphenol blockers.
  const teaActive = input.beverage === 'chai';
  const coffeeActive = input.beverage === 'coffee';
  if (teaActive) rate *= CHAI_FACTOR;
  if (coffeeActive) rate *= COFFEE_FACTOR;

  // 5. Calcium competition from dairy or a high-calcium combination.
  if (calciumActive) rate *= CALCIUM_NON_HEME_FACTOR;

  rate = Math.min(NON_HEME_MAX_CLAMP, Math.max(NON_HEME_MIN_CLAMP, rate));

  const nonHemeMid = nonHemeIronMg * rate;
  const nonHemeMin = nonHemeIronMg * Math.max(NON_HEME_BAND_LOW, rate * 0.72);
  const nonHemeMax = nonHemeIronMg * Math.min(NON_HEME_BAND_HIGH, rate * 1.28);

  const estAbsorbedMinMg = hemeMin + nonHemeMin;
  const estAbsorbedMidMg = hemeMid + nonHemeMid;
  const estAbsorbedMaxMg = hemeMax + nonHemeMax;
  const effectivePctMid = totalRawIronMg > 0 ? (estAbsorbedMidMg / totalRawIronMg) * 100 : 0;
  const efficiencyTier = tierForPct(effectivePctMid);
  const costPerHalfMgAbsorbedInr =
    estAbsorbedMidMg >= 0.05 ? totalCostInr / (estAbsorbedMidMg / 0.5) : null;

  // Fixed display order keeps UI output and tests deterministic. A plate with no
  // iron cannot have an active blocker or booster, so none are listed for it.
  const hasIron = totalRawIronMg > 0;
  const activeBlockers: Blocker[] = [];
  if (hasIron && teaActive) activeBlockers.push({ code: 'tea', label: { en: 'Tea polyphenols', hi: 'चाय के पॉलीफेनॉल' } });
  if (hasIron && coffeeActive) {
    activeBlockers.push({ code: 'coffee', label: { en: 'Coffee polyphenols', hi: 'कॉफी के पॉलीफेनॉल' } });
  }
  if (hasIron && calciumActive) {
    activeBlockers.push({ code: 'calcium', label: { en: 'Calcium competition', hi: 'कैल्शियम का मुकाबला' } });
  }
  if (hasIron && phytateActive) activeBlockers.push({ code: 'phytate', label: { en: 'Phytate load', hi: 'फाइटेट का बोझ' } });

  const activeBoosters: Booster[] = [];
  if (hasIron && vitaminCActive) activeBoosters.push({ code: 'vit_c', label: { en: 'Vitamin C pairing', hi: 'विटामिन C की जोड़ी' } });
  if (hasIron && sproutedActive) activeBoosters.push({ code: 'sprouted', label: { en: 'Soaked or sprouted', hi: 'भिगोया या अंकुरित' } });
  if (hasIron && hemeActive) activeBoosters.push({ code: 'heme', label: { en: 'Heme iron in meal', hi: 'भोजन में हीम आयरन' } });

  return {
    totalRawIronMg,
    hemeIronMg,
    nonHemeIronMg,
    totalVitaminCMg,
    totalProteinG,
    totalCalciumMg,
    totalCostInr,
    totalEnergyKcal,
    totalFatG,
    totalCarbsG,
    totalFiberG,
    totalZincMg,
    totalFolateUg,
    estAbsorbedMinMg,
    estAbsorbedMaxMg,
    estAbsorbedMidMg,
    effectivePctMid,
    efficiencyTier,
    costPerHalfMgAbsorbedInr,
    activeBlockers,
    activeBoosters,
  };
}

interface UpgradeCandidate {
  foodId: string;
  costAddedInr: number;
  gainMg: number;
  ratio: number;
  message: { en: string; hi: string };
}

function withBeverage(input: MealInput, beverage: BeverageId): MealInput {
  return { ...input, beverage };
}

function withExtraFood(input: MealInput, foodId: string): MealInput {
  return { ...input, foodIds: [...input.foodIds, foodId] };
}

/**
 * Find the single next fix with the best projected absorbed-iron gain per rupee:
 * removing chai or coffee if present, or adding a missing Vitamin C enhancer.
 * Removing chai or coffee saves money, so its cost denominator is floored at ₹1.
 */
function findCheapestUpgrade(input: MealInput, base: CoreAnalysis): Upgrade | null {
  if (base.totalRawIronMg <= 0) return null;

  const candidates: UpgradeCandidate[] = [];
  const gainFrom = (nextInput: MealInput): number => {
    const next = computeCore(nextInput).estAbsorbedMidMg;
    return Math.max(0, next - base.estAbsorbedMidMg);
  };

  const chai = getFood('chai');
  if (input.beverage === 'chai' && chai) {
    const gain = gainFrom(withBeverage(input, 'none'));
    const saving = resolvePrice(chai, input.priceOverrides) * getItemServings(input, chai.id);
    const savingEn = saving > 0 ? ` and saves ₹${formatInr(saving)}` : '';
    const savingHi = saving > 0 ? ` और ₹${formatInr(saving)} बचेंगे` : '';
    candidates.push({
      foodId: 'chai',
      costAddedInr: saving > 0 ? -saving : 0,
      gainMg: gain,
      ratio: gain / Math.max(1, saving),
      message: {
        en: `Skip chai with this meal: it frees up about +${formatMg(gain)} mg of absorbed iron${savingEn}.`,
        hi: `इस भोजन के साथ चाय छोड़ें: इससे लगभग +${formatMg(gain)} मि.ग्रा. आयरन अवशोषित होगा${savingHi}।`,
      },
    });
  }

  const coffee = getFood('coffee');
  if (input.beverage === 'coffee' && coffee) {
    const gain = gainFrom(withBeverage(input, 'none'));
    const saving = resolvePrice(coffee, input.priceOverrides) * getItemServings(input, coffee.id);
    const savingEn = saving > 0 ? ` and saves ₹${formatInr(saving)}` : '';
    const savingHi = saving > 0 ? ` और ₹${formatInr(saving)} बचेंगे` : '';
    candidates.push({
      foodId: 'coffee',
      costAddedInr: saving > 0 ? -saving : 0,
      gainMg: gain,
      ratio: gain / Math.max(1, saving),
      message: {
        en: `Skip coffee with this meal: it frees up about +${formatMg(gain)} mg of absorbed iron${savingEn}.`,
        hi: `इस भोजन के साथ कॉफी छोड़ें: इससे लगभग +${formatMg(gain)} मि.ग्रा. आयरन अवशोषित होगा${savingHi}।`,
      },
    });
  }

  const currentIds = new Set(getMealItems(input).map((item) => item.id));
  for (const enhancerId of ENHANCER_UPGRADE_ORDER) {
    if (currentIds.has(enhancerId)) continue;
    const enhancer = getFood(enhancerId);
    if (!enhancer) continue;
    const cost = resolvePrice(enhancer, input.priceOverrides);
    const gain = gainFrom(withExtraFood(input, enhancerId));
    candidates.push({
      foodId: enhancerId,
      costAddedInr: cost,
      gainMg: gain,
      ratio: gain / Math.max(1, cost),
      message: {
        en: `Add ${enhancer.name.en} to this meal: about +${formatMg(gain)} mg more absorbed iron for ₹${formatInr(cost)} extra.`,
        hi: `इस भोजन में ${enhancer.name.hi} जोड़ें: सिर्फ़ ₹${formatInr(cost)} अतिरिक्त में लगभग +${formatMg(gain)} मि.ग्रा. ज़्यादा आयरन अवशोषित होगा।`,
      },
    });
  }

  let best: UpgradeCandidate | null = null;
  for (const candidate of candidates) {
    if (candidate.gainMg <= 0.0005) continue;
    if (!best || candidate.ratio > best.ratio + 1e-12) {
      best = candidate;
    }
  }
  if (!best) return null;

  return {
    foodId: best.foodId,
    costAddedInr: Math.round(best.costAddedInr * 100) / 100,
    projectedGainMg: Math.round(best.gainMg * 100) / 100,
    message: best.message,
  };
}

/**
 * Analyze one meal (plate + beverage + prep method + optional price overrides).
 * Pure and deterministic: the same input always returns the same estimate.
 */
export function analyzeMeal(input: MealInput): MealAnalysis {
  const core = computeCore(input);
  return {
    ...core,
    cheapestUpgrade: findCheapestUpgrade(input, core),
  };
}

export function emptyMealAnalysis(): MealAnalysis {
  return analyzeMeal({ foodIds: [], beverage: 'none', prepMethod: 'regular' });
}
