import { useCallback, useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { MealLab } from './components/MealLab';
import { BudgetOptimizer } from './components/BudgetOptimizer';
import { TimingScheduler } from './components/TimingScheduler';
import { SnackChecker } from './components/SnackChecker';
import { ShareCard } from './components/ShareCard';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { PrintSummary } from './components/PrintSummary';
import { getFood } from './data/foods';
import { t } from './data/i18n';
import { BEFORE_AFTER_PRESETS } from './data/presets';
import { PRICE_OVERRIDE_CAP_INR, analyzeMeal } from './lib/bioavailability';
import { DEFAULT_BUDGET_INR, optimizeDailyPlan } from './lib/optimizer';
import type { DietType, Language, MealInput, ProfileId } from './types/nutrition';

function createInitialMeal(): MealInput {
  const before = BEFORE_AFTER_PRESETS[0].meal;
  return {
    foodIds: [...before.foodIds],
    beverage: before.beverage,
    prepMethod: before.prepMethod,
  };
}

function effectiveOverrideCount(overrides: Record<string, number> | undefined): number {
  if (!overrides) return 0;
  let count = 0;
  for (const [id, value] of Object.entries(overrides)) {
    const food = getFood(id);
    if (!food) continue;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) continue;
    if (Math.min(value, PRICE_OVERRIDE_CAP_INR) !== food.defaultPriceInr) count += 1;
  }
  return count;
}

function scrollToPlate() {
  if (typeof document === 'undefined') return;
  const target = document.getElementById('plate');
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [meal, setMeal] = useState<MealInput>(createInitialMeal);
  const [budget, setBudget] = useState<number>(DEFAULT_BUDGET_INR);
  const [diet, setDiet] = useState<DietType>('vegetarian');
  const [profileId, setProfileId] = useState<ProfileId>('adolescent_girl');
  const [evidenceOpen, setEvidenceOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${t(lang, 'appName')}: ${t(lang, 'tagline')}`;
  }, [lang]);

  const analysis = useMemo(() => analyzeMeal(meal), [meal]);
  const plan = useMemo(
    () => optimizeDailyPlan(budget, diet, profileId, meal.priceOverrides),
    [budget, diet, profileId, meal.priceOverrides],
  );
  const overrideCount = useMemo(() => effectiveOverrideCount(meal.priceOverrides), [meal.priceOverrides]);

  const openEvidence = useCallback(() => setEvidenceOpen(true), []);
  const closeEvidence = useCallback(() => setEvidenceOpen(false), []);

  const handleOpenPlanMeal = useCallback((next: MealInput) => {
    setMeal((prev) => ({
      foodIds: [...next.foodIds],
      beverage: next.beverage,
      prepMethod: next.prepMethod,
      ...(prev.priceOverrides ? { priceOverrides: { ...prev.priceOverrides } } : {}),
    }));
    scrollToPlate();
  }, []);

  const handleTrySwap = useCallback((foodId: string) => {
    const food = getFood(foodId);
    if (!food) return;
    setMeal((prev) => {
      const keepOverrides = prev.priceOverrides ? { priceOverrides: { ...prev.priceOverrides } } : {};
      if (food.id === 'chai' || food.id === 'coffee' || food.id === 'milk') {
        return { foodIds: [], beverage: food.id, prepMethod: 'regular', ...keepOverrides };
      }
      return {
        foodIds: [food.id],
        beverage: 'none',
        prepMethod: food.canSproutOrSoak ? 'soaked_sprouted' : 'regular',
        ...keepOverrides,
      };
    });
    scrollToPlate();
  }, []);

  return (
    <div id="top" className="min-h-screen bg-canvas">
      <div className="no-print">
        <Header lang={lang} onChangeLang={setLang} onOpenEvidence={openEvidence} />

        <main>
          <MealLab lang={lang} meal={meal} onChange={setMeal} />
          <BudgetOptimizer
            lang={lang}
            budget={budget}
            onBudgetChange={setBudget}
            diet={diet}
            onDietChange={setDiet}
            profileId={profileId}
            onProfileChange={setProfileId}
            plan={plan}
            overrideCount={overrideCount}
            onOpenMeal={handleOpenPlanMeal}
          />
          <TimingScheduler lang={lang} />
          <SnackChecker lang={lang} onTrySwap={handleTrySwap} />
          <ShareCard lang={lang} meal={meal} analysis={analysis} plan={plan} profileId={profileId} />
        </main>

        <footer className="border-t border-black/[0.08] bg-canvas">
          <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
            <p className="max-w-[56ch] text-sm font-medium leading-relaxed text-ink break-anywhere">
              {t(lang, 'footerMedicalShort')}
            </p>
            <div className="mt-4 grid gap-3 text-xs leading-relaxed text-ink-muted sm:grid-cols-2 sm:gap-8">
              <p className="break-anywhere">{t(lang, 'footerPrivacy')}</p>
              <p className="break-anywhere">{t(lang, 'footerCredits')}</p>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] pt-5 text-xs text-ink-muted">
              <p className="break-anywhere">{t(lang, 'footerHackathon')}</p>
              <button type="button" className="link text-xs" onClick={openEvidence}>
                {t(lang, 'footerSourcesCta')}
              </button>
            </div>
          </div>
        </footer>
      </div>

      <PrintSummary lang={lang} meal={meal} analysis={analysis} plan={plan} profileId={profileId} />
      <EvidenceDrawer lang={lang} open={evidenceOpen} onClose={closeEvidence} />
    </div>
  );
}
