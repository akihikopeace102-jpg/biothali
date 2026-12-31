import type { Language } from '../types/nutrition';

/**
 * Complete UI dictionary for English and Hindi.
 * `en` defines the key set; `hi` is typed against it so a missing Hindi key fails
 * TypeScript immediately. Interpolation uses {name} placeholders.
 *
 * Voice: calm, plain, human. No startup jargon. Keep the medical honesty intact.
 */
export const en = {
  // Shared / shell
  appName: 'BioThali',
  tagline: 'Eat the same food. Absorb more iron.',
  headerSubline: 'Iron absorption and daily food budget, simply.',
  languageLabel: 'Language',
  langEn: 'EN',
  langHi: 'हिं',
  switchToEnglishAria: 'Switch language to English',
  switchToHindiAria: 'भाषा हिंदी में बदलें',
  evidenceButton: 'Sources',
  evidenceButtonAria: 'Open sources and method panel',
  navLabel: 'Sections',
  navLabelMobile: 'Sections (mobile)',
  tabMealLab: 'Your Plate',
  tabBudget: 'Daily Meals',
  tabTiming: 'Chai Time',
  tabSnacks: 'Packaged Snacks',
  tabShare: 'Share & Print',
  footerHackathon: 'Built for Hack The Cure 2026, Nutrition and Food Security track.',
  footerPrivacy:
    'No account, no ads, no tracking. Your plate stays in this browser. Network calls happen only for fonts and when you check a packaged snack.',
  footerCredits:
    'Sources: PIB India, FAO SOFI 2025, NIH StatPearls, PMC9219084, Hurrell and Egli review summary, IFCT 2017 (ICMR-NIN), Open Food Facts.',
  footerSourcesCta: 'Sources and method',
  footerMedicalShort:
    'For learning only. These are estimates, not a diagnosis or a substitute for prescribed IFA tablets.',

  // Medical disclaimer (full)
  disclaimerTitle: 'Medical disclaimer',
  disclaimerFull:
    'BioThali gives conservative, research-based estimates for learning about meals. It is not a medical device, does not diagnose anemia, and does not measure hemoglobin or ferritin. It is not a substitute for iron and folic acid (IFA) tablets prescribed by a doctor or for medical care. Anemia can also have causes that food cannot fix, such as malaria, inherited blood conditions (for example thalassemia or sickle cell disease), and fluorosis. If you feel tired, breathless, dizzy or pale for a long time, or if you are pregnant, speak to a doctor or health worker. Keep taking any prescribed IFA tablets.',

  // Impact / source caption
  impactAria: 'Why BioThali matters: key anemia and food-security statistics',
  impactGirls: 'In India, 59.1% of girls aged 15 to 19 are anemic (NFHS-5).',
  impactWomen: '3 in 4 Indian women have low dietary iron intake.',
  impactFood: '2.6 billion people globally cannot afford a minimum-cost healthy diet.',
  impactLinkNfhs: 'Source: PIB, 2022',
  impactLinkPib: 'PIB, 2025',
  impactLinkFao: 'FAO SOFI 2025',

  // Hero and Before/After
  labEyebrow: 'Iron, simply',
  labTitle: 'Eat the same food. Absorb more iron.',
  labBody:
    'Dal, roti and chai have iron. Your body absorbs very little of it. A few small, cheap changes can help it absorb much more.',
  heroBeforeAfterEyebrow: 'Same food, small changes',
  heroBeforeAfterTitle: 'Before and after',
  heroBeforeLabel: 'Before',
  heroAfterLabel: 'After',
  heroBeforeAfterNote:
    'Both plates use default local prices. Pick either plate to edit it in Your Plate.',
  heroLoadPlate: 'Use this plate',
  heroLoadedPlate: 'In Your Plate',
  heroAbsorbedLabel: 'Absorbed iron (estimate)',
  heroRawLabel: 'Iron on plate',
  heroRangeLabel: 'Range',
  heroCostLabel: 'Plate cost',
  heroSavings: '₹{amount} less than Before',
  heroExtraCost: '₹{amount} more than Before',
  heroSameCost: 'Same cost as Before',
  heroTimesMore: '{times}x more absorbed iron',
  heroLoadAria: 'Open the {name} plate in Your Plate',
  perPlate: 'per plate',

  // Your Plate: builder
  builderTitle: 'Choose foods',
  builderBody:
    'Search 560+ Indian foods, add them to your plate, and change the servings to match what you really eat. Portions and prices are illustrative and can be edited.',
  builderFilterLabel: 'Show foods for',
  filterAll: 'All',
  filterVeg: 'Vegetarian',
  filterEgg: 'Vegetarian + egg',
  filterNonVeg: 'Non-veg',
  categoryGrain: 'Grains and millets',
  categoryLegume: 'Dals and legumes',
  categoryGreen: 'Greens',
  categoryEnhancer: 'Vitamin C',
  categoryAnimal: 'Egg and meat',
  categoryMisc: 'Other foods',
  categoryBeverage: 'Drinks',
  categoryAll: 'All foods',
  categoryVegetable: 'Vegetables',
  categoryFruit: 'Fruits',
  categoryDairy: 'Milk and dairy',
  categoryFish: 'Fish and seafood',
  categoryNutSeed: 'Nuts and seeds',
  categoryFat: 'Oils and fats',
  categorySpice: 'Spices and masala',
  categorySweetener: 'Sugar and jaggery',
  pickerTitle: 'Find any Indian food',
  pickerBody:
    'Search {count} foods: IFCT 2017 composition data and everyday staples. Tap a food to add it, then change the servings to match what you eat.',
  searchLabel: 'Search foods',
  searchPlaceholder: 'Try aloo, palak, dal, paneer, poha, banana',
  searchClear: 'Clear',
  searchClearAria: 'Clear food search',
  searchResultsCount: '{count} foods',
  searchNoResults: 'No foods match "{query}". Try another spelling, or add it as your own food below.',
  searchShowMore: 'Show more foods ({remaining} left)',
  foodChipMeta: '{iron} mg iron, ₹{price}',
  selectedTitle: 'On your plate',
  selectedEmpty: 'Your plate is empty. Tap a food below, or pick a plate above.',
  removeFoodAria: 'Remove {food}',
  priceAria: 'Price per serving for {food} in rupees',
  priceResetAria: 'Reset price for {food} to default ₹{price}',
  priceResetHint: 'Default ₹{price}',
  priceResetShort: 'Reset',
  clearPlate: 'Clear plate',
  clearPlateAria: 'Remove all foods from the plate',
  foodsFootnote:
    'IFCT 2017 values come from ICMR-NIN composition tables, scaled to each serving. Curated staples, custom foods and prices are illustrative estimates, not lab measurements. Edit prices to match your market.',
  foodTimes: 'x{count}',
  servingsAria: 'Servings of {food}',
  servingsUnit: 'servings',
  servingsHint: 'Change the number of servings to match what you really eat. One serving is shown under each food.',
  decreaseFoodAria: 'Half a serving less of {food}',
  increaseFoodAria: 'Half a serving more of {food}',
  editPrices: 'Edit local prices',
  editPricesHint: 'Prices are per serving and illustrative. Change any item to match your local market.',
  editPricesDone: 'Done',
  editPricesEmpty: 'Add a food to edit its price.',
  customFoodsTitle: 'Add a food that is not listed',
  customFoodsIntro:
    'Home dishes like idli, dosa, curd or a family recipe are not in the tables. Add one here with values from a packet, a recipe or your own estimate. It stays in this browser.',
  customFoodNameLabel: 'Food name',
  customFoodNamePlaceholder: 'Idli, dosa, homemade curd',
  customFoodServingLabel: 'One serving, described',
  customFoodServingPlaceholder: '1 katori (150 g)',
  customFoodCategory: 'Food group',
  customFoodDiet: 'Food type',
  customDietVeg: 'Vegetarian',
  customDietEgg: 'Vegetarian + egg',
  customDietNonVeg: 'Non-veg',
  customFoodNutrientsTitle: 'Values for one serving',
  customFoodIron: 'Iron (mg)',
  customFoodProtein: 'Protein (g)',
  customFoodVitaminC: 'Vitamin C (mg)',
  customFoodCalcium: 'Calcium (mg)',
  customFoodEnergy: 'Energy (kcal)',
  customFoodFiber: 'Fibre (g)',
  customFoodPrice: 'Price (₹)',
  customFoodPhytate: 'Phytate (iron blocker)',
  phytateNone: 'None',
  phytateLow: 'Low',
  phytateModerate: 'Moderate',
  phytateHigh: 'High',
  customFoodSubmit: 'Add food to plate',
  customFoodErrorName: 'Add a food name first.',
  customFoodErrorValues: 'Add at least one nutrient value or a price.',
  customFoodAdded: '{name} added to your foods and to the plate.',
  customFoodListTitle: 'Your added foods',
  customFoodRemove: 'Remove',
  customFoodRemoveAria: 'Remove custom food {food}',
  customFoodNote: 'Saved only in this browser. Values are your own estimates.',

  // Beverage and prep
  beverageTitle: 'Drink',
  beverageGroupAria: 'Choose the drink with this meal',
  bevNone: 'None',
  bevChai: 'Chai',
  bevCoffee: 'Coffee',
  bevMilk: 'Milk or curd',
  bevNoneHint: 'No drink blocker with this meal.',
  bevChaiHint: 'Chai can cut plant iron absorption by about 75%.',
  bevCoffeeHint: 'Coffee can cut plant iron absorption by about 55%.',
  bevMilkHint: 'Calcium in milk or curd competes with iron in the same meal.',
  prepTitle: 'Prep',
  prepGroupAria: 'Choose how grains and legumes were prepared',
  prepRegular: 'Regular',
  prepSoaked: 'Soaked or sprouted',
  prepHint:
    'Soaking and sprouting lower phytate in dals, chana, rajma, soya, bajra and ragi. It is free at home and does not change foods that cannot be sprouted.',
  prepInactiveHint:
    'Add a dal, chana, rajma, soya, bajra or ragi to see this effect.',

  // Result
  resultTitle: 'Your estimate',
  resultLive: 'Updates live',
  resultEstLabel: 'Estimated absorbed iron',
  resultUnit: 'mg absorbed from this plate',
  resultRangeLabel: 'Conservative range',
  resultRangeValue: '{min} to {max} mg',
  resultTierLow: 'Low absorption',
  resultTierModerate: 'Moderate absorption',
  resultTierHigh: 'High absorption',
  resultRawLabel: 'Iron on plate',
  resultEffectiveLabel: 'Effective absorption',
  resultCostLabel: 'Plate cost',
  resultCostPerHalfLabel: 'Per 0.5 mg absorbed iron',
  resultNa: 'Not available',
  resultProteinLabel: 'Protein',
  resultVitCLabel: 'Vitamin C',
  resultCalciumLabel: 'Calcium',
  resultEnergyLabel: 'Energy',
  resultFiberLabel: 'Fibre',
  resultFolateLabel: 'Folate',
  resultZincLabel: 'Zinc',
  resultAlsoTitle: 'Also on this plate',
  resultEnergyUnit: 'kcal',
  resultMcgUnit: 'mcg',
  resultHemeLabel: 'Heme iron',
  resultNonHemeLabel: 'Non-heme iron',
  resultHelpersTitle: 'Helpers active',
  resultBlockersTitle: 'Blockers active',
  resultNoHelpers: 'No helpers yet. Add lemon, amla, guava or tomato salad.',
  resultNoBlockers: 'No blockers in this meal.',
  resultEmptyHint: 'Add food to see your estimate.',
  resultDisclaimer:
    'Conservative, research-based directional estimate for learning about meals. Not a blood test, diagnosis, or a substitute for prescribed IFA tablets.',
  resultAria: 'Live iron absorption estimate for this plate',
  resultMgUnit: 'mg',
  resultGUnit: 'g',
  resultTierAria: 'Absorption level: {tier}',
  resultNaHint: 'Shown because estimated absorbed iron is below 0.05 mg.',

  // Blockers and boosters
  blockerTea: 'Tea polyphenols',
  blockerCoffee: 'Coffee polyphenols',
  blockerCalcium: 'Calcium',
  blockerPhytate: 'Phytate',
  boosterVitC: 'Vitamin C',
  boosterSprouted: 'Soaked or sprouted',
  boosterHeme: 'Heme iron',

  // One easy change
  upgradeTitle: 'One easy change',
  upgradeApply: 'Apply this change',
  upgradeApplyAria: 'Apply the suggested change: {message}',
  upgradeEmpty: 'Add an iron-rich food to see one easy change.',
  upgradeGain: '+{mg} mg absorbed iron',
  upgradeExtraCost: '₹{cost} more',
  upgradeSaves: 'Saves ₹{cost}',
  upgradeFree: 'No extra cost',

  // Comparison bar
  chartTitle: 'Iron on your plate',
  chartRaw: 'Iron on plate',
  chartAbsorbed: 'Your body absorbs',
  chartDesc:
    'Bar chart. Iron on plate: {raw} mg. Estimated absorbed iron: {mid} mg, with a conservative range of {min} to {max} mg.',
  chartAria: 'Bar comparing iron on the plate with estimated absorbed iron',
  chartEmpty: 'Add food to compare iron on your plate with what your body absorbs.',
  chartNote:
    'Most plant iron stays unabsorbed unless vitamin C, soaking or sprouting helps. Closing that gap is the opportunity.',

  // Daily Meals
  budgetEyebrow: 'Three meals, one budget',
  budgetTitle: 'Daily Meals Under ₹{budget}',
  budgetBody:
    'Set a daily food budget. BioThali picks breakfast, lunch and dinner that fit and gives you the most balanced day for that money: iron, protein, calcium, vitamin C, fibre and energy. These are starting points you can change, not a fixed diet.',
  budgetSliderLabel: 'Daily food budget',
  budgetPerDay: 'per day',
  budgetQuickLabel: 'Quick set',
  budgetQuickAria: 'Set daily budget to ₹{amount}',
  budgetDietLabel: 'Food preference',
  budgetDietAria: 'Choose a food preference',
  dietVegetarian: 'Vegetarian',
  dietEggetarian: 'Vegetarian + egg',
  dietMixed: 'Includes chicken',
  budgetProfileLabel: 'Who is this for?',
  budgetProfileAria: 'Choose a planning profile',
  budgetEditedPrices: 'Using {count} local price edit(s) from Your Plate.',
  budgetPlanAria: 'Daily meal plan',
  budgetPlanCostLabel: 'Plan cost',
  budgetWithin: 'Within budget',
  budgetOver: '₹{gap} over budget',
  budgetAbsorbedLabel: 'Absorbed iron per day',
  budgetRawLabel: 'Iron per day',
  budgetProteinLabel: 'Protein per day',
  budgetBenchmark:
    'Planning reference for {profile}: {benchmark} mg absorbed per day. This plan: {actual} mg. For learning only, not a prescription.',
  budgetMealAbsorbed: 'Absorbed',
  budgetMealCost: 'Cost',
  budgetOpenInMealLab: 'Open in Your Plate',
  budgetOpenMealAria: 'Open {meal} in Your Plate',
  budgetPrepBadge: 'Soaked or sprouted',
  budgetMealsTitle: 'Your three meals',
  budgetHowTitle: 'How these meals are picked',
  budgetHowBody:
    'BioThali checks every breakfast, lunch and dinner combination that fits your budget. It scores each one on absorbed iron, protein, calcium, vitamin C, fibre, energy and variety across grains and dals, not on iron alone. Dals and millets use free soaking or sprouting. If even the cheapest three-meal combination costs more than your budget, it still shows it with a clear warning.',
  budgetFlexNote:
    'These three meals are a starting point, not a rule. Open any meal in Your Plate to swap foods or change servings to match what you actually eat.',
  budgetBreakfast: 'Breakfast',
  budgetLunch: 'Lunch',
  budgetDinner: 'Dinner',

  // Chai Time
  timingEyebrow: 'Daily rhythm',
  timingTitle: 'When to Have Chai',
  timingBody:
    'Chai and coffee can block plant iron for hours around a meal. Move them into the quiet green windows. If you take a prescribed IFA tablet, add it to keep a clear gap around it too.',
  timingMealsTitle: 'Meal and tablet times',
  timingBreakfast: 'Breakfast',
  timingLunch: 'Lunch',
  timingDinner: 'Dinner',
  timingIfaToggle: 'Include my prescribed IFA tablet',
  timingIfaTime: 'IFA tablet time',
  timingIfaNote:
    'Follow your doctor or health worker for IFA tablets. BioThali only helps you plan chai, coffee and meals around them.',
  timingTimelineTitle: 'Your day, 6:00 to 22:30',
  timingTimelineAria:
    'Day timeline showing meals, an optional IFA tablet, and quiet green windows for chai, coffee or calcium',
  timingLegendBlocked: 'Keep chai away',
  timingLegendSafe: 'Quiet window',
  timingLegendMeal: 'Meal',
  timingLegendIfa: 'IFA tablet',
  timingSafeTitle: 'Quiet windows for chai, coffee or calcium',
  timingSafeEmpty:
    'No gap of 20 minutes or more is free on this schedule. Try spacing meals a little, or move chai to mid-morning or late evening.',
  timingSafeItem: '{start} to {end} ({duration})',
  timingConflictFree: 'Chai is clear of meals for {pct} of the day',
  timingBlockedLabel: 'Around meals',
  timingFreeLabel: 'Open time',
  timingRulesTitle: 'How the windows work',
  timingRulesBody:
    'A meal blocks 1 hour before to 2 hours after it. An IFA tablet blocks 2 hours before to 2 hours after. Overlapping bars merge. Free gaps of 20 minutes or more between 6:00 and 22:30 show as quiet windows.',
  timingDisclaimer:
    'For planning only. Keep taking any prescribed IFA tablets and follow your doctor or health worker.',
  timingMealAt: '{meal} at {time}',
  timingIfaAt: 'IFA tablet at {time}',
  timingNoIfa: 'No IFA tablet included',

  // Packaged Snacks
  snackEyebrow: 'Packaged food check',
  snackTitle: 'Packaged Snacks',
  snackBody:
    'Search a packet to see how processed it is, plus iron, sugar and sodium per 100 g. If Open Food Facts cannot be reached, BioThali shows six clearly labelled sample snacks instead.',
  snackSearchLabel: 'Search a packaged snack',
  snackSearchPlaceholder: 'Biscuits, noodles, chips, cornflakes',
  snackSearchButton: 'Check',
  snackSearching: 'Checking Open Food Facts...',
  snackTryLabel: 'Try',
  snackEmptyQuery: 'Type a snack name first.',
  snackModeLive: 'Showing live Open Food Facts data.',
  snackModeFallback: 'Offline or sample mode: showing six sample packaged foods.',
  snackModeInitialExtra: 'Search above to check a real packet.',
  snackReasonTimeout: 'Open Food Facts did not answer within 5 seconds.',
  snackReasonNetwork: 'Open Food Facts could not be reached.',
  snackReasonHttp: 'Open Food Facts returned an error.',
  snackReasonInvalid: 'The Open Food Facts response could not be read safely.',
  snackReasonNoResults: 'No Open Food Facts matches were found for that search.',
  snackReasonEmptyQuery: 'No search term was entered.',
  snackResultsLive: 'Live matches',
  snackResultsFallback: 'Sample packaged foods',
  snackResultsAria: 'Packaged snack results',
  snackNova: 'NOVA {group}',
  snackNova1: 'Unprocessed or minimally processed',
  snackNova2: 'Processed culinary ingredient',
  snackNova3: 'Processed',
  snackNova4: 'Ultra-processed',
  snackNovaUnknown: 'Processing not listed',
  snackNutriScore: 'Nutri-Score {grade}',
  snackNutriUnknown: 'Nutri-Score not listed',
  snackNutriScaleNote: 'Nutri-Score: A is better, E is poorer.',
  snackIronPer100: 'Iron per 100 g',
  snackSugarPer100: 'Sugar per 100 g',
  snackSodiumPer100: 'Sodium per 100 g',
  snackNotListed: 'Not listed',
  snackSourceLive: 'Live Open Food Facts',
  snackSourceFallback: 'Sample',
  snackCode: 'Code: {code}',
  snackProcessLabel: 'Processing',
  snackProcessWhole: 'Whole',
  snackProcessProcessed: 'Processed',
  snackProcessUltra: 'Ultra-processed',
  snackProcessUnknown: 'Not listed',
  snackImageAlt: '{name} packet',
  snackSwapTitle: 'A better snack',
  snackSwapBody:
    'Try {food} instead: about {iron} mg iron and {protein} g protein per serving for ₹{price}.',
  snackSwapTry: 'Try in Your Plate',
  snackSwapAria: 'Try {food} in Your Plate',
  snackDisclaimer:
    'Packaged food values come from Open Food Facts contributors or our sample snacks. They are approximate, may be incomplete, and are not a medical rating.',
  snackOffNote:
    'Open Food Facts is a free, open, non-profit food database. Live data is fetched only when you press Check.',

  // Share and print
  shareEyebrow: 'Take it with you',
  shareTitle: 'Share and print',
  shareBody:
    'Choose what to share. The text is plain and works in WhatsApp or SMS. Printing gives a clean black-on-white summary with sources and the medical disclaimer.',
  shareWhatLabel: 'What to share',
  shareWhatAria: 'Choose what to share',
  shareMealOption: 'This plate',
  sharePlanOption: 'Daily meals',
  sharePreviewLabel: 'Preview message',
  sharePreviewAria: 'Shareable plain-text preview',
  shareCopy: 'Copy text',
  shareCopied: 'Copied',
  shareCopyFailed: 'Could not copy automatically. Select the text and copy it manually.',
  shareWhatsApp: 'WhatsApp',
  sharePrint: 'Print',
  shareCopyAria: 'Copy the message as plain text for WhatsApp or SMS',
  shareActionsAria: 'Share and print actions',

  // Export text (chat friendly plain text)
  exportMealTitle: 'BioThali meal plate',
  exportPlanTitle: 'BioThali daily meals plan',
  exportOnPlate: 'On the plate',
  exportDrink: 'Drink',
  exportPrep: 'Prep',
  exportEstAbsorbed: 'Estimated absorbed iron',
  exportRange: 'Conservative range',
  exportRawIron: 'Total iron on plate',
  exportEffective: 'Effective absorption',
  exportCost: 'Plate cost',
  exportPerHalf: 'Cost per 0.5 mg absorbed iron',
  exportIronLine: '{iron} mg iron',
  exportNextMove: 'One easy change',
  exportBudget: 'Daily budget',
  exportPlanCost: 'Plan cost',
  exportPlanStatusWithin: 'Within budget',
  exportPlanStatusOver: 'Over budget by ₹{gap}',
  exportPlanAbsorbed: 'Estimated absorbed iron per day',
  exportPlanRaw: 'Total iron per day',
  exportPlanProtein: 'Protein per day',
  exportMealNutrients:
    'Protein {protein} g | Energy {energy} kcal | Fibre {fiber} g | Calcium {calcium} mg | Vitamin C {vitC} mg | Folate {folate} mcg',
  exportPlanNutrients:
    'Protein {protein} g | Energy {energy} kcal | Fibre {fiber} g | Calcium {calcium} mg | Vitamin C {vitC} mg',
  exportDisclaimer:
    'Directional estimates for learning about meals only. Not a diagnosis or a substitute for prescribed IFA tablets. Keep following your doctor\'s advice.',
  exportSourceLine:
    'Sources: PIB NFHS-5 (2022), PIB (2025), FAO SOFI 2025, NIH StatPearls, PMC9219084, IFCT 2017 (ICMR-NIN), Open Food Facts.',
  exportThanks: 'Made with BioThali. Eat the same food. Absorb more iron.',
  exportEmptyPlate: 'Nothing added yet',
  exportProfile: 'Planning profile',

  // Sources sheet
  evidenceTitle: 'Sources and method',
  evidenceCloseAria: 'Close sources panel',
  evidenceIntro:
    'Every number in BioThali comes from a public source below or from a simple, visible rule. No invented studies, no hidden model.',
  evidenceSourcesTitle: 'Sources ({count})',
  evidenceSourceLinkAria: 'Open source in a new tab: {title}',
  evidenceMethodTitle: 'How the numbers work',
  evidenceMethod1:
    'Heme iron (chicken): 15% to 30% absorbed, with a 23% midpoint, lowered by 15% when the meal has 200 mg or more calcium. NIH StatPearls gives a 15% to 35% heme range; BioThali stays conservative.',
  evidenceMethod2:
    'Non-heme iron (dals, grains, greens, egg): starts at 8%. Hurrell and Egli describe a 2% to 20% range for non-heme iron.',
  evidenceMethod3:
    'Phytate: high load x 0.65, moderate x 0.80. Soaking or sprouting multiplies that factor by 1.28, capped at 1.0, when a sproutable food is on the plate.',
  evidenceMethod4:
    'Vitamin C in the same meal: 75 mg or more x 2.1, 30 mg or more x 1.7, 15 mg or more x 1.45, 8 mg or more x 1.18. In a cited PMC9219084 study, raising Vitamin C from 25 mg to 1,000 mg moved non-heme absorption from 0.8% to 7.1%.',
  evidenceMethod5:
    'Heme iron in the same meal multiplies the non-heme rate by 1.25. Tea multiplies it by 0.25 (cited tea study: more than 85% reduction in NaFeEDTA absorption; BioThali uses a more conservative 75%). Coffee multiplies it by 0.45.',
  evidenceMethod6:
    'Calcium of 200 mg or more in the same meal multiplies the non-heme rate by 0.82. The final non-heme rate is clamped between 1% and 20%. The displayed range runs from 0.72x to 1.28x around the midpoint.',
  evidenceMethod7:
    'Rupee value divides plate cost by absorbed half-milligram steps: cost divided by (absorbed mg divided by 0.5). One easy change tests each missing Vitamin C food and removing chai or coffee, then picks the largest gain per rupee.',
  evidenceMethod8:
    'Daily meals: every valid breakfast, lunch and dinner combination within budget is scored on capped shares of absorbed iron (up to 1.15x its planning reference), protein (1.05x), calcium, vitamin C, fibre and energy, plus up to 1.5 variety points. Ties keep a fixed order, so the result is deterministic.',
  evidenceMethod9:
    'Timing: meals ring from 1 hour before to 2 hours after. An IFA tablet rings from 2 hours before to 2 hours after. Rings merge, and gaps of 20 minutes or more inside 06:00 to 22:30 are shown as quieter windows.',
  evidenceMethod10:
    'Food library and servings: the picker searches 542 IFCT 2017 foods (ICMR-NIN) plus curated cooked staples. IFCT values are per 100 g scaled to the default serving. Changing the servings multiplier scales every nutrient and the price of that item. Custom foods are estimates you enter and stay in this browser.',
  evidenceMethodsTitle: 'Method notes',
  evidenceDataNote:
    'IFCT 2017 foods use composition values per 100 g scaled to the serving shown. Curated home-cooked staples, custom foods and prices are illustrative estimates. Prices are editable in Your Plate. Open Food Facts values are contributed data and may be incomplete.',
} as const;

