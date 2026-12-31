import { getFood } from '../data/foods';
import { formatInr, formatMg } from '../data/i18n';
import { PROFILE_BY_ID, PROFILE_PRESETS } from '../data/presets';
import type {
  DailyPlan,
  DailyPlanMeal,
  DietType,
  MealAnalysis,
  MealSlot,
  PrepMethod,
  ProfileId,
  ProfilePreset,
} from '../types/nutrition';
import { analyzeMeal } from './bioavailability';

export const DEFAULT_BUDGET_INR = 90;
export const MIN_BUDGET_INR = 40;
export const MAX_BUDGET_INR = 250;
export const BUDGET_STEP_INR = 5;

interface MealTemplate {
  id: string;
  title: { en: string; hi: string };
  foodIds: string[];
}

const BREAKFAST_TEMPLATES: MealTemplate[] = [
  { id: 'b_poha', title: { en: 'Poha with lemon', hi: 'नींबू वाला पोहा' }, foodIds: ['poha', 'lemon'] },
  {
    id: 'b_bajra_methi',
    title: { en: 'Bajra roti with methi', hi: 'बाजरे की रोटी और मेथी' },
    foodIds: ['bajra_roti', 'methi'],
  },
  {
    id: 'b_moong_salad',
    title: { en: 'Moong dal bowl with tomato salad', hi: 'मूंग दाल और टमाटर-प्याज सलाद' },
    foodIds: ['moong_dal', 'tomato_salad'],
  },
  {
    id: 'b_egg_roti',
    title: { en: 'Boiled eggs with wheat roti', hi: 'उबले अंडे और गेहूँ की रोटी' },
    foodIds: ['egg_boiled', 'roti_wheat'],
  },
  {
    id: 'b_ragi_chikki',
    title: { en: 'Ragi roti with peanut-jaggery chikki', hi: 'रागी की रोटी और मूंगफली गुड़ चिक्की' },
    foodIds: ['ragi_roti', 'jaggery_til'],
  },
  {
    id: 'b_milk_banana',
    title: { en: 'Milk with banana', hi: 'दूध और केला' },
    foodIds: ['ifct_l002', 'ifct_e009'],
  },
  {
    id: 'b_aloo_poha',
    title: { en: 'Aloo poha with lemon', hi: 'आलू पोहा और नींबू' },
    foodIds: ['ifct_f006', 'ifct_a011', 'ifct_e033'],
  },
];

const LUNCH_TEMPLATES: MealTemplate[] = [
  {
    id: 'l_toor_roti_salad',
    title: { en: 'Toor dal, wheat roti and tomato salad', hi: 'अरहर दाल, गेहूँ की रोटी और टमाटर-प्याज सलाद' },
    foodIds: ['toor_dal', 'roti_wheat', 'tomato_salad'],
  },
  {
    id: 'l_chana_roti_lemon',
    title: { en: 'Kala chana, wheat roti and lemon', hi: 'काला चना, गेहूँ की रोटी और नींबू' },
    foodIds: ['chana_kala', 'roti_wheat', 'lemon'],
  },
  {
    id: 'l_rajma_rice_lemon',
    title: { en: 'Rajma, rice and lemon', hi: 'राजमा, चावल और नींबू' },
    foodIds: ['rajma', 'rice_white', 'lemon'],
  },
  {
    id: 'l_palak_roti_amla',
    title: { en: 'Palak sabzi, wheat roti and amla', hi: 'पालक की सब्ज़ी, गेहूँ की रोटी और आंवला' },
    foodIds: ['palak', 'roti_wheat', 'amla'],
  },
  {
    id: 'l_soy_rice_salad',
    title: { en: 'Soy chunks, rice and tomato salad', hi: 'सोया चंक्स, चावल और टमाटर-प्याज सलाद' },
    foodIds: ['soy_chunks', 'rice_white', 'tomato_salad'],
  },
  {
    id: 'l_chicken_roti_salad',
    title: {
      en: 'Homestyle chicken, wheat roti and tomato salad',
      hi: 'घर का चिकन, गेहूँ की रोटी और टमाटर-प्याज सलाद',
    },
    foodIds: ['chicken_curry', 'roti_wheat', 'tomato_salad'],
  },
  {
    id: 'l_paneer_roti_salad',
    title: { en: 'Paneer bhurji, wheat roti and tomato salad', hi: 'पनीर भुर्जी, गेहूँ की रोटी और टमाटर-प्याज सलाद' },
    foodIds: ['ifct_l003', 'roti_wheat', 'tomato_salad'],
  },
  {
    id: 'l_rohu_rice_lemon',
    title: { en: 'Rohu fish curry, rice and lemon', hi: 'रोहू मछली, चावल और नींबू' },
    foodIds: ['ifct_s006', 'rice_white', 'lemon'],
  },
];

