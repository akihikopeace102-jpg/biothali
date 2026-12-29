# BioThali: Devpost Submission Draft

**Hack The Cure 2026** | Track: Nutrition and Food Security

---

## Project Name

BioThali

## Tagline

Eat the same food. Absorb more iron. (Hindi: वही खाना, शरीर को ज़्यादा आयरन।)

## One-line pitch

An offline-first, bilingual (English and Hindi) iron bioavailability and rupee-budget meal optimizer that helps adolescent girls and vegetarian households in India absorb more iron from everyday foods using zero-cost pairing and timing fixes.

## Links

- **Live app:** [https://biothali.vercel.app](https://biothali.vercel.app)
- **Public repository:** [https://github.com/akihikopeace102-jpg/biothali](https://github.com/akihikopeace102-jpg/biothali)
- **Demo video:** 2:50 walkthrough. Script: [docs/demo_video_script.md](demo_video_script.md)

---

## Inspiration and the problem

India has an iron problem that is not only about how much iron is on the plate.

- **59.1% of adolescent girls aged 15 to 19 are anemic**, up from 54.1% in NFHS-4. So are 31.1% of adolescent boys, 57.0% of all women aged 15 to 49, 52.2% of pregnant women, and 67.1% of children aged 6 to 59 months. ([NFHS-5 Anemia Prevalence, PIB India, Feb 4, 2022](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1795421))
- **3 in 4 Indian women have low dietary iron intake.** India's Anemia Mukt Bharat 6x6x6 strategy addresses this through prophylactic Iron and Folic Acid (IFA) supplementation, deworming, behavior change communication, digital test-and-treat, fortified foods, and non-nutritional causes. ([India's Fight Against Anemia, PIB Delhi, Apr 18, 2025](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2122623))
- **2.6 billion people globally cannot afford a minimum-cost healthy diet**, and food price inflation hits vulnerable households hardest because food is a larger share of their spending. ([FAO SOFI 2025](https://digital-media.fao.org/archive/GLOBAL-FOOD-SECURITY-REPORT-2025-2A6XC52FBNPL.html))

Most Indian thalis are plant-based. The iron in a vegetarian thali is mostly non-heme iron, and the same food can deliver very different amounts of absorbed iron depending on what it is eaten with.

- Typical non-heme iron absorption ranges from **2% to 20%**; phytates and polyphenols are the primary inhibitors in plant diets, and Vitamin C helps counteract both when eaten in the same meal. ([PMC9219084](https://pmc.ncbi.nlm.nih.gov/articles/PMC9219084/), [Hurrell and Egli review summary](https://gooddayvitamin.com/en/blog-detail/demir-hangi-besinlerde-bulunur-emilimini-neler-etkiler))
- In a cited human study, **tea reduced iron absorption from NaFeEDTA by more than 85%** in both iron-deficiency-anemic and non-anemic women. In a cited in-vivo study of 63 males, increasing ascorbic acid from 25 mg to 1,000 mg raised non-heme iron absorption from **0.8% to 7.1%**. ([PMC9219084](https://pmc.ncbi.nlm.nih.gov/articles/PMC9219084/))
- Heme iron is absorbed at **15% to 35%**. Non-heme iron depends heavily on solubility in the duodenum, and Vitamin C chelates ferric (Fe3+) iron into a soluble complex that remains absorbable there. ([NIH StatPearls: Biochemistry, Iron Absorption](https://www.ncbi.nlm.nih.gov/books/NBK448204/))

A family can raise raw iron by adding expensive ingredients and still absorb very little, or make a plate absorb several times more iron by adding a lemon, skipping chai near the meal, and soaking dal. The families who can least afford to lose iron are also the ones who face the tightest food budgets. Existing apps mostly count calories or raw nutrients. We wanted to make the invisible part, absorption per rupee, visible and actionable.

That is why we built BioThali: not another diet diary, but a short, honest, task-focused tool that answers:

1. How much iron might I actually absorb from this plate?
2. What is the cheapest next change that helps the body absorb more?
3. Which three meals can I afford today, and do they add up?
4. When should I avoid chai, coffee, or calcium, and where does a prescribed IFA tablet fit?
5. Is this packaged snack really an iron source, or is there a better whole-food swap?

---

## What it does

**1. Your Plate: a one-click "Before vs After" story and a live plate builder**

The opening screen shows two real thalis built from everyday Indian foods, analysed live:

- **Before:** toor dal, wheat roti, and chai. Total iron 4.00 mg; estimated absorbed iron **0.05 mg**; cost **₹26**.
- **After:** toor dal, wheat roti, lemon, and amla, with soaked dal and chai skipped. Total iron 4.50 mg; estimated absorbed iron **0.63 mg**; cost **₹24**.

That is about **12 times more estimated absorbed iron while costing ₹2 less** in our educational model, from zero-cost or low-cost changes. Both cards carry original food illustrations, and the line below states "12.1x more absorbed iron" and "₹2 less than Before". Load either plate with one click and edit it.

Your Plate includes 19 everyday foods across grains and millets, dals and legumes, greens, Vitamin C boosters, egg and chicken, and one smart snack, shown as a visual tile grid with a check ring on selected items. The full 22-item food list also includes three drinks (chai, coffee, milk), chosen with the drink toggle rather than as plate tiles. Users can edit any price behind the "Edit local prices" disclosure to match the local market, choose a drink (none, chai, coffee, milk or curd), and switch between regular and soaked or sprouted prep with segmented controls. The live result shows absorbed iron with a conservative range, efficiency tier, active helpers and blockers, plate cost, cost per 0.5 mg absorbed iron, one comparison bar for raw versus absorbed iron, and a single plain-language **One easy change**, with projected absorbed-iron gain and cost change, applied with one tap.

**2. Daily Meals: a deterministic daily optimizer for ₹40 to ₹250**

The user picks a daily food budget (slider), a diet (vegetarian, vegetarian plus egg, or mixed), and a planning lens (adolescent girl 13 to 19, adolescent boy 13 to 19, child 6 to 12, adult woman 20 to 49). The heading updates live, for example "Daily Meals Under ₹90". BioThali searches every valid breakfast, lunch, and dinner combination from its curated template list and returns the combination with the highest score for estimated absorbed iron, protein up to a modest cap, and grain and legume variety.

The plan shows cost, treated as within or over budget with the exact gap, estimated absorbed iron, raw iron, protein, three horizontal meal rows with mini food thumbnails, dishes, absorbed iron, cost and prep note, plus the educational benchmark for the chosen profile. If the cheapest possible three-meal plan is still over budget, it shows that honestly with the gap and a plain-language warning instead of pretending the budget works. Any meal opens in Your Plate with one click. Price edits from Your Plate flow straight into the optimizer.

**3. When to Have Chai: 06:00 to 22:30 active-day timeline**

Tea and coffee polyphenols block plant iron, and calcium competes with it. BioThali draws a rounded 24-hour bar with quiet green safe windows, soft blocked bands, and markers around each meal (1 hour before to 2 hours after), plus an optional marker for a prescribed IFA tablet (2 hours before to 2 hours after). The safer gaps of 20 minutes or more in between are listed below the bar. Overlapping or touching rings merge automatically. Users can change breakfast, lunch, dinner, and IFA times with minimal time pickers and immediately see the conflict-free share of the active day, total blocked and free time, and the safe windows for chai, coffee, or calcium. The IFA toggle is off by default, and the copy is explicit that it is a planning aid, not a prescription.

**4. Packaged Snacks: live Open Food Facts search with honest fallback**

Users can search packaged snacks with a centered pill search bar and see live Open Food Facts results: product name, brand, code, product thumbnail when Open Food Facts provides one (`image_small_url`), one plain processing label (Whole, Processed, Ultra-processed, or Not listed), Nutri-Score, and iron, sugar, and sodium per 100 g. Missing fields are labelled "Not listed", never guessed. If the live thumbnail is missing or fails to load, a local illustration appears instead. Each product gets a practical whole-food swap suggestion, for example roasted chana, moong dal, or peanut-jaggery chikki, with iron, protein, and price, and a button to try that swap in Your Plate.

The client uses a 5-second `AbortController` timeout, handles offline state, classifies timeouts, network errors, HTTP errors, unreadable responses, no matches, and empty queries, and never throws to the UI. Any failure shows 6 curated sample snacks with their own illustrations and labels, plus a status line explaining why live data is not shown. An empty search never touches the network. Open Food Facts is free, open, non-profit, and has no API key requirement. ([Open Food Facts Open Database and API](https://world.openfoodfacts.org/data))

**5. Share, print, and Sources sheet: built for real households and real judges**

- **Share and print:** a plain-text summary of the current plate or the daily plan in English or Hindi, ready for WhatsApp or SMS with no broken markdown, copy to clipboard with a safe fallback, a WhatsApp share link, a collapsible message preview, and a print layout that hides the app and prints a clean black-on-white summary with all 7 sources and the full medical disclaimer.
- **Sources and method sheet:** all 7 verified sources with links and bilingual key findings, 9 plain-language method notes, a data note, and the full medical disclaimer. Keyboard accessible with Escape to close, focus trapping, and focus return.
- **English and Hindi:** every section, label, warning, share message, and disclaimer is translated, with an `EN | हिं` header toggle. One tap switches languages without resetting any state.
- **No login, no keys, no backend, no tracking:** a judge can understand and use every feature in seconds, and no data leaves the browser except the snack search term the user explicitly submits.

---

## How we built it

**Stack:** Vite 6, React 18, TypeScript 5.9 in strict mode (with no unused locals, no unused parameters, and no fallthrough cases), Tailwind CSS 3.4 with custom calm design tokens, lucide-react icons limited to selection and close states, and Vitest 3 for unit and smoke tests. There is no backend, no database, no router, no state library, and no paid service.

**Architecture in one paragraph:** pure TypeScript engines under `src/lib` take typed inputs and return typed results. Data lives in typed modules under `src/data` (22 foods, 4 profiles, 2 Before/After presets, 6 fallback snacks, 7 sources, and a typed English/Hindi dictionary). `App.tsx` owns the shared plate, budget, profile, language, and Sources sheet state on a single scrolling page; components render controls and results. The UI never computes nutrition itself.

**Deterministic absorption model (plain math, no black box):**

- Raw iron, Vitamin C, protein, calcium, and price are summed from the plate plus the chosen drink. Duplicate IDs are counted once, unknown IDs are ignored, and beverages cannot be double-counted. Egg is always non-heme. Chicken is treated as a mixed dish: 40% heme, 60% non-heme.
- Heme iron uses 15% minimum, 23% midpoint, and 30% maximum, times 0.85 when the meal has 200 mg calcium or more.
- Non-heme iron starts at 8% and is multiplied by: phytate (0.65 high, 0.80 moderate; soaking or sprouting adds a 1.28x relief capped at 1.0 when a sproutable food is on the plate), Vitamin C in the same meal (2.1x at 75 mg or more, 1.7x at 30 mg or more, 1.45x at 15 mg or more, 1.18x at 8 mg or more), heme in the meal (1.25x), chai (0.25x) or coffee (0.45x), and calcium 200 mg or more (0.82x). The rate is clamped to 1% to 20%.
- The result is shown as a midpoint with a conservative band of -28% to +28%. Every screen labels it as a conservative, literature-derived directional estimate for educational meal planning, not a clinical measurement.
- Rupee efficiency is cost divided by absorbed half-milligram steps, shown as N/A when absorbed iron is under 0.05 mg.
- The "One easy change" suggestion tests skipping chai or coffee and adding missing Vitamin C boosters, then picks the best projected gain per rupee. Ties keep a fixed order, so the same plate always gives the same suggestion.

**Why the model is simple on purpose:** the rules are visible in the app's Sources and method sheet, in the README, and in `docs/architecture.md`. A student, teacher, or judge can trace every number. Each constant is anchored to the cited literature (heme 15% to 35%, non-heme 2% to 20%, tea's more than 85% reduction, Vitamin C's 0.8% to 7.1% shift), and each is deliberately conservative.

**Deterministic optimizer:** 5 breakfast, 6 lunch, and 5 dinner templates made from the same 22-item food database (plate foods only; drinks are not part of optimizer meals) are exhaustively combined. Score = absorbed midpoint x 10 + min(protein, 55) x 0.25 + up to 1.5 variety points for rotating grain and legume mains. Fixed loop order and strict comparisons make ties deterministic. With no feasible combination, the cheapest triple is returned with `withinBudget: false` and an explicit gap warning. No infinite loops, no randomness, no network.

**Timing engine:** rings are clipped to 06:00 to 22:30, merged when overlapping or touching, and gaps of at least 20 minutes are reported as safer windows. Conflict-free percentage is free minutes over 990. All math is pure and unit tested, including a property-style test across many schedules.

**Open Food Facts client:** calls the public Open Food Facts search endpoint with a 5-second timeout, requests only needed fields including optional `image_small_url`, treats every field as untrusted, converts iron and sodium from grams to mg only within conservative range checks, accepts NOVA 1 to 4, Nutri-Score A to E, and only http(s) thumbnail URLs of 500 characters or less, rejects blank product names, and returns a typed result that always resolves. Errors are classified and surfaced in a status line. The UI renders API values as text only, never as HTML.

**Accessibility and design:** white canvas alternating with soft `#F5F5F7`, ink `#1D1D1F` and `#6E6E73`, leaf green `#1B6B4F`, amber and terracotta accents, Inter and Noto Sans Devanagari headings, generous whitespace, translucent frosted sticky header, and tabular numerals on every mg, %, and ₹ figure. Original inline flat illustrations give all 22 foods and 6 sample snacks one visual language. Toggles use `aria-pressed`, icon buttons have labels, the live result uses `aria-live`, focus is trapped in the Sources sheet, and the print stylesheet produces a clean summary.

---

## Rubric alignment

| Hack The Cure criterion | Weight | How BioThali delivers | Where to verify |
| --- | --- | --- | --- |
| **Health Impact** | 30% | Targets a specific, quantified crisis: 59.1% anemia in adolescent girls 15 to 19 in India. Delivers zero-cost and low-cost behaviour changes inside existing budgets: Vitamin C pairing, soaking and sprouting, skipping chai with meals, and timing chai, coffee, and calcium away from meals. Makes the cost of a healthier pattern explicit with a rupee-first optimizer, and shows that the default After plate gives about 12x more estimated absorbed iron while costing ₹2 less in the model. | Live Your Plate Before vs After; Daily Meals at ₹60, ₹90, and ₹150; `docs/demo_video_script.md` |
| **Evidence & Feasibility** | 25% | All claims and statistics come from 7 verified sources, with no invented PMIDs, DOIs, percentages, or URLs. The app states that anemia has non-nutritional causes and that prescribed IFA must continue. Feasibility for real Indian households: works offline after load, English and Hindi, no login, no API key, no backend, editable local prices, a 5-second timeout with an honest fallback snack list, and print and WhatsApp exports for low-bandwidth sharing. | Sources sheet; README; `docs/faq_and_objections.md`; `src/data/sources.ts` |
| **Originality** | 20% | Rejects the generic calorie counter and AI recipe chatbot pattern. Focuses on effective absorbed iron per rupee, a visible blocker and booster model (chai, coffee, calcium, phytate versus Vitamin C, soaking, heme), the single cheapest next fix, and beverage timing around meals and prescribed IFA. Adds packaged-snack auditing with one processing label, Nutri-Score, and a whole-food swap. | Your Plate result and One easy change; Chai Time timeline; Packaged Snacks |
| **Execution** | 15% | Strict TypeScript, pure tested engines, 83 passing tests across 7 files (including server-render smoke tests), clean production build, zero horizontal overflow at 375px by design (static layout review of wrapping, `min-w-0`, and `break-anywhere` rules), keyboard and screen-reader support, real Hindi translations typed against the English dictionary so no key can go missing, print stylesheet, and a clean milestone-by-milestone Git history. | `npx tsc --noEmit`; `npx vitest run`; `npm run build`; `git log`; static layout review; mobile view |
| **Communication** | 10% | A three-second "Before vs After" hero demonstrates the core idea without instructions. A dedicated Sources and method sheet explains the math. Complete written Devpost story, a 2:50 timestamped demo script, a judge FAQ addressing hard objections directly, and plain-language labels with no jargon. | This document; `docs/demo_video_script.md`; `docs/faq_and_objections.md`; live app |

---

## Challenges we ran into

- **Making "absorbed iron" both understandable and honest.** A single impressive-looking number can mislead. We added a conservative range, kept the multiplier chain tiny and visible, clamped the rate, showed "N/A" instead of meaningless cost efficiency on near-zero plates, and repeated the "directional estimate, not a diagnosis" framing at every result. The 12x Before vs After story is compelling, and it comes with a plain explanation of the three changes behind it.
- **The pull between a dramatic aha and clinical conservatism.** The cited tea study shows a reduction of more than 85% for NaFeEDTA iron; we deliberately used a smaller 75% reduction (0.25x) for chai. We capped the cost of removing chai at a ₹1 denominator in the gain-per-rupee ratio so that "free savings" do not produce meaningless ratios.
- **A public API that can fail at any moment.** The Open Food Facts search endpoint can be slow or return server errors, and there is no key or SLA. We built a 5-second abort, offline detection, defensive parsing, error classification, a never-throw contract, and a curated fallback that is clearly labelled as demo data. Every failure path has a test.
- **Hindi that sounds like a person, not a translation engine.** The whole app, share messages, warnings, and method notes were written in everyday Hindi (for example "वही खाना, शरीर को ज़्यादा आयरन"), while keeping technical terms clear. Typing the Hindi dictionary as `Record<TranslationKey, string>` means a missing key fails `tsc`.
- **Price realism across India.** There is no single correct price for a katori of dal. Instead of pretending otherwise, every price is editable, defaults are labelled illustrative, and edits flow into the optimizer and are counted in the plan notice. Invalid inputs such as empty strings, negative numbers, or huge values are sanitised in both the UI and the engine.
- **Time windows that overlap weirdly.** Meals can be close together, late, or around midnight, and an IFA tablet can sit right on top of lunch. The scheduler clips rings to the active day, merges touching and overlapping windows, and never returns zero-length or negative safe windows. Tests cover boundary and overlap properties.
- **Keeping the interface usable on a 375px phone.** Every grid stacks, long Hindi labels wrap instead of pushing the page sideways, the timeline and chart scale to width, and numeric controls use compact layouts. The app uses `overflow-wrap: anywhere` where needed and avoids fixed-width containers.
- **Honest page weight and offline scope.** BioThali is a static bundle with no service worker, so a cold load needs the network. We state this plainly rather than overclaiming "fully offline".

---

## Accomplishments we are proud of

- A **three-second aha moment**: the Before vs After hero shows raw iron barely changing while estimated absorbed iron moves from 0.05 mg to 0.63 mg and cost drops from ₹26 to ₹24.
- **All 7 verified sources used verbatim**, with no invented citations and exact URLs, visible in the app, README, and printed summary.
- **Absorption per rupee** as a first-class metric, including a transparent "N/A" rule and a single cheapest next fix that can be applied in one tap.
- **A deterministic optimizer** that searches real three-meal combinations, respects the budget, rotates grains and legumes, and admits when the budget is too low instead of hiding it.
- **A timing engine** that merges overlapping meal and IFA rings and shows safer windows, while explicitly deferring to doctors and health workers on IFA.
- **A robust Open Food Facts integration** with a 5-second timeout, strict parsing, offline skip, and labelled demo fallback, all covered by tests.
- **Genuine bilingual support**, not a partial translation layer.
- **A printable one-page plan** with all sources and the full medical disclaimer, plus a WhatsApp-friendly plain-text export.
- **83 passing tests** across bioavailability, optimizer, scheduler, Open Food Facts, price sanitising, share text, and React server-render smoke checks.

---

## What we learned

- **Behaviour change is about the meal, not the nutrient table.** Showing "add lemon, skip chai here" lands faster than any chart. The chart is there to earn trust; the next move is what people act on.
- **Honesty increases persuasion.** The conservative band, the "over budget" warning, the IFA disclaimer, and the "N/A" values make the numbers that do appear more credible, not less.
- **Constraints improve products.** A zero-backend, no-key, zero-login build forced a small, deterministic engine and a fallback for every dependency. It is easy to audit, easy to host, and instant for a judge to open.
- **Edge cases are where trust is won.** Empty plates, ₹0 prices, overlapping windows, missing Open Food Facts fields, and offline timeouts are exactly the moments a tired judge tests. Treating each one as a designed state, not an error, made the app feel much more finished.
- **Making every figure tabular and every translation typed catches problems early.** Strict TypeScript and typed Hindi keys turned whole classes of bugs into compile errors.

---

## What's next

BioThali is a focused prototype. The next steps are practical and safe:

- **More foods and regional thali templates**, including millets, seasonal greens, and region-specific breakfasts, while keeping serving values editable and clearly approximate.
- **A "family thali" mode** that scales a meal for 2 to 6 people in one tap.
- **A school nutrition club kit**: printable worksheets and a facilitator guide around the existing Before/After demo, so teachers can run a 20-minute activity without creating accounts.
- **Partner-reviewed validation**: work with nutritionists and public health researchers to compare the directional model with measured data, and only then consider stronger language. Any clinical validation needs ethics approval and expert oversight.
- **A Hindi voice and low-literacy mode** with read-aloud labels, tested with actual users.
- **An installable offline shell** (service worker with a deliberate cache policy) for intermittent connectivity.
- **Regional price packs** contributed by local users, with a visible "last updated" date.
- **No AI chatbot.** We deliberately did not add a generative recipe chat. The value is a deterministic, auditable estimate and a clear next action.

---

## Team and credits

Built solo for Hack The Cure 2026 by **akihikopeace102-jpg**.

BioThali stands on open-source software and open data: React, Vite, TypeScript, Tailwind CSS, lucide-react, and Vitest. Snack data comes from Open Food Facts, a free, open, non-profit database contributed by its community and made available under the Open Database License. Fonts are Inter and Noto Sans Devanagari under the SIL Open Font License. Food illustrations are original BioThali artwork. Full credits and licences are in the repository README.

---

## Medical disclaimer

BioThali provides conservative, literature-derived directional estimates for educational meal planning only. It is not a medical device, does not diagnose anemia, and does not measure hemoglobin or ferritin. It is not a substitute for doctor-prescribed iron and folic acid (IFA) supplements or medical care. Anemia can also have non-nutritional causes such as malaria, inherited blood disorders (for example thalassemia or sickle cell disease), and fluorosis; food pairing alone cannot fix these. If you feel persistently tired, breathless, dizzy or pale, or if you are pregnant, consult a doctor or health worker. Continue any prescribed IFA tablets.
