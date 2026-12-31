export type Language = 'en' | 'hi';

export type FoodCategory =
  | 'grain'
  | 'legume'
  | 'green'
  | 'enhancer'
  | 'animal'
  | 'fortified_or_misc'
  | 'beverage'
  | 'vegetable'
  | 'fruit'
  | 'dairy'
  | 'fish'
  | 'nut_seed'
  | 'fat'
  | 'spice'
  | 'sweetener';

export type FoodSource = 'curated' | 'ifct2017' | 'custom';

export type DietType = 'vegetarian' | 'eggetarian' | 'mixed';

export type PrepMethod = 'regular' | 'soaked_sprouted';

export type ProfileId = 'adolescent_girl' | 'adolescent_boy' | 'child' | 'adult_woman';

export type BeverageId = 'none' | 'chai' | 'coffee' | 'milk';

export interface FoodItem {
  id: string;
  name: { en: string; hi: string };
  servingLabel: { en: string; hi: string };
  category: FoodCategory;
  dietTags: DietType[]; // which diets can eat this item
  ironMg: number; // total iron per serving (approximate typical cooked/edible portion)
  ironType: 'non_heme' | 'mixed_heme' | 'none';
  vitaminCMg: number; // ascorbic acid mg per serving
  proteinG: number;
  phytateLevel: 'none' | 'low' | 'moderate' | 'high';
  polyphenolBlocker: boolean; // true for tea/coffee
  calciumMg: number; // high calcium competes with iron when consumed together
  defaultPriceInr: number; // illustrative local estimate in INR (user-editable)
  canSproutOrSoak: boolean; // true for dal, chana, rajma, moong, bajra, ragi
  note: { en: string; hi: string };
  // Richer nutrition (optional so older curated items stay valid).
  energyKcal?: number;
  fatG?: number;
  carbsG?: number;
  fiberG?: number;
  zincMg?: number;
  folateUg?: number;
  phytateMg?: number;
  /** Approximate grams (or millilitres) in one default serving, for display. */
  servingG?: number;
  /** Where the values came from. Undefined is treated as 'curated'. */
  source?: FoodSource;
  /** IFCT 2017 food code, for traceability. */
  sourceCode?: string;
  /** Extra search terms (Hinglish, common spellings, regional names). */
  aliases?: string[];
  /** IFCT regional names string, used for search only. */
  localNames?: string;
  /** Search ranking hint: 0 to 100, higher means more commonly eaten. */
  popularity?: number;
}

/** Minimum and maximum servings multiplier accepted for one plate item. */
export const MIN_SERVINGS = 0.1;
export const MAX_SERVINGS = 20;

export interface MealInput {
  foodIds: string[];
  beverage: BeverageId;
  prepMethod: PrepMethod;
  priceOverrides?: Record<string, number>;
  /** Servings per food id (1 = the food's default serving). Missing means 1. */
  servings?: Record<string, number>;
}

export type EfficiencyTier = 'low' | 'moderate' | 'high';

export interface MealAnalysis {
  totalRawIronMg: number;
  hemeIronMg: number;
  nonHemeIronMg: number;
  totalVitaminCMg: number;
  totalProteinG: number;
  totalCalciumMg: number;
  totalCostInr: number;
  // Wider plate nutrition, summed over every item scaled by its servings.
  totalEnergyKcal: number;
  totalFatG: number;
  totalCarbsG: number;
  totalFiberG: number;
  totalZincMg: number;
  totalFolateUg: number;
  // Directional conservative estimates based on Hurrell & Egli + PMC9219084 ranges
  estAbsorbedMinMg: number;
  estAbsorbedMaxMg: number;
  estAbsorbedMidMg: number;
  effectivePctMid: number; // estAbsorbedMidMg / totalRawIronMg * 100
  efficiencyTier: EfficiencyTier;
  costPerHalfMgAbsorbedInr: number | null; // null if estAbsorbedMidMg <= 0.05
  activeBlockers: Array<{ code: 'tea' | 'coffee' | 'calcium' | 'phytate'; label: { en: string; hi: string } }>;
  activeBoosters: Array<{ code: 'vit_c' | 'sprouted' | 'heme'; label: { en: string; hi: string } }>;
  cheapestUpgrade: {
    foodId: string;
    costAddedInr: number;
    projectedGainMg: number;
    message: { en: string; hi: string };
  } | null;
}