const DINNER_TEMPLATES: MealTemplate[] = [
  {
    id: 'd_moong_roti_lemon',
    title: { en: 'Moong dal, wheat roti and lemon', hi: 'मूंग दाल, गेहूँ की रोटी और नींबू' },
    foodIds: ['moong_dal', 'roti_wheat', 'lemon'],
  },
  {
    id: 'd_methi_bajra_amla',
    title: { en: 'Methi sabzi, bajra roti and amla', hi: 'मेथी की सब्ज़ी, बाजरे की रोटी और आंवला' },
    foodIds: ['methi', 'bajra_roti', 'amla'],
  },
  {
    id: 'd_chana_roti_salad',
    title: { en: 'Kala chana, wheat roti and tomato salad', hi: 'काला चना, गेहूँ की रोटी और टमाटर-प्याज सलाद' },
    foodIds: ['chana_kala', 'roti_wheat', 'tomato_salad'],
  },
  {
    id: 'd_palak_roti_lemon',
    title: { en: 'Palak sabzi, wheat roti and lemon', hi: 'पालक की सब्ज़ी, गेहूँ की रोटी और नींबू' },
    foodIds: ['palak', 'roti_wheat', 'lemon'],
  },
  {
    id: 'd_soy_roti_amla',
    title: { en: 'Soy chunks, wheat roti and amla', hi: 'सोया चंक्स, गेहूँ की रोटी और आँवला' },
    foodIds: ['soy_chunks', 'roti_wheat', 'amla'],
  },
  {
    id: 'd_palak_paneer_roti',
    title: { en: 'Palak paneer with wheat roti', hi: 'पालक पनीर और गेहूँ की रोटी' },
    foodIds: ['palak', 'ifct_l003', 'roti_wheat'],
  },
  {
    id: 'd_rohu_rice_salad',
    title: { en: 'Rohu fish curry, rice and tomato salad', hi: 'रोहू मछली, चावल और टमाटर-प्याज सलाद' },
    foodIds: ['ifct_s006', 'rice_white', 'tomato_salad'],
  },
  {
    id: 'd_peanut_roti_amla',
    title: { en: 'Peanut chutney, wheat roti and amla', hi: 'मूंगफली की चटनी, गेहूँ की रोटी और आँवला' },
    foodIds: ['ifct_h012', 'roti_wheat', 'amla'],
  },
];

interface EvaluatedMeal {
  slot: MealSlot;
  template: MealTemplate;
  prepMethod: PrepMethod;
  analysis: MealAnalysis;
}

interface EvaluatedTriple {
  meals: [EvaluatedMeal, EvaluatedMeal, EvaluatedMeal];
  cost: number;
  absorbedMid: number;
  rawIron: number;
  protein: number;
  energyKcal: number;
  calciumMg: number;
  vitaminCMg: number;
  fiberG: number;
  zincMg: number;
  folateUg: number;
  score: number;
}

function templateAllowed(template: MealTemplate, dietType: DietType): boolean {
  return template.foodIds.every((id) => {
    const food = getFood(id);
    return food !== undefined && food.dietTags.includes(dietType);
  });
}

