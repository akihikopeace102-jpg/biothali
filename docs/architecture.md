# BioThali Architecture

BioThali is a static, client-only React application. There is no server, database, account system, or API key. All nutrition logic is pure TypeScript with fixed constants, so the same inputs always produce the same outputs. The only network request the user can trigger is a snack search against Open Food Facts, and every failure path has a visible, friendly fallback.

---

## 1. Design principles

1. **Engine and UI are separate.** `src/lib/*.ts` contains pure functions with no React and no DOM. Components only collect inputs, call the engine, and format results with helpers from `src/data/i18n.ts`.
2. **Deterministic by construction.** No randomness, no timestamps in calculations, no locale-dependent math. Ties in the optimizer and in the upgrade chooser are resolved by fixed order.
3. **Zero silent failures.** Invalid inputs are sanitised or rejected with defaults. The Open Food Facts client classifies errors, never throws to React, and always returns usable data plus a reason.
4. **Offline-first.** After the page is loaded, every feature except live snack search works with no network. The snack checker falls back automatically and tells the user why.
5. **Honest by design.** Every result is labelled as a conservative, literature-derived directional estimate for educational meal planning, with a persistent medical disclaimer and a clear line between food guidance and anemia diagnosis or treatment.
6. **Bilingual from the data layer up.** English and Hindi strings live in one typed dictionary. The language state lives in `App` and is passed down; switching language never resets app state.
7. **Accessible and printable by default.** Semantic buttons, `aria-pressed` toggles, live regions, focus management, anchor navigation, reduced-motion support, and a print-only summary with sources and disclaimer.

---

## 2. System overview

```mermaid
flowchart TD
    subgraph Data["src/data (static, typed)"]
        F[foods.ts: 22 curated foods + IFCT/custom lookup]
        IF[ifctFoods.ts: 542 IFCT 2017 foods]
        FL[foodLibrary.ts: search + browse]
        P[presets.ts: 4 profiles + Before/After]
        S[sources.ts: 8 verified sources]
        FS[fallbackSnacks.ts: 6 demo snacks + example queries]
        I[i18n.ts: EN + HI dictionary + formatters]
    end

    subgraph Engine["src/lib (pure TypeScript, unit tested)"]
        B[bioavailability.ts: analyzeMeal, getMealEntries, resolvePrice]
        O[optimizer.ts: optimizeDailyPlan with cached triples]
        CF[customFoods.ts: validate + localStorage]
        T[scheduler.ts: buildSchedule, parseTimeInput]
        X[exportText.ts: share text formatters]
        OF[openFoodFacts.ts: searchSnacks, parsers, swap rules]
    end

    subgraph UI["src/components + App.tsx"]
        A[App: lang, meal, budget, diet, profile, drawer state]
        ML[MealLab + Hero + FoodVisual + IronComparisonChart]
        BO[BudgetOptimizer]
        TS[TimingScheduler]
        SC[SnackChecker]
        SH[ShareCard]
        ED[EvidenceDrawer]
        PS[PrintSummary: print-only]
    end

    subgraph Browser["Browser APIs"]
        CL[navigator.clipboard + execCommand fallback]
        PR[window.print + @media print CSS]
        LF[localStorage: custom foods only, no cookies]
    end

    OFFNET[(Open Food Facts HTTPS API)]

    F --> B
    F --> FL
    IF --> F
    FL --> UI
    F --> O
    P --> O
    P --> UI
    S --> ED
    S --> PS
    I --> UI
    I --> Engine

    A --> ML
    A --> BO
    A --> TS
    A --> SC
    A --> SH
    A --> ED
    A --> PS

    ML --> B
    BO --> O
    O --> B
    TS --> T
    SC --> OF
    SH --> X
    X --> B
    X --> F
    ED --> S
    PS --> B

    OF -->|"explicit user search, 5 s AbortController timeout"| OFFNET
    OFFNET -.->|"timeout, network, HTTP or parse error"| FS
    SH --> CL
    SH --> PR
    PS --> PR
```

