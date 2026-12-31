import { getFood } from '../data/foods';
import { formatG, formatInr, formatMg, t, type TranslationKey } from '../data/i18n';
import { PROFILE_BY_ID, PROFILE_PRESETS } from '../data/presets';
import { BUDGET_STEP_INR, MAX_BUDGET_INR, MIN_BUDGET_INR } from '../lib/optimizer';
import type { DailyPlan, DietType, Language, MealInput, MealSlot, ProfileId } from '../types/nutrition';
import { FoodVisual } from './FoodVisual';

interface BudgetOptimizerProps {
  lang: Language;
  budget: number;
  onBudgetChange: (value: number) => void;
  diet: DietType;
  onDietChange: (diet: DietType) => void;
  profileId: ProfileId;
  onProfileChange: (profileId: ProfileId) => void;
  plan: DailyPlan;
  overrideCount: number;
  onOpenMeal: (meal: MealInput) => void;
}

const DIET_OPTIONS: Array<{ id: DietType; labelKey: TranslationKey }> = [
  { id: 'vegetarian', labelKey: 'dietVegetarian' },
  { id: 'eggetarian', labelKey: 'dietEggetarian' },
  { id: 'mixed', labelKey: 'dietMixed' },
];

const SLOT_KEYS: Record<MealSlot, TranslationKey> = {
  breakfast: 'budgetBreakfast',
  lunch: 'budgetLunch',
  dinner: 'budgetDinner',
};

/**
 * Daily Meals: budget slider, diet segmented control, age-group picker and
 * three horizontal meal rows. All plan logic lives in lib/optimizer.ts; this
 * component only renders controls and the deterministic result.
 */