/** Legume and millet slots always get free soaking or sprouting. */
function preferredPrep(foodIds: string[]): PrepMethod {
  const sproutable = foodIds.some((id) => getFood(id)?.canSproutOrSoak === true);
  return sproutable ? 'soaked_sprouted' : 'regular';
}

const templateCache = new Map<string, EvaluatedMeal>();
const TEMPLATE_CACHE_LIMIT = 400;

function overridesKey(priceOverrides?: Record<string, number>): string {
  if (!priceOverrides) return '';
  return Object.keys(priceOverrides)
    .sort()
    .map((id) => `${id}=${priceOverrides[id]}`)
    .join('&');
}

function evaluateTemplate(
  slot: MealSlot,
  template: MealTemplate,
  priceOverrides?: Record<string, number>,
): EvaluatedMeal {
  // Templates and their analyses are deterministic, so repeated plan calls
  // (budget slider moves, profile switches, tests) reuse cached evaluations.
  const key = `${slot}:${template.id}:${overridesKey(priceOverrides)}`;
  const cached = templateCache.get(key);
  if (cached) return cached;

  const prepMethod = preferredPrep(template.foodIds);
  const analysis = analyzeMeal({
    foodIds: template.foodIds,
    beverage: 'none',
    prepMethod,
    priceOverrides,
  });
  const evaluated: EvaluatedMeal = { slot, template, prepMethod, analysis };
  if (templateCache.size >= TEMPLATE_CACHE_LIMIT) {
    const oldest = templateCache.keys().next().value;
    if (oldest !== undefined) templateCache.delete(oldest);
  }
  templateCache.set(key, evaluated);
  return evaluated;
}

function mainFoodIds(foodIds: string[]): Set<string> {
  const mains = new Set<string>();
  for (const id of foodIds) {
    const food = getFood(id);
    if (food && (food.category === 'grain' || food.category === 'legume')) {
      mains.add(id);
    }
  }
  return mains;
}

/** +0.5 for each pair of meals that does not repeat the same main grain or legume. Max 1.5. */
function varietyBonus(meals: [EvaluatedMeal, EvaluatedMeal, EvaluatedMeal]): number {
  const sets = meals.map((meal) => mainFoodIds(meal.template.foodIds));
  let bonus = 0;
  for (let i = 0; i < sets.length; i += 1) {
    for (let j = i + 1; j < sets.length; j += 1) {
      let sharesMain = false;
      sets[i].forEach((id) => {
        if (sets[j].has(id)) sharesMain = true;
      });
      if (!sharesMain) bonus += 0.5;
    }
  }
  return bonus;
}

function sumMeals(meals: EvaluatedMeal[], pick: (analysis: MealAnalysis) => number): number {
  return meals.reduce((sum, meal) => sum + pick(meal.analysis), 0);
}

/** Partial credit ratio against an educational planning reference, capped. */
function credit(value: number, reference: number, cap = 1): number {
  if (!(reference > 0) || !(value > 0)) return 0;
  return Math.min(cap, value / reference);
}

/**
 * Score one breakfast + lunch + dinner combination for a balanced day, not
 * iron alone: absorbed iron, protein, calcium, vitamin C, fibre, energy and
 * variety all contribute. Every ratio is capped so one very large number cannot
 * drown the rest. Deterministic.
 */