Google Fonts (Inter and Noto Sans Devanagari) are loaded from `index.html` with system font fallbacks; they and optional Open Food Facts live product thumbnails are the only external requests besides the snack search. All food and sample-snack art is inline SVG in `FoodVisual.tsx`.

The production build is a set of static files in `dist/` (`index.html`, one CSS file, one JS file, `favicon.svg`). It can be hosted on any static host, at the domain root or under a subpath, because Vite is configured with `base: './'`.

---

## 3. State and data flow

`src/App.tsx` owns all shared state:

| State | Type | Default | Purpose |
| --- | --- | --- | --- |
| `lang` | `'en' \| 'hi'` | `'en'` | All labels, formats, share text, print summary. Mirrored to `<html lang>` in an effect. |
| `meal` | `MealInput` | Before preset | `foodIds`, `beverage`, `prepMethod`, optional `priceOverrides`. |
| `budget` | number (₹ per day) | `90` | Daily food budget for the optimizer. |
| `diet` | `'vegetarian' \| 'eggetarian' \| 'mixed'` | `'vegetarian'` | Diet preference for the optimizer. |
| `profileId` | `ProfileId` | `'adolescent_girl'` | Planning lens and benchmark. |
| `evidenceOpen` | boolean | `false` | Sources and method sheet visibility. |

Derived values are memoised:

- `analysis = analyzeMeal(meal)` feeds the Your Plate result panel, the comparison bar, the share preview, and the print summary.
- `plan = optimizeDailyPlan(budget, diet, profileId, meal.priceOverrides)` feeds Daily Meals, the share preview, and the print summary. Your Plate price edits therefore update the optimizer immediately.
- `overrideCount` counts valid price overrides that differ from the default for the "edited prices are active" notice.

Local, non-shared state:

- `MealLab`: per-food price text drafts.
- `TimingScheduler`: breakfast, lunch, dinner times, IFA enabled flag, IFA time.
- `SnackChecker`: query, current result, loading, empty-query error, request sequence counter, failed thumbnail URLs.
- `ShareCard`: meal or plan mode, copy status, preview disclosure ref.
- `EvidenceDrawer`: no local state; focus and body scroll are managed in an effect.

Nothing is written to `localStorage`, `sessionStorage`, cookies, or IndexedDB. Refreshing the page resets the app.

### Flow: Your Plate

```text
user taps a food tile / changes drink / changes prep / edits price
  -> App.setMeal(...)
  -> analyzeMeal(meal) -> MealAnalysis
  -> result panel, comparison bar, One easy change, share preview, print summary
  -> optimizeDailyPlan(..., meal.priceOverrides) -> Daily Meals plan updates too
```

### Flow: Daily Meals to Your Plate

```text
BudgetOptimizer "Open in Your Plate" on a meal row
  -> onOpenMeal({ foodIds, beverage: 'none', prepMethod })
  -> App copies the meal (keeping existing price overrides) and scrolls to #plate
```

### Flow: Packaged Snacks to Your Plate

```text
SnackChecker "Try in Your Plate"
  -> onTrySwap(foodId)
  -> App replaces the plate with that food, sets a matching prep method, clears the drink, scrolls to #plate
```

### Flow: Sources sheet

```text
Header "Sources" button / footer "Sources and method" button -> App.setEvidenceOpen(true)
  -> EvidenceDrawer mounts as role="dialog" aria-modal="true"
  -> focus moves to the close button, body scroll locks, Tab is trapped, Escape or backdrop closes
  -> cleanup restores body scroll and returns focus to the opener
```

---

## 4. Data layer