export interface DailyPlanMeal {
  slot: 'breakfast' | 'lunch' | 'dinner';
  title: { en: string; hi: string };
  foodIds: string[];
  prepMethod: PrepMethod;
  analysis: MealAnalysis;
}

export interface DailyPlan {
  budgetInr: number;
  totalCostInr: number;
  withinBudget: boolean;
  totalRawIronMg: number;
  totalEstAbsorbedMidMg: number;
  totalProteinG: number;
  totalEnergyKcal: number;
  totalCalciumMg: number;
  totalVitaminCMg: number;
  totalFiberG: number;
  totalZincMg: number;
  totalFolateUg: number;
  meals: DailyPlanMeal[];
  warnings: Array<{ en: string; hi: string }>;
}

export interface ProfilePreset {
  id: ProfileId;
  label: { en: string; hi: string };
  // Informational educational context target (NOT medical prescription)
  refContextNote: { en: string; hi: string };
  // Educational absorbed-iron visual reference benchmark (mg/day)
  dailyAbsorbedBenchmarkMg: number;
  // Educational planning references for a balanced day (NOT prescriptions or RDAs).
  refEnergyKcal: number;
  refProteinG: number;
  refCalciumMg: number;
  refVitaminCMg: number;
  refFiberG: number;
}

export interface PackagedSnack {
  code: string;
  productName: string;
  brands: string;
  /** Optional Hindi display strings for curated offline samples. Live API text stays as returned. */
  productNameHi?: string;
  brandsHi?: string;
  /** Safe remote thumbnail URL from Open Food Facts (`image_small_url`) when listed. */
  imageUrl?: string;
  novaGroup: 1 | 2 | 3 | 4 | null;
  nutriScore: 'a' | 'b' | 'c' | 'd' | 'e' | null;
  ironPer100gMg: number | null;
  sugarPer100gG: number | null;
  sodiumPer100gMg: number | null;
  source: 'open_food_facts' | 'offline_fallback';
  swapSuggestionId: string; // references FoodItem id in foods.ts
}

// ---------------------------------------------------------------------------
// Supporting types for the scheduler, Open Food Facts wrapper and presets.
// ---------------------------------------------------------------------------

export type MealSlot = 'breakfast' | 'lunch' | 'dinner';

/** Minutes from midnight. `end` can exceed 1440 for a window that crosses midnight. */
export interface TimeInterval {
  start: number;
  end: number;
}

export interface BlockedWindow extends TimeInterval {
  kind: 'meal' | 'ifa';
  slot?: MealSlot;
}

/** A contiguous gap inside the active day (06:00 to 22:30) that is at least 20 minutes long. */
export interface SafeWindow extends TimeInterval {
  durationMin: number;
}

export interface SchedulerInput {
  breakfastMin: number;
  lunchMin: number;
  dinnerMin: number;
  ifaEnabled: boolean;
  ifaMin: number;
}

export interface SchedulerResult {
  dayStartMin: number;
  dayEndMin: number;
  activeDayMinutes: number;
  /** Raw rings before clipping: meals [t - 60, t + 120], IFA [t - 120, t + 120]. */
  rawWindows: BlockedWindow[];
  /** Every ring clipped to [06:00, 22:30]. */
  clippedWindows: BlockedWindow[];
  /** Non-overlapping, sorted blocked intervals inside the active day. */
  mergedBlocked: TimeInterval[];
  /** Gaps of at least 20 minutes between merged blocked intervals. */
  safeWindows: SafeWindow[];
  blockedMinutes: number;
  conflictFreeMinutes: number;
  conflictFreePct: number;
}

export type SnackSearchReason = 'timeout' | 'network' | 'http' | 'invalid' | 'no_results' | 'empty_query';

export interface SnackSearchResult {
  snacks: PackagedSnack[];
  mode: 'live' | 'fallback';
  reason: SnackSearchReason | null;
}