function evaluateTriple(
  breakfast: EvaluatedMeal,
  lunch: EvaluatedMeal,
  dinner: EvaluatedMeal,
  profile: ProfilePreset,
): EvaluatedTriple {
  const meals: [EvaluatedMeal, EvaluatedMeal, EvaluatedMeal] = [breakfast, lunch, dinner];
  const cost = sumMeals(meals, (a) => a.totalCostInr);
  const absorbedMid = sumMeals(meals, (a) => a.estAbsorbedMidMg);
  const rawIron = sumMeals(meals, (a) => a.totalRawIronMg);
  const protein = sumMeals(meals, (a) => a.totalProteinG);
  const energyKcal = sumMeals(meals, (a) => a.totalEnergyKcal);
  const calciumMg = sumMeals(meals, (a) => a.totalCalciumMg);
  const vitaminCMg = sumMeals(meals, (a) => a.totalVitaminCMg);
  const fiberG = sumMeals(meals, (a) => a.totalFiberG);
  const zincMg = sumMeals(meals, (a) => a.totalZincMg);
  const folateUg = sumMeals(meals, (a) => a.totalFolateUg);

  const score =
    credit(absorbedMid, profile.dailyAbsorbedBenchmarkMg, 1.15) * 10 +
    credit(protein, profile.refProteinG, 1.05) * 5 +
    credit(calciumMg, profile.refCalciumMg) * 2.5 +
    credit(vitaminCMg, profile.refVitaminCMg) * 2 +
    credit(fiberG, profile.refFiberG) * 2.5 +
    credit(energyKcal, profile.refEnergyKcal) * 3 +
    varietyBonus(meals);

  return {
    meals,
    cost,
    absorbedMid,
    rawIron,
    protein,
    energyKcal,
    calciumMg,
    vitaminCMg,
    fiberG,
    zincMg,
    folateUg,
    score,
  };
}

function toDailyPlanMeal(meal: EvaluatedMeal): DailyPlanMeal {
  return {
    slot: meal.slot,
    title: meal.template.title,
    foodIds: [...meal.template.foodIds],
    prepMethod: meal.prepMethod,
    analysis: meal.analysis,
  };
}

/**
 * Deterministic daily thali optimizer.
 *
 * Explores every valid (breakfast, lunch, dinner) template triple that fits the
 * budget and keeps the best score. If even the cheapest triple is above budget,
 * the cheapest triple is returned with `withinBudget: false` and a clear warning.
 */
const TRIPLE_CACHE_LIMIT = 64;
const tripleCache = new Map<string, EvaluatedTriple[]>();

/**
 * All diet-valid template triples for one diet, profile and price-override set,
 * with scores precomputed. The budget only filters these triples, so repeated
 * calls while dragging the budget slider or switching profiles are cheap.
 */
function evaluateAllTriples(
  dietType: DietType,
  profile: ProfilePreset,
  priceOverrides?: Record<string, number>,
): EvaluatedTriple[] {
  const key = `${dietType}:${profile.id}:${overridesKey(priceOverrides)}`;
  const cached = tripleCache.get(key);
  if (cached) return cached;

  const breakfasts = BREAKFAST_TEMPLATES.filter((tpl) => templateAllowed(tpl, dietType)).map((tpl) =>
    evaluateTemplate('breakfast', tpl, priceOverrides),
  );
  const lunches = LUNCH_TEMPLATES.filter((tpl) => templateAllowed(tpl, dietType)).map((tpl) =>
    evaluateTemplate('lunch', tpl, priceOverrides),
  );
  const dinners = DINNER_TEMPLATES.filter((tpl) => templateAllowed(tpl, dietType)).map((tpl) =>
    evaluateTemplate('dinner', tpl, priceOverrides),
  );

  const triples: EvaluatedTriple[] = [];
  for (const breakfast of breakfasts) {
    for (const lunch of lunches) {
      for (const dinner of dinners) {
        triples.push(evaluateTriple(breakfast, lunch, dinner, profile));
      }
    }
  }
  if (tripleCache.size >= TRIPLE_CACHE_LIMIT) {
    const oldest = tripleCache.keys().next().value;
    if (oldest !== undefined) tripleCache.delete(oldest);
  }
  tripleCache.set(key, triples);
  return triples;
}

