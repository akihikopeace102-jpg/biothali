import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Clock, Search, Share2, UtensilsCrossed, Wallet } from 'lucide-react';
import { Header } from './components/Header';
import { ImpactBanner } from './components/ImpactBanner';
import { MealLab } from './components/MealLab';
import { BudgetOptimizer } from './components/BudgetOptimizer';
import { TimingScheduler } from './components/TimingScheduler';
import { SnackChecker } from './components/SnackChecker';
import { ShareCard } from './components/ShareCard';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { PrintSummary } from './components/PrintSummary';
import { getFood } from './data/foods';
import { t, type TranslationKey } from './data/i18n';
import { BEFORE_AFTER_PRESETS } from './data/presets';
import { PRICE_OVERRIDE_CAP_INR, analyzeMeal } from './lib/bioavailability';
import { DEFAULT_BUDGET_INR, optimizeDailyPlan } from './lib/optimizer';
import type { DietType, Language, MealInput, ProfileId } from './types/nutrition';

type TabId = 'lab' | 'budget' | 'timing' | 'snacks' | 'share';

const TABS: Array<{ id: TabId; labelKey: TranslationKey; icon: typeof UtensilsCrossed }> = [
  { id: 'lab', labelKey: 'tabMealLab', icon: UtensilsCrossed },
  { id: 'budget', labelKey: 'tabBudget', icon: Wallet },
  { id: 'timing', labelKey: 'tabTiming', icon: Clock },
  { id: 'snacks', labelKey: 'tabSnacks', icon: Search },
  { id: 'share', labelKey: 'tabShare', icon: Share2 },
];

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

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<TabId>('lab');
  const [meal, setMeal] = useState<MealInput>(createInitialMeal);
  const [budget, setBudget] = useState<number>(DEFAULT_BUDGET_INR);
  const [diet, setDiet] = useState<DietType>('vegetarian');
  const [profileId, setProfileId] = useState<ProfileId>('adolescent_girl');
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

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
    setActiveTab('lab');
    window.scrollTo(0, 0);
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
    setActiveTab('lab');
    window.scrollTo(0, 0);
  }, []);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TABS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    setActiveTab(TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div id="top" className="min-h-screen bg-canvas">
      <div className="no-print">
        <Header lang={lang} onChangeLang={setLang} onOpenEvidence={openEvidence} />

        <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
          <ImpactBanner lang={lang} />

          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label={t(lang, 'navLabel')}>
            {TABS.map((tab, index) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
                    selected
                      ? 'border-leaf bg-leaf text-white hover:bg-leaf-dark'
                      : 'border-hairline bg-surface text-ink hover:bg-subtle'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(lang, tab.labelKey)}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <div id="panel-lab" role="tabpanel" aria-labelledby="tab-lab" hidden={activeTab !== 'lab'} tabIndex={0}>
              <MealLab lang={lang} meal={meal} onChange={setMeal} />
            </div>
            <div
              id="panel-budget"
              role="tabpanel"
              aria-labelledby="tab-budget"
              hidden={activeTab !== 'budget'}
              tabIndex={0}
            >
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
            </div>
            <div
              id="panel-timing"
              role="tabpanel"
              aria-labelledby="tab-timing"
              hidden={activeTab !== 'timing'}
              tabIndex={0}
            >
              <TimingScheduler lang={lang} />
            </div>
            <div
              id="panel-snacks"
              role="tabpanel"
              aria-labelledby="tab-snacks"
              hidden={activeTab !== 'snacks'}
              tabIndex={0}
            >
              <SnackChecker lang={lang} onTrySwap={handleTrySwap} />
            </div>
            <div
              id="panel-share"
              role="tabpanel"
              aria-labelledby="tab-share"
              hidden={activeTab !== 'share'}
              tabIndex={0}
            >
              <ShareCard lang={lang} meal={meal} analysis={analysis} plan={plan} profileId={profileId} />
            </div>
          </div>
        </main>

        <footer className="mt-6 border-t border-hairline bg-surface">
          <div className="mx-auto max-w-6xl space-y-3 px-4 py-6 text-xs leading-relaxed text-ink-muted sm:px-6">
            <p className="font-semibold text-ink break-anywhere">{t(lang, 'footerMedicalShort')}</p>
            <p className="break-anywhere">{t(lang, 'footerPrivacy')}</p>
            <p className="break-anywhere">{t(lang, 'footerCredits')}</p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="break-anywhere">{t(lang, 'footerHackathon')}</p>
              <button type="button" className="link inline-flex items-center gap-1 text-xs" onClick={openEvidence}>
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
