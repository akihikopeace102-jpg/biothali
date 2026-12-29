import type { Language } from '../types/nutrition';

/**
 * Complete UI dictionary for English and Hindi.
 * `en` defines the key set; `hi` is typed against it so a missing Hindi key fails
 * TypeScript immediately. Interpolation uses {name} placeholders.
 */
export const en = {
  // Shared / shell
  appName: 'BioThali',
  tagline: "Don't Just Count Iron. Unlock It.",
  headerSubline: 'Iron bioavailability and budget meal planner for India',
  languageLabel: 'Language',
  langEn: 'EN',
  langHi: 'हिंदी',
  switchToEnglishAria: 'Switch language to English',
  switchToHindiAria: 'भाषा हिंदी में बदलें',
  evidenceButton: 'Evidence and method',
  evidenceButtonAria: 'Open evidence and method panel',
  navLabel: 'Sections',
  tabMealLab: 'Meal Lab',
  tabBudget: 'Budget Thali',
  tabTiming: 'Timing',
  tabSnacks: 'Snack Check',
  tabShare: 'Share and Print',
  footerHackathon: 'Built for Hack The Cure 2026, Nutrition and Food Security track.',
  footerPrivacy:
    'No account, no ads, no tracking: your plate stays in this browser. Live network calls happen only for fonts and when you press Check snack.',
  footerCredits:
    'Evidence: PIB India, FAO SOFI 2025, NIH StatPearls, PMC9219084, Hurrell and Egli review summary, Open Food Facts.',
  footerSourcesCta: 'Read the evidence and method',
  footerMedicalShort:
    'Educational directional estimates only. Not a diagnosis or a substitute for prescribed IFA tablets.',

  // Medical disclaimer (full)
  disclaimerTitle: 'Medical disclaimer',
  disclaimerFull:
    'BioThali provides conservative, literature-derived directional estimates for educational meal planning only. It is not a medical device, does not diagnose anemia, and does not measure hemoglobin or ferritin. It is not a substitute for doctor-prescribed iron and folic acid (IFA) supplements or medical care. Anemia can also have non-nutritional causes such as malaria, inherited blood disorders (for example thalassemia or sickle cell disease), and fluorosis; food pairing alone cannot fix these. If you feel persistently tired, breathless, dizzy or pale, or if you are pregnant, consult a doctor or health worker. Continue any prescribed IFA tablets.',

  // Impact banner
  impactAria: 'Why BioThali matters: key anemia and food security statistics',
  impactGirls: '59.1% of adolescent girls (15 to 19) in India are anemic (NFHS-5).',
  impactWomen: '3 in 4 Indian women have low dietary iron intake.',
  impactFood: '2.6 billion people globally cannot afford a minimum-cost healthy diet.',
  impactLinkNfhs: 'NFHS-5 via PIB, Feb 2022',
  impactLinkPib: 'PIB, Apr 2025',
  impactLinkFao: 'FAO SOFI 2025',

  // Meal Lab: hero and before/after
  labEyebrow: 'Iron bioavailability, made practical',
  labTitle: 'Same thali. Smarter pairing. More iron absorbed.',
  labBody:
    'BioThali estimates how much iron your body can actually absorb from everyday Indian foods, then shows the lowest-cost fix that unlocks more. Start with the one-click Before vs After story below.',
  heroBeforeAfterEyebrow: 'One-click aha moment',
  heroBeforeAfterTitle: 'Before vs After',
  heroBeforeAfterNote:
    'Both plates use the default illustrative serving prices. Load either plate into the Meal Lab to edit it yourself.',
  heroLoadPlate: 'Load this plate',
  heroLoadedPlate: 'Open in Meal Lab',
  heroAbsorbedLabel: 'Est. absorbed iron',
  heroRawLabel: 'Raw iron',
  heroRangeLabel: 'Range',
  heroCostLabel: 'Plate cost',
  heroSavings: 'Saves ₹{amount} vs Before',
  heroExtraCost: 'Costs ₹{amount} more than Before',
  heroSameCost: 'Same cost as Before',
  heroTimesMore: '{times}x the estimated absorbed iron',
  heroLoadAria: 'Load the {name} plate into the Meal Lab',
  perPlate: 'per plate',

  // Meal Lab: builder
  builderTitle: 'Build your plate',
  builderBody:
    'Tap foods to add or remove them. Values are approximate typical servings, and you can edit any price after adding a food.',
  builderFilterLabel: 'Show foods for',
  filterAll: 'All',
  filterVeg: 'Vegetarian',
  filterEgg: 'Veg plus egg',
  filterNonVeg: 'Non-veg',
  categoryGrain: 'Grains and millets',
  categoryLegume: 'Dals and legumes',
  categoryGreen: 'Greens',
  categoryEnhancer: 'Vitamin C boosters',
  categoryAnimal: 'Egg and chicken',
  categoryMisc: 'Smart snack',
  categoryBeverage: 'Beverages',
  foodChipMeta: '{iron} mg iron, ₹{price}',
  selectedTitle: 'On your plate',
  selectedEmpty: 'Your plate is empty. Tap a food above, or load the After plate from the hero card.',
  removeFoodAria: 'Remove {food} from the plate',
  priceAria: 'Price per serving for {food} in rupees',
  priceResetAria: 'Reset price for {food} to default ₹{price}',
  priceResetHint: 'Default ₹{price}',
  clearPlate: 'Clear plate',
  clearPlateAria: 'Remove all foods from the plate',
  foodsFootnote:
    'Approximate serving nutrition values and illustrative Indian retail ₹ prices. Edit any price to match your local market.',
  foodTimes: 'x{count}',
  decreaseFoodAria: 'One fewer serving of {food}',
  increaseFoodAria: 'One more serving of {food}',

  // Beverage and prep
  beverageTitle: 'Drink with this meal',
  beverageGroupAria: 'Choose the drink taken with this meal',
  bevNone: 'None',
  bevChai: 'Chai',
  bevCoffee: 'Coffee',
  bevMilk: 'Milk or curd',
  bevNoneHint: 'No drink blocker at this meal.',
  bevChaiHint: 'Tea polyphenols can sharply cut plant iron absorption. Modeled here as a 75% reduction.',
  bevCoffeeHint: 'Coffee polyphenols also block plant iron. Modeled here as a 55% reduction.',
  bevMilkHint: 'Calcium from dairy competes with iron when eaten in the same meal.',
  prepTitle: 'Prep method',
  prepGroupAria: 'Choose how grains and legumes were prepared',
  prepRegular: 'Regular cooking',
  prepSoaked: 'Soaked or sprouted',
  prepHint:
    'Free at home: soaking and sprouting lowers phytate in dals, chana, rajma, soy, bajra and ragi. It does not help foods that cannot be sprouted.',
  prepInactiveHint:
    'Add a dal, chana, rajma, soy, bajra or ragi to the plate to see the soaking and sprouting effect.',

  // Result card
  resultTitle: 'Your bioavailability estimate',
  resultLive: 'Updates as you tap',
  resultEstLabel: 'Estimated absorbed iron',
  resultUnit: 'mg from this plate',
  resultRangeLabel: 'Conservative range',
  resultRangeValue: '{min} to {max} mg',
  resultTierLow: 'Low absorption',
  resultTierModerate: 'Moderate absorption',
  resultTierHigh: 'High absorption',
  resultRawLabel: 'Total iron on plate',
  resultEffectiveLabel: 'Effective absorption',
  resultCostLabel: 'Plate cost',
  resultCostPerHalfLabel: 'Per 0.5 mg absorbed iron',
  resultNa: 'N/A',
  resultProteinLabel: 'Protein',
  resultVitCLabel: 'Vitamin C',
  resultCalciumLabel: 'Calcium',
  resultHemeLabel: 'Heme iron',
  resultNonHemeLabel: 'Non-heme iron',
  resultHelpersTitle: 'Helpers active',
  resultBlockersTitle: 'Blockers active',
  resultNoHelpers: 'No helpers yet. Add lemon, amla, guava or a tomato salad.',
  resultNoBlockers: 'No blockers in this meal.',
  resultEmptyHint: 'Add food to see your estimate. Empty plates show zeros, never errors.',
  resultDisclaimer:
    'Conservative, literature-derived directional estimate for educational meal planning. Not a blood test, diagnosis, or a substitute for prescribed iron and folic acid (IFA) tablets.',
  resultAria: 'Live bioavailability estimate for the current plate',
  resultMgUnit: 'mg',
  resultGUnit: 'g',
  resultTierAria: 'Absorption tier: {tier}',
  resultNaHint: 'Shown because estimated absorbed iron is below 0.05 mg.',

  // Blockers and boosters
  blockerTea: 'Tea polyphenols',
  blockerCoffee: 'Coffee polyphenols',
  blockerCalcium: 'Calcium competition',
  blockerPhytate: 'Phytate load',
  boosterVitC: 'Vitamin C pairing',
  boosterSprouted: 'Soaked or sprouted',
  boosterHeme: 'Heme iron in meal',

  // Upgrade callout
  upgradeTitle: 'Smartest next move',
  upgradeApply: 'Apply this fix',
  upgradeApplyAria: 'Apply the suggested fix: {message}',
  upgradeEmpty: 'Add an iron-rich food to get a personalised upgrade tip.',
  upgradeGain: 'Projected gain: +{mg} mg absorbed iron',
  upgradeExtraCost: 'Extra cost: ₹{cost}',
  upgradeSaves: 'Saves ₹{cost}',
  upgradeFree: 'No extra cost',

  // Chart
  chartTitle: 'Raw iron vs estimated absorbed iron',
  chartRaw: 'Raw iron on plate',
  chartAbsorbed: 'Estimated absorbed (range and midpoint)',
  chartDesc:
    'Bar chart. Raw iron on plate: {raw} mg. Estimated absorbed iron: {mid} mg, with a conservative range of {min} to {max} mg.',
  chartAria: 'Accessible bar chart comparing raw iron with estimated absorbed iron',
  chartEmpty: 'Add food to compare raw iron with what your body can absorb.',
  chartNote:
    'Most plant iron stays unabsorbed unless Vitamin C, soaking or sprouting helps it. The gap between the bars is the opportunity.',

  // Budget optimizer
  budgetEyebrow: 'Rupee-first planning',
  budgetTitle: 'Daily thali optimizer',
  budgetBody:
    'Set a daily food budget and BioThali checks wholesome Indian meal combinations to maximize estimated absorbed iron for that money. It is deterministic: the same inputs always give the same plan.',
  budgetSliderLabel: 'Daily food budget',
  budgetPerDay: 'per day',
  budgetQuickLabel: 'Quick set',
  budgetQuickAria: 'Set daily budget to ₹{amount}',
  budgetDietLabel: 'Food preference',
  budgetDietAria: 'Choose a food preference',
  dietVegetarian: 'Vegetarian',
  dietEggetarian: 'Vegetarian plus egg',
  dietMixed: 'Includes chicken',
  budgetProfileLabel: 'Whose plan is this?',
  budgetProfileAria: 'Choose a planning profile',
  budgetEditedPrices:
    'Using {count} custom local price(s) from your Meal Lab edits. Clear or reset them there to return to defaults.',
  budgetPlanAria: 'Optimized daily plan',
  budgetPlanCostLabel: 'Plan cost',
  budgetWithin: 'Within budget',
  budgetOver: 'Over budget by ₹{gap}',
  budgetAbsorbedLabel: 'Est. absorbed iron per day',
  budgetRawLabel: 'Raw iron per day',
  budgetProteinLabel: 'Protein per day',
  budgetBenchmark:
    'Planning reference for {profile}: {benchmark} mg absorbed per day. This plan: {actual} mg. Educational benchmark only, not an RDA or prescription.',
  budgetMealAbsorbed: 'Est. absorbed',
  budgetMealCost: 'Meal cost',
  budgetOpenInMealLab: 'Open in Meal Lab',
  budgetOpenMealAria: 'Open the {meal} meal in the Meal Lab',
  budgetPrepBadge: 'Soaked or sprouted',
  budgetHowTitle: 'How the optimizer chooses',
  budgetHowBody:
    'It checks every valid breakfast, lunch and dinner combination that fits the budget, then scores each by estimated absorbed iron, protein (capped at 55 g) and variety across grains and dals. Legume and millet slots use free soaking or sprouting. If even the cheapest three-meal combination is above your budget, BioThali shows it honestly with a warning instead of hiding the gap.',
  budgetBreakfast: 'Breakfast',
  budgetLunch: 'Lunch',
  budgetDinner: 'Dinner',

  // Timing scheduler
  timingEyebrow: 'Timing is half the battle',
  timingTitle: 'Chai, coffee and IFA timing planner',
  timingBody:
    'Tea and coffee polyphenols can block plant iron for hours around a meal. Use this active-day timeline to find calmer windows for chai, coffee or calcium, and a clear ring around an IFA tablet if one is prescribed for you.',
  timingMealsTitle: 'Your meal times',
  timingBreakfast: 'Breakfast',
  timingLunch: 'Lunch',
  timingDinner: 'Dinner',
  timingIfaToggle: 'Include my prescribed IFA tablet',
  timingIfaTime: 'IFA tablet time',
  timingIfaNote:
    'Follow your doctor or health worker for IFA tablets. BioThali only helps you plan tea, coffee and meals around them.',
  timingTimelineTitle: 'Active day timeline (06:00 to 22:30)',
  timingTimelineAria: 'Active day timeline showing blocked rings and safer windows for chai, coffee or calcium',
  timingLegendBlocked: 'Keep chai, coffee or calcium away',
  timingLegendSafe: 'Safer window for chai, coffee or calcium',
  timingLegendMeal: 'Meal',
  timingLegendIfa: 'IFA tablet',
  timingSafeTitle: 'Safer chai, coffee or calcium windows',
  timingSafeEmpty:
    'No gap of 20 minutes or more is free on this schedule. Try spacing meals a little or moving chai to mid-morning or late evening.',
  timingSafeItem: '{start} to {end} ({duration})',
  timingConflictFree: '{pct} of the active day is conflict-free',
  timingBlockedLabel: 'Blocked time',
  timingFreeLabel: 'Free time',
  timingRulesTitle: 'The rules used here',
  timingRulesBody:
    'Meal ring: 1 hour before to 2 hours after each meal. IFA ring: 2 hours before to 2 hours after the tablet. Overlapping rings merge. Gaps of 20 minutes or more inside 06:00 to 22:30 appear as safer windows.',
  timingDisclaimer:
    'Educational scheduling aid only. Continue any prescribed IFA tablets and follow your doctor or health worker.',
  timingMealAt: '{meal} at {time}',
  timingIfaAt: 'IFA tablet at {time}',
  timingNoIfa: 'No IFA tablet included',

  // Snack checker
  snackEyebrow: 'Packaged food reality check',
  snackTitle: 'Snack checker with Open Food Facts',
  snackBody:
    'Search a packaged snack to see its NOVA processing group, Nutri-Score, and iron, sugar and sodium per 100 g. If the internet or the free Open Food Facts API is unavailable, BioThali switches to curated demo samples automatically.',
  snackSearchLabel: 'Search a packaged snack',
  snackSearchPlaceholder: 'e.g. biscuits, noodles, chips, cornflakes',
  snackSearchButton: 'Check snack',
  snackSearching: 'Checking Open Food Facts...',
  snackTryLabel: 'Try',
  snackEmptyQuery: 'Type a snack name first.',
  snackModeLive: 'Showing live Open Food Facts data.',
  snackModeFallback: 'Offline/demo mode: showing curated sample packaged foods.',
  snackModeInitialExtra: 'Search above to fetch live Open Food Facts results.',
  snackReasonTimeout: 'Open Food Facts did not answer within 5 seconds.',
  snackReasonNetwork: 'The live Open Food Facts service could not be reached.',
  snackReasonHttp: 'Open Food Facts returned an error response.',
  snackReasonInvalid: 'The Open Food Facts response could not be read safely.',
  snackReasonNoResults: 'No live Open Food Facts matches were found for that search.',
  snackReasonEmptyQuery: 'No search term was entered.',
  snackResultsLive: 'Live Open Food Facts matches',
  snackResultsFallback: 'Curated sample packaged foods',
  snackResultsAria: 'Snack check results',
  snackNova: 'NOVA {group}',
  snackNova1: 'Unprocessed or minimally processed',
  snackNova2: 'Processed culinary ingredient',
  snackNova3: 'Processed',
  snackNova4: 'Ultra-processed',
  snackNovaUnknown: 'NOVA not listed',
  snackNutriScore: 'Nutri-Score {grade}',
  snackNutriUnknown: 'Nutri-Score not listed',
  snackNutriScaleNote: 'Nutri-Score: A is better, E is poorer. NOVA 4 means ultra-processed.',
  snackIronPer100: 'Iron per 100 g',
  snackSugarPer100: 'Sugar per 100 g',
  snackSodiumPer100: 'Sodium per 100 g',
  snackNotListed: 'Not listed',
  snackSourceLive: 'Live Open Food Facts',
  snackSourceFallback: 'Demo sample',
  snackCode: 'Code: {code}',
  snackSwapTitle: 'Smarter swap',
  snackSwapBody:
    'Instead of this packet, try {food}: about {iron} mg iron and {protein} g protein per serving for ₹{price}.',
  snackSwapTry: 'Try this swap in Meal Lab',
  snackSwapAria: 'Try {food} in the Meal Lab as a swap',
  snackDisclaimer:
    'Packaged food values come from Open Food Facts contributors or curated demo samples. They are approximate, may be incomplete, and are not a medical rating.',
  snackOffNote:
    'Open Food Facts is a free, open, non-profit food database. Live data is fetched only when you press Check snack.',

  // Share and print
  shareEyebrow: 'Take it with you',
  shareTitle: 'Share or print your plan',
  shareBody:
    'Choose what to share. The text is plain and WhatsApp-friendly, with no markdown that breaks in chat. Printing hides the app and produces a clean black-on-white summary with sources and the medical disclaimer.',
  shareWhatLabel: 'What do you want to share?',
  shareWhatAria: 'Choose what to share',
  shareMealOption: 'Meal Lab plate',
  sharePlanOption: 'Daily Budget Thali plan',
  sharePreviewLabel: 'Message preview',
  sharePreviewAria: 'Shareable plain-text plan preview',
  shareCopy: 'Copy for WhatsApp or SMS',
  shareCopied: 'Copied',
  shareCopyFailed: 'Could not copy automatically. Select the text above and copy it manually.',
  shareWhatsApp: 'Open in WhatsApp',
  sharePrint: 'Print plan',
  shareCopyAria: 'Copy the plan as plain text for WhatsApp or SMS',

  // Export text
  exportMealTitle: 'BioThali meal plate',
  exportPlanTitle: 'BioThali daily budget plan',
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
  exportNextMove: 'Smartest next move',
  exportBudget: 'Daily budget',
  exportPlanCost: 'Plan cost',
  exportPlanStatusWithin: 'Within budget',
  exportPlanStatusOver: 'Over budget by ₹{gap}',
  exportPlanAbsorbed: 'Estimated absorbed iron per day',
  exportPlanRaw: 'Total iron per day',
  exportPlanProtein: 'Protein per day',
  exportDisclaimer:
    'Directional estimates for educational meal planning only. Not a diagnosis or a substitute for prescribed IFA tablets. Keep following your doctor\'s advice.',
  exportSourceLine:
    'Evidence: PIB NFHS-5 (2022), PIB (2025), FAO SOFI 2025, NIH StatPearls, PMC9219084, Open Food Facts.',
  exportThanks: "Made with BioThali. Don't just count iron. Unlock it.",
  exportEmptyPlate: 'Nothing added yet',
  exportProfile: 'Planning profile',

  // Evidence drawer
  evidenceTitle: 'Evidence and method',
  evidenceCloseAria: 'Close evidence and method panel',
  evidenceIntro:
    'Every number in BioThali traces back to the public sources below or to a transparent rule written in plain math. No invented studies, no hidden model.',
  evidenceSourcesTitle: 'Verified sources ({count})',
  evidenceSourceLinkAria: 'Open source in a new tab: {title}',
  evidenceMethodTitle: 'Plain-math absorption rules',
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
    'Rupee efficiency divides plate cost by absorbed half-milligram steps: cost divided by (absorbed mg divided by 0.5). The smartest next move tests each missing Vitamin C food and removing chai or coffee, then picks the largest gain per rupee.',
  evidenceMethod8:
    'Budget optimizer: every valid breakfast, lunch and dinner combination within budget is scored as absorbed mg x 10 + min(protein g, 55) x 0.25 + up to 1.5 variety points. Ties keep a fixed order, so the result is deterministic.',
  evidenceMethod9:
    'Timing: meals ring from 1 hour before to 2 hours after. An IFA tablet rings from 2 hours before to 2 hours after. Rings merge, and gaps of 20 minutes or more inside 06:00 to 22:30 are shown as safer windows.',
  evidenceMethodsTitle: 'Method notes',
  evidenceDataNote:
    'Approximate serving nutrition values and illustrative Indian retail prices. Prices are editable in the Meal Lab. Open Food Facts values are contributed data and may be incomplete.',
} as const;