- **`src/data/foods.ts`**: 22 curated `FoodItem` records with bilingual names, serving labels, notes, iron (mg per serving), iron type (`non_heme`, `mixed_heme`, `none`), Vitamin C, protein, calcium, energy, fat, carbohydrate, fibre, zinc, folate, phytate level, price, category, diet tags, search aliases, popularity, and `canSproutOrSoak`. Helpers: `getFood` (curated, IFCT 2017, then custom foods), `FOOD_BY_ID`, `IFCT_BY_ID`, `PLATE_FOODS` (excludes beverages), `BEVERAGE_FOOD_IDS`, plus the custom food registry (`registerCustomFoods`, `getCustomFoods`).
- **`src/data/ifctFoods.ts`**: 542 IFCT 2017 (ICMR-NIN) foods generated by `scripts/build-ifct.mjs` from the public transcription. Each row carries per-serving values scaled from the per-100 g tables, a serving label, serving grams, an illustrative price, category, diet tags, aliases and regional names. It is hydrated from compact tuples at module load.
- **`src/data/foodLibrary.ts`**: merges curated, IFCT and custom foods; exposes `searchFoods({ query, category, diet, includeBeverages, limit })`, browse categories, and translated category labels. Every query token must match names, aliases, regional names or source code.
- **`src/data/presets.ts`**: 4 profile presets with bilingual labels, context notes, illustrative absorbed-iron planning benchmarks (adolescent girl 1.8 mg, adolescent boy 2.0 mg, child 1.2 mg, adult woman 1.8 mg), and educational planning references for energy, protein, calcium, vitamin C and fibre. These are explicitly labelled educational lenses, not RDAs. Also 2 Before/After meal presets.
- **`src/data/sources.ts`**: 8 verified sources (the original 7 plus IFCT 2017), each with a number, title, publisher, date, bilingual key findings, URL, and short label. No other citations are used in the product.
- **`src/data/fallbackSnacks.ts`**: 6 clearly labelled sample packaged snacks (with optional Hindi display names for the samples; live Open Food Facts text stays as returned) and 6 example search queries. `PackagedSnack` also has an optional `imageUrl` for the live Open Food Facts thumbnail.
- **`src/data/i18n.ts`**: one English dictionary (`as const`) and one Hindi dictionary typed as `Record<TranslationKey, string>`, so a missing Hindi key fails type checking. It also exports formatters: `formatMg`, `formatG`, `formatPct`, `formatInr`, `formatClock`, `formatDuration`, and `t(lang, key, vars)`.

---

## 5. Deterministic math

### 5.1 Bioavailability engine (`src/lib/bioavailability.ts`)

**Inputs:** `MealInput` (food IDs, beverage, prep method, optional price overrides, optional per-food servings).

**Step 1: Resolve the plate.**
`getMealEntries` walks `foodIds`, skips non-strings, unknown IDs, duplicates, and any food with `category === 'beverage'`. It then appends `chai`, `coffee`, or `milk` if selected as the beverage, unless that ID is already present. Beverages therefore cannot be double-counted. Each entry carries a servings multiplier from `normalizeServings`: missing, non-finite or non-positive values mean 1; otherwise it is rounded to 2 decimals and clamped to `[0.1, 20]`. Every nutrient total, iron split, and the resolved price are multiplied by that entry's servings. `getMealItems` keeps the older food-only view for callers that do not need quantities. Prices come from `resolvePrice`: a finite override of 0 or more is used, capped at ₹100,000; anything else falls back to the default price. The Your Plate price input runs `sanitizePriceDigits` from `src/lib/priceInput.ts` first: digits only, at most six digits, clamped to `PRICE_OVERRIDE_CAP_INR` (100000), with an empty draft allowed while editing.

**Step 2: Split heme and non-heme iron.**

- `egg_boiled` has `ironType: 'non_heme'` and is counted entirely as non-heme iron.
- `chicken_curry` has `ironType: 'mixed_heme'` and is split 40% heme and 60% non-heme. This is a deliberate simplification for a mixed home-style dish.
- Foods with `ironType: 'none'` (for example lemon, amla, tomato salad, milk) have their small iron figures counted as non-heme, so label iron is never silently dropped.

**Step 3: Heme iron.**

```text
calciumActive = totalCalciumMg >= 200
hemeFactor    = calciumActive ? 0.85 : 1
hemeMin       = hemeIronMg * 0.15 * hemeFactor
hemeMid       = hemeIronMg * 0.23 * hemeFactor
hemeMax       = hemeIronMg * 0.30 * hemeFactor
```

