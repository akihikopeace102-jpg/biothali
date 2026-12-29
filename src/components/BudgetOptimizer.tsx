import { AlertTriangle, ArrowRight, Wallet } from 'lucide-react';
import { getFood } from '../data/foods';
import { formatG, formatInr, formatMg, t, type TranslationKey } from '../data/i18n';
import { PROFILE_BY_ID, PROFILE_PRESETS } from '../data/presets';
import { BUDGET_STEP_INR, MAX_BUDGET_INR, MIN_BUDGET_INR } from '../lib/optimizer';
import type { DailyPlan, DietType, Language, MealInput, MealSlot, ProfileId } from '../types/nutrition';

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

const QUICK_BUDGETS = [60, 90, 150];

const SLOT_KEYS: Record<MealSlot, TranslationKey> = {
  breakfast: 'budgetBreakfast',
  lunch: 'budgetLunch',
  dinner: 'budgetDinner',
};

function SummaryTile({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3 ${
        highlight ? 'border-leaf bg-leaf-soft' : 'border-hairline bg-subtle'
      }`}
    >
      <p className="text-[11px] font-medium leading-snug text-ink-muted break-anywhere">{label}</p>
      <p
        className={`mt-0.5 font-display text-xl font-semibold tabular-nums break-anywhere ${
          highlight ? 'text-leaf' : 'text-ink'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

/**
 * Rupee-first daily thali optimizer. All plan logic lives in lib/optimizer.ts;
 * this component only renders controls and the deterministic result.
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
    <div>
      <p className="eyebrow">{t(lang, 'budgetEyebrow')}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
        {t(lang, 'budgetTitle')}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted break-anywhere">
        {t(lang, 'budgetBody')}
      </p>

      {/* Controls */}
      <section className="card mt-4 p-5" aria-label={t(lang, 'budgetSliderLabel')}>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="budget-slider" className="field-label mb-0">
                {t(lang, 'budgetSliderLabel')}
              </label>
              <span className="inline-flex items-baseline gap-1 font-display text-2xl font-semibold text-leaf tabular-nums">
                <Wallet className="h-4 w-4 self-center text-leaf" aria-hidden="true" />₹{formatInr(budget)}
                <span className="font-sans text-xs font-medium text-ink-muted">{t(lang, 'budgetPerDay')}</span>
              </span>
            </div>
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
              className="mt-3 h-2 w-full cursor-pointer"
              aria-valuetext={`₹${formatInr(sliderValue)} ${t(lang, 'budgetPerDay')}`}
            />
            <div className="mt-1 flex justify-between text-[11px] text-ink-muted tabular-nums" aria-hidden="true">
              <span>₹{MIN_BUDGET_INR}</span>
              <span>₹{MAX_BUDGET_INR}</span>
            </div>

            <p className="mt-3 text-xs font-semibold text-ink-muted">{t(lang, 'budgetQuickLabel')}</p>
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label={t(lang, 'budgetQuickLabel')}>
              {QUICK_BUDGETS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  className={`chip tabular-nums ${budget === amount ? 'chip-active' : ''}`}
                  aria-pressed={budget === amount}
                  aria-label={t(lang, 'budgetQuickAria', { amount })}
                  onClick={() => onBudgetChange(amount)}
                >
                  ₹{amount}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="field-label">{t(lang, 'budgetDietLabel')}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, 'budgetDietAria')}>
                {DIET_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`chip ${diet === option.id ? 'chip-active' : ''}`}
                    aria-pressed={diet === option.id}
                    onClick={() => onDietChange(option.id)}
                  >
                    {t(lang, option.labelKey)}
                  </button>
                ))}
              </div>
            </div>

            <div>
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
                className="w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm font-medium text-ink"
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
          </div>
        </div>

        {overrideCount > 0 ? (
          <p className="mt-4 rounded-xl bg-turmeric-soft px-3 py-2 text-xs font-medium text-ink break-anywhere">
            {t(lang, 'budgetEditedPrices', { count: overrideCount })}
          </p>
        ) : null}
      </section>

      {/* Plan */}
      <section className="card mt-4 p-5" aria-label={t(lang, 'budgetPlanAria')}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-semibold text-ink">
            {t(lang, 'budgetPlanCostLabel')}:{' '}
            <span className="tabular-nums">₹{formatInr(plan.totalCostInr)}</span>
          </h3>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
              plan.withinBudget ? 'bg-leaf-soft text-leaf' : 'bg-alert-soft text-alert'
            }`}
          >
            {plan.withinBudget
              ? t(lang, 'budgetWithin')
              : t(lang, 'budgetOver', { gap: formatInr(overGap) })}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          <SummaryTile
            label={t(lang, 'budgetAbsorbedLabel')}
            value={`${formatMg(plan.totalEstAbsorbedMidMg)} ${t(lang, 'resultMgUnit')}`}
            highlight
          />
          <SummaryTile
            label={t(lang, 'budgetRawLabel')}
            value={`${formatMg(plan.totalRawIronMg)} ${t(lang, 'resultMgUnit')}`}
          />
          <SummaryTile
            label={t(lang, 'budgetProteinLabel')}
            value={`${formatG(plan.totalProteinG)} ${t(lang, 'resultGUnit')}`}
          />
          <SummaryTile label={t(lang, 'budgetPlanCostLabel')} value={`₹${formatInr(plan.totalCostInr)}`} />
        </div>

        <p className="mt-3 text-xs leading-relaxed text-ink-muted tabular-nums break-anywhere">
          {t(lang, 'budgetBenchmark', {
            profile: profile.label[lang],
            benchmark: formatMg(profile.dailyAbsorbedBenchmarkMg, 1),
            actual: formatMg(plan.totalEstAbsorbedMidMg, 1),
          })}
        </p>

        {plan.warnings.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {plan.warnings.map((warning, index) => {
              const isBudgetAlert = !plan.withinBudget && index === 0;
              return (
                <li
                  key={warning.en}
                  className={`flex items-start gap-2 rounded-xl p-3 text-sm leading-relaxed tabular-nums break-anywhere ${
                    isBudgetAlert ? 'bg-alert-soft text-ink' : 'bg-turmeric-soft text-ink'
                  }`}
                >
                  <AlertTriangle
                    className={`mt-0.5 h-4 w-4 shrink-0 ${isBudgetAlert ? 'text-alert' : 'text-turmeric'}`}
                    aria-hidden="true"
                  />
                  <span>{warning[lang]}</span>
                </li>
              );
            })}
          </ul>
        ) : null}

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {plan.meals.map((planMeal) => (
            <article
              key={`${planMeal.slot}-${planMeal.title.en}`}
              className="flex flex-col rounded-xl border border-hairline bg-surface p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="eyebrow">{t(lang, SLOT_KEYS[planMeal.slot])}</p>
                {planMeal.prepMethod === 'soaked_sprouted' ? (
                  <span className="rounded-full bg-leaf-soft px-2 py-0.5 text-[11px] font-semibold text-leaf">
                    {t(lang, 'budgetPrepBadge')}
                  </span>
                ) : null}
              </div>
              <h4 className="mt-1 font-display text-base font-semibold leading-snug text-ink break-anywhere">
                {planMeal.title[lang]}
              </h4>
              <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                {planMeal.foodIds.map((foodId) => {
                  const food = getFood(foodId);
                  if (!food) return null;
                  return (
                    <li key={foodId} className="flex items-start justify-between gap-2">
                      <span className="break-anywhere">{food.name[lang]}</span>
                      <span className="shrink-0 tabular-nums">
                        {formatMg(food.ironMg, 1)} {t(lang, 'resultMgUnit')}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-subtle p-2.5">
                <div>
                  <p className="text-[11px] text-ink-muted break-anywhere">{t(lang, 'budgetMealAbsorbed')}</p>
                  <p className="text-sm font-semibold text-leaf tabular-nums">
                    {formatMg(planMeal.analysis.estAbsorbedMidMg)} {t(lang, 'resultMgUnit')}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-muted break-anywhere">{t(lang, 'budgetMealCost')}</p>
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    ₹{formatInr(planMeal.analysis.totalCostInr)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn-secondary mt-3 w-full"
                onClick={() =>
                  onOpenMeal({
                    foodIds: [...planMeal.foodIds],
                    beverage: 'none',
                    prepMethod: planMeal.prepMethod,
                  })
                }
                aria-label={t(lang, 'budgetOpenMealAria', { meal: planMeal.title[lang] })}
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, 'budgetOpenInMealLab')}</span>
              </button>
            </article>
          ))}
        </div>

        <div className="mt-5 rounded-xl bg-subtle p-4">
          <h3 className="text-sm font-semibold text-ink">{t(lang, 'budgetHowTitle')}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'budgetHowBody')}
          </p>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-ink-muted break-anywhere">
          {t(lang, 'resultDisclaimer')}
        </p>
      </section>
    </div>
  );
}
