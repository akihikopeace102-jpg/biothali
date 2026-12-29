import { useMemo, useState } from 'react';
import { ArrowRight, Check, Lightbulb, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import { PLATE_FOODS, getFood } from '../data/foods';
import { formatG, formatInr, formatMg, formatPct, t, type TranslationKey } from '../data/i18n';
import { BEFORE_AFTER_PRESETS, type MealPreset } from '../data/presets';
import type {
  BeverageId,
  EfficiencyTier,
  FoodCategory,
  FoodItem,
  Language,
  MealAnalysis,
  MealInput,
} from '../types/nutrition';
import { analyzeMeal, getMealItems, resolvePrice } from '../lib/bioavailability';
import { sanitizePriceDigits } from '../lib/priceInput';
import { IronComparisonChart } from './IronComparisonChart';

type PlateFilter = 'all' | 'vegetarian' | 'eggetarian' | 'mixed';

interface MealLabProps {
  lang: Language;
  meal: MealInput;
  onChange: (next: MealInput) => void;
}

const FILTERS: Array<{ id: PlateFilter; labelKey: TranslationKey }> = [
  { id: 'all', labelKey: 'filterAll' },
  { id: 'vegetarian', labelKey: 'filterVeg' },
  { id: 'eggetarian', labelKey: 'filterEgg' },
  { id: 'mixed', labelKey: 'filterNonVeg' },
];

const CATEGORY_ORDER: Array<{ id: FoodCategory; labelKey: TranslationKey }> = [
  { id: 'grain', labelKey: 'categoryGrain' },
  { id: 'legume', labelKey: 'categoryLegume' },
  { id: 'green', labelKey: 'categoryGreen' },
  { id: 'enhancer', labelKey: 'categoryEnhancer' },
  { id: 'animal', labelKey: 'categoryAnimal' },
  { id: 'fortified_or_misc', labelKey: 'categoryMisc' },
];

const BEVERAGES: Array<{ id: BeverageId; labelKey: TranslationKey; hintKey: TranslationKey }> = [
  { id: 'none', labelKey: 'bevNone', hintKey: 'bevNoneHint' },
  { id: 'chai', labelKey: 'bevChai', hintKey: 'bevChaiHint' },
  { id: 'coffee', labelKey: 'bevCoffee', hintKey: 'bevCoffeeHint' },
  { id: 'milk', labelKey: 'bevMilk', hintKey: 'bevMilkHint' },
];

const BLOCKER_KEYS: Record<MealAnalysis['activeBlockers'][number]['code'], TranslationKey> = {
  tea: 'blockerTea',
  coffee: 'blockerCoffee',
  calcium: 'blockerCalcium',
  phytate: 'blockerPhytate',
};

const BOOSTER_KEYS: Record<MealAnalysis['activeBoosters'][number]['code'], TranslationKey> = {
  vit_c: 'boosterVitC',
  sprouted: 'boosterSprouted',
  heme: 'boosterHeme',
};

function matchesFilter(food: FoodItem, filter: PlateFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'vegetarian') return food.dietTags.includes('vegetarian');
  if (filter === 'eggetarian') return food.dietTags.includes('eggetarian');
  // "Non-veg" browsing filter: foods that are not vegetarian (egg and chicken).
  return !food.dietTags.includes('vegetarian');
}

function samePlate(a: MealInput, b: MealInput): boolean {
  if (a.beverage !== b.beverage || a.prepMethod !== b.prepMethod) return false;
  const sortedA = [...a.foodIds].sort();
  const sortedB = [...b.foodIds].sort();
  if (sortedA.length !== sortedB.length) return false;
  return sortedA.every((id, index) => id === sortedB[index]);
}

function tierLabel(lang: Language, tier: EfficiencyTier): string {
  if (tier === 'high') return t(lang, 'resultTierHigh');
  if (tier === 'moderate') return t(lang, 'resultTierModerate');
  return t(lang, 'resultTierLow');
}

function tierClass(tier: EfficiencyTier): string {
  if (tier === 'high') return 'bg-leaf text-white';
  if (tier === 'moderate') return 'bg-turmeric-soft text-turmeric';
  return 'bg-alert-soft text-alert';
}