export type TranslationKey = keyof typeof en;

export const hi: Record<TranslationKey, string> = {
  // Shared / shell
  appName: 'BioThali',
  tagline: 'सिर्फ आयरन मत गिनो, उसे शरीर तक पहुँचाओ।',
  headerSubline: 'भारत के लिए आयरन अवशोषण और बजट भोजन योजनाकार',
  languageLabel: 'भाषा',
  langEn: 'EN',
  langHi: 'हिंदी',
  switchToEnglishAria: 'भाषा अंग्रेज़ी में बदलें',
  switchToHindiAria: 'भाषा हिंदी में बदलें',
  evidenceButton: 'साक्ष्य और तरीका',
  evidenceButtonAria: 'साक्ष्य और तरीका पैनल खोलें',
  navLabel: 'सेक्शन',
  tabMealLab: 'मील लैब',
  tabBudget: 'बजट थाली',
  tabTiming: 'समय',
  tabSnacks: 'स्नैक जाँच',
  tabShare: 'शेयर और प्रिंट',
  footerHackathon: 'Hack The Cure 2026, पोषण और खाद्य सुरक्षा ट्रैक के लिए बनाया गया।',
  footerPrivacy:
    'न खाता, न विज्ञापन, न ट्रैकिंग: आपकी थाली इसी ब्राउज़र में रहती है। नेटवर्क सिर्फ़ फ़ॉन्ट के लिए और तब इस्तेमाल होता है जब आप स्नैक जाँचें दबाते हैं।',
  footerCredits:
    'साक्ष्य: PIB India, FAO SOFI 2025, NIH StatPearls, PMC9219084, Hurrell और Egli समीक्षा सार, Open Food Facts।',
  footerSourcesCta: 'साक्ष्य और तरीका पढ़ें',
  footerMedicalShort:
    'सिर्फ़ शैक्षिक दिशात्मक अनुमान। यह निदान या डॉक्टर की बताई IFA गोलियों का विकल्प नहीं है।',

  // Medical disclaimer (full)
  disclaimerTitle: 'चिकित्सकीय अस्वीकरण',
  disclaimerFull:
    'BioThali सिर्फ़ शैक्षिक भोजन-योजना के लिए सतर्क, शोध-आधारित दिशात्मक अनुमान देता है। यह कोई चिकित्सा उपकरण नहीं है, एनीमिया का निदान नहीं करता, और हीमोग्लोबिन या फेरिटिन नहीं मापता। यह डॉक्टर द्वारा लिखी आयरन-फोलिक एसिड (IFA) गोलियों या इलाज का विकल्प नहीं है। एनीमिया के ग़ैर-पोषण कारण भी हो सकते हैं, जैसे मलेरिया, वंशानुगत ख़ून के विकार (जैसे थैलेसीमिया या सिकल सेल रोग) और फ़्लोरोसिस; सिर्फ़ भोजन की जोड़ी उन्हें ठीक नहीं कर सकती। अगर लगातार थकान, साँस फूलना, चक्कर या पीलापन महसूस हो, या आप गर्भवती हैं, तो डॉक्टर या स्वास्थ्य कार्यकर्ता से सलाह लें। डॉक्टर की बताई IFA गोलियाँ जारी रखें।',

  // Impact banner
  impactAria: 'BioThali क्यों ज़रूरी है: एनीमिया और खाद्य सुरक्षा के मुख्य आँकड़े',
  impactGirls: 'भारत में 15 से 19 वर्ष की 59.1% किशोरियाँ एनीमिक हैं (NFHS-5)।',
  impactWomen: '4 में से 3 भारतीय महिलाओं में आहार-आयरन की मात्रा कम है।',
  impactFood: 'दुनिया भर में 2.6 अरब लोग एक स्वस्थ आहार की सबसे कम लागत भी नहीं उठा सकते।',
  impactLinkNfhs: 'NFHS-5, PIB फ़रवरी 2022',
  impactLinkPib: 'PIB, अप्रैल 2025',
  impactLinkFao: 'FAO SOFI 2025',

  // Meal Lab: hero and before/after
  labEyebrow: 'आयरन का अवशोषण, आसान भाषा में',
  labTitle: 'वही थाली। समझदार जोड़। ज़्यादा आयरन शरीर तक।',
  labBody:
    'BioThali बताता है कि रोज़ की भारतीय थाली से शरीर असल में कितना आयरन सोख पाता है, और फिर सबसे कम ख़र्च वाला ऐसा बदलाव दिखाता है जिससे ज़्यादा आयरन मिले। शुरुआत नीचे एक क्लिक वाले पहले बनाम बाद वाले कार्ड से करें।',
  heroBeforeAfterEyebrow: 'एक क्लिक में फ़र्क़ देखें',
  heroBeforeAfterTitle: 'पहले बनाम बाद में',
  heroBeforeAfterNote:
    'दोनों थालियों में डिफ़ॉल्ट उदाहरण कीमतें हैं। किसी भी थाली को मील लैब में खोलकर ख़ुद बदलें।',
  heroLoadPlate: 'यह थाली खोलें',
  heroLoadedPlate: 'मील लैब में खुली है',
  heroAbsorbedLabel: 'अनुमानित अवशोषित आयरन',
  heroRawLabel: 'कुल आयरन',
  heroRangeLabel: 'रेंज',
  heroCostLabel: 'थाली का ख़र्च',
  heroSavings: 'पहले से ₹{amount} की बचत',
  heroExtraCost: 'पहले से ₹{amount} ज़्यादा ख़र्च',
  heroSameCost: 'पहले जितना ही ख़र्च',
  heroTimesMore: '{times} गुना अनुमानित अवशोषित आयरन',
  heroLoadAria: '{name} थाली मील लैब में खोलें',
  perPlate: 'प्रति थाली',

  // Meal Lab: builder
  builderTitle: 'अपनी थाली बनाएँ',
  builderBody:
    'खाने पर टैप करके जोड़ें या हटाएँ। मान लगभग औसत परोस के हैं, और खाना जोड़ने के बाद आप कोई भी कीमत बदल सकते हैं।',
  builderFilterLabel: 'कौन से खाने दिखाएँ',
  filterAll: 'सभी',
  filterVeg: 'शाकाहारी',
  filterEgg: 'शाकाहारी + अंडा',
  filterNonVeg: 'मांसाहारी',
  categoryGrain: 'अनाज और मिलेट',
  categoryLegume: 'दालें और फलियाँ',
  categoryGreen: 'साग',
  categoryEnhancer: 'विटामिन C बढ़ाने वाले',
  categoryAnimal: 'अंडा और चिकन',
  categoryMisc: 'समझदार स्नैक',
  categoryBeverage: 'पेय',
  foodChipMeta: '{iron} मि.ग्रा. आयरन, ₹{price}',
  selectedTitle: 'आपकी थाली में',
  selectedEmpty: 'थाली खाली है। ऊपर कोई खाना चुनें, या ऊपर वाले कार्ड से बाद वाली थाली खोलें।',
  removeFoodAria: '{food} थाली से हटाएँ',
  priceAria: '{food} की प्रति परोस कीमत रुपये में',
  priceResetAria: '{food} की कीमत डिफ़ॉल्ट ₹{price} पर लौटाएँ',
  priceResetHint: 'डिफ़ॉल्ट ₹{price}',
  clearPlate: 'थाली खाली करें',
  clearPlateAria: 'थाली से सारे खाने हटाएँ',
  foodsFootnote:
    'परोस में पोषण के मान लगभग हैं और भारतीय बाज़ार की कीमतें सिर्फ़ उदाहरण के लिए हैं। स्थानीय बाज़ार के हिसाब से कोई भी कीमत बदलें।',
  foodTimes: 'x{count}',
  decreaseFoodAria: '{food} की एक परोस कम करें',
  increaseFoodAria: '{food} की एक परोस ज़्यादा करें',

  // Beverage and prep
  beverageTitle: 'इस भोजन के साथ पेय',
  beverageGroupAria: 'इस भोजन के साथ पिया जाने वाला पेय चुनें',
  bevNone: 'कुछ नहीं',
  bevChai: 'चाय',
  bevCoffee: 'कॉफी',
  bevMilk: 'दूध या दही',
  bevNoneHint: 'इस भोजन के साथ कोई पेय रुकावट नहीं।',
  bevChaiHint: 'चाय के पॉलीफेनॉल पौधों का आयरन तेज़ी से घटाते हैं। यहाँ 75% कमी मानी गई है।',
  bevCoffeeHint: 'कॉफी के पॉलीफेनॉल भी पौधों का आयरन रोकते हैं। यहाँ 55% कमी मानी गई है।',
  bevMilkHint: 'एक ही भोजन में दूध-दही का कैल्शियम आयरन से मुकाबला करता है।',
  prepTitle: 'बनाने का तरीका',
  prepGroupAria: 'अनाज और दालें कैसे बनाई गईं, यह चुनें',
  prepRegular: 'सामान्य पकाना',
  prepSoaked: 'भिगोया या अंकुरित',
  prepHint:
    'घर पर मुफ़्त: दाल, चना, राजमा, सोया, बाजरा और रागी को भिगोने या अंकुरित करने से फाइटेट घटता है। जिन्हें भिगोया नहीं जा सकता, उन पर इसका असर नहीं होता।',
  prepInactiveHint:
    'भिगोने और अंकुरित करने का असर देखने के लिए थाली में दाल, चना, राजमा, सोया, बाजरा या रागी जोड़ें।',

  // Result card
  resultTitle: 'आपका अवशोषण अनुमान',
  resultLive: 'टैप करते ही बदलता है',
  resultEstLabel: 'अनुमानित अवशोषित आयरन',
  resultUnit: 'मि.ग्रा. इस थाली से',
  resultRangeLabel: 'सतर्क रेंज',
  resultRangeValue: '{min} से {max} मि.ग्रा.',
  resultTierLow: 'कम अवशोषण',
  resultTierModerate: 'ठीक-ठाक अवशोषण',
  resultTierHigh: 'अच्छा अवशोषण',
  resultRawLabel: 'थाली में कुल आयरन',
  resultEffectiveLabel: 'प्रभावी अवशोषण',
  resultCostLabel: 'थाली का ख़र्च',
  resultCostPerHalfLabel: 'हर 0.5 मि.ग्रा. अवशोषित आयरन पर',
  resultNa: 'लागू नहीं',
  resultProteinLabel: 'प्रोटीन',
  resultVitCLabel: 'विटामिन C',
  resultCalciumLabel: 'कैल्शियम',
  resultHemeLabel: 'हीम आयरन',
  resultNonHemeLabel: 'नॉन-हीम आयरन',
  resultHelpersTitle: 'मददगार चालू',
  resultBlockersTitle: 'रुकावटें चालू',
  resultNoHelpers: 'अभी कोई मददगार नहीं। नींबू, आंवला, अमरूद या टमाटर-प्याज सलाद जोड़ें।',
  resultNoBlockers: 'इस भोजन में कोई रुकावट नहीं।',
  resultEmptyHint: 'अनुमान देखने के लिए खाना जोड़ें। खाली थाली में शून्य दिखता है, कोई गड़बड़ नहीं।',
  resultDisclaimer:
    'यह शिक्षा और भोजन की योजना के लिए सतर्क, शोध-आधारित दिशात्मक अनुमान है। यह ख़ून की जाँच, रोग का निदान या डॉक्टर द्वारा लिखी आयरन-फोलिक एसिड (IFA) गोलियों का विकल्प नहीं है।',
  resultAria: 'मौजूदा थाली के लिए लाइव अवशोषण अनुमान',
  resultMgUnit: 'मि.ग्रा.',
  resultGUnit: 'ग्राम',
  resultTierAria: 'अवशोषण स्तर: {tier}',
  resultNaHint: 'यह तब दिखता है जब अनुमानित अवशोषित आयरन 0.05 मि.ग्रा. से कम हो।',

  // Blockers and boosters
  blockerTea: 'चाय के पॉलीफेनॉल',
  blockerCoffee: 'कॉफी के पॉलीफेनॉल',
  blockerCalcium: 'कैल्शियम का मुकाबला',
  blockerPhytate: 'फाइटेट का बोझ',
  boosterVitC: 'विटामिन C की जोड़ी',
  boosterSprouted: 'भिगोया या अंकुरित',
  boosterHeme: 'भोजन में हीम आयरन',

  // Upgrade callout
  upgradeTitle: 'सबसे समझदार अगला कदम',
  upgradeApply: 'यह बदलाव करें',
  upgradeApplyAria: 'सुझाया बदलाव लागू करें: {message}',
  upgradeEmpty: 'निजी सुझाव पाने के लिए आयरन वाला कोई खाना जोड़ें।',
  upgradeGain: 'अनुमानित फ़ायदा: +{mg} मि.ग्रा. अवशोषित आयरन',
  upgradeExtraCost: 'अतिरिक्त ख़र्च: ₹{cost}',
  upgradeSaves: '₹{cost} की बचत',
  upgradeFree: 'कोई अतिरिक्त ख़र्च नहीं',

  // Chart
  chartTitle: 'कुल आयरन बनाम अनुमानित अवशोषित आयरन',
  chartRaw: 'थाली में कुल आयरन',
  chartAbsorbed: 'अनुमानित अवशोषित (रेंज और मध्य)',
  chartDesc:
    'बार चार्ट। थाली में कुल आयरन: {raw} मि.ग्रा. अनुमानित अवशोषित आयरन: {mid} मि.ग्रा., सतर्क रेंज {min} से {max} मि.ग्रा.',
  chartAria: 'कुल आयरन और अनुमानित अवशोषित आयरन की तुलना करने वाला सुलभ बार चार्ट',
  chartEmpty: 'कुल आयरन और शरीर में पचने वाले आयरन की तुलना के लिए खाना जोड़ें।',
  chartNote:
    'बिना मदद के ज़्यादातर पौधों वाला आयरन पचता नहीं। विटामिन C, भिगोना या अंकुरित करना उसे खोलता है। दोनों बार के बीच का फ़ासला ही मौका है।',

  // Budget optimizer
  budgetEyebrow: 'रुपये की गणना से योजना',
  budgetTitle: 'दैनिक थाली ऑप्टिमाइज़र',
  budgetBody:
    'रोज़ का खाने का बजट चुनें और BioThali भारतीय भोजन के संतुलित विकल्पों को जाँचकर उस पैसे में सबसे ज़्यादा अनुमानित अवशोषित आयरन देने वाली योजना ढूँढ़ता है। नतीजा तय होता है: एक ही जानकारी, एक ही योजना।',
  budgetSliderLabel: 'रोज़ का खाने का बजट',
  budgetPerDay: 'प्रति दिन',
  budgetQuickLabel: 'झटपट बजट',
  budgetQuickAria: 'दैनिक बजट ₹{amount} करें',
  budgetDietLabel: 'खाने की पसंद',
  budgetDietAria: 'खाने की पसंद चुनें',
  dietVegetarian: 'शाकाहारी',
  dietEggetarian: 'शाकाहारी + अंडा',
  dietMixed: 'चिकन के साथ',
  budgetProfileLabel: 'यह योजना किसके लिए है?',
  budgetProfileAria: 'योजना का प्रोफ़ाइल चुनें',
  budgetEditedPrices:
    'मील लैब में बदली गई {count} स्थानीय कीमतें इस्तेमाल हो रही हैं। डिफ़ॉल्ट कीमतों पर लौटने के लिए उन्हें वहीं रीसेट करें।',
  budgetPlanAria: 'अनुकूलित दैनिक योजना',
  budgetPlanCostLabel: 'योजना का ख़र्च',
  budgetWithin: 'बजट के अंदर',
  budgetOver: 'बजट से ₹{gap} ज़्यादा',
  budgetAbsorbedLabel: 'रोज़ का अनुमानित अवशोषित आयरन',
  budgetRawLabel: 'रोज़ का कुल आयरन',
  budgetProteinLabel: 'रोज़ का प्रोटीन',
  budgetBenchmark:
    '{profile} के लिए योजना संदर्भ: {benchmark} मि.ग्रा. अवशोषित प्रति दिन। यह योजना: {actual} मि.ग्रा. यह सिर्फ़ शैक्षिक संदर्भ है, RDA या नुस्खा नहीं।',
  budgetMealAbsorbed: 'अनुमानित अवशोषित',
  budgetMealCost: 'भोजन का ख़र्च',
  budgetOpenInMealLab: 'मील लैब में खोलें',
  budgetOpenMealAria: '{meal} को मील लैब में खोलें',
  budgetPrepBadge: 'भिगोया या अंकुरित',
  budgetHowTitle: 'ऑप्टिमाइज़र कैसे चुनता है',
  budgetHowBody:
    'यह बजट में आने वाले हर सही नाश्ता, दोपहर और रात के खाने के जोड़े को जाँचता है, फिर अनुमानित अवशोषित आयरन, प्रोटीन (55 ग्राम तक) और अनाज-दाल की विविधता के आधार पर अंक देता है। दाल और मिलेट वाले हिस्सों में मुफ़्त भिगोना या अंकुरित करना माना जाता है। अगर सबसे सस्ता तीन-भोजन जोड़ा भी बजट से ऊपर है, तो BioThali फ़ासला छिपाता नहीं, साफ़ चेतावनी देता है।',
  budgetBreakfast: 'नाश्ता',
  budgetLunch: 'दोपहर का खाना',
  budgetDinner: 'रात का खाना',

  // Timing scheduler
  timingEyebrow: 'आधी लड़ाई समय की है',
  timingTitle: 'चाय, कॉफी और IFA गोली का समय प्लानर',
  timingBody:
    'चाय और कॉफी के पॉलीफेनॉल भोजन के आसपास कई घंटों तक पौधों का आयरन रोक सकते हैं। इस दिन की समयरेखा से चाय, कॉफी या कैल्शियम के लिए शांत समय और डॉक्टर की बताई IFA गोली के आसपास खुला घेरा देखें।',
  timingMealsTitle: 'आपके भोजन का समय',
  timingBreakfast: 'नाश्ता',
  timingLunch: 'दोपहर का खाना',
  timingDinner: 'रात का खाना',
  timingIfaToggle: 'मेरी बताई IFA गोली भी जोड़ें',
  timingIfaTime: 'IFA गोली का समय',
  timingIfaNote:
    'IFA गोली के लिए डॉक्टर या स्वास्थ्य कार्यकर्ता के निर्देश मानें। BioThali सिर्फ़ चाय, कॉफी और भोजन का समय उसके आसपास तय करने में मदद करता है।',
  timingTimelineTitle: 'सक्रिय दिन की समयरेखा (06:00 से 22:30)',
  timingTimelineAria:
    'सक्रिय दिन की समयरेखा: चाय, कॉफी या कैल्शियम के लिए रुके घेरे और सुरक्षित खिड़कियाँ',
  timingLegendBlocked: 'चाय, कॉफी या कैल्शियम से दूरी रखें',
  timingLegendSafe: 'चाय, कॉफी या कैल्शियम के लिए सुरक्षित समय',
  timingLegendMeal: 'भोजन',
  timingLegendIfa: 'IFA गोली',
  timingSafeTitle: 'चाय, कॉफी या कैल्शियम के सुरक्षित समय',
  timingSafeEmpty:
    'इस समय-सारणी में 20 मिनट या ज़्यादा का कोई खुला समय नहीं बचा। भोजन में थोड़ा अंतर करें या चाय को सुबह या देर शाम पर ले जाएँ।',
  timingSafeItem: '{start} से {end} ({duration})',
  timingConflictFree: 'सक्रिय दिन का {pct} समय बिना रुकावट है',
  timingBlockedLabel: 'रुका हुआ समय',
  timingFreeLabel: 'खुला समय',
  timingRulesTitle: 'यहाँ ये नियम लगाए गए हैं',
  timingRulesBody:
    'भोजन का घेरा: हर भोजन से 1 घंटा पहले से 2 घंटे बाद तक। IFA गोली का घेरा: गोली से 2 घंटे पहले से 2 घंटे बाद तक। आपस में मिलते घेरे जुड़ जाते हैं। 06:00 से 22:30 के बीच 20 मिनट या ज़्यादा के खुले समय सुरक्षित खिड़कियों में दिखते हैं।',
  timingDisclaimer:
    'यह सिर्फ़ समय साधने के लिए शैक्षिक मदद है। डॉक्टर की बताई IFA गोलियाँ जारी रखें और डॉक्टर या स्वास्थ्य कार्यकर्ता की सलाह मानें।',
  timingMealAt: '{meal}: {time}',
  timingIfaAt: 'IFA गोली: {time}',
  timingNoIfa: 'कोई IFA गोली शामिल नहीं',

  // Snack checker
  snackEyebrow: 'पैकेट वाले खाने की जाँच',
  snackTitle: 'Open Food Facts के साथ स्नैक जाँच',
  snackBody:
    'किसी पैकेट वाले स्नैक को खोजकर उसका NOVA प्रोसेसिंग समूह, न्यूट्री-स्कोर और प्रति 100 ग्राम आयरन, चीनी व सोडियम देखें। इंटरनेट या मुफ़्त Open Food Facts API उपलब्ध न हो तो BioThali अपने आप चुने हुए डेमो नमूनों पर आ जाता है।',
  snackSearchLabel: 'पैकेट वाला स्नैक खोजें',
  snackSearchPlaceholder: 'जैसे: बिस्किट, नूडल्स, चिप्स, कॉर्नफ्लेक्स',
  snackSearchButton: 'स्नैक जाँचें',
  snackSearching: 'Open Food Facts पर देख रहे हैं...',
  snackTryLabel: 'आज़माएँ',
  snackEmptyQuery: 'पहले स्नैक का नाम लिखें।',
  snackModeLive: 'Open Food Facts का लाइव डेटा दिख रहा है।',
  snackModeFallback: 'ऑफ़लाइन/डेमो मोड: चुने हुए नमूना पैकेट खाने दिख रहे हैं।',
  snackModeInitialExtra: 'लाइव नतीजों के लिए ऊपर खोजें।',
  snackReasonTimeout: 'Open Food Facts ने 5 सेकंड में जवाब नहीं दिया।',
  snackReasonNetwork: 'लाइव Open Food Facts सेवा तक नहीं पहुँचा जा सका।',
  snackReasonHttp: 'Open Food Facts ने गड़बड़ी वाला जवाब भेजा।',
  snackReasonInvalid: 'Open Food Facts के जवाब को सुरक्षित तरीके से नहीं पढ़ा जा सका।',
  snackReasonNoResults: 'इस खोज के लिए Open Food Facts पर कोई लाइव नतीजा नहीं मिला।',
  snackReasonEmptyQuery: 'कोई खोज शब्द नहीं लिखा गया।',
  snackResultsLive: 'Open Food Facts के लाइव नतीजे',
  snackResultsFallback: 'चुने हुए नमूना पैकेट खाने',
  snackResultsAria: 'स्नैक जाँच के नतीजे',
  snackNova: 'NOVA {group}',
  snackNova1: 'बिना या कम प्रोसेस किया',
  snackNova2: 'प्रोसेस किया रसोई का सामान',
  snackNova3: 'प्रोसेस्ड',
  snackNova4: 'अल्ट्रा-प्रोसेस्ड',
  snackNovaUnknown: 'NOVA दर्ज नहीं',
  snackNutriScore: 'न्यूट्री-स्कोर {grade}',
  snackNutriUnknown: 'न्यूट्री-स्कोर दर्ज नहीं',
  snackNutriScaleNote: 'न्यूट्री-स्कोर: A बेहतर, E कमज़ोर। NOVA 4 यानी अल्ट्रा-प्रोसेस्ड।',
  snackIronPer100: 'आयरन प्रति 100 ग्राम',
  snackSugarPer100: 'चीनी प्रति 100 ग्राम',
  snackSodiumPer100: 'सोडियम प्रति 100 ग्राम',
  snackNotListed: 'दर्ज नहीं',
  snackSourceLive: 'लाइव Open Food Facts',
  snackSourceFallback: 'डेमो नमूना',
  snackCode: 'कोड: {code}',
  snackSwapTitle: 'समझदार विकल्प',
  snackSwapBody:
    'इस पैकेट की जगह {food} आज़माएँ: हर परोस में लगभग {iron} मि.ग्रा. आयरन, {protein} ग्राम प्रोटीन, सिर्फ़ ₹{price} में।',
  snackSwapTry: 'यह विकल्प मील लैब में आज़माएँ',
  snackSwapAria: 'मील लैब में {food} को विकल्प के रूप में आज़माएँ',
  snackDisclaimer:
    'पैकेट वाले खाने के मान Open Food Facts के योगदानकर्ताओं या चुने हुए डेमो नमूनों से हैं। ये लगभग हैं, अधूरे हो सकते हैं, और किसी चिकित्सकीय रेटिंग नहीं हैं।',
  snackOffNote:
    'Open Food Facts एक मुफ़्त, खुला, ग़ैर-लाभकारी खाद्य डेटाबेस है। लाइव डेटा सिर्फ़ स्नैक जाँचें दबाने पर लाया जाता है।',

  // Share and print
  shareEyebrow: 'साथ लेकर जाएँ',
  shareTitle: 'अपनी योजना शेयर या प्रिंट करें',
  shareBody:
    'चुनें कि क्या शेयर करना है। टेक्स्ट सादा और WhatsApp के लिए आसान है, बिना ऐसे मार्कडाउन के जो चैट में टूट जाए। प्रिंट करने पर ऐप छिप जाता है और स्रोतों व चिकित्सकीय अस्वीकरण के साथ साफ़ श्वेत-श्याम सारांश छपता है।',
  shareWhatLabel: 'क्या शेयर करना है?',
  shareWhatAria: 'शेयर करने की चीज़ चुनें',
  shareMealOption: 'मील लैब की थाली',
  sharePlanOption: 'दैनिक बजट थाली योजना',
  sharePreviewLabel: 'संदेश का पूर्वावलोकन',
  sharePreviewAria: 'शेयर करने योग्य सादे टेक्स्ट की झलक',
  shareCopy: 'WhatsApp या SMS के लिए कॉपी करें',
  shareCopied: 'कॉपी हो गया',
  shareCopyFailed: 'अपने आप कॉपी नहीं हो सका। ऊपर टेक्स्ट चुनकर ख़ुद कॉपी करें।',
  shareWhatsApp: 'WhatsApp में खोलें',
  sharePrint: 'योजना प्रिंट करें',
  shareCopyAria: 'WhatsApp या SMS के लिए योजना सादे टेक्स्ट में कॉपी करें',

  // Export text
  exportMealTitle: 'BioThali की थाली',
  exportPlanTitle: 'BioThali की दैनिक बजट योजना',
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
  exportNextMove: 'सबसे समझदार अगला कदम',
  exportBudget: 'दैनिक बजट',
  exportPlanCost: 'योजना का ख़र्च',
  exportPlanStatusWithin: 'बजट के अंदर',
  exportPlanStatusOver: 'बजट से ₹{gap} ज़्यादा',
  exportPlanAbsorbed: 'रोज़ का अनुमानित अवशोषित आयरन',
  exportPlanRaw: 'रोज़ का कुल आयरन',
  exportPlanProtein: 'रोज़ का प्रोटीन',
  exportDisclaimer:
    'ये सतर्क अनुमान सिर्फ़ शैक्षिक भोजन-योजना के लिए हैं। यह निदान या डॉक्टर की बताई IFA गोलियों का विकल्प नहीं है। डॉक्टर की सलाह मानते रहें।',
  exportSourceLine:
    'साक्ष्य: PIB NFHS-5 (2022), PIB (2025), FAO SOFI 2025, NIH StatPearls, PMC9219084, Open Food Facts.',
  exportThanks: 'BioThali से बनाया गया। सिर्फ आयरन मत गिनो, उसे शरीर तक पहुँचाओ।',
  exportEmptyPlate: 'अभी कुछ नहीं जोड़ा',
  exportProfile: 'योजना प्रोफ़ाइल',

  // Evidence drawer
  evidenceTitle: 'साक्ष्य और तरीका',
  evidenceCloseAria: 'साक्ष्य और तरीका पैनल बंद करें',
  evidenceIntro:
    'BioThali का हर आंकड़ा नीचे दिए सार्वजनिक स्रोतों या आसान गणित में लिखे पारदर्शी नियमों से आता है। कोई गढ़ी हुई रिसर्च नहीं, कोई छिपा मॉडल नहीं।',
  evidenceSourcesTitle: 'सत्यापित स्रोत ({count})',
  evidenceSourceLinkAria: 'स्रोत नई टैब में खोलें: {title}',
  evidenceMethodTitle: 'अवशोषण के आसान नियम',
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
    'रुपये की कुशलता थाली की कीमत को अवशोषित आधे-मिलीग्राम के हिस्सों पर बाँटती है: कीमत ÷ (अवशोषित मि.ग्रा. ÷ 0.5)। सबसे समझदार अगला कदम हर छूटे विटामिन C वाले खाने और चाय या कॉफी हटाने को जाँचता है, फिर हर रुपये पर सबसे ज़्यादा फ़ायदा चुनता है।',
  evidenceMethod8:
    'बजट ऑप्टिमाइज़र: बजट में आने वाले हर सही नाश्ता, दोपहर और रात के खाने के जोड़े को अवशोषित मि.ग्रा. x 10 + कम से कम(प्रोटीन ग्राम, 55) x 0.25 + 1.5 तक विविधता अंक से नापा जाता है। बराबरी पर क्रम तय रहता है, इसलिए नतीजा हमेशा एक जैसा आता है।',
  evidenceMethod9:
    'समय: भोजन का घेरा 1 घंटा पहले से 2 घंटे बाद तक। IFA गोली का घेरा 2 घंटे पहले से 2 घंटे बाद तक। घेरे जुड़ जाते हैं, और 06:00 से 22:30 के बीच 20 मिनट या ज़्यादा के खुले समय सुरक्षित खिड़कियों में दिखते हैं।',
  evidenceMethodsTitle: 'तरीके के नोट',
  evidenceDataNote:
    'परोस में पोषण के मान लगभग हैं और भारतीय बाज़ार की कीमतें सिर्फ़ उदाहरण हैं। मील लैब में कीमतें बदली जा सकती हैं। Open Food Facts के मान योगदानकर्ताओं से हैं और अधूरे हो सकते हैं।',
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