**Step 4: Non-heme iron.**

```text
rate = 0.08
```

Then, in this exact order:

1. **Phytate.** Worst phytate level on the plate: high 0.65, moderate 0.80, low or none 1.0. If a penalty applies, prep is `soaked_sprouted`, and at least one food on the plate has `canSproutOrSoak`, the factor is multiplied by 1.28 capped at 1.0. The soak toggle has no effect on foods that cannot be sprouted.
2. **Vitamin C.** 75 mg or more: 2.1. 30 mg or more: 1.7. 15 mg or more: 1.45. 8 mg or more: 1.18. Below 8 mg: no change.
3. **Heme in the same meal.** If heme iron is above zero: 1.25.
4. **Beverage.** Chai: 0.25. Coffee: 0.45. Milk does not change the rate here; milk's calcium is handled by the calcium factor. The cited tea study found tea reduced NaFeEDTA iron absorption by more than 85%; the model uses a conservative 75% reduction for chai.
5. **Calcium.** If total calcium is 200 mg or more: 0.82.

Then the rate is clamped to `[0.01, 0.20]`:

```text
nonHemeMid = nonHemeIronMg * rate
nonHemeMin = nonHemeIronMg * max(0.008, rate * 0.72)
nonHemeMax = nonHemeIronMg * min(0.22,  rate * 1.28)

estAbsorbedMid = hemeMid + nonHemeMid
estAbsorbedMin = hemeMin + nonHemeMin
estAbsorbedMax = hemeMax + nonHemeMax
```

**Step 5: Display metrics.**

- Effective absorption % = `estAbsorbedMid / totalRawIronMg * 100`, or 0 when raw iron is 0.
- Tier: Low under 5%, Moderate from 5% to under 10%, High at 10% or more.
- Cost per 0.5 mg absorbed = `totalCostInr / (estAbsorbedMid / 0.5)` when `estAbsorbedMid >= 0.05`, otherwise `null` and shown as "N/A". This prevents misleading values like ₹NaN or huge costs on near-zero absorption.
- Active blockers are listed in fixed order: tea, coffee, calcium, phytate. Boosters: Vitamin C, sprouted, heme. Both lists are empty when the plate has zero raw iron, because there is no iron for a blocker to block or an enhancer to help with.

**Step 6: One easy change (engine field `cheapestUpgrade`).** With raw iron above zero, the engine builds candidate fixes:

- Remove chai (if selected). `costAddedInr = -price` when the price is above zero, so it is a saving; at ₹0 the cost change is `0` and the message omits the savings clause.
- Remove coffee (if selected). Same.
- Add each missing Vitamin C booster in fixed order: lemon, amla, tomato salad, guava. `costAddedInr = price`.

Each candidate is scored by `gainMg / max(1, |cost|)`. Candidates with a gain of 0.0005 mg or less are skipped. The highest ratio wins; ties keep the earlier candidate. The result includes a bilingual message, the projected gain, and the cost change. With an empty plate, the result is `null`.

**Safety guards:** zero or negative values are treated as 0; `MealInput` arrays with unknown or duplicate IDs are tolerated; a `priceOverrides` entry does not have to be an integer.

### 5.2 Budget optimizer (`src/lib/optimizer.ts`)

**Constants:** `MIN_BUDGET_INR = 40`, `MAX_BUDGET_INR = 250`, `BUDGET_STEP_INR = 5`, `DEFAULT_BUDGET_INR = 90`.

**Templates:**

- 7 breakfasts: poha + lemon; bajra roti + methi; moong dal + tomato salad; boiled egg + wheat roti; ragi roti + chikki; milk + banana; aloo poha + lemon (IFCT 2017 ingredients).
- 8 lunches: toor dal + roti + tomato salad; kala chana + roti + lemon; rajma + rice + lemon; palak + roti + amla; soy chunks + rice + tomato salad; chicken + roti + tomato salad; paneer bhurji + roti + tomato salad; rohu fish + rice + lemon.
- 8 dinners: moong dal + roti + lemon; methi + bajra roti + amla; kala chana + roti + tomato salad; palak + roti + lemon; soy chunks + roti + amla; palak paneer + roti; rohu fish + rice + tomato salad; peanut chutney + roti + amla.