function MetricTile({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div className="rounded-xl border border-hairline bg-subtle px-3 py-2" title={title}>
      <p className="text-[11px] font-medium leading-snug text-ink-muted break-anywhere">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums break-anywhere">{value}</p>
    </div>
  );
}

interface HeroCardProps {
  lang: Language;
  preset: MealPreset;
  analysis: MealAnalysis;
  loaded: boolean;
  highlight?: boolean;
  onLoad: () => void;
}

function HeroCard({ lang, preset, analysis, loaded, highlight = false, onLoad }: HeroCardProps) {
  return (
    <article className={`card flex h-full flex-col p-5 ${highlight ? 'border-leaf bg-leaf-soft' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold leading-snug text-ink break-anywhere">
            {preset.title[lang]}
          </h3>
          <p className="mt-1 text-sm leading-snug text-ink-muted break-anywhere">{preset.summary[lang]}</p>
        </div>
        {highlight ? <Sparkles className="h-5 w-5 shrink-0 text-leaf" aria-hidden="true" /> : null}
      </div>

      <div className="mt-4 rounded-xl border border-hairline bg-surface p-3.5">
        <p className="text-xs font-medium text-ink-muted">{t(lang, 'heroAbsorbedLabel')}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-display text-3xl font-semibold leading-none text-leaf tabular-nums">
            {formatMg(analysis.estAbsorbedMidMg)}
          </span>
          <span className="text-sm font-semibold text-ink-muted">{t(lang, 'resultMgUnit')}</span>
          <span className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold ${tierClass(analysis.efficiencyTier)}`}>
            {tierLabel(lang, analysis.efficiencyTier)}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-ink-muted tabular-nums break-anywhere">
          {t(lang, 'heroRangeLabel')}:{' '}
          {t(lang, 'resultRangeValue', {
            min: formatMg(analysis.estAbsorbedMinMg),
            max: formatMg(analysis.estAbsorbedMaxMg),
          })}
        </p>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-hairline bg-surface p-3">
          <p className="text-xs text-ink-muted">{t(lang, 'heroRawLabel')}</p>
          <p className="mt-0.5 text-base font-semibold text-ink tabular-nums">
            {formatMg(analysis.totalRawIronMg)}{' '}
            <span className="text-xs font-normal text-ink-muted">{t(lang, 'resultMgUnit')}</span>
          </p>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-3">
          <p className="text-xs text-ink-muted">{t(lang, 'heroCostLabel')}</p>
          <p className="mt-0.5 text-base font-semibold text-ink tabular-nums">₹{formatInr(analysis.totalCostInr)}</p>
        </div>
      </div>

      <div className="mt-4">
        <button
          type="button"
          className={`${highlight ? 'btn-primary' : 'btn-secondary'} w-full`}
          onClick={onLoad}
          aria-label={t(lang, 'heroLoadAria', { name: preset.title[lang] })}
        >
          {loaded ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          )}
          {loaded ? t(lang, 'heroLoadedPlate') : t(lang, 'heroLoadPlate')}
        </button>
      </div>
    </article>
  );
}

/**
 * Meal Lab: one-click Before vs After story, plate builder, beverage and prep
 * selectors, live bioavailability estimate and comparison chart.
 */
