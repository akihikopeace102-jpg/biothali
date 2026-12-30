import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FOODS } from '../src/data/foods';
import { BEFORE_AFTER_PRESETS, PROFILE_PRESETS } from '../src/data/presets';
import { SOURCES } from '../src/data/sources';
import { analyzeMeal } from '../src/lib/bioavailability';
import { optimizeDailyPlan } from '../src/lib/optimizer';
import { buildSchedule, DEFAULT_SCHEDULE } from '../src/lib/scheduler';
import type { DietType, MealInput } from '../src/types/nutrition';

const round = (value: number, digits = 4): number => {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
};

const compact = (result: ReturnType<typeof analyzeMeal>) => ({
  totalRawIronMg: round(result.totalRawIronMg),
  hemeIronMg: round(result.hemeIronMg),
  nonHemeIronMg: round(result.nonHemeIronMg),
  totalVitaminCMg: round(result.totalVitaminCMg),
  totalProteinG: round(result.totalProteinG),
  totalCalciumMg: round(result.totalCalciumMg),
  totalCostInr: round(result.totalCostInr),
  estAbsorbedMinMg: round(result.estAbsorbedMinMg),
  estAbsorbedMidMg: round(result.estAbsorbedMidMg),
  estAbsorbedMaxMg: round(result.estAbsorbedMaxMg),
  effectivePctMid: round(result.effectivePctMid),
  efficiencyTier: result.efficiencyTier,
  costPerHalfMgAbsorbedInr: result.costPerHalfMgAbsorbedInr === null ? null : round(result.costPerHalfMgAbsorbedInr),
  activeBlockers: result.activeBlockers.map((b) => b.code),
  activeBoosters: result.activeBoosters.map((b) => b.code),
  cheapestUpgrade: result.cheapestUpgrade
    ? {
        foodId: result.cheapestUpgrade.foodId,
        costAddedInr: result.cheapestUpgrade.costAddedInr,
        projectedGainMg: result.cheapestUpgrade.projectedGainMg,
        messageEn: result.cheapestUpgrade.message.en,
      }
    : null,
});

interface CaseStudy {
  id: string;
  label: string;
  input: MealInput;
}

const caseStudies: CaseStudy[] = [
  {
    id: 'before',
    label: 'Before: Dal + Roti + Chai',
    input: BEFORE_AFTER_PRESETS[0].meal,
  },
  {
    id: 'after',
    label: 'After: Sprouted Dal + Roti + Nimbu',
    input: BEFORE_AFTER_PRESETS[1].meal,
  },
  {
    id: 'chana_chai',
    label: 'Kala Chana + Roti + Chai',
    input: { foodIds: ['chana_kala', 'roti_wheat'], beverage: 'chai', prepMethod: 'regular' },
  },
  {
    id: 'rajma_rice_lemon',
    label: 'Rajma + Rice + Lemon',
    input: { foodIds: ['rajma', 'rice_white', 'lemon'], beverage: 'none', prepMethod: 'regular' },
  },
  {
    id: 'chicken_salad_milk',
    label: 'Chicken + Roti + Salad + Milk',
    input: {
      foodIds: ['chicken_curry', 'roti_wheat', 'tomato_salad'],
      beverage: 'milk',
      prepMethod: 'regular',
    },
  },
  {
    id: 'soy_palak_guava_coffee',
    label: 'Soy + Palak + Guava + Coffee',
    input: {
      foodIds: ['soy_chunks', 'palak', 'guava'],
      beverage: 'coffee',
      prepMethod: 'soaked_sprouted',
    },
  },
];

const fig1Cases = caseStudies.slice(0, 5);

const diets: DietType[] = ['vegetarian', 'eggetarian', 'mixed'];
const budgetCurve = diets.map((diet) => ({
  diet,
  points: Array.from({ length: 22 }, (_, i) => {
    const budget = 40 + i * 10;
    const plan = optimizeDailyPlan(budget, diet, 'adolescent_girl');
    return {
      budget,
      withinBudget: plan.withinBudget,
      totalCostInr: round(plan.totalCostInr),
      totalEstAbsorbedMidMg: round(plan.totalEstAbsorbedMidMg),
      totalRawIronMg: round(plan.totalRawIronMg),
      totalProteinG: round(plan.totalProteinG),
      warningCount: plan.warnings.length,
      mealIds: plan.meals.map((m) => m.foodIds),
      mealTitles: plan.meals.map((m) => m.title.en),
      mealPrep: plan.meals.map((m) => m.prepMethod),
    };
  }),
}));

const prepPanel = ['regular', 'soaked_sprouted'].map((prepMethod) => {
  const input: MealInput = {
    foodIds: ['chana_kala', 'roti_wheat'],
    beverage: 'none',
    prepMethod: prepMethod as MealInput['prepMethod'],
  };
  const result = analyzeMeal(input);
  return { label: prepMethod === 'regular' ? 'Regular' : 'Soaked or sprouted', input, result: compact(result) };
});