export function BudgetOptimizer({
  lang,
  budget,
  onBudgetChange,
  diet,
  onDietChange,
  profileId,
  onProfileChange,
  plan,
  overrideCount,
  onOpenMeal,
}: BudgetOptimizerProps) {
  const profile = PROFILE_BY_ID[profileId] ?? PROFILE_PRESETS[0];
  const sliderValue = Math.min(MAX_BUDGET_INR, Math.max(MIN_BUDGET_INR, Number.isFinite(budget) ? budget : MIN_BUDGET_INR));
  const overGap = Math.max(0, plan.totalCostInr - plan.budgetInr);

  return (
    <section id="budget" className="scroll-mt-28 bg-canvas md:scroll-mt-20" aria-labelledby="budget-title">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
        <div className="max-w-2xl">
          <h2
            id="budget-title"
            className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-5xl"
          >
            {t(lang, 'budgetTitle', { budget: formatInr(budget) })}
          </h2>
          <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-ink-muted sm:text-lg">
            {t(lang, 'budgetBody')}
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.45fr)] lg:gap-14">
          {/* Controls */}
          <div>
            <label htmlFor="budget-slider" className="field-label">
              {t(lang, 'budgetSliderLabel')}
            </label>
            <p className="mt-2 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold tracking-tight text-ink tabular-nums">
                ₹{formatInr(budget)}
              </span>
              <span className="text-sm text-ink-muted">{t(lang, 'budgetPerDay')}</span>
            </p>
            <input
              id="budget-slider"
              type="range"
              min={MIN_BUDGET_INR}
              max={MAX_BUDGET_INR}
              step={BUDGET_STEP_INR}
              value={sliderValue}
              onChange={(event) => {
                const next = Number(event.target.value);
                onBudgetChange(Number.isFinite(next) ? next : MIN_BUDGET_INR);
              }}
              className="mt-4 h-2 w-full cursor-pointer"
              aria-valuetext={`₹${formatInr(sliderValue)} ${t(lang, 'budgetPerDay')}`}
            />
            <div className="mt-1 flex justify-between text-[11px] text-ink-muted tabular-nums" aria-hidden="true">
              <span>₹{MIN_BUDGET_INR}</span>
              <span>₹{MAX_BUDGET_INR}</span>
            </div>

            <div className="mt-6">
              <p className="field-label">{t(lang, 'budgetDietLabel')}</p>
              <div
                className="segmented-grid mt-2 grid-cols-3"
                role="group"
                aria-label={t(lang, 'budgetDietAria')}
              >
                {DIET_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`seg-option px-1.5 text-center leading-tight ${
                      diet === option.id ? 'seg-option-active' : ''
                    }`}
                    aria-pressed={diet === option.id}
                    onClick={() => onDietChange(option.id)}
                  >
                    {t(lang, option.labelKey)}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="budget-profile" className="field-label">
                {t(lang, 'budgetProfileLabel')}
              </label>
              <select
                id="budget-profile"
                value={profile.id}
                onChange={(event) => {
                  const next = event.target.value as ProfileId;
                  if (PROFILE_BY_ID[next]) onProfileChange(next);
                }}
                aria-label={t(lang, 'budgetProfileAria')}
                className="mt-2 w-full rounded-xl bg-subtle px-3.5 py-2.5 text-sm font-medium text-ink"
              >
                {PROFILE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label[lang]}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">
                {profile.refContextNote[lang]}
              </p>
            </div>

            {overrideCount > 0 ? (
              <p className="mt-4 text-xs font-medium leading-relaxed text-turmeric break-anywhere">
                {t(lang, 'budgetEditedPrices', { count: overrideCount })}
              </p>
            ) : null}
          </div>

          {/* Plan */}
          <section aria-label={t(lang, 'budgetPlanAria')}>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <div>
                <p className="text-sm text-ink-muted">{t(lang, 'budgetPlanCostLabel')}</p>
                <p className="mt-1 text-4xl font-semibold tracking-tight text-ink tabular-nums">
                  ₹{formatInr(plan.totalCostInr)}
                </p>
              </div>
              <p
                className={`text-sm font-semibold ${
                  plan.withinBudget ? 'text-leaf' : 'text-alert'
                }`}
              >
                {plan.withinBudget
                  ? t(lang, 'budgetWithin')
                  : t(lang, 'budgetOver', { gap: formatInr(overGap) })}
              </p>
            </div>

            <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-black/[0.08] py-4">
              <div>
                <dt className="text-xs leading-snug text-ink-muted break-anywhere">
                  {t(lang, 'budgetAbsorbedLabel')}
                </dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight text-leaf tabular-nums sm:text-2xl">
                  {formatMg(plan.totalEstAbsorbedMidMg)}{' '}
                  <span className="text-xs font-medium text-ink-muted">{t(lang, 'resultMgUnit')}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs leading-snug text-ink-muted break-anywhere">
                  {t(lang, 'budgetRawLabel')}
                </dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight text-ink tabular-nums sm:text-2xl">
                  {formatMg(plan.totalRawIronMg)}{' '}
                  <span className="text-xs font-medium text-ink-muted">{t(lang, 'resultMgUnit')}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs leading-snug text-ink-muted break-anywhere">
                  {t(lang, 'budgetProteinLabel')}
                </dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight text-ink tabular-nums sm:text-2xl">
                  {formatG(plan.totalProteinG)}{' '}
                  <span className="text-xs font-medium text-ink-muted">{t(lang, 'resultGUnit')}</span>
                </dd>
              </div>
            </dl>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-b border-black/[0.08] pb-4 min-[430px]:grid-cols-4">
              <div>
                <dt className="text-xs leading-snug text-ink-muted break-anywhere">
                  {t(lang, 'resultEnergyLabel')}
                </dt>
                <dd className="mt-0.5 text-base font-semibold tracking-tight text-ink tabular-nums">
                  {formatG(plan.totalEnergyKcal, 0)}{' '}
                  <span className="text-[11px] font-medium text-ink-muted">{t(lang, 'resultEnergyUnit')}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs leading-snug text-ink-muted break-anywhere">
                  {t(lang, 'resultCalciumLabel')}
                </dt>
                <dd className="mt-0.5 text-base font-semibold tracking-tight text-ink tabular-nums">
                  {formatG(plan.totalCalciumMg, 0)}{' '}
                  <span className="text-[11px] font-medium text-ink-muted">{t(lang, 'resultMgUnit')}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs leading-snug text-ink-muted break-anywhere">
                  {t(lang, 'resultVitCLabel')}
                </dt>
                <dd className="mt-0.5 text-base font-semibold tracking-tight text-ink tabular-nums">
                  {formatMg(plan.totalVitaminCMg, 1)}{' '}
                  <span className="text-[11px] font-medium text-ink-muted">{t(lang, 'resultMgUnit')}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs leading-snug text-ink-muted break-anywhere">
                  {t(lang, 'resultFiberLabel')}
                </dt>
                <dd className="mt-0.5 text-base font-semibold tracking-tight text-ink tabular-nums">
                  {formatG(plan.totalFiberG, 1)}{' '}
                  <span className="text-[11px] font-medium text-ink-muted">{t(lang, 'resultGUnit')}</span>
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-xs leading-relaxed text-ink-muted tabular-nums break-anywhere">
              {t(lang, 'budgetBenchmark', {
                profile: profile.label[lang],
                benchmark: formatMg(profile.dailyAbsorbedBenchmarkMg, 1),
                actual: formatMg(plan.totalEstAbsorbedMidMg, 1),
              })}
            </p>

            {plan.warnings.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {plan.warnings.map((warning, index) => {
                  const isBudgetAlert = !plan.withinBudget && index === 0;
                  return (
                    <li
                      key={warning.en}
                      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed break-anywhere ${
                        isBudgetAlert ? 'bg-alert-soft text-ink' : 'bg-turmeric-soft text-ink'
                      }`}
                    >
                      {warning[lang]}
                    </li>
                  );
                })}
              </ul>
            ) : null}

            <h3 className="mt-8 text-sm font-semibold text-ink">{t(lang, 'budgetMealsTitle')}</h3>
            <p className="mt-1.5 max-w-[62ch] text-xs leading-relaxed text-ink-muted break-anywhere">
              {t(lang, 'budgetFlexNote')}
            </p>
            <ul className="mt-3 space-y-3">
              {plan.meals.map((planMeal) => {
                const foodNames = planMeal.foodIds
                  .map((foodId) => getFood(foodId)?.name[lang] ?? foodId)
                  .join(', ');
                return (
                  <li
                    key={`${planMeal.slot}-${planMeal.title.en}`}
                    className="rounded-2xl bg-subtle p-4 sm:p-5"
                  >
                    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <div className="flex shrink-0 -space-x-2.5">
                          {planMeal.foodIds.map((foodId) => {
                            const food = getFood(foodId);
                            if (!food) return null;
                            return (
                              <div
                                key={foodId}
                                className="h-11 w-11 overflow-hidden rounded-xl ring-2 ring-white"
                                title={food.name[lang]}
                              >
                                <FoodVisual
                                  id={foodId}
                                  name={food.name[lang]}
                                  category={food.category}
                                  decorative
                                  className="block h-full w-full rounded-xl"
                                />
                              </div>
                            );
                          })}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-ink-muted">
                            {t(lang, SLOT_KEYS[planMeal.slot])}
                          </p>
                          <h4 className="mt-0.5 text-base font-semibold leading-snug tracking-tight text-ink break-anywhere">
                            {planMeal.title[lang]}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-ink-muted break-anywhere">
                            {foodNames}
                          </p>
                          {planMeal.prepMethod === 'soaked_sprouted' ? (
                            <p className="mt-1 text-xs font-medium text-leaf">
                              {t(lang, 'budgetPrepBadge')}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 md:justify-end">
                        <div>
                          <p className="text-[11px] text-ink-muted">{t(lang, 'budgetMealAbsorbed')}</p>
                          <p className="text-sm font-semibold text-leaf tabular-nums">
                            {formatMg(planMeal.analysis.estAbsorbedMidMg)} {t(lang, 'resultMgUnit')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-ink-muted">{t(lang, 'budgetMealCost')}</p>
                          <p className="text-sm font-semibold text-ink tabular-nums">
                            ₹{formatInr(planMeal.analysis.totalCostInr)}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn-quiet -mr-1 shrink-0 whitespace-nowrap"
                          onClick={() =>
                            onOpenMeal({
                              foodIds: [...planMeal.foodIds],
                              beverage: 'none',
                              prepMethod: planMeal.prepMethod,
                            })
                          }
                          aria-label={t(lang, 'budgetOpenMealAria', { meal: planMeal.title[lang] })}
                        >
                          {t(lang, 'budgetOpenInMealLab')}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <details className="mt-6 border-t border-black/[0.08] pt-4">
              <summary className="text-sm font-medium text-ink">{t(lang, 'budgetHowTitle')}</summary>
              <p className="mt-2 max-w-[56ch] text-xs leading-relaxed text-ink-muted break-anywhere">
                {t(lang, 'budgetHowBody')}
              </p>
            </details>

            <p className="mt-4 text-xs leading-relaxed text-ink-muted break-anywhere">
              {t(lang, 'resultDisclaimer')}
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