export function MealLab({ lang, meal, onChange }: MealLabProps) {
  const [filter, setFilter] = useState<PlateFilter>('all');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const analysis = useMemo(() => analyzeMeal(meal), [meal]);
  const items = useMemo(() => getMealItems(meal), [meal]);
  const plateFoods = useMemo(() => items.filter((item) => item.category !== 'beverage'), [items]);
  const hasSproutable = useMemo(() => items.some((item) => item.canSproutOrSoak), [items]);

  const beforePreset = BEFORE_AFTER_PRESETS[0];
  const afterPreset = BEFORE_AFTER_PRESETS[1];
  const beforeAnalysis = useMemo(() => analyzeMeal(beforePreset.meal), [beforePreset]);
  const afterAnalysis = useMemo(() => analyzeMeal(afterPreset.meal), [afterPreset]);

  const timesMore =
    beforeAnalysis.estAbsorbedMidMg > 0 ? afterAnalysis.estAbsorbedMidMg / beforeAnalysis.estAbsorbedMidMg : 0;
  const costDifference = beforeAnalysis.totalCostInr - afterAnalysis.totalCostInr;
  const costLine =
    costDifference > 0
      ? t(lang, 'heroSavings', { amount: formatInr(costDifference) })
      : costDifference < 0
        ? t(lang, 'heroExtraCost', { amount: formatInr(-costDifference) })
        : t(lang, 'heroSameCost');

  const groupedFoods = CATEGORY_ORDER.map((category) => ({
    ...category,
    foods: PLATE_FOODS.filter(
      (food) => food.category === category.id && matchesFilter(food, filter),
    ),
  })).filter((group) => group.foods.length > 0);

  const activeBeverage = BEVERAGES.find((bev) => bev.id === meal.beverage) ?? BEVERAGES[0];

  const update = (patch: Partial<MealInput>) => {
    onChange({ ...meal, ...patch });
  };

  const replaceOverrides = (nextOverrides: Record<string, number>) => {
    const nextMeal: MealInput = { ...meal, priceOverrides: nextOverrides };
    if (Object.keys(nextOverrides).length === 0) delete nextMeal.priceOverrides;
    onChange(nextMeal);
  };

  const toggleFood = (id: string) => {
    if (meal.foodIds.includes(id)) {
      update({ foodIds: meal.foodIds.filter((foodId) => foodId !== id) });
    } else {
      update({ foodIds: [...meal.foodIds, id] });
    }
  };

  const removeFood = (id: string) => {
    update({ foodIds: meal.foodIds.filter((foodId) => foodId !== id) });
  };

  const clearPlate = () => {
    update({ foodIds: [] });
  };

  const loadPreset = (preset: MealPreset) => {
    setPriceDrafts({});
    onChange({
      foodIds: [...preset.meal.foodIds],
      beverage: preset.meal.beverage,
      prepMethod: preset.meal.prepMethod,
      ...(meal.priceOverrides ? { priceOverrides: { ...meal.priceOverrides } } : {}),
    });
  };

  const setPriceDigits = (id: string, raw: string) => {
    const digits = sanitizePriceDigits(raw);
    setPriceDrafts((prev) => ({ ...prev, [id]: digits }));
    const nextOverrides: Record<string, number> = { ...(meal.priceOverrides ?? {}) };
    if (digits === '') {
      delete nextOverrides[id];
    } else {
      nextOverrides[id] = Number(digits);
    }
    replaceOverrides(nextOverrides);
  };

  const clearPriceDraft = (id: string) => {
    setPriceDrafts((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const resetPrice = (id: string) => {
    clearPriceDraft(id);
    const nextOverrides: Record<string, number> = { ...(meal.priceOverrides ?? {}) };
    delete nextOverrides[id];
    replaceOverrides(nextOverrides);
  };

  const applyUpgrade = () => {
    const upgrade = analysis.cheapestUpgrade;
    if (!upgrade) return;
    if (upgrade.foodId === 'chai' || upgrade.foodId === 'coffee') {
      update({ beverage: 'none' });
      return;
    }
    if (!meal.foodIds.includes(upgrade.foodId) && getFood(upgrade.foodId)) {
      update({ foodIds: [...meal.foodIds, upgrade.foodId] });
    }
  };

  const upgrade = analysis.cheapestUpgrade;
  const upgradeCostLine = upgrade
    ? upgrade.costAddedInr < 0
      ? t(lang, 'upgradeSaves', { cost: formatInr(-upgrade.costAddedInr) })
      : upgrade.costAddedInr === 0
        ? t(lang, 'upgradeFree')
        : t(lang, 'upgradeExtraCost', { cost: formatInr(upgrade.costAddedInr) })
    : '';

  return (
    <div>
      {/* Hero: Before vs After */}
      <section aria-labelledby="before-after-title">
        <p className="eyebrow">{t(lang, 'heroBeforeAfterEyebrow')}</p>
        <h2 id="before-after-title" className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          {t(lang, 'heroBeforeAfterTitle')}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted break-anywhere">
          {t(lang, 'labBody')}
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <HeroCard
            lang={lang}
            preset={beforePreset}
            analysis={beforeAnalysis}
            loaded={samePlate(meal, beforePreset.meal)}
            onLoad={() => loadPreset(beforePreset)}
          />
          <HeroCard
            lang={lang}
            preset={afterPreset}
            analysis={afterAnalysis}
            loaded={samePlate(meal, afterPreset.meal)}
            highlight
            onLoad={() => loadPreset(afterPreset)}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl bg-turmeric-soft px-4 py-3 text-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Sparkles className="h-4 w-4 text-turmeric" aria-hidden="true" />
            <span className="tabular-nums">{t(lang, 'heroTimesMore', { times: formatG(timesMore, 1) })}</span>
          </span>
          <span className="text-sm font-semibold text-ink tabular-nums">{costLine}</span>
        </div>
        <p className="mt-2 text-xs text-ink-muted break-anywhere">{t(lang, 'heroBeforeAfterNote')}</p>
      </section>

      <div className="mt-8 grid items-start gap-5 lg:grid-cols-5">
        {/* Builder */}
        <section className="card p-5 sm:p-6 lg:col-span-3" aria-labelledby="builder-title">
          <h2 id="builder-title" className="font-display text-xl font-semibold text-ink sm:text-2xl">
            {t(lang, 'builderTitle')}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted break-anywhere">{t(lang, 'builderBody')}</p>

          <div className="mt-4">
            <p className="field-label">{t(lang, 'builderFilterLabel')}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, 'builderFilterLabel')}>
              {FILTERS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`chip ${filter === option.id ? 'chip-active' : ''}`}
                  aria-pressed={filter === option.id}
                  onClick={() => setFilter(option.id)}
                >
                  {t(lang, option.labelKey)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {groupedFoods.map((group) => (
              <div key={group.id}>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  {t(lang, group.labelKey)}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {group.foods.map((food) => {
                    const selected = meal.foodIds.includes(food.id);
                    return (
                      <button
                        key={food.id}
                        type="button"
                        className={`inline-flex items-start gap-1.5 rounded-full border px-3 py-1.5 text-left text-sm font-medium transition-colors ${
                          selected
                            ? 'border-leaf bg-leaf text-white hover:bg-leaf-dark'
                            : 'border-hairline bg-surface text-ink hover:bg-subtle'
                        }`}
                        aria-pressed={selected}
                        title={food.note[lang]}
                        onClick={() => toggleFood(food.id)}
                      >
                        <span className="flex min-w-0 flex-col">
                          <span className="leading-snug break-anywhere">{food.name[lang]}</span>
                          <span
                            className={`text-xs font-normal tabular-nums break-anywhere ${
                              selected ? 'text-white' : 'text-ink-muted'
                            }`}
                          >
                            {t(lang, 'foodChipMeta', {
                              iron: formatMg(food.ironMg, 1),
                              price: formatInr(resolvePrice(food, meal.priceOverrides)),
                            })}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Selected foods */}
          <div className="mt-5 rounded-xl border border-hairline bg-subtle p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">{t(lang, 'selectedTitle')}</h3>
              {meal.foodIds.length > 0 ? (
                <button
                  type="button"
                  className="btn-secondary px-3 py-1.5 text-xs"
                  onClick={clearPlate}
                  aria-label={t(lang, 'clearPlateAria')}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t(lang, 'clearPlate')}
                </button>
              ) : null}
            </div>

            {plateFoods.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted break-anywhere">{t(lang, 'selectedEmpty')}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {plateFoods.map((food) => {
                  const override = meal.priceOverrides?.[food.id];
                  const isOverridden = override !== undefined && override !== food.defaultPriceInr;
                  const draft = priceDrafts[food.id];
                  const inputValue =
                    draft !== undefined
                      ? draft
                      : override !== undefined
                        ? String(override)
                        : String(food.defaultPriceInr);
                  return (
                    <li
                      key={food.id}
                      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg border border-hairline bg-surface px-3 py-2"
                    >
                      <div className="min-w-0 flex-1 basis-36">
                        <p className="text-sm font-semibold leading-snug text-ink break-anywhere">
                          {food.name[lang]}
                        </p>
                        <p className="text-xs text-ink-muted break-anywhere">{food.servingLabel[lang]}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-ink-muted" aria-hidden="true">
                          ₹
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          autoComplete="off"
                          maxLength={6}
                          value={inputValue}
                          onChange={(event) => setPriceDigits(food.id, event.target.value)}
                          onBlur={() => clearPriceDraft(food.id)}
                          aria-label={t(lang, 'priceAria', { food: food.name[lang] })}
                          className="w-20 rounded-lg border border-hairline bg-surface px-2 py-1 text-right text-sm font-semibold text-ink tabular-nums"
                        />
                        {isOverridden ? (
                          <button
                            type="button"
                            className="rounded-full p-1.5 text-ink-muted hover:bg-subtle hover:text-ink"
                            onClick={() => resetPrice(food.id)}
                            aria-label={t(lang, 'priceResetAria', {
                              food: food.name[lang],
                              price: formatInr(food.defaultPriceInr),
                            })}
                            title={t(lang, 'priceResetHint', { price: formatInr(food.defaultPriceInr) })}
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="rounded-full p-1.5 text-ink-muted hover:bg-subtle hover:text-alert"
                          onClick={() => removeFood(food.id)}
                          aria-label={t(lang, 'removeFoodAria', { food: food.name[lang] })}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Beverage and prep */}
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <h3 className="field-label">{t(lang, 'beverageTitle')}</h3>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, 'beverageGroupAria')}>
                {BEVERAGES.map((bev) => (
                  <button
                    key={bev.id}
                    type="button"
                    className={`chip ${meal.beverage === bev.id ? 'chip-active' : ''}`}
                    aria-pressed={meal.beverage === bev.id}
                    onClick={() => update({ beverage: bev.id })}
                  >
                    {t(lang, bev.labelKey)}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">
                {t(lang, activeBeverage.hintKey)}
              </p>
            </div>

            <div>
              <h3 className="field-label">{t(lang, 'prepTitle')}</h3>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, 'prepGroupAria')}>
                <button
                  type="button"
                  className={`chip ${meal.prepMethod === 'regular' ? 'chip-active' : ''}`}
                  aria-pressed={meal.prepMethod === 'regular'}
                  onClick={() => update({ prepMethod: 'regular' })}
                >
                  {t(lang, 'prepRegular')}
                </button>
                <button
                  type="button"
                  className={`chip ${meal.prepMethod === 'soaked_sprouted' ? 'chip-active' : ''}`}
                  aria-pressed={meal.prepMethod === 'soaked_sprouted'}
                  onClick={() => update({ prepMethod: 'soaked_sprouted' })}
                >
                  {t(lang, 'prepSoaked')}
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">{t(lang, 'prepHint')}</p>
              {meal.prepMethod === 'soaked_sprouted' && !hasSproutable ? (
                <p className="mt-1.5 text-xs font-medium text-turmeric break-anywhere">
                  {t(lang, 'prepInactiveHint')}
                </p>
              ) : null}
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-muted break-anywhere">{t(lang, 'foodsFootnote')}</p>
        </section>

        {/* Live result and chart */}
        <div className="space-y-5 lg:col-span-2">
          <section className="card p-5" aria-live="polite" aria-label={t(lang, 'resultAria')}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-ink">{t(lang, 'resultTitle')}</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-semibold text-leaf">
                <span className="h-1.5 w-1.5 rounded-full bg-leaf" aria-hidden="true" />
                {t(lang, 'resultLive')}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-ink-muted">{t(lang, 'resultEstLabel')}</p>
              <div className="mt-0.5 flex flex-wrap items-end gap-x-2 gap-y-1">
                <span className="font-display text-4xl font-semibold leading-none text-leaf tabular-nums">
                  {formatMg(analysis.estAbsorbedMidMg)}
                </span>
                <span className="pb-0.5 text-sm font-semibold text-ink-muted">{t(lang, 'resultUnit')}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tierClass(analysis.efficiencyTier)}`}
                  aria-label={t(lang, 'resultTierAria', { tier: tierLabel(lang, analysis.efficiencyTier) })}
                >
                  {tierLabel(lang, analysis.efficiencyTier)}
                </span>
                <span className="text-xs text-ink-muted tabular-nums break-anywhere">
                  {t(lang, 'resultRangeLabel')}:{' '}
                  {t(lang, 'resultRangeValue', {
                    min: formatMg(analysis.estAbsorbedMinMg),
                    max: formatMg(analysis.estAbsorbedMaxMg),
                  })}
                </span>
              </div>
              {analysis.totalRawIronMg <= 0 ? (
                <p className="mt-2 rounded-lg bg-subtle px-3 py-2 text-xs text-ink-muted break-anywhere">
                  {t(lang, 'resultEmptyHint')}
                </p>
              ) : null}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <MetricTile
                label={t(lang, 'resultRawLabel')}
                value={`${formatMg(analysis.totalRawIronMg)} ${t(lang, 'resultMgUnit')}`}
              />
              <MetricTile label={t(lang, 'resultEffectiveLabel')} value={formatPct(analysis.effectivePctMid)} />
              <MetricTile label={t(lang, 'resultCostLabel')} value={`₹${formatInr(analysis.totalCostInr)}`} />
              <MetricTile
                label={t(lang, 'resultCostPerHalfLabel')}
                value={
                  analysis.costPerHalfMgAbsorbedInr === null
                    ? t(lang, 'resultNa')
                    : `₹${formatInr(analysis.costPerHalfMgAbsorbedInr)}`
                }
                title={analysis.costPerHalfMgAbsorbedInr === null ? t(lang, 'resultNaHint') : undefined}
              />
              <MetricTile
                label={t(lang, 'resultProteinLabel')}
                value={`${formatG(analysis.totalProteinG)} ${t(lang, 'resultGUnit')}`}
              />
              <MetricTile
                label={t(lang, 'resultVitCLabel')}
                value={`${formatMg(analysis.totalVitaminCMg)} ${t(lang, 'resultMgUnit')}`}
              />
              <MetricTile
                label={t(lang, 'resultCalciumLabel')}
                value={`${formatMg(analysis.totalCalciumMg)} ${t(lang, 'resultMgUnit')}`}
              />
              <MetricTile
                label={t(lang, 'resultHemeLabel')}
                value={`${formatMg(analysis.hemeIronMg)} ${t(lang, 'resultMgUnit')}`}
              />
              <MetricTile
                label={t(lang, 'resultNonHemeLabel')}
                value={`${formatMg(analysis.nonHemeIronMg)} ${t(lang, 'resultMgUnit')}`}
              />
            </div>
            {analysis.costPerHalfMgAbsorbedInr === null ? (
              <p className="mt-1.5 text-[11px] text-ink-muted break-anywhere">{t(lang, 'resultNaHint')}</p>
            ) : null}

            <div className="mt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {t(lang, 'resultHelpersTitle')}
              </h3>
              {analysis.activeBoosters.length === 0 ? (
                <p className="mt-1.5 text-xs text-ink-muted break-anywhere">{t(lang, 'resultNoHelpers')}</p>
              ) : (
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {analysis.activeBoosters.map((booster) => (
                    <li
                      key={booster.code}
                      className="rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-semibold text-leaf"
                    >
                      {t(lang, BOOSTER_KEYS[booster.code])}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {t(lang, 'resultBlockersTitle')}
              </h3>
              {analysis.activeBlockers.length === 0 ? (
                <p className="mt-1.5 text-xs text-ink-muted break-anywhere">{t(lang, 'resultNoBlockers')}</p>
              ) : (
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {analysis.activeBlockers.map((blocker) => (
                    <li
                      key={blocker.code}
                      className="rounded-full bg-alert-soft px-2.5 py-1 text-xs font-semibold text-alert"
                    >
                      {t(lang, BLOCKER_KEYS[blocker.code])}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 rounded-xl bg-turmeric-soft p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <Lightbulb className="h-4 w-4 shrink-0 text-turmeric" aria-hidden="true" />
                {t(lang, 'upgradeTitle')}
              </h3>
              {upgrade ? (
                <>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink break-anywhere">{upgrade.message[lang]}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ink-muted">
                    <span className="tabular-nums">
                      {t(lang, 'upgradeGain', { mg: formatMg(upgrade.projectedGainMg) })}
                    </span>
                    <span className="tabular-nums">{upgradeCostLine}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-primary mt-3 w-full"
                    onClick={applyUpgrade}
                    aria-label={t(lang, 'upgradeApplyAria', { message: upgrade.message[lang] })}
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>{t(lang, 'upgradeApply')}</span>
                  </button>
                </>
              ) : (
                <p className="mt-1.5 text-sm text-ink-muted break-anywhere">{t(lang, 'upgradeEmpty')}</p>
              )}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-ink-muted break-anywhere">
              {t(lang, 'resultDisclaimer')}
            </p>
          </section>

          <IronComparisonChart lang={lang} analysis={analysis} />
        </div>
      </div>
    </div>
  );
}
