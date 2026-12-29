import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { PLATE_FOODS, getFood } from '../data/foods';
import { formatG, formatInr, formatMg, t, type TranslationKey } from '../data/i18n';
import { BEFORE_AFTER_PRESETS, type MealPreset } from '../data/presets';
import { SOURCES } from '../data/sources';
import type {
  BeverageId,
  EfficiencyTier,
  Language,
  MealAnalysis,
  MealInput,
} from '../types/nutrition';
import { analyzeMeal, getMealItems, resolvePrice } from '../lib/bioavailability';
import { sanitizePriceDigits } from '../lib/priceInput';
import { FoodVisual } from './FoodVisual';
import { IronComparisonChart } from './IronComparisonChart';

interface MealLabProps {
  lang: Language;
  meal: MealInput;
  onChange: (next: MealInput) => void;
}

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

/** Tiles show the food name without the parenthetical serving detail. */
function shortFoodName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, '').trim();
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

function tierTextClass(tier: EfficiencyTier): string {
  if (tier === 'high') return 'text-leaf';
  if (tier === 'moderate') return 'text-turmeric';
  return 'text-alert';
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
  const visualIds = [
    ...preset.meal.foodIds,
    ...(preset.meal.beverage !== 'none' ? [preset.meal.beverage] : []),
  ];

  return (
    <article className={`flex h-full flex-col rounded-3xl p-6 sm:p-8 ${highlight ? 'bg-leaf-soft' : 'bg-subtle'}`}>
      <p
        className={`text-xs font-semibold uppercase tracking-[0.08em] ${
          highlight ? 'text-leaf' : 'text-ink-muted'
        }`}
      >
        {highlight ? t(lang, 'heroAfterLabel') : t(lang, 'heroBeforeLabel')}
      </p>
      <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl break-anywhere">
        {preset.title[lang]}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted break-anywhere">{preset.summary[lang]}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {visualIds.map((id) => {
          const food = getFood(id);
          return (
            <div key={id} className="h-14 w-14 sm:h-16 sm:w-16">
              <FoodVisual
                id={id}
                name={food?.name[lang] ?? id}
                decorative
                className="block h-full w-full rounded-xl"
              />
            </div>
          );
        })}
      </div>

      <div className="mt-auto pt-7">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-ink-muted">{t(lang, 'heroAbsorbedLabel')}</p>
            <p className="mt-1 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold leading-none tracking-tight text-leaf tabular-nums sm:text-5xl">
                {formatMg(analysis.estAbsorbedMidMg)}
              </span>
              <span className="text-sm font-medium text-ink-muted">{t(lang, 'resultMgUnit')}</span>
            </p>
            <p className="mt-2 text-xs text-ink-muted tabular-nums break-anywhere">
              {t(lang, 'heroRangeLabel')}:{' '}
              {t(lang, 'resultRangeValue', {
                min: formatMg(analysis.estAbsorbedMinMg),
                max: formatMg(analysis.estAbsorbedMaxMg),
              })}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs text-ink-muted">{t(lang, 'heroCostLabel')}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">
              ₹{formatInr(analysis.totalCostInr)}
            </p>
            <p className="mt-2 text-xs text-ink-muted tabular-nums">
              {t(lang, 'heroRawLabel')}: {formatMg(analysis.totalRawIronMg)} {t(lang, 'resultMgUnit')}
            </p>
          </div>
        </div>

        <button
          type="button"
          className={`${highlight ? 'btn-primary' : 'btn-secondary'} mt-6 w-full`}
          onClick={onLoad}
          aria-label={t(lang, 'heroLoadAria', { name: preset.title[lang] })}
        >
          {loaded ? <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" /> : null}
          {loaded ? t(lang, 'heroLoadedPlate') : t(lang, 'heroLoadPlate')}
        </button>
      </div>
    </article>
  );
}

/**
 * Hero story (the promise and the Before/After plates) plus Your Plate:
 * visual food tiles, drink and prep toggles, hidden local price editing,
 * one comparison bar and one plain-language change.
 */