Each template is analysed with the same bioavailability engine. The diet filter chooses which templates are eligible, the selected profile is used for scoring and the benchmark warning, and `soaked_sprouted` prep is set when any food in the template can be sprouted or soaked. Because `analyzeMeal` applies the soak relief only when it helps, this never inflates a template without phytate.

**Search:** every diet-valid breakfast, lunch and dinner triple is evaluated once per `(diet, profile, price-override set)` and cached (bounded maps for template analyses and triples). A triple fits when `cost <= budget + 1e-9`.

**Score:** `10 * credit(absorbedMid, benchmark, 1.15) + 5 * credit(protein, refProtein, 1.05) + 2.5 * credit(calcium, refCalcium) + 2 * credit(vitaminC, refVitaminC) + 2.5 * credit(fiber, refFiber) + 3 * credit(energy, refEnergy) + varietyBonus`, where `credit(value, reference, cap) = min(cap, value / reference)` and returns 0 for non-positive values. The variety bonus is 0.5 for each of the three meal pairs that have different grain or legume main foods, capped at 1.5. Each nutrient credit is capped so the plan is balanced across iron, protein, calcium, vitamin C, fibre and energy rather than maximising iron alone.

**Selection:** the highest-scoring feasible triple wins. Because loops run in fixed template order and comparisons require a strict improvement, ties keep the first triple found. With no feasible triple, the cheapest triple overall is returned with `withinBudget: false` and a warning that includes its cost, the gap, and the budget. If the plan's absorbed iron is below the profile benchmark, a second warning says so and suggests adding Vitamin C, soaking, or raising the budget.

### 5.3 Timing scheduler (`src/lib/scheduler.ts`)

- Active day: 06:00 to 22:30 (390 to 1350 minutes, span 990 minutes).
- Meal ring: `[meal - 60, meal + 120]`. IFA ring (when enabled): `[ifa - 120, ifa + 120]`.
- Non-numeric or non-finite inputs fall back to defaults; values are rounded and clamped to 0 to 1439. Rings are clipped to the active day and then sorted and merged. Touching intervals merge as well as overlapping ones (`start <= last.end`).
- Safe windows are gaps between merged blocked windows (including the edges of the active day) that last at least 20 minutes.
- `conflictFreeMinutes` is the sum of safe window durations. `conflictFreePct = conflictFreeMinutes / 990 * 100`. `blockedMinutes = 990 - conflictFreeMinutes`.
- `parseTimeInput` accepts `H:MM` or `HH:MM` in 24-hour form and returns the fallback for anything invalid. `minutesToTimeInput` formats for `<input type="time">`.

### 5.4 Open Food Facts client (`src/lib/openFoodFacts.ts`)

**Endpoint:** `https://world.openfoodfacts.org/cgi/search.pl` with `search_terms=<query>`, `search_simple=1`, `action=process`, `json=1`, `page_size=6`, and a restricted `fields` list (`code,product_name,brands,nova_group,nutriscore_grade,nutriments,image_small_url`), built by `buildOffSearchUrl(query)`.

**Request guard:** a 5-second `AbortController` timer (`OFF_TIMEOUT_MS = 5000`). When the timer fires, the request is aborted and classified as `timeout`. If `navigator.onLine === false`, the client skips the request entirely and returns `network`. After the fetch, non-OK HTTP status becomes `http`; unreadable JSON becomes `invalid`.

**Parsing (`parseOffProduct`, `parseIronMg`, `parseSodiumMg`, `parseSugarG`):**