export type TranslationKey = keyof typeof en;

export const hi: Record<TranslationKey, string> = {
  // Shared / shell
  appName: 'BioThali',
  tagline: 'वही खाना, शरीर को ज़्यादा आयरन।',
  headerSubline: 'आयरन अवशोषण और रोज़ का खाना, आसान भाषा में।',
  languageLabel: 'भाषा',
  langEn: 'EN',
  langHi: 'हिं',
  switchToEnglishAria: 'भाषा अंग्रेज़ी में बदलें',
  switchToHindiAria: 'भाषा हिंदी में बदलें',
  evidenceButton: 'स्रोत',
  evidenceButtonAria: 'स्रोत और तरीका पैनल खोलें',
  navLabel: 'सेक्शन',
  navLabelMobile: 'सेक्शन (मोबाइल)',
  tabMealLab: 'आपकी थाली',
  tabBudget: 'रोज़ का खाना',
  tabTiming: 'चाय का समय',
  tabSnacks: 'पैकेट वाले स्नैक्स',
  tabShare: 'शेयर और प्रिंट',
  footerHackathon: 'Hack The Cure 2026, पोषण और खाद्य सुरक्षा ट्रैक के लिए बनाया गया।',
  footerPrivacy:
    'न खाता, न विज्ञापन, न ट्रैकिंग। आपकी थाली इसी ब्राउज़र में रहती है। नेटवर्क सिर्फ़ फ़ॉन्ट के लिए और तब इस्तेमाल होता है जब आप पैकेट वाला स्नैक जाँचते हैं।',
  footerCredits:
    'स्रोत: PIB India, FAO SOFI 2025, NIH StatPearls, PMC9219084, Hurrell और Egli समीक्षा सार, IFCT 2017 (ICMR-NIN), Open Food Facts।',
  footerSourcesCta: 'स्रोत और तरीका',
  footerMedicalShort:
    'सिर्फ़ सीखने के लिए। ये अनुमान हैं, निदान नहीं और डॉक्टर की बताई IFA गोलियों का विकल्प नहीं।',

  // Medical disclaimer (full)
  disclaimerTitle: 'चिकित्सकीय अस्वीकरण',
  disclaimerFull:
    'BioThali भोजन के बारे में सीखने के लिए सतर्क, शोध-आधारित अनुमान देता है। यह कोई चिकित्सा उपकरण नहीं है, एनीमिया का निदान नहीं करता, और हीमोग्लोबिन या फेरिटिन नहीं मापता। यह डॉक्टर द्वारा लिखी आयरन-फोलिक एसिड (IFA) गोलियों या इलाज का विकल्प नहीं है। एनीमिया के कुछ कारण भोजन से ठीक नहीं होते, जैसे मलेरिया, वंशानुगत ख़ून के विकार (जैसे थैलेसीमिया या सिकल सेल रोग) और फ़्लोरोसिस। अगर लंबे समय तक थकान, साँस फूलना, चक्कर या पीलापन महसूस हो, या आप गर्भवती हैं, तो डॉक्टर या स्वास्थ्य कार्यकर्ता से बात करें। डॉक्टर की बताई IFA गोलियाँ जारी रखें।',

  // Impact / source caption
  impactAria: 'BioThali क्यों ज़रूरी है: एनीमिया और खाद्य सुरक्षा के मुख्य आँकड़े',
  impactGirls: 'भारत में 15 से 19 वर्ष की 59.1% किशोरियाँ एनीमिक हैं (NFHS-5)।',
  impactWomen: '4 में से 3 भारतीय महिलाओं में आहार-आयरन की मात्रा कम है।',
  impactFood: 'दुनिया भर में 2.6 अरब लोग एक स्वस्थ आहार की सबसे कम लागत भी नहीं उठा सकते।',
  impactLinkNfhs: 'स्रोत: PIB, 2022',
  impactLinkPib: 'PIB, 2025',
  impactLinkFao: 'FAO SOFI 2025',

  // Hero and Before/After
  labEyebrow: 'आयरन, आसान भाषा में',
  labTitle: 'वही खाना, शरीर को ज़्यादा आयरन।',
  labBody:
    'दाल, रोटी और चाय में आयरन है। शरीर उसका बहुत कम हिस्सा सोख पाता है। कुछ छोटे, सस्ते बदलाव शरीर को उससे ज़्यादा सोखने में मदद कर सकते हैं।',
  heroBeforeAfterEyebrow: 'वही खाना, छोटे बदलाव',
  heroBeforeAfterTitle: 'पहले और बाद में',
  heroBeforeLabel: 'पहले',
  heroAfterLabel: 'बाद में',
  heroBeforeAfterNote:
    'दोनों थालियों में डिफ़ॉल्ट स्थानीय कीमतें हैं। किसी को भी आपकी थाली में खोलकर बदलें।',
  heroLoadPlate: 'यह थाली चुनें',
  heroLoadedPlate: 'आपकी थाली में',
  heroAbsorbedLabel: 'अनुमानित अवशोषित आयरन',
  heroRawLabel: 'थाली में आयरन',
  heroRangeLabel: 'रेंज',
  heroCostLabel: 'थाली का ख़र्च',
  heroSavings: 'पहले से ₹{amount} कम',
  heroExtraCost: 'पहले से ₹{amount} ज़्यादा',
  heroSameCost: 'पहले जितना ही ख़र्च',
  heroTimesMore: '{times} गुना ज़्यादा अवशोषित आयरन',
  heroLoadAria: '{name} थाली आपकी थाली में खोलें',
  perPlate: 'प्रति थाली',

  // Your Plate: builder
  builderTitle: 'खाना चुनें',
  builderBody:
    '560+ भारतीय खाने खोजें, उन्हें अपनी थाली में जोड़ें और परोस उतनी बदलें जितनी आप सच में खाते हैं। मात्रा और कीमतें अनुमानित हैं और बदली जा सकती हैं।',
  builderFilterLabel: 'कौन से खाने दिखाएँ',
  filterAll: 'सभी',
  filterVeg: 'शाकाहारी',
  filterEgg: 'शाकाहारी + अंडा',
  filterNonVeg: 'मांसाहारी',
  categoryGrain: 'अनाज और मिलेट',
  categoryLegume: 'दालें और फलियाँ',
  categoryGreen: 'साग',
  categoryEnhancer: 'विटामिन C',
  categoryAnimal: 'अंडा और मांस',
  categoryMisc: 'अन्य खाने',
  categoryBeverage: 'पेय',
  categoryAll: 'सभी खाने',
  categoryVegetable: 'सब्ज़ियाँ',
  categoryFruit: 'फल',
  categoryDairy: 'दूध और दुग्ध उत्पाद',
  categoryFish: 'मछली और समुद्री भोजन',
  categoryNutSeed: 'मेवे और बीज',
  categoryFat: 'तेल और वसा',
  categorySpice: 'मसाले',
  categorySweetener: 'चीनी और गुड़',
  pickerTitle: 'कोई भी भारतीय खाना खोजें',
  pickerBody:
    '{count} खाने खोजें: IFCT 2017 के संगठन आँकड़े और रोज़ के खाने। जोड़ने के लिए खाने पर टैप करें, फिर जितना खाते हैं उतनी परोस बदलें।',
  searchLabel: 'खाना खोजें',
  searchPlaceholder: 'आलू, पालक, दाल, पनीर, पोहा, केला आज़माएँ',
  searchClear: 'साफ़ करें',
  searchClearAria: 'खाने की खोज साफ़ करें',
  searchResultsCount: '{count} खाने',
  searchNoResults: '"{query}" से कोई खाना नहीं मिला। दूसरी वर्तनी आज़माएँ, या नीचे अपना खाना जोड़ें।',
  searchShowMore: 'और खाने दिखाएँ ({remaining} बाकी)',
  foodChipMeta: '{iron} मि.ग्रा. आयरन, ₹{price}',
  selectedTitle: 'थाली में',
  selectedEmpty: 'थाली खाली है। नीचे कोई खाना चुनें, या ऊपर से थाली चुनें।',
  removeFoodAria: '{food} हटाएँ',
  priceAria: '{food} की प्रति परोस कीमत रुपये में',
  priceResetAria: '{food} की कीमत डिफ़ॉल्ट ₹{price} पर लौटाएँ',
  priceResetHint: 'डिफ़ॉल्ट ₹{price}',
  priceResetShort: 'रीसेट',
  clearPlate: 'थाली खाली करें',
  clearPlateAria: 'थाली से सारे खाने हटाएँ',
  foodsFootnote:
    'IFCT 2017 के मान ICMR-NIN के संगठन तालिकाओं से हैं, हर परोस के हिसाब से बदले हुए। रोज़ के पक्के खाने, अपने जोड़े खाने और कीमतें अनुमानित हैं, प्रयोगशाला माप नहीं। अपने बाज़ार के हिसाब से कीमतें बदलें।',
  foodTimes: 'x{count}',
  servingsAria: '{food} की परोस',
  servingsUnit: 'परोस',
  servingsHint: 'जितना सच में खाते हैं उतनी परोस बदलें। हर खाने के नीचे एक परोस की मात्रा लिखी है।',
  decreaseFoodAria: '{food} की आधी परोस कम करें',
  increaseFoodAria: '{food} की आधी परोस ज़्यादा करें',
  editPrices: 'स्थानीय कीमतें बदलें',
  editPricesHint: 'कीमतें हर परोस की हैं और अनुमानित हैं। अपने बाज़ार के हिसाब से कोई भी कीमत बदलें।',
  editPricesDone: 'हो गया',
  editPricesEmpty: 'कीमत बदलने के लिए पहले कोई खाना जोड़ें।',
  customFoodsTitle: 'जो खाना सूची में नहीं है, उसे जोड़ें',
  customFoodsIntro:
    'इडली, डोसा, दही या घर की कोई ख़ास रेसिपी तालिकाओं में नहीं है। उसे यहाँ पैकेट, रेसिपी या अपने अनुमान के मान से जोड़ें। यह इसी ब्राउज़र में रहता है।',
  customFoodNameLabel: 'खाने का नाम',
  customFoodNamePlaceholder: 'इडली, डोसा, घर का दही',
  customFoodServingLabel: 'एक परोस कैसी है',
  customFoodServingPlaceholder: '1 कटोरी (150 ग्राम)',
  customFoodCategory: 'खाने का समूह',
  customFoodDiet: 'खाने का प्रकार',
  customDietVeg: 'शाकाहारी',
  customDietEgg: 'शाकाहारी + अंडा',
  customDietNonVeg: 'मांसाहारी',
  customFoodNutrientsTitle: 'एक परोस के मान',
  customFoodIron: 'आयरन (मि.ग्रा.)',
  customFoodProtein: 'प्रोटीन (ग्राम)',
  customFoodVitaminC: 'विटामिन C (मि.ग्रा.)',
  customFoodCalcium: 'कैल्शियम (मि.ग्रा.)',
  customFoodEnergy: 'ऊर्जा (किलो कैलोरी)',
  customFoodFiber: 'फ़ाइबर (ग्राम)',
  customFoodPrice: 'कीमत (₹)',
  customFoodPhytate: 'फाइटेट (आयरन रोकने वाला)',
  phytateNone: 'कोई नहीं',
  phytateLow: 'कम',
  phytateModerate: 'मध्यम',
  phytateHigh: 'ज़्यादा',
  customFoodSubmit: 'खाना थाली में जोड़ें',
  customFoodErrorName: 'पहले खाने का नाम लिखें।',
  customFoodErrorValues: 'कम से कम एक पोषण मान या कीमत जोड़ें।',
  customFoodAdded: '{name} आपके खानों और थाली में जुड़ गया।',
  customFoodListTitle: 'आपके जोड़े खाने',
  customFoodRemove: 'हटाएँ',
  customFoodRemoveAria: 'अपना जोड़ा खाना {food} हटाएँ',
  customFoodNote: 'सिर्फ़ इसी ब्राउज़र में सहेजा जाता है। मान आपके अपने अनुमान हैं।',

  // Beverage and prep
  beverageTitle: 'पेय',
  beverageGroupAria: 'इस भोजन के साथ पेय चुनें',
  bevNone: 'कुछ नहीं',
  bevChai: 'चाय',
  bevCoffee: 'कॉफी',
  bevMilk: 'दूध या दही',
  bevNoneHint: 'इस भोजन के साथ कोई पेय रुकावट नहीं।',
  bevChaiHint: 'चाय पौधों का आयरन अवशोषण लगभग 75% तक घटा सकती है।',
  bevCoffeeHint: 'कॉफी पौधों का आयरन अवशोषण लगभग 55% तक घटा सकती है।',
  bevMilkHint: 'दूध या दही का कैल्शियम उसी भोजन के आयरन से मुकाबला करता है।',
  prepTitle: 'बनाने का तरीका',
  prepGroupAria: 'अनाज और दालें कैसे बनीं, यह चुनें',
  prepRegular: 'सामान्य',
  prepSoaked: 'भिगोया या अंकुरित',
  prepHint:
    'भिगोने और अंकुरित करने से दाल, चना, राजमा, सोया, बाजरा और रागी का फाइटेट घटता है। घर पर यह मुफ़्त है और जो अंकुरित नहीं हो सकते उन पर असर नहीं करता।',
  prepInactiveHint:
    'यह असर देखने के लिए दाल, चना, राजमा, सोया, बाजरा या रागी जोड़ें।',

  // Result
  resultTitle: 'आपका अनुमान',
  resultLive: 'लाइव बदलता है',
  resultEstLabel: 'अनुमानित अवशोषित आयरन',
  resultUnit: 'मि.ग्रा. इस थाली से',
  resultRangeLabel: 'सतर्क रेंज',
  resultRangeValue: '{min} से {max} मि.ग्रा.',
  resultTierLow: 'कम अवशोषण',
  resultTierModerate: 'ठीक-ठाक अवशोषण',
  resultTierHigh: 'अच्छा अवशोषण',
  resultRawLabel: 'थाली में आयरन',
  resultEffectiveLabel: 'प्रभावी अवशोषण',
  resultCostLabel: 'थाली का ख़र्च',
  resultCostPerHalfLabel: 'हर 0.5 मि.ग्रा. अवशोषित आयरन पर',
  resultNa: 'लागू नहीं',
  resultProteinLabel: 'प्रोटीन',
  resultVitCLabel: 'विटामिन C',
  resultCalciumLabel: 'कैल्शियम',
  resultEnergyLabel: 'ऊर्जा',
  resultFiberLabel: 'फ़ाइबर',
  resultFolateLabel: 'फ़ोलेट',
  resultZincLabel: 'ज़िंक',
  resultAlsoTitle: 'इस थाली में और भी',
  resultEnergyUnit: 'किलो कैलोरी',
  resultMcgUnit: 'माइक्रो.ग्रा.',
  resultHemeLabel: 'हीम आयरन',
  resultNonHemeLabel: 'नॉन-हीम आयरन',
  resultHelpersTitle: 'मददगार चालू',
  resultBlockersTitle: 'रुकावटें चालू',
  resultNoHelpers: 'अभी कोई मददगार नहीं। नींबू, आंवला, अमरूद या टमाटर सलाद जोड़ें।',
  resultNoBlockers: 'इस भोजन में कोई रुकावट नहीं।',
  resultEmptyHint: 'अनुमान देखने के लिए खाना जोड़ें।',
  resultDisclaimer:
    'यह सीखने के लिए सतर्क, शोध-आधारित अनुमान है। यह ख़ून की जाँच, निदान या डॉक्टर की बताई IFA गोलियों का विकल्प नहीं है।',
  resultAria: 'इस थाली के लिए लाइव आयरन अवशोषण अनुमान',
  resultMgUnit: 'मि.ग्रा.',
  resultGUnit: 'ग्राम',
  resultTierAria: 'अवशोषण स्तर: {tier}',
  resultNaHint: 'यह तब दिखता है जब अनुमानित अवशोषित आयरन 0.05 मि.ग्रा. से कम हो।',

  // Blockers and boosters
  blockerTea: 'चाय के पॉलीफेनॉल',
  blockerCoffee: 'कॉफी के पॉलीफेनॉल',
  blockerCalcium: 'कैल्शियम',
  blockerPhytate: 'फाइटेट',
  boosterVitC: 'विटामिन C',
  boosterSprouted: 'भिगोया या अंकुरित',
  boosterHeme: 'हीम आयरन',

  // One easy change
  upgradeTitle: 'एक आसान बदलाव',
  upgradeApply: 'यह बदलाव करें',
  upgradeApplyAria: 'सुझाया बदलाव करें: {message}',
  upgradeEmpty: 'आयरन वाला खाना जोड़ें और एक आसान बदलाव देखें।',
  upgradeGain: '+{mg} मि.ग्रा. अवशोषित आयरन',
  upgradeExtraCost: '₹{cost} ज़्यादा',
  upgradeSaves: '₹{cost} की बचत',
  upgradeFree: 'कोई अतिरिक्त ख़र्च नहीं',

  // Comparison bar
  chartTitle: 'थाली में आयरन',
  chartRaw: 'थाली में आयरन',
  chartAbsorbed: 'शरीर सोखता है',
  chartDesc:
    'बार चार्ट। थाली में आयरन: {raw} मि.ग्रा. अनुमानित अवशोषित आयरन: {mid} मि.ग्रा., सतर्क रेंज {min} से {max} मि.ग्रा.',
  chartAria: 'थाली के आयरन और अनुमानित अवशोषित आयरन की तुलना',
  chartEmpty: 'थाली के आयरन और शरीर में सोखे जाने वाले आयरन की तुलना के लिए खाना जोड़ें।',
  chartNote:
    'विटामिन C, भिगोने या अंकुरित करने की मदद के बिना ज़्यादातर पौधों वाला आयरन नहीं सोखा जाता। यही फ़ासला मौका है।',

  // Daily Meals
  budgetEyebrow: 'तीन भोजन, एक बजट',
  budgetTitle: '₹{budget} के बजट में पूरे दिन का खाना',
  budgetBody:
    'रोज़ का खाना बजट तय करें। BioThali नाश्ता, दोपहर और रात का खाना ऐसा चुनता है जो बजट में आए और उस पैसे में सबसे संतुलित दिन दे: आयरन, प्रोटीन, कैल्शियम, विटामिन C, फ़ाइबर और ऊर्जा। ये शुरुआत हैं जिन्हें आप बदल सकते हैं, कोई तय डाइट नहीं।',
  budgetSliderLabel: 'रोज़ का खाना बजट',
  budgetPerDay: 'प्रति दिन',
  budgetQuickLabel: 'झटपट',
  budgetQuickAria: 'दैनिक बजट ₹{amount} करें',
  budgetDietLabel: 'खाने की पसंद',
  budgetDietAria: 'खाने की पसंद चुनें',
  dietVegetarian: 'शाकाहारी',
  dietEggetarian: 'शाकाहारी + अंडा',
  dietMixed: 'चिकन के साथ',
  budgetProfileLabel: 'यह किसके लिए है?',
  budgetProfileAria: 'योजना प्रोफ़ाइल चुनें',
  budgetEditedPrices: 'आपकी थाली में बदली {count} स्थानीय कीमतें इस्तेमाल हो रही हैं।',
  budgetPlanAria: 'दिन की भोजन योजना',
  budgetPlanCostLabel: 'योजना का ख़र्च',
  budgetWithin: 'बजट के अंदर',
  budgetOver: 'बजट से ₹{gap} ज़्यादा',
  budgetAbsorbedLabel: 'रोज़ का अवशोषित आयरन',
  budgetRawLabel: 'रोज़ का आयरन',
  budgetProteinLabel: 'रोज़ का प्रोटीन',
  budgetBenchmark:
    '{profile} के लिए योजना संदर्भ: {benchmark} मि.ग्रा. अवशोषित प्रति दिन। यह योजना: {actual} मि.ग्रा. सिर्फ़ सीखने के लिए, नुस्खा नहीं।',
  budgetMealAbsorbed: 'अवशोषित',
  budgetMealCost: 'ख़र्च',
  budgetOpenInMealLab: 'आपकी थाली में खोलें',
  budgetOpenMealAria: '{meal} को आपकी थाली में खोलें',
  budgetPrepBadge: 'भिगोया या अंकुरित',
  budgetMealsTitle: 'आपके तीन भोजन',
  budgetHowTitle: 'ये भोजन कैसे चुने जाते हैं',
  budgetHowBody:
    'BioThali बजट में आने वाले हर नाश्ते, दोपहर और रात के खाने के जोड़े को जाँचता है। हर जोड़े को अवशोषित आयरन, प्रोटीन, कैल्शियम, विटामिन C, फ़ाइबर, ऊर्जा और अनाज-दाल की विविधता पर अंक देता है, सिर्फ़ आयरन पर नहीं। दाल और मिलेट में भिगोना या अंकुरित करना मुफ़्त माना जाता है। अगर सबसे सस्ता तीन-भोजन जोड़ा भी बजट से महँगा है, तो वह साफ़ चेतावनी के साथ दिखता है।',
  budgetFlexNote:
    'ये तीन भोजन एक शुरुआत हैं, कोई नियम नहीं। किसी भी भोजन को आपकी थाली में खोलकर खाना बदलें या परोस उतनी करें जितनी आप सच में खाते हैं।',
  budgetBreakfast: 'नाश्ता',
  budgetLunch: 'दोपहर का खाना',
  budgetDinner: 'रात का खाना',

  // Chai Time
  timingEyebrow: 'दिन की लय',
  timingTitle: 'चाय का सही समय',
  timingBody:
    'चाय और कॉफी भोजन के आसपास कई घंटों तक पौधों का आयरन रोक सकती हैं। इन्हें हरे शांत समय में रखें। अगर आप डॉक्टर की बताई IFA गोली लेते हैं, उसे भी जोड़ें ताकि उसके आसपास खुला समय रहे।',
  timingMealsTitle: 'भोजन और गोली का समय',
  timingBreakfast: 'नाश्ता',
  timingLunch: 'दोपहर का खाना',
  timingDinner: 'रात का खाना',
  timingIfaToggle: 'मेरी बताई IFA गोली भी जोड़ें',
  timingIfaTime: 'IFA गोली का समय',
  timingIfaNote:
    'IFA गोली के लिए डॉक्टर या स्वास्थ्य कार्यकर्ता के निर्देश मानें। BioThali सिर्फ़ चाय, कॉफी और भोजन का समय उसके आसपास तय करने में मदद करता है।',
  timingTimelineTitle: 'आपका दिन, 6:00 से 22:30',
  timingTimelineAria:
    'दिन की समयरेखा: भोजन, ज़रूरत पर IFA गोली, और चाय, कॉफी या कैल्शियम के हरे शांत समय',
  timingLegendBlocked: 'चाय से दूरी',
  timingLegendSafe: 'शांत समय',
  timingLegendMeal: 'भोजन',
  timingLegendIfa: 'IFA गोली',
  timingSafeTitle: 'चाय, कॉफी या कैल्शियम के शांत समय',
  timingSafeEmpty:
    'इस समय-सारणी में 20 मिनट या ज़्यादा का कोई खुला समय नहीं बचा। भोजन में थोड़ा अंतर करें या चाय को सुबह या देर शाम पर ले जाएँ।',
  timingSafeItem: '{start} से {end} ({duration})',
  timingConflictFree: 'दिन का {pct} समय चाय के लिए खुला है',
  timingBlockedLabel: 'भोजन के आसपास',
  timingFreeLabel: 'खुला समय',
  timingRulesTitle: 'ये खिड़कियाँ कैसे बनती हैं',
  timingRulesBody:
    'भोजन उससे 1 घंटा पहले से 2 घंटे बाद तक रोकता है। IFA गोली 2 घंटे पहले से 2 घंटे बाद तक रोकती है। आपस में मिलते समय जुड़ जाते हैं। 6:00 से 22:30 के बीच 20 मिनट या ज़्यादा के खुले समय शांत खिड़कियों में दिखते हैं।',
  timingDisclaimer:
    'यह सिर्फ़ योजना बनाने के लिए है। डॉक्टर की बताई IFA गोलियाँ जारी रखें और डॉक्टर या स्वास्थ्य कार्यकर्ता की सलाह मानें।',
  timingMealAt: '{meal}: {time}',
  timingIfaAt: 'IFA गोली: {time}',
  timingNoIfa: 'कोई IFA गोली शामिल नहीं',

  // Packaged Snacks
  snackEyebrow: 'पैकेट वाले खाने की जाँच',
  snackTitle: 'पैकेट वाले स्नैक्स',
  snackBody:
    'किसी पैकेट को खोजकर देखें कि वह कितना प्रोसेस्ड है, और प्रति 100 ग्राम आयरन, चीनी व सोडियम कितना है। Open Food Facts तक न पहुँच पाने पर BioThali छह साफ़ निशान वाले नमूना स्नैक दिखाता है।',
  snackSearchLabel: 'पैकेट वाला स्नैक खोजें',
  snackSearchPlaceholder: 'बिस्किट, नूडल्स, चिप्स, कॉर्नफ्लेक्स',
  snackSearchButton: 'जाँचें',
  snackSearching: 'Open Food Facts पर देख रहे हैं...',
  snackTryLabel: 'आज़माएँ',
  snackEmptyQuery: 'पहले स्नैक का नाम लिखें।',
  snackModeLive: 'Open Food Facts का लाइव डेटा दिख रहा है।',
  snackModeFallback: 'ऑफ़लाइन या नमूना मोड: छह नमूना पैकेट खाने दिख रहे हैं।',
  snackModeInitialExtra: 'असली पैकेट जाँचने के लिए ऊपर खोजें।',
  snackReasonTimeout: 'Open Food Facts ने 5 सेकंड में जवाब नहीं दिया।',
  snackReasonNetwork: 'Open Food Facts सेवा तक नहीं पहुँचा जा सका।',
  snackReasonHttp: 'Open Food Facts ने गड़बड़ी वाला जवाब भेजा।',
  snackReasonInvalid: 'Open Food Facts के जवाब को सुरक्षित तरीके से नहीं पढ़ा जा सका।',
  snackReasonNoResults: 'इस खोज के लिए Open Food Facts पर कोई नतीजा नहीं मिला।',
  snackReasonEmptyQuery: 'कोई खोज शब्द नहीं लिखा गया।',
  snackResultsLive: 'लाइव नतीजे',
  snackResultsFallback: 'नमूना पैकेट खाने',
  snackResultsAria: 'स्नैक जाँच के नतीजे',
  snackNova: 'NOVA {group}',
  snackNova1: 'बिना या कम प्रोसेस किया',
  snackNova2: 'प्रोसेस किया रसोई का सामान',
  snackNova3: 'प्रोसेस्ड',
  snackNova4: 'अल्ट्रा-प्रोसेस्ड',
  snackNovaUnknown: 'प्रोसेसिंग दर्ज नहीं',
  snackNutriScore: 'न्यूट्री-स्कोर {grade}',
  snackNutriUnknown: 'न्यूट्री-स्कोर दर्ज नहीं',
  snackNutriScaleNote: 'न्यूट्री-स्कोर: A बेहतर, E कमज़ोर।',
  snackIronPer100: 'आयरन प्रति 100 ग्राम',
  snackSugarPer100: 'चीनी प्रति 100 ग्राम',
  snackSodiumPer100: 'सोडियम प्रति 100 ग्राम',
  snackNotListed: 'दर्ज नहीं',
  snackSourceLive: 'लाइव Open Food Facts',
  snackSourceFallback: 'नमूना',
  snackCode: 'कोड: {code}',
  snackProcessLabel: 'प्रोसेसिंग',
  snackProcessWhole: 'साबुत',
  snackProcessProcessed: 'प्रोसेस्ड',
  snackProcessUltra: 'अल्ट्रा-प्रोसेस्ड',
  snackProcessUnknown: 'दर्ज नहीं',
  snackImageAlt: '{name} का पैकेट',
  snackSwapTitle: 'बेहतर स्नैक',
  snackSwapBody:
    'इसकी जगह {food} आज़माएँ: हर परोस में लगभग {iron} मि.ग्रा. आयरन, {protein} ग्राम प्रोटीन, सिर्फ़ ₹{price} में।',
  snackSwapTry: 'आपकी थाली में आज़माएँ',
  snackSwapAria: 'आपकी थाली में {food} आज़माएँ',
  snackDisclaimer:
    'पैकेट वाले खाने के मान Open Food Facts के योगदानकर्ताओं या हमारे नमूना स्नैक्स से हैं। ये लगभग हैं, अधूरे हो सकते हैं, और किसी चिकित्सकीय रेटिंग नहीं हैं।',
  snackOffNote:
    'Open Food Facts एक मुफ़्त, खुला, ग़ैर-लाभकारी खाद्य डेटाबेस है। लाइव डेटा सिर्फ़ जाँचें दबाने पर लाया जाता है।',

  // Share and print
  shareEyebrow: 'साथ लेकर जाएँ',
  shareTitle: 'शेयर और प्रिंट',
  shareBody:
    'चुनें कि क्या शेयर करना है। टेक्स्ट सादा है और WhatsApp या SMS में चलता है। प्रिंट करने पर स्रोतों और चिकित्सकीय अस्वीकरण के साथ साफ़ श्वेत-श्याम सारांश मिलता है।',
  shareWhatLabel: 'क्या शेयर करें',
  shareWhatAria: 'शेयर करने की चीज़ चुनें',
  shareMealOption: 'यह थाली',
  sharePlanOption: 'दिन का खाना',
  sharePreviewLabel: 'संदेश देखें',
  sharePreviewAria: 'शेयर करने योग्य सादा टेक्स्ट',
  shareCopy: 'टेक्स्ट कॉपी करें',
  shareCopied: 'कॉपी हो गया',
  shareCopyFailed: 'अपने आप कॉपी नहीं हो सका। टेक्स्ट चुनकर ख़ुद कॉपी करें।',
  shareWhatsApp: 'WhatsApp',
  sharePrint: 'प्रिंट',
  shareCopyAria: 'संदेश को WhatsApp या SMS के लिए सादे टेक्स्ट में कॉपी करें',
  shareActionsAria: 'शेयर और प्रिंट विकल्प',

  // Export text
  exportMealTitle: 'BioThali की थाली',
  exportPlanTitle: 'BioThali की दिन की योजना',
  exportOnPlate: 'थाली में',
  exportDrink: 'पेय',
  exportPrep: 'बनाने का तरीका',
  exportEstAbsorbed: 'अनुमानित अवशोषित आयरन',
  exportRange: 'सतर्क रेंज',
  exportRawIron: 'थाली में कुल आयरन',
  exportEffective: 'प्रभावी अवशोषण',
  exportCost: 'थाली की कीमत',
  exportPerHalf: 'हर 0.5 मि.ग्रा. अवशोषित पर ख़र्च',
  exportIronLine: '{iron} मि.ग्रा. आयरन',
  exportNextMove: 'एक आसान बदलाव',
  exportBudget: 'दैनिक बजट',
  exportPlanCost: 'योजना का ख़र्च',
  exportPlanStatusWithin: 'बजट के अंदर',
  exportPlanStatusOver: 'बजट से ₹{gap} ज़्यादा',
  exportPlanAbsorbed: 'रोज़ का अनुमानित अवशोषित आयरन',
  exportPlanRaw: 'रोज़ का कुल आयरन',
  exportPlanProtein: 'रोज़ का प्रोटीन',
  exportMealNutrients:
    'प्रोटीन {protein} ग्राम | ऊर्जा {energy} किलो कैलोरी | फ़ाइबर {fiber} ग्राम | कैल्शियम {calcium} मि.ग्रा. | विटामिन C {vitC} मि.ग्रा. | फ़ोलेट {folate} माइक्रो.ग्रा.',
  exportPlanNutrients:
    'प्रोटीन {protein} ग्राम | ऊर्जा {energy} किलो कैलोरी | फ़ाइबर {fiber} ग्राम | कैल्शियम {calcium} मि.ग्रा. | विटामिन C {vitC} मि.ग्रा.',
  exportDisclaimer:
    'ये अनुमान सिर्फ़ भोजन के बारे में सीखने के लिए हैं। यह निदान या डॉक्टर की बताई IFA गोलियों का विकल्प नहीं है। डॉक्टर की सलाह मानते रहें।',
  exportSourceLine:
    'स्रोत: PIB NFHS-5 (2022), PIB (2025), FAO SOFI 2025, NIH StatPearls, PMC9219084, IFCT 2017 (ICMR-NIN), Open Food Facts.',
  exportThanks: 'BioThali से बनाया गया। वही खाना, शरीर को ज़्यादा आयरन।',
  exportEmptyPlate: 'अभी कुछ नहीं जोड़ा',
  exportProfile: 'योजना प्रोफ़ाइल',

  // Sources sheet
  evidenceTitle: 'स्रोत और तरीका',
  evidenceCloseAria: 'स्रोत पैनल बंद करें',
  evidenceIntro:
    'BioThali का हर आंकड़ा नीचे दिए सार्वजनिक स्रोतों या आसान, दिखने वाले नियमों से आता है। कोई गढ़ी हुई रिसर्च नहीं, कोई छिपा मॉडल नहीं।',
  evidenceSourcesTitle: 'स्रोत ({count})',
  evidenceSourceLinkAria: 'स्रोत नई टैब में खोलें: {title}',
  evidenceMethodTitle: 'आंकड़े कैसे काम करते हैं',
  evidenceMethod1:
    'हीम आयरन (चिकन): 15% से 30% अवशोषित, मध्य 23%, और भोजन में 200 मि.ग्रा. या ज़्यादा कैल्शियम हो तो 15% कम। NIH StatPearls हीम के लिए 15% से 35% बताता है; BioThali सतर्क रहता है।',
  evidenceMethod2:
    'नॉन-हीम आयरन (दाल, अनाज, साग, अंडा): शुरुआत 8% से। Hurrell और Egli नॉन-हीम आयरन के लिए 2% से 20% की रेंज बताते हैं।',
  evidenceMethod3:
    'फाइटेट: ज़्यादा हो तो x 0.65, मध्यम हो तो x 0.80। थाली में भिगोए या अंकुरित हो सकने वाला खाना हो तो भिगोने या अंकुरित करने पर यह गुणक 1.28 से बढ़ता है, अधिकतम 1.0 तक।',
  evidenceMethod4:
    'एक ही भोजन में विटामिन C: 75 मि.ग्रा. या ज़्यादा x 2.1, 30 मि.ग्रा. या ज़्यादा x 1.7, 15 मि.ग्रा. या ज़्यादा x 1.45, 8 मि.ग्रा. या ज़्यादा x 1.18। उद्धृत PMC9219084 अध्ययन में विटामिन C 25 मि.ग्रा. से 1,000 मि.ग्रा. करने पर नॉन-हीम अवशोषण 0.8% से 7.1% हो गया।',
  evidenceMethod5:
    'एक ही भोजन में हीम आयरन नॉन-हीम दर को 1.25 गुना करता है। चाय उसे 0.25 गुना करती है (उद्धृत अध्ययन: NaFeEDTA अवशोषण में 85% से ज़्यादा कमी; BioThali सतर्क 75% कमी मानता है)। कॉफी 0.45 गुना करती है।',
  evidenceMethod6:
    'एक ही भोजन में 200 मि.ग्रा. या ज़्यादा कैल्शियम नॉन-हीम दर को 0.82 गुना करता है। अंतिम नॉन-हीम दर 1% से 20% के बीच सीमित रहती है। दिखाई रेंज मध्य के आसपास 0.72 गुना से 1.28 गुना तक है।',
  evidenceMethod7:
    'रुपये की कुशलता थाली की कीमत को अवशोषित आधे-मिलीग्राम के हिस्सों पर बाँटती है: कीमत ÷ (अवशोषित मि.ग्रा. ÷ 0.5)। एक आसान बदलाव हर छूटे विटामिन C वाले खाने और चाय या कॉफी हटाने को जाँचता है, फिर हर रुपये पर सबसे ज़्यादा फ़ायदा चुनता है।',
  evidenceMethod8:
    'रोज़ का खाना: बजट में आने वाले हर सही नाश्ता, दोपहर और रात के खाने के जोड़े को अवशोषित आयरन (उसके योजना संदर्भ का 1.15 गुना तक), प्रोटीन (1.05 गुना), कैल्शियम, विटामिन C, फ़ाइबर और ऊर्जा के सीमित हिस्सों पर अंक मिलते हैं, और 1.5 तक विविधता के। बराबरी पर क्रम तय रहता है, इसलिए नतीजा हमेशा एक जैसा आता है।',
  evidenceMethod9:
    'समय: भोजन का घेरा 1 घंटा पहले से 2 घंटे बाद तक। IFA गोली का घेरा 2 घंटे पहले से 2 घंटे बाद तक। घेरे जुड़ जाते हैं, और 06:00 से 22:30 के बीच 20 मिनट या ज़्यादा के खुले समय शांत खिड़कियों में दिखते हैं।',
  evidenceMethod10:
    'खाने की सूची और परोस: खोज 542 IFCT 2017 खाने (ICMR-NIN) और रोज़ के पक्के खाने दिखाती है। IFCT के मान प्रति 100 ग्राम से हर परोस के हिसाब से बदले जाते हैं। परोस की संख्या बदलने पर उस खाने का हर पोषक तत्व और कीमत भी उसी अनुपात में बदलती है। अपने जोड़े खाने आपके अनुमान हैं और इसी ब्राउज़र में रहते हैं।',
  evidenceMethodsTitle: 'तरीके के नोट',
  evidenceDataNote:
    'IFCT 2017 के खानों में दिखाई परोस के हिसाब से प्रति 100 ग्राम संगठन मान हैं। रोज़ के पक्के खाने, अपने जोड़े खाने और कीमतें अनुमानित हैं। कीमतें आपकी थाली में बदली जा सकती हैं। Open Food Facts के मान योगदानकर्ताओं से हैं और अधूरे हो सकते हैं।',
};

