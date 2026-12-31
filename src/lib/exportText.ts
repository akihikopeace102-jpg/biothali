import { getFood } from '../data/foods';
import { formatG, formatInr, formatMg, formatPct, t } from '../data/i18n';
import type { DailyPlan, Language, MealAnalysis, MealInput, MealSlot } from '../types/nutrition';
import { getMealEntries, resolvePrice } from './bioavailability';
import { formatServings } from './quantityInput';

const SLOT_KEYS: Record<MealSlot, 'timingBreakfast' | 'timingLunch' | 'timingDinner'> = {
  breakfast: 'timingBreakfast',
  lunch: 'timingLunch',
  dinner: 'timingDinner',
};

function inr(value: number): string {
  return `₹${formatInr(value)}`;
}

/**
 * Plain-text meal summary for WhatsApp and SMS.
 * Uses simple hyphens and line breaks only: no Markdown syntax that breaks in chat.
 */
export function formatMealShareText(lang: Language, input: MealInput, analysis: MealAnalysis): string {
  const entries = getMealEntries(input);
  const lines: string[] = [];

  lines.push(t(lang, 'exportMealTitle'));
  lines.push('');

  lines.push(`${t(lang, 'exportOnPlate')}:`);
  const plateEntries = entries.filter((entry) => entry.food.category !== 'beverage');
  if (plateEntries.length === 0) {
    lines.push(`- ${t(lang, 'exportEmptyPlate')}`);
  } else {
    for (const { food, servings } of plateEntries) {
      const quantity = servings !== 1 ? ` x${formatServings(servings)}` : '';
      // Food names already include the serving size, so it is not repeated here.
      lines.push(
        `- ${food.name[lang]}${quantity}: ${t(lang, 'exportIronLine', { iron: formatMg(food.ironMg * servings) })}, ${inr(resolvePrice(food, input.priceOverrides) * servings)}`,
      );
    }
  }
  lines.push('');

  const drink = input.beverage === 'none' ? t(lang, 'bevNone') : getFood(input.beverage)?.name[lang] ?? input.beverage;
  lines.push(`${t(lang, 'exportDrink')}: ${drink}`);
  lines.push(`${t(lang, 'exportPrep')}: ${t(lang, input.prepMethod === 'soaked_sprouted' ? 'prepSoaked' : 'prepRegular')}`);
  lines.push('');

  lines.push(
    `${t(lang, 'exportEstAbsorbed')}: ${formatMg(analysis.estAbsorbedMidMg)} ${t(lang, 'resultMgUnit')} (${t(lang, 'exportRange')}: ${t(lang, 'resultRangeValue', {
      min: formatMg(analysis.estAbsorbedMinMg),
      max: formatMg(analysis.estAbsorbedMaxMg),
    })})`,
  );
  lines.push(`${t(lang, 'exportRawIron')}: ${formatMg(analysis.totalRawIronMg)} ${t(lang, 'resultMgUnit')}`);
  lines.push(`${t(lang, 'exportEffective')}: ${formatPct(analysis.effectivePctMid)}`);
  lines.push(`${t(lang, 'exportCost')}: ${inr(analysis.totalCostInr)}`);
  lines.push(
    `${t(lang, 'exportPerHalf')}: ${
      analysis.costPerHalfMgAbsorbedInr === null ? t(lang, 'resultNa') : inr(analysis.costPerHalfMgAbsorbedInr)
    }`,
  );
  lines.push(
    t(lang, 'exportMealNutrients', {
      protein: formatG(analysis.totalProteinG),
      energy: formatG(analysis.totalEnergyKcal, 0),
      fiber: formatG(analysis.totalFiberG),
      calcium: formatG(analysis.totalCalciumMg, 0),
      vitC: formatMg(analysis.totalVitaminCMg, 1),
      folate: formatG(analysis.totalFolateUg, 0),
    }),
  );

  if (analysis.cheapestUpgrade) {
    lines.push('');
    lines.push(`${t(lang, 'exportNextMove')}: ${analysis.cheapestUpgrade.message[lang]}`);
  }

  lines.push('');
  lines.push(t(lang, 'exportDisclaimer'));
  lines.push(t(lang, 'exportSourceLine'));
  lines.push(t(lang, 'exportThanks'));
  return lines.join('\n');
}

/**
 * Plain-text daily plan summary for WhatsApp and SMS.
 * Prices use the plan's resolved costs, including any local price edits.
 */
export function formatPlanShareText(lang: Language, plan: DailyPlan, profileLabel?: string): string {
  const lines: string[] = [];

  lines.push(t(lang, 'exportPlanTitle'));
  lines.push('');

  if (profileLabel) lines.push(`${t(lang, 'exportProfile')}: ${profileLabel}`);
  lines.push(`${t(lang, 'exportBudget')}: ${inr(plan.budgetInr)}`);
  const status = plan.withinBudget
    ? t(lang, 'exportPlanStatusWithin')
    : t(lang, 'exportPlanStatusOver', { gap: formatInr(Math.max(0, plan.totalCostInr - plan.budgetInr)) });
  lines.push(`${t(lang, 'exportPlanCost')}: ${inr(plan.totalCostInr)} (${status})`);
  lines.push(`${t(lang, 'exportPlanAbsorbed')}: ${formatMg(plan.totalEstAbsorbedMidMg)} ${t(lang, 'resultMgUnit')}`);
  lines.push(`${t(lang, 'exportPlanRaw')}: ${formatMg(plan.totalRawIronMg)} ${t(lang, 'resultMgUnit')}`);
  lines.push(`${t(lang, 'exportPlanProtein')}: ${formatG(plan.totalProteinG)} ${t(lang, 'resultGUnit')}`);
  lines.push(
    t(lang, 'exportPlanNutrients', {
      protein: formatG(plan.totalProteinG),
      energy: formatG(plan.totalEnergyKcal, 0),
      fiber: formatG(plan.totalFiberG),
      calcium: formatG(plan.totalCalciumMg, 0),
      vitC: formatMg(plan.totalVitaminCMg, 1),
    }),
  );
  lines.push('');

  for (const meal of plan.meals) {
    lines.push(`${t(lang, SLOT_KEYS[meal.slot])}: ${meal.title[lang]}`);
    for (const foodId of meal.foodIds) {
      const food = getFood(foodId);
      if (!food) continue;
      lines.push(`- ${food.name[lang]}: ${t(lang, 'exportIronLine', { iron: formatMg(food.ironMg) })}`);
    }
    const prepNote = meal.prepMethod === 'soaked_sprouted' ? ` | ${t(lang, 'budgetPrepBadge')}` : '';
    lines.push(
      `${t(lang, 'budgetMealAbsorbed')}: ${formatMg(meal.analysis.estAbsorbedMidMg)} ${t(lang, 'resultMgUnit')} | ${t(lang, 'budgetMealCost')}: ${inr(meal.analysis.totalCostInr)}${prepNote}`,
    );
    lines.push('');
  }

  lines.push(t(lang, 'exportDisclaimer'));
  lines.push(t(lang, 'exportSourceLine'));
  lines.push(t(lang, 'exportThanks'));
  return lines.join('\n');
}