- Product name must be a non-empty string, otherwise the product is dropped.
- Code is converted to a string or `unknown`. Brands fall back to "Brand not listed".
- Iron is read from `iron_100g` in grams per 100 g, accepted only between 0 and under 0.5, and converted to mg rounded to 2 decimals. Out-of-range or unreadable values become `null` rather than a guess.
- Sodium is read from `sodium_100g` in grams per 100 g, accepted between 0 and 25, and converted to mg. Sugar is read from `sugars_100g` (or `sugar_100g` as a fallback), accepted between 0 and 100 g. Out-of-range or unreadable values become `null`.
- NOVA group must be 1 to 4, accepting numeric strings. Nutri-Score must be a single letter a to e, case-insensitive. Anything else becomes `null` and the UI says "not listed".
- `parseImageUrl` accepts only a trimmed `http://` or `https://` URL of 500 characters or fewer and returns `undefined` otherwise. The UI shows the thumbnail when present and falls back to a local `FoodVisual` when missing or on image error.
- Missing `nutriments` or missing fields never throw.

**Swap suggestion (`pickSwapSuggestion`):** word-boundary keyword matching on the product name and brands. Milk, shake, lassi, curd, yogurt, yoghurt, or dahi maps to milk. Juice, drink, soda, cola, beverage, squash, syrup, or soft drink maps to guava. Chips, crisps, kurkure, namkeen, bhujia, papad, or mixture maps to kala chana. Noodles, pasta, maggi, ramen, or vermicelli maps to moong dal. Biscuits, cookies, cake, rusk, wafer, chocolate, candy, sweets, or bakery maps to peanut-jaggery chikki. Cornflakes, cereal, oats, muesli, granola, or corn flake maps to kala chana. Everything else maps to peanut-jaggery chikki. Fixed order makes the output deterministic.

**Fallback (`fallbackSnacksFor`):** filters the 6 demo snacks by query tokens of length 3 or more; if nothing matches, returns all 6. Every fallback record is branded as a demo sample in the UI.

**Public API:** `searchSnacks(query)` never throws. It returns `{ snacks, mode: 'live' | 'fallback', reason }`, where `reason` is one of `timeout`, `network`, `http`, `invalid`, `no_results`, `empty_query`, or `null`. An empty query returns immediately with `empty_query` and no network call.

### 5.5 Share text and print (`src/lib/exportText.ts`)

- `formatMealShareText` and `formatPlanShareText` build plain text with hyphen bullets, localized food names, rupee and mg figures, and a short disclaimer plus source names. No markdown syntax that chat apps would break.
- The print view (`PrintSummary.tsx`) is always in the DOM with class `print-only` (hidden on screen). The app shell has class `no-print`. `@media print` hides the shell, displays the summary in black on white, wraps long URLs, and avoids breaking source items across pages.

---

## 6. Offline-first design

| Scenario | Behaviour |
| --- | --- |
| Cold load with no network | The static host cannot be reached, so the page cannot load. No service worker is registered in this version. This is a deliberate scope choice to keep the build simple and auditable. |
| Loaded once, then offline | Your Plate, Daily Meals, Chai Time, Share, Print, and Sources work fully. Google Fonts may fail to refresh, and system sans fallbacks are declared in CSS. Food and sample-snack art is inline SVG, so no local image requests are needed. |
| Online, snack search fails | Packaged Snacks shows the curated sample list with a status line naming the reason (timeout, network, HTTP error, unreadable response, or no matches). |
| Browser reports offline | Packaged Snacks skips the request and shows the fallback immediately. Live thumbnails are not requested. |
| Clipboard API unavailable or denied | Copy falls back to selecting the preview textarea and calling `document.execCommand('copy')`; if that fails too, a visible error message appears. |
| Invalid price input | Non-digits are stripped on entry, values are capped, empty input restores the default, and the engine validates again. |
| Invalid time input | Falls back to the previous valid time. |

---

## 7. Internationalisation and formatting

- `t(lang, key, vars)` does simple `{placeholder}` replacement. Missing keys are prevented at compile time by `TranslationKey = keyof typeof en` and a Hindi dictionary typed as `Record<TranslationKey, string>`.
- Numbers are formatted with `Intl.NumberFormat('en-IN')` or fixed digits, never with locale-dependent string math. `formatInr` avoids long decimals, `formatMg` and `formatG` fix decimal places, `formatPct` always shows one decimal, and `formatClock` uses 12-hour AM/PM in English and सुबह / दोपहर / शाम / रात in Hindi.
- Every `mg`, `%`, and `₹` figure uses the `tabular-nums` utility so live updates do not jitter.
- Switching language updates `document.documentElement.lang` and the document title, and leaves all other state untouched.

