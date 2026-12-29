import { getFood } from '../data/foods';
import { formatG, formatInr, formatMg, formatPct, t, type TranslationKey } from '../data/i18n';
import { PROFILE_BY_ID, PROFILE_PRESETS } from '../data/presets';
import { SOURCES } from '../data/sources';
import { getMealItems, resolvePrice } from '../lib/bioavailability';
import type { DailyPlan, Language, MealAnalysis, MealInput, MealSlot, ProfileId } from '../types/nutrition';

interface PrintSummaryProps {
  lang: Language;
  meal: MealInput;
  analysis: MealAnalysis;
  plan: DailyPlan;
  profileId: ProfileId;
}

const SLOT_KEYS: Record<MealSlot, TranslationKey> = {
  breakfast: 'budgetBreakfast',
  lunch: 'budgetLunch',
  dinner: 'budgetDinner',
};

function inr(value: number): string {
  return `₹${formatInr(value)}`;
}

/**
 * Print-only summary: rendered in the DOM at all times but hidden on screen by
 * CSS, and shown black-on-white with sources and the full disclaimer on paper.
 */
export function PrintSummary({ lang, meal, analysis, plan, profileId }: PrintSummaryProps) {
  const profile = PROFILE_BY_ID[profileId] ?? PROFILE_PRESETS[0];
  const items = getMealItems(meal);
  const plateFoods = items.filter((item) => item.category !== 'beverage');
  const drink =
    meal.beverage === 'none' ? t(lang, 'bevNone') : getFood(meal.beverage)?.name[lang] ?? meal.beverage;

  return (
    <section className="print-only" aria-label={t(lang, 'appName')}>
      <header>
        <h1>
          {t(lang, 'appName')}: {t(lang, 'tagline')}
        </h1>
        <p>{t(lang, 'headerSubline')}</p>
      </header>

      <section>
        <h2>{t(lang, 'resultTitle')}</h2>
        <p>
          <strong>{t(lang, 'exportEstAbsorbed')}:</strong> {formatMg(analysis.estAbsorbedMidMg)}{' '}
          {t(lang, 'resultMgUnit')} ({t(lang, 'exportRange')}:{' '}
          {t(lang, 'resultRangeValue', {
            min: formatMg(analysis.estAbsorbedMinMg),
            max: formatMg(analysis.estAbsorbedMaxMg),
          })}
          )
        </p>
        <p>
          <strong>{t(lang, 'exportRawIron')}:</strong> {formatMg(analysis.totalRawIronMg)}{' '}
          {t(lang, 'resultMgUnit')} |{' '}
          <strong>{t(lang, 'exportEffective')}:</strong> {formatPct(analysis.effectivePctMid)} |{' '}
          <strong>{t(lang, 'exportCost')}:</strong> {inr(analysis.totalCostInr)} |{' '}
          <strong>{t(lang, 'exportPerHalf')}:</strong>{' '}
          {analysis.costPerHalfMgAbsorbedInr === null
            ? t(lang, 'resultNa')
            : inr(analysis.costPerHalfMgAbsorbedInr)}
        </p>
        <p>
          <strong>{t(lang, 'resultProteinLabel')}:</strong> {formatG(analysis.totalProteinG)}{' '}
          {t(lang, 'resultGUnit')} |{' '}
          <strong>{t(lang, 'resultVitCLabel')}:</strong> {formatMg(analysis.totalVitaminCMg)}{' '}
          {t(lang, 'resultMgUnit')} |{' '}
          <strong>{t(lang, 'resultCalciumLabel')}:</strong> {formatMg(analysis.totalCalciumMg)}{' '}
          {t(lang, 'resultMgUnit')}
        </p>
        <p>
          <strong>{t(lang, 'exportDrink')}:</strong> {drink} |{' '}
          <strong>{t(lang, 'exportPrep')}:</strong>{' '}
          {t(lang, meal.prepMethod === 'soaked_sprouted' ? 'prepSoaked' : 'prepRegular')}
        </p>
        <p>
          <strong>{t(lang, 'exportOnPlate')}:</strong>
        </p>
        <ul>
          {plateFoods.length === 0 ? (
            <li>{t(lang, 'exportEmptyPlate')}</li>
          ) : (
            plateFoods.map((food) => (
              <li key={food.id}>
                {food.name[lang]}: {t(lang, 'exportIronLine', { iron: formatMg(food.ironMg) })},{' '}
                {inr(resolvePrice(food, meal.priceOverrides))}
              </li>
            ))
          )}
        </ul>
        {analysis.cheapestUpgrade ? (
          <p>
            <strong>{t(lang, 'exportNextMove')}:</strong> {analysis.cheapestUpgrade.message[lang]}
          </p>
        ) : null}
      </section>

      <section>
        <h2>{t(lang, 'exportPlanTitle')}</h2>
        <p>
          <strong>{t(lang, 'exportProfile')}:</strong> {profile.label[lang]}
        </p>
        <p>
          <strong>{t(lang, 'exportBudget')}:</strong> {inr(plan.budgetInr)} |{' '}
          <strong>{t(lang, 'exportPlanCost')}:</strong> {inr(plan.totalCostInr)} (
          {plan.withinBudget
            ? t(lang, 'exportPlanStatusWithin')
            : t(lang, 'exportPlanStatusOver', {
                gap: formatInr(Math.max(0, plan.totalCostInr - plan.budgetInr)),
              })}
          )
        </p>
        <p>
          <strong>{t(lang, 'exportPlanAbsorbed')}:</strong> {formatMg(plan.totalEstAbsorbedMidMg)}{' '}
          {t(lang, 'resultMgUnit')} |{' '}
          <strong>{t(lang, 'exportPlanRaw')}:</strong> {formatMg(plan.totalRawIronMg)}{' '}
          {t(lang, 'resultMgUnit')} |{' '}
          <strong>{t(lang, 'exportPlanProtein')}:</strong> {formatG(plan.totalProteinG)}{' '}
          {t(lang, 'resultGUnit')}
        </p>
        {plan.meals.map((planMeal) => (
          <div key={planMeal.slot} className="print-break-avoid">
            <h3>
              {t(lang, SLOT_KEYS[planMeal.slot])}: {planMeal.title[lang]}
            </h3>
            <p>{planMeal.foodIds.map((foodId) => getFood(foodId)?.name[lang] ?? foodId).join(', ')}</p>
            <p>
              {t(lang, 'budgetMealAbsorbed')}: {formatMg(planMeal.analysis.estAbsorbedMidMg)}{' '}
              {t(lang, 'resultMgUnit')} | {t(lang, 'budgetMealCost')}:{' '}
              {inr(planMeal.analysis.totalCostInr)}
              {planMeal.prepMethod === 'soaked_sprouted' ? ` | ${t(lang, 'budgetPrepBadge')}` : ''}
            </p>
          </div>
        ))}
        {plan.warnings.map((warning) => (
          <p key={warning.en}>{warning[lang]}</p>
        ))}
      </section>

      <section>
        <h2>{t(lang, 'evidenceSourcesTitle', { count: SOURCES.length })}</h2>
        <ol>
          {SOURCES.map((source) => (
            <li key={source.id} className="print-break-avoid">
              <strong>{source.title}</strong> ({source.shortLabel}).{' '}
              <span className="print-source-url">{source.url}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>{t(lang, 'disclaimerTitle')}</h2>
        <p>{t(lang, 'disclaimerFull')}</p>
        <p>{t(lang, 'evidenceDataNote')}</p>
      </section>
    </section>
  );
}