export function MealLab({ lang, meal, onChange }: MealLabProps) {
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

  const nfhsSource = SOURCES.find((source) => source.id === 'nfhs5_pib_2022') ?? SOURCES[0];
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

  const boosterLabels = analysis.activeBoosters.map((booster) => t(lang, BOOSTER_KEYS[booster.code]));
  const blockerLabels = analysis.activeBlockers.map((blocker) => t(lang, BLOCKER_KEYS[blocker.code]));

  return (
    <>
      {/* Hero */}
      <section className="bg-canvas" aria-labelledby="hero-title">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-6 sm:pb-28 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <h1
              id="hero-title"
              className="text-[2.5rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-7xl"
            >
              {t(lang, 'labTitle')}
            </h1>
            <p className="mx-auto mt-5 max-w-[56ch] text-lg leading-relaxed text-ink-muted sm:text-xl">
              {t(lang, 'labBody')}
            </p>
            <p className="mx-auto mt-4 max-w-[56ch] text-sm leading-relaxed text-ink-muted break-anywhere">
              {t(lang, 'impactGirls')}{' '}
              <a className="link" href={nfhsSource.url} target="_blank" rel="noopener noreferrer">
                {t(lang, 'impactLinkNfhs')}
              </a>
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl gap-4 sm:mt-16 sm:gap-5 md:grid-cols-2">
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

          <div className="mx-auto mt-8 flex max-w-3xl flex-col items-center justify-center gap-1 text-center sm:flex-row sm:gap-3">
            <p className="text-lg font-semibold tracking-tight text-leaf sm:text-xl">
              {t(lang, 'heroTimesMore', { times: formatG(timesMore, 1) })}
            </p>
            <span className="hidden text-black/20 sm:inline" aria-hidden="true">
              |
            </span>
            <p className="text-lg font-semibold tracking-tight text-ink sm:text-xl">{costLine}</p>
          </div>
          <p className="mx-auto mt-3 max-w-[56ch] text-center text-xs leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'heroBeforeAfterNote')}
          </p>
        </div>
      </section>

      {/* Your Plate */}
      <section id="plate" className="scroll-mt-28 bg-subtle md:scroll-mt-20" aria-labelledby="plate-title">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <h2
              id="plate-title"
              className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-5xl"
            >
              {t(lang, 'tabMealLab')}
            </h2>
            <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-ink-muted sm:text-lg">
              {t(lang, 'builderBody')}
            </p>
          </div>

          <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-8">
            <div>
              <div className="grid grid-cols-2 gap-2.5 min-[430px]:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                {PLATE_FOODS.map((food) => {
                  const selected = meal.foodIds.includes(food.id);
                  const price = resolvePrice(food, meal.priceOverrides);
                  const meta = t(lang, 'foodChipMeta', {
                    iron: formatMg(food.ironMg, 1),
                    price: formatInr(price),
                  });
                  return (
                    <button
                      key={food.id}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`${food.name[lang]}, ${meta}`}
                      title={food.note[lang]}
                      onClick={() => toggleFood(food.id)}
                      className={`flex w-full flex-col rounded-2xl bg-white p-2 text-left transition-shadow ${
                        selected
                          ? 'ring-2 ring-leaf'
                          : 'ring-1 ring-black/[0.04] hover:ring-black/[0.12]'
                      }`}
                    >
                      <span className="relative block overflow-hidden rounded-xl">
                        <FoodVisual
                          id={food.id}
                          name={food.name[lang]}
                          decorative
                          className="block aspect-square w-full rounded-xl"
                        />
                        {selected ? (
                          <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-leaf text-white shadow-sm">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-2 px-1 text-[13px] font-medium leading-snug text-ink break-anywhere">
                        {shortFoodName(food.name[lang])}
                      </span>
                      <span className="mt-0.5 px-1 text-[11px] leading-snug text-ink-muted tabular-nums break-anywhere">
                        {meta}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-3xl bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-ink">{t(lang, 'selectedTitle')}</h3>
                    {plateFoods.length === 0 ? (
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted break-anywhere">
                        {t(lang, 'selectedEmpty')}
                      </p>
                    ) : (
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted break-anywhere">
                        {plateFoods.map((food) => shortFoodName(food.name[lang])).join(', ')}
                      </p>
                    )}
                  </div>
                  {meal.foodIds.length > 0 ? (
                    <button
                      type="button"
                      className="rounded-full px-2 py-1 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
                      onClick={clearPlate}
                      aria-label={t(lang, 'clearPlateAria')}
                    >
                      {t(lang, 'clearPlate')}
                    </button>
                  ) : null}
                </div>

                {plateFoods.length > 0 ? (
                  <details className="mt-4 border-t border-black/[0.06] pt-4">
                    <summary className="text-sm font-medium text-leaf">{t(lang, 'editPrices')}</summary>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">
                      {t(lang, 'editPricesHint')}
                    </p>
                    <ul className="mt-2 divide-y divide-black/[0.06]">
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
                            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2.5"
                          >
                            <div className="min-w-0 flex-1 basis-40">
                              <p className="text-sm font-medium leading-snug text-ink break-anywhere">
                                {food.name[lang]}
                              </p>
                              <p className="mt-0.5 text-xs text-ink-muted break-anywhere">
                                {food.servingLabel[lang]}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm text-ink-muted" aria-hidden="true">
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
                                className="w-20 rounded-lg bg-subtle px-2.5 py-1.5 text-right text-sm font-medium text-ink tabular-nums"
                              />
                              {isOverridden ? (
                                <button
                                  type="button"
                                  className="rounded-full px-2 py-1 text-xs font-medium text-leaf transition-colors hover:bg-leaf-soft"
                                  onClick={() => resetPrice(food.id)}
                                  aria-label={t(lang, 'priceResetAria', {
                                    food: food.name[lang],
                                    price: formatInr(food.defaultPriceInr),
                                  })}
                                  title={t(lang, 'priceResetHint', { price: formatInr(food.defaultPriceInr) })}
                                >
                                  {t(lang, 'priceResetShort')}
                                </button>
                              ) : null}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                ) : null}

                <div className="mt-5 grid gap-5 border-t border-black/[0.06] pt-5 sm:grid-cols-2">
                  <div>
                    <h3 className="field-label">{t(lang, 'beverageTitle')}</h3>
                    <div
                      className="mt-2 grid grid-cols-4 gap-1 rounded-full bg-subtle p-1"
                      role="group"
                      aria-label={t(lang, 'beverageGroupAria')}
                    >
                      {BEVERAGES.map((bev) => (
                        <button
                          key={bev.id}
                          type="button"
                          className={`rounded-full px-1.5 py-1.5 text-xs font-medium leading-tight transition-colors ${
                            meal.beverage === bev.id
                              ? 'bg-white text-ink shadow-sm'
                              : 'text-ink-muted hover:text-ink'
                          }`}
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
                    <div
                      className="segmented mt-2"
                      role="group"
                      aria-label={t(lang, 'prepGroupAria')}
                    >
                      <button
                        type="button"
                        className={`seg-option ${meal.prepMethod === 'regular' ? 'seg-option-active' : ''}`}
                        aria-pressed={meal.prepMethod === 'regular'}
                        onClick={() => update({ prepMethod: 'regular' })}
                      >
                        {t(lang, 'prepRegular')}
                      </button>
                      <button
                        type="button"
                        className={`seg-option ${meal.prepMethod === 'soaked_sprouted' ? 'seg-option-active' : ''}`}
                        aria-pressed={meal.prepMethod === 'soaked_sprouted'}
                        onClick={() => update({ prepMethod: 'soaked_sprouted' })}
                      >
                        {t(lang, 'prepSoaked')}
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">
                      {t(lang, 'prepHint')}
                    </p>
                    {meal.prepMethod === 'soaked_sprouted' && !hasSproutable ? (
                      <p className="mt-1.5 text-xs font-medium text-turmeric break-anywhere">
                        {t(lang, 'prepInactiveHint')}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>

              <p className="mt-4 max-w-[56ch] text-xs leading-relaxed text-ink-muted break-anywhere">
                {t(lang, 'foodsFootnote')}
              </p>
            </div>

            <section
              className="rounded-3xl bg-white p-6 sm:p-7 lg:sticky lg:top-24"
              aria-live="polite"
              aria-label={t(lang, 'resultAria')}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">{t(lang, 'resultTitle')}</h3>
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf" aria-hidden="true" />
                  {t(lang, 'resultLive')}
                </span>
              </div>

              <div className="mt-4">
                <p className="text-xs text-ink-muted">{t(lang, 'resultEstLabel')}</p>
                <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-5xl font-semibold leading-none tracking-tight text-leaf tabular-nums">
                    {formatMg(analysis.estAbsorbedMidMg)}
                  </span>
                  <span className="text-sm font-medium text-ink-muted">{t(lang, 'resultUnit')}</span>
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted tabular-nums">
                  <span
                    className={`font-semibold ${tierTextClass(analysis.efficiencyTier)}`}
                    aria-label={t(lang, 'resultTierAria', {
                      tier: tierLabel(lang, analysis.efficiencyTier),
                    })}
                  >
                    {tierLabel(lang, analysis.efficiencyTier)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="break-anywhere">
                    {t(lang, 'resultRangeLabel')}:{' '}
                    {t(lang, 'resultRangeValue', {
                      min: formatMg(analysis.estAbsorbedMinMg),
                      max: formatMg(analysis.estAbsorbedMaxMg),
                    })}
                  </span>
                </p>
                {analysis.totalRawIronMg <= 0 ? (
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">
                    {t(lang, 'resultEmptyHint')}
                  </p>
                ) : null}
              </div>

              <IronComparisonChart lang={lang} analysis={analysis} />

              {boosterLabels.length > 0 || blockerLabels.length > 0 ? (
                <div className="mt-3 space-y-1 text-xs leading-relaxed">
                  {boosterLabels.length > 0 ? (
                    <p className="break-anywhere">
                      <span className="text-ink-muted">{t(lang, 'resultHelpersTitle')}: </span>
                      <span className="font-medium text-leaf">{boosterLabels.join(', ')}</span>
                    </p>
                  ) : null}
                  {blockerLabels.length > 0 ? (
                    <p className="break-anywhere">
                      <span className="text-ink-muted">{t(lang, 'resultBlockersTitle')}: </span>
                      <span className="font-medium text-alert">{blockerLabels.join(', ')}</span>
                    </p>
                  ) : null}
                </div>
              ) : null}

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-black/[0.06] pt-4">
                <div>
                  <dt className="text-xs text-ink-muted">{t(lang, 'resultCostLabel')}</dt>
                  <dd className="mt-0.5 text-xl font-semibold tracking-tight text-ink tabular-nums">
                    ₹{formatInr(analysis.totalCostInr)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">{t(lang, 'resultCostPerHalfLabel')}</dt>
                  <dd className="mt-0.5 text-xl font-semibold tracking-tight text-ink tabular-nums">
                    {analysis.costPerHalfMgAbsorbedInr === null
                      ? t(lang, 'resultNa')
                      : `₹${formatInr(analysis.costPerHalfMgAbsorbedInr)}`}
                  </dd>
                </div>
              </dl>
              {analysis.costPerHalfMgAbsorbedInr === null ? (
                <p className="mt-1.5 text-[11px] leading-relaxed text-ink-muted break-anywhere">
                  {t(lang, 'resultNaHint')}
                </p>
              ) : null}

              <div className="mt-5 rounded-2xl bg-leaf-soft p-4">
                <h4 className="text-sm font-semibold text-ink">{t(lang, 'upgradeTitle')}</h4>
                {upgrade ? (
                  <>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink break-anywhere">
                      {upgrade.message[lang]}
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-leaf tabular-nums break-anywhere">
                      {t(lang, 'upgradeGain', { mg: formatMg(upgrade.projectedGainMg) })} · {upgradeCostLine}
                    </p>
                    <button
                      type="button"
                      className="btn-primary mt-3 w-full"
                      onClick={applyUpgrade}
                      aria-label={t(lang, 'upgradeApplyAria', { message: upgrade.message[lang] })}
                    >
                      {t(lang, 'upgradeApply')}
                    </button>
                  </>
                ) : (
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted break-anywhere">
                    {t(lang, 'upgradeEmpty')}
                  </p>
                )}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-ink-muted break-anywhere">
                {t(lang, 'resultDisclaimer')}
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