---

## 8. Accessibility and print

- Every interactive control is a real `<button type="button">`, `<a>`, `<input>`, `<select>`, or `<textarea>`.
- Food tiles, drink/prep controls, share mode buttons, and example query buttons expose `aria-pressed` or button semantics; the sticky header uses real anchor links and all sections stay mounted on one page.
- Icon-only buttons (close Sources sheet) have descriptive `aria-label` text; other actions use visible text labels, and the price Reset button also names the food and default price.
- The live result panel uses `aria-live="polite"`; snack status, results, and copy status also announce changes.
- The comparison bar uses `role="img"` with an `aria-labelledby` pointing at the visible heading and a visually hidden description built from the actual values; the values are also printed in text.
- The timing bar is exposed as an image with an `aria-label` summary, and the same information is repeated in text lists below it.
- Focus styles use `:focus-visible` with a 2px leaf-green outline. The Sources sheet traps focus and restores it to the opener.
- `prefers-reduced-motion` disables animations and smooth scrolling.
- In print, the header, main page sections, footer, controls, and drawer are inside `.no-print`; only the black-on-white summary with sources and disclaimer remains.

---

## 9. Security and privacy

- No API keys, tokens, or secrets exist in the repository or its history. Open Food Facts needs no key.
- User input and Open Food Facts fields are rendered as React text nodes only. There is no `dangerouslySetInnerHTML`, no `eval`, and no URL constructed from API data.
- External links use `target="_blank"` with `rel="noopener noreferrer"`.
- The only data sent to a third party is the snack search term the user explicitly submits, sent to Open Food Facts over HTTPS. Nothing about the plate, budget, or profile is transmitted.
- No analytics, telemetry, ads or cookies are used. `localStorage` holds only the custom foods the user adds (key `biothali.customFoods.v1`), parsed defensively and never sent anywhere. The plate, budget and profile stay in memory for the session.

---

## 10. Build, test, and deployment

- `npm run build` runs `tsc --noEmit` first, then `vite build`. A type error fails the build.
- Vitest runs pure logic tests in a Node environment, plus React server-render smoke tests (`src/App.test.ts`) that exercise the single-page English shell, the print summary and all eight source URLs, Hindi snack labels and units, one processing label per snack card, and FoodVisual mapping and SVG safety (117 tests across 10 files). Test files run sequentially so timeouts stay stable on low-memory devices.
- The static bundle uses a relative base, so `dist/` can be dropped on Vercel, Netlify, GitHub Pages, or any static file host.
- The included GitHub Actions workflow runs the tests and typecheck-and-build steps with Node 20, then deploys to GitHub Pages when Pages is enabled for the repository. Vercel production deployment is one command (`vercel --prod`).

---

## 11. Extension points

- **More foods:** add a record to `src/data/foods.ts` with bilingual names and approximate values, or add an IFCT row generator rule in `scripts/build-ifct.mjs` and regenerate `src/data/ifctFoods.ts`. The plate builder, search, optimizer templates (if referenced), share text, and print summary pick it up automatically. Users can also add custom foods in the browser.
- **More optimizer templates or profiles:** add entries to the template arrays or `PROFILE_PRESETS`; the exhaustive search and UI controls adapt.
- **Regional price packs:** defaults live in `foods.ts`; overrides are already modelled per food and flow into the optimizer.
- **Localisation:** add a new dictionary typed against `TranslationKey` and extend the language toggle.
- **PWA/offline shell:** add a service worker via `vite-plugin-pwa` if cold offline loads become a requirement, and document the caching policy for fonts and the Open Food Facts endpoint.
- **Clinical validation path:** the pure engine is easy to test against observed absorption data before any claim stronger than an educational estimate could be considered. That would require ethics approval and domain experts, and is explicitly out of scope for this prototype.