const vitCPanel = [
  { id: 'vc_none', label: 'No added source', extras: [] as string[] },
  { id: 'vc_methi', label: '+ Methi', extras: ['methi'] },
  { id: 'vc_lemon', label: '+ Lemon', extras: ['lemon'] },
  { id: 'vc_lemon_tomato', label: '+ Lemon + tomato salad', extras: ['lemon', 'tomato_salad'] },
  { id: 'vc_amla', label: '+ Amla', extras: ['amla'] },
].map(({ id, label, extras }) => {
  const input: MealInput = {
    foodIds: ['toor_dal', 'roti_wheat', ...extras],
    beverage: 'none',
    prepMethod: 'regular',
  };
  return { id, label, input, result: compact(analyzeMeal(input)) };
});

const beveragePanel = ['none', 'chai', 'coffee', 'milk'].map((beverage) => {
  const input: MealInput = {
    foodIds: ['toor_dal', 'roti_wheat', 'lemon'],
    beverage: beverage as MealInput['beverage'],
    prepMethod: 'regular',
  };
  const result = analyzeMeal(input);
  return {
    beverage,
    label: beverage === 'none' ? 'No drink' : beverage === 'chai' ? 'Chai' : beverage === 'coffee' ? 'Coffee' : 'Milk',
    input,
    result: compact(result),
  };
});

const defaultPlan = optimizeDailyPlan(90, 'vegetarian', 'adolescent_girl');
const defaultPlan90 = {
  budgetInr: defaultPlan.budgetInr,
  totalCostInr: round(defaultPlan.totalCostInr),
  withinBudget: defaultPlan.withinBudget,
  totalRawIronMg: round(defaultPlan.totalRawIronMg),
  totalEstAbsorbedMidMg: round(defaultPlan.totalEstAbsorbedMidMg),
  totalProteinG: round(defaultPlan.totalProteinG),
  warningsEn: defaultPlan.warnings.map((w) => w.en),
  meals: defaultPlan.meals.map((m) => ({
    slot: m.slot,
    title: m.title.en,
    foodIds: m.foodIds,
    prepMethod: m.prepMethod,
    costInr: round(m.analysis.totalCostInr),
    absorbedMidMg: round(m.analysis.estAbsorbedMidMg),
    rawIronMg: round(m.analysis.totalRawIronMg),
    proteinG: round(m.analysis.totalProteinG),
  })),
};

const scheduleDefault = buildSchedule(DEFAULT_SCHEDULE);
const scheduleIfa = buildSchedule({ ...DEFAULT_SCHEDULE, ifaEnabled: true });

const payload = {
  note: 'Generated from BioThali deterministic educational model; not clinical measurements.',
  engine: {
    foods: FOODS.map((f) => ({
      id: f.id,
      name: f.name.en,
      serving: f.servingLabel.en,
      category: f.category,
      dietTags: f.dietTags,
      ironMg: f.ironMg,
      ironType: f.ironType,
      vitaminCMg: f.vitaminCMg,
      proteinG: f.proteinG,
      phytateLevel: f.phytateLevel,
      calciumMg: f.calciumMg,
      defaultPriceInr: f.defaultPriceInr,
      canSproutOrSoak: f.canSproutOrSoak,
    })),
    profiles: PROFILE_PRESETS.map((p) => ({
      id: p.id,
      label: p.label.en,
      dailyAbsorbedBenchmarkMg: p.dailyAbsorbedBenchmarkMg,
    })),
    sources: SOURCES.map((s) => ({ number: s.number, title: s.title, shortLabel: s.shortLabel, url: s.url })),
  },
  caseStudies: caseStudies.map(({ id, label, input }) => ({
    id,
    label,
    input,
    result: compact(analyzeMeal(input)),
  })),
  fig1: fig1Cases.map(({ id, label, input }) => ({
    id,
    label,
    input,
    result: compact(analyzeMeal(input)),
  })),
  fig2: budgetCurve,
  fig3: {
    prep: prepPanel,
    vitaminC: vitCPanel,
    beverage: beveragePanel,
  },
  defaultPlan90,
  scheduler: {
    activeDayMinutes: scheduleDefault.activeDayMinutes,
    default: {
      ifaEnabled: false,
      blockedMinutes: scheduleDefault.blockedMinutes,
      conflictFreeMinutes: scheduleDefault.conflictFreeMinutes,
      conflictFreePct: round(scheduleDefault.conflictFreePct),
      mergedBlocked: scheduleDefault.mergedBlocked,
      safeWindows: scheduleDefault.safeWindows,
    },
    withIfaAt1030: {
      ifaEnabled: true,
      blockedMinutes: scheduleIfa.blockedMinutes,
      conflictFreeMinutes: scheduleIfa.conflictFreeMinutes,
      conflictFreePct: round(scheduleIfa.conflictFreePct),
      mergedBlocked: scheduleIfa.mergedBlocked,
      safeWindows: scheduleIfa.safeWindows,
    },
  },
};

const outPath = resolve(process.cwd(), 'docs/paper/figures/paper_metrics.json');
writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`);
console.log(`wrote ${outPath}`);
console.log(JSON.stringify({ caseStudies: payload.caseStudies.map((c) => ({ id: c.id, result: c.result })), defaultPlan90, scheduler: payload.scheduler }, null, 2));
