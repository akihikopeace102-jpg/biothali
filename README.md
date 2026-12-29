# BioThali

**Eat the same food. Absorb more iron.**

**वही खाना, शरीर को ज़्यादा आयरन।**

**Live app:** [https://biothali.vercel.app](https://biothali.vercel.app)  
**Repository:** [https://github.com/akihikopeace102-jpg/biothali](https://github.com/akihikopeace102-jpg/biothali)  
**Hackathon:** Hack The Cure 2026, Nutrition and Food Security track

BioThali is an offline-first, bilingual (English and Hindi) iron bioavailability and rupee-budget meal optimizer for Indian households. It does not stop at "how many mg of iron are on this plate?". It asks a more useful question: how much iron can the body actually absorb, what does that cost per half-milligram absorbed, and what small pairing or timing change helps the body absorb more? No login, no API key, no backend, and no tracking.

---

## Why BioThali

| Verified problem signal | Source |
| --- | --- |
| 59.1% of adolescent girls (15 to 19 years) in India are anemic, up from 54.1% in NFHS-4. 31.1% of adolescent boys, 57.0% of all women (15 to 49), 52.2% of pregnant women, and 67.1% of children (6 to 59 months) are also anemic. | [NFHS-5 Anemia Prevalence, PIB India, Feb 4, 2022](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1795421) |
| 3 in 4 Indian women have low dietary iron intake. Anemia Mukt Bharat's 6x6x6 strategy covers IFA supplementation, deworming, behavior change communication, digital test-and-treat, fortified foods, and non-nutritional causes. | [India's Fight Against Anemia, PIB Delhi, Apr 18, 2025](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2122623) |
| 2.6 billion people globally cannot afford a minimum-cost healthy diet, and food price inflation hits vulnerable households hardest. | [FAO SOFI 2025](https://digital-media.fao.org/archive/GLOBAL-FOOD-SECURITY-REPORT-2025-2A6XC52FBNPL.html) |

Most iron in a vegetarian Indian thali is non-heme iron, which is poorly absorbed. The same plate can deliver very different amounts of absorbed iron depending on how it is cooked and paired:

- Typical non-heme iron absorption ranges from **2% to 20%**. Phytates and polyphenols are the primary inhibitors in plant diets, while ascorbic acid (Vitamin C) helps counteract both when eaten in the same meal. ([PMC9219084](https://pmc.ncbi.nlm.nih.gov/articles/PMC9219084/), [Hurrell and Egli review summary](https://gooddayvitamin.com/en/blog-detail/demir-hangi-besinlerde-bulunur-emilimini-neler-etkiler))
- In a human study cited in PMC9219084, **tea reduced iron absorption from NaFeEDTA by more than 85%**. In another cited in-vivo study of 63 males, raising ascorbic acid from 25 mg to 1,000 mg increased non-heme iron absorption from **0.8% to 7.1%**.
- Heme iron (from meat, poultry, and seafood) is absorbed at **15% to 35%**. Non-heme iron depends heavily on solubility in the duodenum, and Vitamin C chelates ferric (Fe3+) iron into a soluble complex that stays absorbable. ([NIH StatPearls: Biochemistry, Iron Absorption](https://www.ncbi.nlm.nih.gov/books/NBK448204/))

BioThali turns those facts into a plate-level, rupee-aware learning tool. It is an educational estimator, not a diagnosis.

---

## What it does

### 1. Your Plate (one-click aha moment)

- **Before vs After hero:** two built-in thalis are analysed live. The default "Before" plate (toor dal, roti, chai, regular prep) shows **0.05 mg estimated absorbed iron from 4.00 mg raw iron at ₹26**. The "After" plate (dal, roti, lemon, amla, soaked) shows **0.63 mg estimated absorbed iron from 4.50 mg raw iron at ₹24**, about **12x** the estimated absorbed iron while costing ₹2 less. Both plates load into Your Plate with one click. The hero line states "12.1x more absorbed iron" and "₹2 less than Before".
- **Plate builder:** 19 everyday Indian foods across grains and millets, dals and legumes, greens, Vitamin C boosters, egg and chicken, plus one smart snack, shown as a visual tile grid. Each tile has its own flat illustration, a check ring when selected, and iron and price. The full 22-item food list also includes three drinks (chai, coffee, milk), chosen with the drink toggle rather than as plate tiles.
- **Editable prices:** open "Edit local prices" in the plate summary to type a local market price (₹0 is allowed, non-digits are stripped, values are capped at ₹100,000, and defaults can be restored with Reset). Edited prices also flow into Daily Meals.
- **Drink and prep controls:** chai, coffee, milk or curd, or none; regular cooking versus soaked or sprouted. The milk or curd option uses one conservative milk profile (0 mg iron, 220 mg calcium, ₹15) for both. Soaking only applies when a sproutable food is on the plate, and the UI says so.
- **Live estimate card:** estimated absorbed iron with a conservative range, efficiency tier, active helpers and blockers, plate cost, cost per 0.5 mg absorbed iron, one comparison bar (raw iron versus absorbed iron with the range band), and a single plain-language **One easy change** (for example skip chai, or add lemon) with its projected gain and cost change. One click applies the change.
- **Original food illustrations:** all 22 foods and 6 fallback snacks share one minimal flat illustration style in `src/components/FoodVisual.tsx`. No external photos, no broken image paths, and no raw emojis.

### 2. Daily Meals (heading shows Daily Meals Under ₹___)

- Daily food budget slider from **₹40 to ₹250** (step ₹5).
- Vegetarian, vegetarian plus egg, or mixed (includes chicken) plans, and four planning lenses: adolescent girl (13 to 19), adolescent boy (13 to 19), child (6 to 12), and adult woman (20 to 49).
- Deterministic search over every valid breakfast, lunch, and dinner template that fits the budget. Plans are scored by estimated absorbed iron, protein up to 55 g, and a small variety bonus for rotating grains and legumes. The same inputs always produce the same plan.
- Three horizontal meal rows show mini food thumbnails, dishes, absorbed iron, cost, and a link to open that meal in Your Plate.
- If the budget is too low for any three-meal combination, BioThali shows the cheapest plan honestly with an "over budget by ₹X" warning and the exact gap. When the plan is below the profile's educational planning benchmark, it says that plainly. The benchmark is an illustrative lens, not an RDA or prescription.

### 3. When to Have Chai (timing planner)

- A rounded 24-hour bar from **06:00 to 22:30** with quiet green safe windows, soft blocked bands, meal markers, and an optional prescribed IFA tablet marker.
- Meal blocked window: **1 hour before to 2 hours after** a meal. IFA window: **2 hours before to 2 hours after** a tablet. Overlapping windows merge. Gaps of **20 minutes or more** are shown as safe windows for chai, coffee, or calcium.
- Minimal time pickers for breakfast, lunch, dinner, and IFA. Changing a time updates the conflict-free percentage, blocked time, free time, and safe windows instantly. The IFA checkbox is off by default. BioThali never tells anyone to start, stop, or change a prescribed supplement.

### 4. Packaged Snacks (Open Food Facts)

- Centered pill search bar with quiet example queries. Live Open Food Facts results show a product name, brand, code, thumbnail when Open Food Facts provides one (`image_small_url`), one plain processing label (Whole, Processed, Ultra-processed, or Not listed), Nutri-Score, and iron, sugar, and sodium per 100 g. Missing fields are labelled "Not listed", never guessed.
- Every result includes a practical Indian swap suggestion (for example chana, moong dal, or peanut-jaggery chikki) with iron, protein, and price, and a button to try it in Your Plate. When a live thumbnail is missing or fails to load, a local illustration is shown instead.
- **Zero silent failures:** 5-second `AbortController` timeout, safe parsing, offline detection, and an automatic fallback to 6 clearly labelled sample snacks with local illustrations and a plain-language status line. An empty search never touches the network.
- Open Food Facts data is crowd-sourced and may be incomplete. It is a food database, not a medical rating.

### 5. Share and print

- Quiet action row for the current plate or the daily plan, in English or Hindi, with disclaimers and source names. The plain text uses no markdown that breaks in WhatsApp or SMS.
- Copy to clipboard with a safe fallback, a WhatsApp share link, and Print. The message preview sits in a collapsible "Preview message" area. Printing hides the app and produces a clean black-on-white summary with the current plate, daily plan, all 7 sources with URLs, and the full medical disclaimer.

### 6. Sources and method sheet

- Slide-over with all 7 verified sources, links, bilingual key findings, 9 plain-math method notes, a data note, and the full medical disclaimer.
- Keyboard accessible: Escape closes it, focus moves into the panel, Tab stays inside, and focus returns to the button that opened it.

### 7. English and Hindi

- Full interface translations in English and Hindi, including the Before/After story, optimizer, timing labels, snack messages, share text, print summary, and disclaimers. Toggle with `EN | हिं` in the header at any time; nothing resets.

### 8. Calm, accessible design

- Single-page scroll with a translucent frosted header, generous whitespace, `#FFFFFF` and `#F5F5F7` alternating sections, Inter and Noto Sans Devanagari, and tabular numerals on numbers.
- Icons are limited to navigation, selection, and clear status. The full audit of removed "AI design" tells and the static verification record live in [docs/ui_redesign_audit.md](docs/ui_redesign_audit.md).

---

## Quick start

Requires Node.js 20 or newer.

```bash
git clone https://github.com/akihikopeace102-jpg/biothali.git
cd biothali
npm install
npm run dev        # local dev server, usually http://localhost:5173
npm test           # Vitest unit and smoke tests
npm run typecheck  # tsc --noEmit
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build locally
```

No environment variables, API keys, accounts, or backend are needed.

---

## Deploy

The production bundle uses a relative base (`base: './'`), so the same `dist/` works at a domain root or under a subpath such as `/biothali/`.

### Vercel

```bash
npm install -g vercel   # optional, if the CLI is not installed
vercel --prod
```

Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`. The current live deployment is [https://biothali.vercel.app](https://biothali.vercel.app).

### Netlify

```bash
npm install -g netlify-cli   # optional
npm run build
netlify deploy --prod --dir=dist
```

Or connect the repository in Netlify with build command `npm run build` and publish directory `dist`.

### GitHub Pages

The repository includes a workflow at `.github/workflows/deploy-pages.yml` that runs the test suite, typechecks and builds the app, and deploys it with GitHub Actions.

1. Push to `main`.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. The workflow runs on every push to `main` (or manually from the Actions tab) and publishes to `https://<user>.github.io/biothali/`.

Manual alternative:

```bash
npm run build
npx gh-pages -d dist   # if you prefer a gh-pages branch
```

---

## How the estimate works

All logic lives in pure TypeScript modules under `src/lib/` with no randomness and no network access. The UI only formats and displays their results. Full details are in [docs/architecture.md](docs/architecture.md) and inside the app's Sources and method sheet.

**Bioavailability (`src/lib/bioavailability.ts`)**

1. Sum raw iron, Vitamin C, protein, calcium, and resolved prices for each food on the plate plus the chosen drink. Unknown IDs are ignored, duplicates are counted once, and beverages can never be added twice. Egg is always counted as non-heme iron. Chicken is treated as a mixed dish: 40% heme, 60% non-heme.
2. Heme iron: 15% minimum, 23% midpoint, 30% maximum, multiplied by 0.85 when the meal has 200 mg calcium or more.
3. Non-heme iron starts at 8% and is multiplied by visible modifiers:
   - Phytate: high 0.65, moderate 0.80. Soaking or sprouting adds a 1.28x relief (capped at 1.0) when a sproutable food is on the plate.
   - Vitamin C in the same meal: 75 mg or more 2.1x, 30 mg or more 1.7x, 15 mg or more 1.45x, 8 mg or more 1.18x.
   - Heme iron in the same meal: 1.25x.
   - Chai: 0.25x. Coffee: 0.45x. These are conservative placeholders for the cited tea study's "more than 85% reduction" and coffee polyphenol effects.
   - Calcium 200 mg or more: 0.82x.
   - The non-heme rate is clamped to 1% to 20%.
4. The midpoint estimate is shown with a conservative band of -28% to +28% (floored at 0.8% and capped at 22% for non-heme iron). Efficiency tiers are Low under 5%, Moderate 5% to 10%, and High at 10% or more.
5. Rupee efficiency is cost divided by absorbed half-milligram steps. Below 0.05 mg absorbed, it displays "N/A" instead of a misleading number.
6. The "One easy change" suggestion tests skipping chai or coffee and adding each missing Vitamin C booster, then picks the best gain per rupee (with savings treated as money returned, floored at ₹1 so the ratio stays finite). Ties keep a fixed order.

**Budget optimizer (`src/lib/optimizer.ts`)**

- Defines fixed, culturally familiar breakfast, lunch, and dinner templates built from the same 22-item food database (plate foods only; drinks are not part of optimizer meals).
- Tries every breakfast, lunch, and dinner triple. Scoring: `absorbed mid mg x 10 + min(protein g, 55) x 0.25 + variety bonus` (up to 1.5 points when grain or legume mains do not repeat).
- Respects the budget with a small floating-point tolerance. If nothing fits, returns the cheapest triple with `withinBudget: false` and a warning quoting cost, gap, and budget.
- Adds a second warning when the plan is below the selected profile's educational absorbed-iron benchmark. The benchmarks are illustrative planning lenses, not dietary reference intakes.

**Timing scheduler (`src/lib/scheduler.ts`)**

- Clips rings to the 06:00 to 22:30 active day, merges overlapping or touching intervals, and reports safe gaps of at least 20 minutes. Conflict-free percentage is free minutes divided by 990 minutes.

**Open Food Facts client (`src/lib/openFoodFacts.ts`)**

- Searches the public Open Food Facts search API (`https://world.openfoodfacts.org/cgi/search.pl`) over HTTPS with a 5-second `AbortController` timeout, requesting only needed fields (`code, product_name, brands, nova_group, nutriscore_grade, nutriments, image_small_url`), and parses every field defensively.
- Accepts iron in grams or milligrams, sodium in grams, sugar in grams, NOVA groups 1 to 4, Nutri-Score A to E, and an optional `image_small_url` thumbnail only when it is an `http(s)` URL of 500 characters or fewer. Products without a usable name are dropped.
- Errors are classified as timeout, network, HTTP, invalid, no results, or empty query. The wrapper never throws to the UI; the checker shows a labelled fallback with the reason.

**Privacy and offline-first design**

- Everything except Packaged Snacks runs entirely in the browser with no network calls. There is no analytics, no account, no cookie, and no backend.
- The only live API call happens when the user presses **Check** or one of the example queries. Product thumbnails are requested from Open Food Facts only when live results are shown. If the browser reports offline, the search request is skipped and the fallback is shown immediately.
- The app is a static bundle and loads Google Fonts (Inter and Noto Sans Devanagari) with system fallbacks. All food and sample-snack art is inline SVG, so there are no local image requests. It is not an installable PWA and has no service worker in this version. A cold load needs the network to fetch the page; after that, Your Plate, Daily Meals, Chai Time, Share, Print, and Sources work without any network.

---

## Tests and verification

```bash
npx tsc --noEmit
npx vitest run
npm run build
```

The Vitest suite covers 83 tests across 7 files:

- `src/lib/bioavailability.test.ts` (24 tests): empty plate, duplicate foods, ignored unknown IDs, beverage double-count guards, price override validation and caps, egg as non-heme, chai/coffee/calcium/phytate modifiers, Vitamin C tiers, soaking relief, range ordering, tier boundaries, N/A cost efficiency, zero-iron plates with no false blockers, ₹0 chai with no negative zero or phantom savings, upgrade selection and ties, and determinism.
- `src/lib/optimizer.test.ts` (11 tests): budget limits, diet and profile handling, within-budget discipline, cheapest fallback, benchmark warnings, determinism, and price overrides.
- `src/lib/scheduler.test.ts` (13 tests): time parsing, midnight and boundary clamping, ring merging, safe window minimums, non-overlap property across many schedules, and IFA handling.
- `src/lib/openFoodFacts.test.ts` (22 tests): URL building, optional `image_small_url` parsing, unit conversions, defensive parsing, NOVA and Nutri-Score handling, swap rules, timeout, network failure, HTTP errors, invalid JSON, offline skip, empty and weird queries, and the never-throw guarantee.
- `src/lib/priceInput.test.ts` (4 tests): digit sanitising, empty drafts, the ₹100,000 price-override cap, and leading zeros.
- `src/lib/exportText.test.ts` (3 tests): English and Hindi WhatsApp/SMS share text, no repeated serving labels, localised units, and no `NaN` or `undefined`.
- `src/App.test.ts` (6 tests): server-render smoke tests for the single-page English shell, the print-only summary with all 7 source URLs, Hindi sample snack names, brands and units, one processing label per snack card, mapping of all 28 foods and sample snacks to their own illustrations, and safe inline SVG food art with no broken values.

The adversarial Red-Team audit, including every finding and fix, is logged in [docs/red_team_audit.md](docs/red_team_audit.md).

---

## Project structure

```text
biothali/
├── .github/workflows/deploy-pages.yml
├── index.html
├── public/favicon.svg
├── src/
│   ├── main.tsx
│   ├── index.css
│   ├── App.tsx
│   ├── App.test.ts
│   ├── types/nutrition.ts
│   ├── data/
│   │   ├── foods.ts
│   │   ├── presets.ts
│   │   ├── fallbackSnacks.ts
│   │   ├── sources.ts
│   │   └── i18n.ts
│   ├── lib/
│   │   ├── bioavailability.ts (+ test)
│   │   ├── optimizer.ts (+ test)
│   │   ├── scheduler.ts (+ test)
│   │   ├── openFoodFacts.ts (+ test)
│   │   ├── priceInput.ts (+ test)
│   │   └── exportText.ts (+ test)
│   └── components/
│       ├── Header.tsx
│       ├── MealLab.tsx
│       ├── FoodVisual.tsx
│       ├── IronComparisonChart.tsx
│       ├── BudgetOptimizer.tsx
│       ├── TimingScheduler.tsx
│       ├── SnackChecker.tsx
│       ├── ShareCard.tsx
│       ├── EvidenceDrawer.tsx
│       └── PrintSummary.tsx
├── docs/
│   ├── architecture.md
│   ├── devpost_submission.md
│   ├── demo_video_script.md
│   ├── faq_and_objections.md
│   ├── red_team_audit.md
│   └── ui_redesign_audit.md
└── README.md
```

---

## Tech stack

- Vite 6, React 18, TypeScript 5.9 with strict mode, no unused locals or parameters, and no fallthrough cases
- Tailwind CSS 3.4 with custom design tokens, a calm white and `#F5F5F7` palette, translucent frosted header, print stylesheet, and reduced-motion support
- lucide-react icons, limited to selection and close states
- Vitest 3 for unit and smoke tests
- No state library, no router, no backend, and no paid services

---

## Limitations and medical disclaimer

BioThali is honest about what it is and is not.

- **Directional estimates, not measurements.** Absorbed-iron values are conservative, literature-derived directional estimates for educational meal planning. They are not clinical measurements and have not been validated against blood biomarkers in this project.
- **Not a diagnosis or treatment.** BioThali does not measure hemoglobin or ferritin, does not diagnose anemia, and is not a substitute for doctor-prescribed iron and folic acid (IFA) supplements or medical care. Continue any prescribed IFA tablets and follow your doctor or health worker.
- **Anemia has many causes.** Iron deficiency is only one pathway. Anemia can also have non-nutritional causes such as malaria, inherited blood disorders (for example thalassemia or sickle cell disease), and fluorosis. Food pairing alone cannot fix these. Anemia Mukt Bharat's strategy includes supplementation, deworming, fortification, testing, treatment, and addressing non-nutritional causes. If you feel persistently tired, breathless, dizzy, or pale, or if you are pregnant, consult a doctor or health worker.
- **Small food database.** 22 foods cover common Indian thali items. Serving sizes are typical approximations. Many foods, recipes, and regional preparations are not included yet.
- **Illustrative prices.** Default prices are approximate Indian retail examples and vary by city, season, and shop. Every price is editable in Your Plate. The optimizer uses those edited prices.
- **Individual variation.** Real absorption depends on a person's iron status, health conditions, medications, gut health, overall diet, and many food-level details that a simple deterministic model cannot capture.
- **Open Food Facts data quality.** Packaged Snacks shows crowd-sourced data that may be missing, outdated, or incomplete. The 6 sample snacks are clearly labelled illustrations, not live product records. The single processing label comes from the NOVA group, and Nutri-Score describes nutrient profile; neither says whether a food is "good" or "bad".
- **Timing heuristics.** The 1-hour-before, 2-hour-after meal ring and 2-hour IFA ring are simple planning heuristics, not personalised clinical schedules.
- **No service worker.** Cold loads need a network connection to fetch the static files and Google Fonts. All planning features work offline afterwards, and system fonts keep the page usable if Google Fonts are blocked.

**Full medical disclaimer (also shown in the app):**

> BioThali provides conservative, literature-derived directional estimates for educational meal planning only. It is not a medical device, does not diagnose anemia, and does not measure hemoglobin or ferritin. It is not a substitute for doctor-prescribed iron and folic acid (IFA) supplements or medical care. Anemia can also have non-nutritional causes such as malaria, inherited blood disorders (for example thalassemia or sickle cell disease), and fluorosis; food pairing alone cannot fix these. If you feel persistently tired, breathless, dizzy or pale, or if you are pregnant, consult a doctor or health worker. Continue any prescribed IFA tablets.

---

## Open-source credits and licences

- [React](https://react.dev/) and React DOM: MIT License
- [Vite](https://vite.dev/), [Vitest](https://vitest.dev/), [Tailwind CSS](https://tailwindcss.com/), PostCSS, Autoprefixer, and `@vitejs/plugin-react`: MIT License
- [TypeScript](https://www.typescriptlang.org/): Apache License 2.0
- [lucide-react](https://lucide.dev/): ISC License
- [Open Food Facts](https://world.openfoodfacts.org/data): free, open, non-profit food database. Data is contributed by Open Food Facts volunteers and made available under the Open Database License (ODbL). BioThali only displays a small set of API fields and live product thumbnails, and does not bulk-copy the database.
- Fonts served by Google Fonts: Inter and Noto Sans Devanagari, both under the SIL Open Font License 1.1.
- Food and sample-snack illustrations in `src/components/FoodVisual.tsx` are original BioThali artwork, with no third-party image files or attribution requirements.
- Food composition values in `src/data/foods.ts` are approximate typical serving values curated for this educational prototype, not a substitute for official food composition tables.
- Built-in snack samples in `src/data/fallbackSnacks.ts` are illustrative demo data written for offline use, not live Open Food Facts records.

All product names, food names, and prices are used for educational purposes. No affiliation with Open Food Facts, Google, or any brand is implied.

---

## More documentation

- [Architecture and data flow](docs/architecture.md)
- [Devpost submission draft](docs/devpost_submission.md)
- [2:50 demo video script](docs/demo_video_script.md)
- [Judge FAQ and objections](docs/faq_and_objections.md)

---

Built for **Hack The Cure 2026**, Nutrition and Food Security track.