export function optimizeDailyPlan(
  budgetInr: number,
  dietType: DietType,
  profileId: ProfileId,
  priceOverrides?: Record<string, number>,
): DailyPlan {
  const safeBudget = Number.isFinite(budgetInr) ? Math.max(0, budgetInr) : 0;
  const profile = PROFILE_BY_ID[profileId] ?? PROFILE_PRESETS[0];
  const triples = evaluateAllTriples(dietType, profile, priceOverrides);

  let bestFeasible: EvaluatedTriple | null = null;
  let cheapestOverall: EvaluatedTriple | null = null;

  for (const triple of triples) {
    if (triple.cost <= safeBudget + 1e-9) {
      if (!bestFeasible || triple.score > bestFeasible.score + 1e-9) {
        bestFeasible = triple;
      }
    }
    if (
      !cheapestOverall ||
      triple.cost < cheapestOverall.cost - 1e-9 ||
      (Math.abs(triple.cost - cheapestOverall.cost) <= 1e-9 && triple.score > cheapestOverall.score + 1e-9)
    ) {
      cheapestOverall = triple;
    }
  }

  if (!cheapestOverall) {
    return {
      budgetInr: safeBudget,
      totalCostInr: 0,
      withinBudget: false,
      totalRawIronMg: 0,
      totalEstAbsorbedMidMg: 0,
      totalProteinG: 0,
      totalEnergyKcal: 0,
      totalCalciumMg: 0,
      totalVitaminCMg: 0,
      totalFiberG: 0,
      totalZincMg: 0,
      totalFolateUg: 0,
      meals: [],
      warnings: [
        {
          en: 'No meal templates are available for this food preference.',
          hi: 'इस खाने की पसंद के लिए कोई भोजन नमूना उपलब्ध नहीं है।',
        },
      ],
    };
  }

  const withinBudget = bestFeasible !== null;
  const chosen = bestFeasible ?? cheapestOverall;
  const warnings: Array<{ en: string; hi: string }> = [];

  if (!withinBudget) {
    const gap = Math.max(0, chosen.cost - safeBudget);
    warnings.push({
      en: `This plan costs ₹${formatInr(chosen.cost)} (₹${formatInr(gap)} above your ₹${formatInr(safeBudget)} budget). It is the lowest-cost breakfast, lunch and dinner combination in the current food list. Raise the budget or edit local prices to make it fit.`,
      hi: `इस योजना की कीमत ₹${formatInr(chosen.cost)} है (आपके ₹${formatInr(safeBudget)} बजट से ₹${formatInr(gap)} ज़्यादा)। मौजूदा खाद्य सूची में यह नाश्ता, दोपहर और रात के खाने का सबसे कम ख़र्च वाला जोड़ है। इसे बजट में लाने के लिए बजट बढ़ाएँ या स्थानीय कीमतें बदलें।`,
    });
  }

  if (chosen.absorbedMid < profile.dailyAbsorbedBenchmarkMg - 1e-9) {
    warnings.push({
      en: `Estimated absorbed iron in this plan is ${formatMg(chosen.absorbedMid)} mg per day, below the educational planning reference of ${formatMg(profile.dailyAbsorbedBenchmarkMg, 1)} mg for ${profile.label.en}. Add a Vitamin C source, soak dals and grains, or raise the budget slightly.`,
      hi: `इस योजना में रोज़ का अनुमानित अवशोषित आयरन ${formatMg(chosen.absorbedMid)} मि.ग्रा. है, जो ${profile.label.hi} के शैक्षिक योजना संदर्भ ${formatMg(profile.dailyAbsorbedBenchmarkMg, 1)} मि.ग्रा. से कम है। विटामिन C वाला खाना जोड़ें, दाल-अनाज भिगोएँ, या बजट थोड़ा बढ़ाएँ।`,
    });
  }

  return {
    budgetInr: safeBudget,
    totalCostInr: chosen.cost,
    withinBudget,
    totalRawIronMg: chosen.rawIron,
    totalEstAbsorbedMidMg: chosen.absorbedMid,
    totalProteinG: chosen.protein,
    totalEnergyKcal: chosen.energyKcal,
    totalCalciumMg: chosen.calciumMg,
    totalVitaminCMg: chosen.vitaminCMg,
    totalFiberG: chosen.fiberG,
    totalZincMg: chosen.zincMg,
    totalFolateUg: chosen.folateUg,
    meals: chosen.meals.map(toDailyPlanMeal),
    warnings,
  };
}