export const translations: Record<Language, Record<TranslationKey, string>> = { en, hi };

/**
 * Translate a key and fill {placeholders}. Falls back to English, then to the key.
 * Never throws, even if a variable is missing.
 */
export function t(lang: Language, key: TranslationKey, vars?: Record<string, string | number>): string {
  const template = translations[lang]?.[key] ?? translations.en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name];
    return value === undefined ? match : String(value);
  });
}

export function formatMg(value: number, digits = 2): string {
  return (Number.isFinite(value) ? value : 0).toFixed(digits);
}

export function formatG(value: number, digits = 1): string {
  return (Number.isFinite(value) ? value : 0).toFixed(digits);
}

export function formatPct(value: number): string {
  return `${(Number.isFinite(value) ? value : 0).toFixed(1)}%`;
}

/** Whole rupees when the value is whole, otherwise one decimal. Never returns NaN. */
export function formatInr(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** Format minutes from midnight as a readable clock time. Wraps safely. */
export function formatClock(minutes: number, lang: Language): string {
  const safe = Number.isFinite(minutes) ? Math.round(minutes) : 0;
  const total = ((safe % 1440) + 1440) % 1440;
  const h24 = Math.floor(total / 60);
  const mm = String(total % 60).padStart(2, '0');
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  if (lang === 'en') {
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    return `${h12}:${mm} ${suffix}`;
  }
  let period = 'रात';
  if (h24 >= 4 && h24 < 12) period = 'सुबह';
  else if (h24 >= 12 && h24 < 16) period = 'दोपहर';
  else if (h24 >= 16 && h24 < 20) period = 'शाम';
  return `${period} ${h12}:${mm}`;
}

/** Format a duration in minutes using natural units for each language. */
export function formatDuration(minutes: number, lang: Language): string {
  const safe = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (lang === 'en') {
    if (h > 0 && m > 0) return `${h} hr ${m} min`;
    if (h > 0) return `${h} hr`;
    return `${m} min`;
  }
  if (h > 0 && m > 0) return `${h} ${h === 1 ? 'घंटा' : 'घंटे'} ${m} मिनट`;
  if (h > 0) return `${h} ${h === 1 ? 'घंटा' : 'घंटे'}`;
  return `${m} मिनट`;
}
