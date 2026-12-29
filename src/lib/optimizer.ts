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

function evaluateTemplate(
  slot: MealSlot,
  template: MealTemplate,
  priceOverrides?: Record<string, number>,
): EvaluatedMeal {
  const prepMethod = preferredPrep(template.foodIds);
  const analysis = analyzeMeal({
    foodIds: template.foodIds,
    beverage: 'none',
    prepMethod,
    priceOverrides,
  });
  return { slot, template, prepMethod, analysis };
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

function evaluateTriple(
  breakfast: EvaluatedMeal,
  lunch: EvaluatedMeal,
  dinner: EvaluatedMeal,
): EvaluatedTriple {
  const meals: [EvaluatedMeal, EvaluatedMeal, EvaluatedMeal] = [breakfast, lunch, dinner];
  const cost = breakfast.analysis.totalCostInr + lunch.analysis.totalCostInr + dinner.analysis.totalCostInr;
  const absorbedMid =
    breakfast.analysis.estAbsorbedMidMg + lunch.analysis.estAbsorbedMidMg + dinner.analysis.estAbsorbedMidMg;
  const rawIron =
    breakfast.analysis.totalRawIronMg + lunch.analysis.totalRawIronMg + dinner.analysis.totalRawIronMg;
  const protein = breakfast.analysis.totalProteinG + lunch.analysis.totalProteinG + dinner.analysis.totalProteinG;
  const score = absorbedMid * 10 + Math.min(protein, 55) * 0.25 + varietyBonus(meals);
  return { meals, cost, absorbedMid, rawIron, protein, score };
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
export function optimizeDailyPlan(
  budgetInr: number,
  dietType: DietType,
  profileId: ProfileId,
  priceOverrides?: Record<string, number>,
): DailyPlan {
  const safeBudget = Number.isFinite(budgetInr) ? Math.max(0, budgetInr) : 0;
  const profile = PROFILE_BY_ID[profileId] ?? PROFILE_PRESETS[0];

  const breakfasts = BREAKFAST_TEMPLATES.filter((tpl) => templateAllowed(tpl, dietType)).map((tpl) =>
    evaluateTemplate('breakfast', tpl, priceOverrides),
  );
  const lunches = LUNCH_TEMPLATES.filter((tpl) => templateAllowed(tpl, dietType)).map((tpl) =>
    evaluateTemplate('lunch', tpl, priceOverrides),
  );
  const dinners = DINNER_TEMPLATES.filter((tpl) => templateAllowed(tpl, dietType)).map((tpl) =>
    evaluateTemplate('dinner', tpl, priceOverrides),
  );

  let bestFeasible: EvaluatedTriple | null = null;
  let cheapestOverall: EvaluatedTriple | null = null;

  for (const breakfast of breakfasts) {
    for (const lunch of lunches) {
      for (const dinner of dinners) {
        const triple = evaluateTriple(breakfast, lunch, dinner);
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
    meals: chosen.meals.map(toDailyPlanMeal),
    warnings,
  };
}
