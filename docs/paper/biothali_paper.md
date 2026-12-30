# From Raw Iron to Absorbed Iron: A Deterministic Bilingual Decision-Support Model for Affordable Indian Thalis

**Atharva Ramsinghani**  
Choithram School, Indore, Madhya Pradesh, India  
GitHub: [akihikopeace102-jpg/biothali](https://github.com/akihikopeace102-jpg/biothali)  
Live application: [biothali.vercel.app](https://biothali.vercel.app)

December 2026  
Hack The Cure 2026, Nutrition and Food Security Track

## Abstract

Indian households face a high burden of anemia while most dietary iron in vegetarian thalis is non-heme and poorly absorbed. Raw iron tracking can mislead meal choices because chai, phytates, calcium, vitamin C, and preparation methods change absorption. This paper presents BioThali, a deterministic, bilingual, client-only educational decision-support web application that estimates absorbed iron from a 22-item illustrative Indian food table, maps the estimate to a conservative range, and translates it into a rupee-aware daily meal plan, a chai and iron-folic acid timing schedule, and a packaged-snack check using Open Food Facts. The bioavailability model applies explicit heme and non-heme rates, vitamin C tiers, phytate and calcium modifiers, tea and coffee penalties, and soaking or sprouting relief. An exhaustive search over 5 breakfast, 6 lunch, and 5 dinner templates selects plans by absorbed iron, capped protein, and variety under a user budget. In the repository's deterministic outputs, the built-in dal, roti, and chai plate yields 0.052 mg estimated absorbed iron from 4.00 mg raw iron, whereas removing chai, soaking the dal, and adding lemon and amla yields 0.629 mg from 4.50 mg at ₹2 lower cost. Software verification reports 83 passing tests across 7 files, clean TypeScript checking, and a successful production build. BioThali is explicitly an educational estimate, not a diagnosis or clinical measurement.

**Keywords:** iron bioavailability; non-heme iron; meal planning; deterministic optimization; bilingual mobile health; India

## 1 Introduction

Anemia remains a major public-health challenge in India. The fifth National Family Health Survey (NFHS-5), as reported by the Press Information Bureau, found that 59.1% of adolescent girls aged 15 to 19 years were anemic, up from 54.1% in NFHS-4; the corresponding figures were 31.1% for adolescent boys, 57.0% for all women aged 15 to 49 years, 52.2% for pregnant women, and 67.1% for children aged 6 to 59 months [1]. A 2025 Press Information Bureau release further notes that 3 in 4 Indian women have low dietary iron intake and describes the Anemia Mukt Bharat (AMB) 6x6x6 strategy, which combines prophylactic iron and folic acid (IFA) supplementation, deworming, behaviour change communication, digital test-and-treat, fortified foods, and action on non-nutritional causes; it also reports that 15.4 crore children and adolescents received IFA supplements in the second quarter of fiscal year 2024-25 [2]. Globally, the Food and Agriculture Organization's State of Food Security and Nutrition in the World 2025 report estimates that 2.6 billion people cannot afford a minimum-cost healthy diet and that 673 million people faced hunger in 2024 [3]. These figures describe a burden shaped by both nutrient adequacy and household food budgets.

In Indian households, much of the iron on a vegetarian thali is non-heme iron from grains, legumes, greens, and vegetables. Heme iron from animal tissue is absorbed at roughly 15% to 35%, whereas non-heme iron is less well absorbed and depends on solubility in the duodenum [4]. A review of iron absorption factors places typical non-heme absorption between 2% and 20%, with lower overall bioavailability in vegetarian diets than in mixed diets [6], and identifies phytates and polyphenols as the primary inhibitors in plant diets [5]. The practical consequence is that raw iron on a plate is an incomplete decision signal. A meal containing dal, wheat roti, and a cup of chai may list several milligrams of iron yet deliver very little estimated absorbed iron. The same foods, prepared after soaking and paired with lemon, amla, or guava, can deliver a substantially larger fraction. A tracker that reports only raw iron can therefore reward the wrong plate and miss the cheapest useful change.

This paper describes BioThali, an educational web application that treats absorbed iron, rather than raw iron alone, as the primary planning quantity. It is not a diagnostic device and does not measure hemoglobin or ferritin. Its contribution is a transparent decision-support model that makes the assumptions visible and lets a household compare meals, budgets, and timing under those assumptions. The work has four contributions:

1. A deterministic bioavailability model for a 22-item illustrative Indian food table, with explicit heme and non-heme rates, vitamin C tiers, phytate and calcium modifiers, beverage penalties, soaking or sprouting relief, a conservative range, and a rupee efficiency metric.
2. An exhaustive daily budget optimizer over 5 breakfast, 6 lunch, and 5 dinner templates, scored by estimated absorbed iron, capped protein, and variety, with explicit over-budget and benchmark warnings.
3. A timing scheduler that merges meal and IFA blocked intervals and exposes safe gaps, together with an Open Food Facts packaged-snack lookup that classifies failures and always falls back to labelled local samples.
4. Reproducible software verification: 83 passing automated tests across 7 files, clean TypeScript checking, a successful production build, a six-persona internal red-team audit, and programmatically generated figures backed by exported engine output.

The remainder of the paper follows the IMRaD structure. Section 2 reviews the evidence and policy context used by the model. Section 3 presents the architecture, data, and equations. Section 4 reports worked meal cases, budget and sensitivity outputs, and software verification. Section 5 discusses limitations, ethics, and medical safety. Section 6 concludes and identifies future work. All quantitative results in this paper are reproduced from the engine code at commit `d63c6e1` using the scripts listed in Appendix A.

## 2 Background and Related Evidence

### 2.1 Iron species, enhancers, and inhibitors

The model is anchored to the seven sources catalogued in `src/data/sources.ts`. The National Institutes of Health StatPearls chapter reports heme iron absorption of 15% to 35% and explains that non-heme iron is less well absorbed because it depends heavily on duodenal solubility [4]. The same source describes ascorbic acid (vitamin C) as chelating ferric iron (Fe$^{3+}$) into a soluble complex that remains absorbable in the alkaline duodenum [4]. This mechanism motivates the treatment of vitamin C as a same-meal enhancer in BioThali rather than as a separate daily total.

The review by PMC9219084 identifies phytates and polyphenols as the primary inhibitors of non-heme iron absorption in plant diets and states that ascorbic acid helps counteract both when consumed in the same meal [5]. Two findings from that review are especially relevant to Indian meal patterns. First, in a cited human study, tea consumption reduced iron absorption from NaFeEDTA by more than 85% in both iron-deficient anemic and non-anemic women. Second, in a cited in-vivo study of 63 males, increasing ascorbic acid from 25 mg to 1,000 mg increased non-heme iron absorption from 0.8% to 7.1% [5]. The Hurrell and Egli review summary reports a typical non-heme absorption range of 2% to 20%, overall bioavailability of 14% to 18% for mixed diets versus 5% to 12% for vegetarian diets when iron stores are depleted, and an NIH Office of Dietary Supplements suggestion that vegetarian iron intake be roughly 1.8 times standard mixed-diet recommendations [6]. BioThali does not turn these population-level ranges into individual prescriptions. It uses them to choose conservative, visible multipliers and to keep the direction of every modifier explicit.

The model deliberately departs from the cited upper reduction in two places to remain conservative. The tea study found more than 85% reduction in absorption from NaFeEDTA, while the application applies a 0.25 multiplier, equivalent to a 75% reduction, to the modeled non-heme rate when chai is selected. Coffee receives a 0.45 multiplier as a separate conservative placeholder for polyphenol effects. Calcium at or above 200 mg in a meal applies a 0.82 multiplier to the non-heme rate and a 0.85 multiplier to the heme rate. These coefficients are directional heuristics, not a validated physiological model. They are described in the application's Sources and method sheet so that users and reviewers can inspect them.

### 2.2 Policy context and the food-data gap

The AMB 6x6x6 strategy is a coordinated public-health programme, not a substitute for household meal planning [2]. BioThali is designed to complement that strategy at the meal level: it shows how familiar foods and pairings alter estimated absorption, while consistently directing users to continue prescribed IFA and to consult a health worker when symptoms or pregnancy warrant it. Because anemia also has non-nutritional causes such as malaria, inherited blood disorders including thalassemia and sickle cell disease, and fluorosis [2], a food-only tool must never imply that diet can diagnose or cure every case.

Household decisions also have a price dimension. The FAO report notes that food price inflation hurts vulnerable households most because food occupies a larger share of their spending [3]. A meal recommendation that ignores cost is therefore impractical for many families. BioThali combines its absorption estimate with editable rupee prices, a daily budget optimizer, and a cost-per-half-milligram metric. The only external food-data source used for packaged products is Open Food Facts, a free, open, non-profit database with nearly five million products and no API key requirement [7]. Its crowd-sourced records can be incomplete or outdated, so the application treats missing fields as missing and labels its offline samples as illustrative rather than live records.

## 3 System Architecture and Methodology

### 3.1 Application architecture and data flow

BioThali is a static, client-only React application built with Vite and TypeScript. It has no server, database, account system, cookie, analytics, or API key [8]. Nutrition logic lives in pure TypeScript modules under `src/lib/`, separate from React components. The application shell holds shared state for language, the current plate, daily budget, diet type, profile lens, and the sources sheet. All values except the optional packaged-snack search and web-font loading are computed locally. Once the page has loaded, the plate analyzer, daily optimizer, timing scheduler, share text, print summary, and source sheet continue to work without a network connection. A cold load still requires the static files, and the current version has no service worker or installable PWA shell.

The main engine functions are `analyzeMeal` in `bioavailability.ts`, `optimizeDailyPlan` in `optimizer.ts`, and `buildSchedule` in `scheduler.ts`. They use fixed constants, deterministic loops, and no randomness. `analyzeMeal` takes a list of food identifiers, a beverage identifier, a preparation method (`regular` or `soaked_sprouted`), and optional price overrides. The implementation resolves items defensively: non-string and unknown identifiers are ignored, duplicate identifiers count once, plate entries in the beverage category are skipped, and a selected beverage is appended once if it is not already present. These rules prevent double counting and keep malformed input from reaching the equations.

Prices default to the illustrative values in Table 1 and can be overridden per food. A finite non-negative override is used and capped at ₹100000; invalid, negative, or non-finite values fall back to the default. The price input helper strips non-digits, limits entry to six digits, and permits zero. The same override map is passed to the daily optimizer, so local price edits propagate from the plate to the meal plan.

### 3.2 The 22-item illustrative food table

The food table contains 22 items: 19 plate foods and three beverages (chai, coffee, and milk or curd). The plate foods cover five grains, five legumes, two green vegetables, four vitamin C enhancers, egg, chicken, and one peanut-jaggery snack. Every item carries bilingual names, a serving description, iron amount and type, vitamin C, protein, calcium, phytate level, default price, and a flag for whether it can be soaked or sprouted. Table 1 reproduces the complete table. Values are approximate typical serving values curated for educational meal planning, not laboratory measurements or official food-composition entries. The user can edit prices to match local markets. Egg iron is counted entirely as non-heme. Chicken is the only mixed animal dish, and its iron is split 40% heme and 60% non-heme as a conservative simplification. Foods marked "None" for iron type have any label iron counted as non-heme, so a small amount such as lemon's 0.1 mg is never silently dropped.

**Table 1.** BioThali illustrative food table (22 items). Values are approximate serving estimates for education, not clinical or laboratory measurements. Type: NH = non-heme; MH = 40% heme and 60% non-heme; None = zero heme, with label iron counted as non-heme. Phytate: H = high, M = moderate, L = low, N = none. Price is the editable default in Indian rupees.

| Food | Serving | Fe (mg) | Type | Vit C (mg) | Protein (g) | Ca (mg) | Phytate | Price (₹) |
|---|---|---:|---|---:|---:|---:|---|---:|
| Whole Wheat Roti (2 medium) | 2 medium rotis | 2.2 | NH | 0 | 5.2 | 20 | H | 6 |
| Steamed White Rice (1 katori) | 1 katori (about 150 g cooked) | 0.4 | NH | 0 | 2.7 | 10 | L | 5 |
| Flattened Rice / Poha (1 bowl) | 1 bowl (about 150 g cooked) | 2.4 | NH | 0 | 3 | 15 | M | 10 |
| Ragi (Finger Millet) Roti (2) | 2 medium rotis | 2.8 | NH | 0 | 5 | 180 | H | 10 |
| Bajra (Pearl Millet) Roti (2) | 2 medium rotis | 3.5 | NH | 0 | 6.5 | 25 | H | 10 |
| Toor/Arhar Dal (1 katori cooked) | 1 katori cooked | 1.8 | NH | 1 | 6.5 | 30 | H | 12 |
| Moong Dal (1 katori cooked) | 1 katori cooked | 2.2 | NH | 2 | 7.5 | 28 | M | 12 |
| Kala Chana / Black Chickpeas (1 katori) | 1 katori cooked | 3.4 | NH | 2 | 8.5 | 45 | H | 12 |
| Rajma / Kidney Beans (1 katori) | 1 katori cooked | 2.6 | NH | 1 | 7.8 | 40 | H | 15 |
| Soy Chunks / Soya Wadi (40 g dry eq.) | 40 g dry (about 1 katori cooked) | 3.6 | NH | 0 | 20 | 120 | H | 12 |
| Spinach / Palak (1 katori cooked) | 1 katori cooked | 2.7 | NH | 10 | 2.8 | 90 | M | 12 |
| Fenugreek Leaves / Methi (1 katori) | 1 katori cooked | 2.2 | NH | 12 | 3 | 100 | L | 10 |
| Fresh Lemon Squeeze (1/2 lemon) | Half a lemon | 0.1 | None | 16 | 0.1 | 6 | N | 2 |
| Amla / Indian Gooseberry (1 medium) | 1 medium amla | 0.4 | None | 90 | 0.3 | 12 | N | 4 |
| Guava / Amrood (1 medium) | 1 medium guava | 0.3 | None | 120 | 1.5 | 18 | N | 10 |
| Tomato + Raw Onion Salad (1 small bowl) | 1 small bowl (about 100 g) | 0.3 | None | 22 | 0.9 | 12 | N | 6 |
| Boiled Eggs (2) | 2 medium eggs | 1.8 | NH | 0 | 12.6 | 50 | N | 14 |
| Homestyle Chicken (80 g cooked) | 80 g cooked pieces | 1.3 | MH | 0 | 22 | 15 | N | 45 |
| Roasted Peanut + Jaggery Chikki (25 g) | 25 g piece | 1.2 | NH | 0 | 4 | 20 | L | 5 |
| Masala Chai / Milk Tea (1 cup) | 1 cup (about 150 ml) | 0 | None | 0 | 1.5 | 60 | N | 8 |
| Filter/Instant Coffee (1 cup) | 1 cup (about 150 ml) | 0 | None | 0 | 0.5 | 40 | N | 10 |
| Warm Milk / Curd (1 glass/katori) | 1 glass (about 200 ml) | 0 | None | 0 | 6 | 220 | N | 15 |

### 3.3 Bioavailability model and equations

Let $I$ be the resolved set of foods and the selected beverage for one meal. For each item $i \in I$, let $a_i$, $c_i$, and $k_i$ denote its iron, vitamin C, and calcium amounts, and let $q_i$ be its resolved price. Define total raw iron, vitamin C, calcium, and cost as

$$A_{\mathrm{raw}} = \sum_{i \in I} a_i, \qquad C = \sum_{i \in I} c_i, \qquad K = \sum_{i \in I} k_i, \qquad Q = \sum_{i \in I} q_i. \qquad (1)$$

The total heme iron $H$ is 40% of the iron from mixed-heme dishes; in the current table this is chicken. All remaining iron is non-heme:

$$H = 0.4 \sum_{i \in I_{\mathrm{mixed}}} a_i, \qquad N = A_{\mathrm{raw}} - H. \qquad (2)$$

**Heme iron.** Let $K_{\geq 200} = 1$ when $K \geq 200$ mg and 0 otherwise, and define the calcium adjustment for heme iron as $f_{\mathrm{Ca}} = 0.85$ if $K_{\geq 200} = 1$, otherwise $f_{\mathrm{Ca}} = 1$. The heme contribution to the reported range is

$$A_{\min}^{\mathrm{heme}} = 0.15\,H f_{\mathrm{Ca}}, \qquad A_{\mathrm{mid}}^{\mathrm{heme}} = 0.23\,H f_{\mathrm{Ca}}, \qquad A_{\max}^{\mathrm{heme}} = 0.30\,H f_{\mathrm{Ca}}. \qquad (3)$$

The three coefficients correspond to the 15% to 35% heme range [4], with a 23% midpoint and a conservative 30% upper value rather than 35%.

**Non-heme rate.** The non-heme midpoint rate starts at 0.08 and is multiplied in a fixed order by phytate, vitamin C, heme-in-meal, beverage, and calcium factors. Let $\phi_0$ be the phytate factor from the worst phytate level across the meal: 0.65 for high, 0.80 for moderate, and 1.0 for low or none. If the preparation is `soaked_sprouted`, at least one item in the meal can be soaked or sprouted, and $\phi_0 < 1$, the phytate factor becomes

$$\phi = \min(1,\, 1.28\,\phi_0); \qquad (4)$$

otherwise $\phi = \phi_0$. The vitamin C factor is the step function

$$\psi(C) = \begin{cases} 2.10, & C \geq 75, \\ 1.70, & 30 \leq C < 75, \\ 1.45, & 15 \leq C < 30, \\ 1.18, & 8 \leq C < 15, \\ 1.00, & C < 8. \end{cases} \qquad (5)$$

A same-meal heme boost is $\eta = 1.25$ if $H > 0$ and $\eta = 1$ otherwise. The beverage factor is $\beta = 0.25$ for chai, $\beta = 0.45$ for coffee, and $\beta = 1$ otherwise; milk is handled through its calcium contribution. The calcium factor for non-heme iron is $\chi = 0.82$ if $K \geq 200$ mg and $\chi = 1$ otherwise. The non-heme midpoint rate is

$$r = \operatorname{clip}\!\left(0.08\,\phi\,\psi(C)\,\eta\,\beta\,\chi,\; 0.01,\; 0.20\right). \qquad (6)$$

The non-heme contribution to the range uses a 0.72 low factor, a 1.28 high factor, a floor of 0.008, and a ceiling of 0.22:

$$A_{\min}^{\mathrm{non}} = N \max(0.008,\, 0.72r), \qquad A_{\mathrm{mid}}^{\mathrm{non}} = N r, \qquad A_{\max}^{\mathrm{non}} = N \min(0.22,\, 1.28r). \qquad (7)$$

**Total estimate, tier, and rupee efficiency.** The reported range and midpoint add the heme and non-heme components:

$$A_{\min} = A_{\min}^{\mathrm{heme}} + A_{\min}^{\mathrm{non}}, \quad A_{\mathrm{mid}} = A_{\mathrm{mid}}^{\mathrm{heme}} + A_{\mathrm{mid}}^{\mathrm{non}}, \quad A_{\max} = A_{\max}^{\mathrm{heme}} + A_{\max}^{\mathrm{non}}. \qquad (8)$$

The effective absorption percentage and efficiency tier are

$$\epsilon = \frac{100\,A_{\mathrm{mid}}}{A_{\mathrm{raw}}} \quad (A_{\mathrm{raw}} > 0), \qquad \text{tier} = \begin{cases} \text{Low}, & \epsilon < 5, \\ \text{Moderate}, & 5 \leq \epsilon < 10, \\ \text{High}, & \epsilon \geq 10. \end{cases} \qquad (9)$$

Cost per half-milligram absorbed is reported only when $A_{\mathrm{mid}} \geq 0.05$ mg:

$$E = \frac{Q}{A_{\mathrm{mid}}/0.5} = \frac{0.5\,Q}{A_{\mathrm{mid}}}, \qquad (10)$$

and is otherwise displayed as not applicable. This guard prevents a misleadingly tiny denominator from producing an unstable or enormous efficiency figure. Active blockers are displayed in fixed order (tea, coffee, calcium, phytate) and active boosters in fixed order (vitamin C, sprouting, heme); both lists are empty when $A_{\mathrm{raw}} = 0$, because there is no iron to block or enhance.

**One easy change.** For a meal with positive raw iron, the engine considers removing chai if selected, removing coffee if selected, and adding each missing vitamin C enhancer in the fixed order lemon, amla, tomato salad, guava. For a candidate change $u$, let $\Delta A_{\mathrm{mid},u}$ be the change in midpoint absorbed iron and $\Delta Q_u$ the change in meal cost, with a beverage removal producing a negative cost change. The candidate score is

$$\rho_u = \frac{\Delta A_{\mathrm{mid},u}}{\max(1,\, |\Delta Q_u|)}. \qquad (11)$$

Candidates with $\Delta A_{\mathrm{mid},u} \leq 0.0005$ mg are ignored. The highest score wins; ties keep the earlier candidate in the fixed order. The displayed gain and cost change are rounded to two decimals, and a zero-price removal omits the savings clause. This rule yields a single actionable suggestion rather than an unbounded list.

### 3.4 Deterministic budget optimizer

The optimizer uses fixed, culturally familiar meal templates built from the 19 plate foods (drinks are not part of optimizer meals). There are 5 breakfast, 6 lunch, and 5 dinner templates. A template is eligible for a diet type only when every food in it carries that diet tag. Each template is analyzed with the same bioavailability engine; its preparation method is `soaked_sprouted` if any food in the template can be soaked or sprouted, and `regular` otherwise. For a triple $t = (b, \ell, d)$ of breakfast, lunch, and dinner templates, define

$$C_t = \sum_{m \in \{b,\ell,d\}} Q_m, \qquad A_t = \sum_{m \in \{b,\ell,d\}} A_{\mathrm{mid},m}, \qquad P_t = \sum_{m \in \{b,\ell,d\}} P_m, \qquad (12)$$

where $P_m$ is meal protein. A variety bonus $V_t$ adds 0.5 for each of the three meal pairs that do not share a main grain or legume identifier, with a maximum of 1.5. The score is

$$S_t = 10\,A_t + 0.25\,\min(P_t, 55) + V_t. \qquad (13)$$

The feasible set for budget $B$ is $\mathcal{F}(B) = \{t : C_t \leq B + 10^{-9}\}$. The optimizer evaluates every eligible triple in fixed template order and selects the highest-scoring feasible triple, keeping the first on ties. If $\mathcal{F}(B)$ is empty, it returns the cheapest triple overall with `withinBudget = false` and a warning that states its cost, the gap to the budget, and the requested budget. A second warning is emitted when the chosen plan's $A_t$ is below the selected profile's illustrative absorbed-iron planning reference. Those references are 1.8 mg/day for an adolescent girl, 2.0 mg/day for an adolescent boy, 1.2 mg/day for a child, and 1.8 mg/day for an adult woman. They are labeled planning lenses, not dietary reference intakes. The interface serves budgets from ₹40 to ₹250 in ₹5 increments, with a default of ₹90; the engine sanitizes a non-finite or negative budget to zero.

### 3.5 Timing scheduler

The timing planner represents the active day as the interval from 06:00 to 22:30, a span of 990 minutes. For each meal time $t_j$ ($j = 1, 2, 3$), it creates the blocked ring $[t_j - 60,\, t_j + 120]$ minutes. If the optional prescribed-IFA marker is enabled at time $g$, it adds the ring $[g - 120,\, g + 120]$. Rings are clipped to the active day, sorted, and merged when they overlap or touch. If the merged blocked set is $\mathcal{B} = \{[s_k, e_k]\}$, then

$$B_{\mathrm{blocked}} = \sum_k (e_k - s_k), \qquad B_{\mathrm{free}} = 990 - B_{\mathrm{blocked}}, \qquad p_{\mathrm{free}} = 100\,\frac{B_{\mathrm{free}}}{990}. \qquad (14)$$

Gaps between merged intervals, including the edges of the active day, are reported as safe windows only when they last at least 20 minutes. The scheduler is an educational planning aid. It never tells a user to start, stop, or change prescribed IFA.

### 3.6 Open Food Facts client, offline fallback, and bilingual output

Packaged-snack search is the only feature that can send user-entered text to a third party. It calls the public Open Food Facts search endpoint `https://world.openfoodfacts.org/cgi/search.pl` with the query, a page size of 6, and a restricted field list: `code`, `product_name`, `brands`, `nova_group`, `nutriscore_grade`, `nutriments`, and `image_small_url` [7]. No API key is used. The request has a 5-second `AbortController` timeout. Every field is parsed defensively: a non-empty product name is required; brands fall back to "Brand not listed"; iron is read from `iron_100g` in grams per 100 g and accepted only in $[0, 0.5)$, then converted to mg and rounded to two decimals; sodium is accepted in $[0, 25]$ g per 100 g and converted to mg; sugar is accepted in $[0, 100]$ g per 100 g; NOVA must be 1 to 4; Nutri-Score must be A to E, case-insensitive; and an image URL is accepted only when it is an HTTP(S) URL of at most 500 characters. Missing or out-of-range fields become `null` and are shown as not listed rather than guessed. Products without a usable name are dropped. Word-boundary keyword rules map a product name and brand to a local whole-food swap suggestion, such as kala chana for chips or moong dal for noodles.

The public wrapper never throws to the interface. It returns either live results or a labelled fallback with one of six reasons: `empty_query`, `network`, `timeout`, `http`, `invalid`, or `no_results`. An empty or whitespace query makes no network call. If the browser reports offline, the request is skipped. Every failure uses the six curated sample snacks, filtered by query tokens of length at least three when tokens exist, and the interface labels them as illustrative rather than live product records. Table 2 summarizes the failure paths. Live product text remains as returned by Open Food Facts; the six curated samples have Hindi names and localized units for Hindi mode.

**Table 2.** Open Food Facts wrapper outcomes. Every path resolves with usable data and never throws to React.

| Mode or reason | Trigger | User-visible behavior |
|---|---|---|
| `empty_query` | Query is empty or whitespace | No request; show curated samples and a prompt to enter a snack. |
| `network` | Browser reports offline or fetch rejects | Skip or stop request; show curated samples with a network message. |
| `timeout` | Request exceeds 5 seconds | Abort request; show curated samples with a timeout message. |
| `http` | Response status is not OK | Show curated samples with the HTTP status message. |
| `invalid` | JSON is unreadable or has no product array | Show curated samples with an unreadable-response message. |
| `no_results` | Valid response but no usable product | Show curated samples with a no-matches message. |
| Live | At least one usable product | Show up to 6 live results with parsed fields, optional thumbnail, and a swap suggestion. |

The interface is fully bilingual in English and Hindi. A single typed dictionary holds both languages, and the Hindi dictionary is typed against the English key set so a missing key fails type checking. The language state is shared across the page and does not reset the plate, budget, or timers. Numbers use deterministic formatting helpers rather than locale-dependent arithmetic. A share panel generates plain text for the current plate or daily plan, in the active language, with a short disclaimer and source names; the text uses simple hyphens and no chat-breaking markup. It offers clipboard copy with a fallback, a WhatsApp share link, and a print view. The print stylesheet hides the interactive application shell and prints a black-on-white summary containing the current outputs, all seven sources with URLs, and the full medical disclaimer. These paths are implemented in `exportText.ts`, `ShareCard.tsx`, and `PrintSummary.tsx` [8].

## 4 Evaluation and Software Verification

### 4.1 Reproducible artifact pipeline

The evaluation is based on repository code and executed scripts, not on external measurements. A TypeScript export script, `scripts/paper_metrics.ts`, is run with `npx vite-node` against the engine at commit `d63c6e1`. It calls `analyzeMeal`, `optimizeDailyPlan`, and `buildSchedule` and writes `docs/paper/figures/paper_metrics.json`. The Python script `docs/paper/figures/make_figures.py` reads only that JSON and renders three vector PDF figures with ReportLab, each accompanied by a 250 dpi PNG rendered with Ghostscript. Every figure includes the line: "Generated from BioThali deterministic educational model; not clinical measurements." There are no hand-entered data series. Because the engine is deterministic, repeated runs return identical outputs; the reported ranges are sensitivity bands from Eq. (7), not confidence intervals, and no sampling error or $p$-value is computed.

### 4.2 Worked meal cases and raw versus absorbed iron

Table 3 reports six meal configurations computed by `analyzeMeal`. The first two are the built-in Before and After presets. Figure 1 visualizes the first five cases as raw iron bars alongside estimated absorbed iron midpoints and ranges. The contrast is substantive. The Before plate contains 4.00 mg raw iron at ₹26, but chai and the high phytate load drive the estimated absorption rate down to 1.30%, giving 0.052 mg estimated absorbed iron (range 0.037 to 0.067 mg) and a cost of ₹250 per 0.5 mg absorbed. Removing chai, soaking the dal, and adding lemon and amla raises raw iron only to 4.50 mg, while vitamin C reaches 107 mg and the soaked or sprouted relief applies. The estimate becomes 0.629 mg (range 0.453 to 0.805 mg) at ₹24, or 13.98% effective, with a high tier and ₹19.08 per 0.5 mg absorbed. That is about 12.1 times the Before midpoint while costing ₹2 less.

The remaining rows show why raw iron alone is misleading. Kala chana, roti, and chai carry 5.60 mg raw iron, more than the After plate, yet deliver only 0.073 mg at a low 1.30% effective rate because tea and phytate are active. Rajma, rice, and lemon without chai reach 0.234 mg from 3.10 mg raw iron (7.54%, moderate). The chicken, roti, salad, and milk meal delivers 0.355 mg from 3.80 mg raw iron (9.35%, moderate), with 0.52 mg of its iron assigned to heme and with calcium at 267 mg crossing the 200 mg threshold. Soy chunks, palak, guava, and coffee carry 6.60 mg raw iron and 130 mg vitamin C, but coffee, calcium (268 mg), and phytate leave the estimate at 0.340 mg (5.16%, moderate). For this last meal, skipping coffee is the top suggested change: +0.42 mg projected absorbed iron and ₹10 saved. For the Before plate, skipping chai projects +0.16 mg and ₹8 saved. These are directional model projections produced by Eq. (11), not observed human results.

**Table 3.** Worked meal cases from `analyzeMeal`. Absorbed values are mg per meal; range is the conservative band; modifiers use blocker/booster codes T = tea, C = coffee, Ca = calcium, P = phytate, VC = vitamin C, S = sprouted, H = heme. Next change is the engine's single best ratio candidate, with projected gain and cost change.

| Meal | Raw (mg) | Abs. mid (mg) | Range (mg) | Eff. % | Vit C (mg) | Ca (mg) | Cost (₹) | ₹/0.5 mg | Modifiers | Next change |
|---|---:|---:|---|---:|---:|---:|---:|---:|---|---|
| Before: dal, roti, chai | 4.00 | 0.052 | 0.037 to 0.067 | 1.30 | 1 | 110 | 26 | 250.00 | T, P | Skip chai, +0.16, -₹8 |
| After: dal, roti, lemon, amla, soaked | 4.50 | 0.629 | 0.453 to 0.805 | 13.98 | 107 | 68 | 24 | 19.08 | P / VC, S | Add tomato salad, +0.04, +₹6 |
| Kala chana, roti, chai | 5.60 | 0.073 | 0.052 to 0.093 | 1.30 | 2 | 125 | 26 | 178.57 | T, P | Skip chai, +0.22, -₹8 |
| Rajma, rice, lemon | 3.10 | 0.234 | 0.168 to 0.299 | 7.54 | 17 | 56 | 22 | 47.06 | P / VC | Add amla, +0.15, +₹4 |
| Chicken, roti, salad, milk | 3.80 | 0.355 | 0.249 to 0.457 | 9.35 | 22 | 267 | 72 | 101.36 | Ca, P / VC, H | Add amla, +0.16, +₹4 |
| Soy, palak, guava, coffee | 6.60 | 0.340 | 0.245 to 0.436 | 5.16 | 130 | 268 | 44 | 64.63 | C, Ca, P / VC, S | Skip coffee, +0.42, -₹10 |

![Figure 1: raw iron versus estimated absorbed iron for five real meal configurations evaluated by analyzeMeal](figures/fig1_bioavailability_comparison.png)

**Figure 1.** Raw iron versus estimated absorbed iron for five real meal configurations evaluated by `analyzeMeal`. Bars in panel (a) show total iron per meal. Panel (b) shows the midpoint estimate as a dot and the conservative model range as a whisker. The panel is generated from `paper_metrics.json`; the footer states that this is a deterministic educational model, not a clinical measurement.

### 4.3 Budget sweep and planning lenses

Figure 2 reports the optimizer's estimated absorbed iron for the adolescent-girl lens as the daily food budget increases from ₹40 to ₹250 in ₹10 increments. Table 4 lists representative points. At budgets of ₹40 and ₹50, no feasible three-meal template triple fits, so the optimizer returns its cheapest overall plan at ₹52 with `withinBudget = false`: 1.216 mg estimated absorbed iron, 12.7 mg raw iron, and 29.7 g protein. At ₹60, the best feasible plan costs ₹60 and yields 1.707 mg. From ₹70 through ₹250, the vegetarian and eggetarian searches return the same ₹65 plan at 1.729 mg, 16.2 mg raw iron, and 58.6 g protein. The mixed diet follows that ₹65 plan through ₹90, then at ₹100 and above selects a ₹99 plan at 1.743 mg, 15.7 mg raw iron, and 63.1 g protein. All of these values remain below the 1.8 mg/day adolescent-girl planning reference, and the returned plans carry a benchmark warning.

The flat regions are a property of the finite 150-template search and the fixed food prices, not a claim that household budgets beyond ₹65 cannot improve nutrition. The default ₹90 vegetarian plan for an adolescent girl costs ₹65, provides 1.729 mg estimated absorbed iron and 58.6 g protein, and emits the benchmark warning. Its meals are bajra roti with methi (breakfast, ₹20, 0.448 mg), soy chunks with rice and tomato salad (lunch, ₹23, 0.415 mg), and soy chunks with wheat roti and amla (dinner, ₹22, 0.867 mg); all three templates use soaked or sprouted preparation. The warning is honest about the gap rather than hiding it: the plan is below the illustrative 1.8 mg reference and suggests adding a vitamin C source, soaking dals and grains, or raising the budget slightly.

![Figure 2: optimal estimated absorbed iron versus daily food budget for vegetarian, eggetarian, and mixed diets](figures/fig2_budget_curve.png)

**Figure 2.** Optimal estimated absorbed iron versus daily food budget for vegetarian, eggetarian, and mixed diets under the adolescent-girl lens. Open markers at ₹40 and ₹50 indicate the cheapest plan costs ₹52 and exceeds the requested budget. The dashed line is the illustrative 1.8 mg/day planning reference, not a dietary requirement. Generated from `paper_metrics.json`.

**Table 4.** Selected points from the 22-point budget sweep in Figure 2. Each diet cell gives total plan cost in rupees / estimated absorbed iron in mg. An asterisk marks the cheapest-overall fallback when the plan exceeds the requested budget.

| Budget (₹) | Vegetarian | Eggetarian | Mixed |
|---:|---|---|---|
| 40 | 52* / 1.216 | 52* / 1.216 | 52* / 1.216 |
| 50 | 52* / 1.216 | 52* / 1.216 | 52* / 1.216 |
| 60 | 60 / 1.707 | 60 / 1.707 | 60 / 1.707 |
| 70 | 65 / 1.729 | 65 / 1.729 | 65 / 1.729 |
| 90 | 65 / 1.729 | 65 / 1.729 | 65 / 1.729 |
| 100 | 65 / 1.729 | 65 / 1.729 | 99 / 1.743 |
| 250 | 65 / 1.729 | 65 / 1.729 | 99 / 1.743 |

### 4.4 Sensitivity to preparation, vitamin C, and beverage

Figure 3 and Table 5 report controlled one-factor scenarios computed from the same engine. Panel (a) holds kala chana and wheat roti fixed with no drink. Regular preparation gives 5.20% effective absorption (0.291 mg midpoint); soaked or sprouted preparation raises the effective rate to 6.66% (0.373 mg), a 28% relative increase, because the high phytate factor is multiplied by 1.28 from 0.65 to 0.832. The result illustrates that the 1.28 relief is applied only when a sproutable food is present and only while it remains below the cap of 1.

Panel (b) holds toor dal and wheat roti fixed with regular preparation and no drink, then adds one or more enhancer foods. With no added source the meal contains 1 mg vitamin C and yields 5.20% effective absorption. Adding methi raises vitamin C to 13 mg and effective absorption to 6.14% (+18% relative). Lemon alone gives 17 mg vitamin C and 7.54% (+45%). Lemon plus tomato salad gives 39 mg and 8.84% (+70%). Amla gives 91 mg and 10.92% (+110%), crossing the 10% high-efficiency boundary. These scenarios change both vitamin C and the raw iron or phytate profile slightly because real foods are added, so the percentage changes are not pure isolated multipliers; they are the engine's full meal-level outputs.

Panel (c) fixes toor dal, wheat roti, and lemon with regular preparation and varies only the drink. No drink yields 7.54% effective absorption (0.309 mg). Chai lowers this to 1.89% (0.077 mg), a 75% relative decrease, matching the 0.25 beverage multiplier. Coffee lowers it to 3.39% (0.139 mg), a 55% decrease, matching 0.45. Milk lowers it to 6.18% (0.254 mg), an 18% decrease; the milk adds 220 mg calcium, taking total meal calcium from 56 mg to 276 mg and activating the 0.82 non-heme calcium factor. The milk scenario also shows why calcium is treated as a meal-level competition effect rather than as a reason to avoid dairy altogether: the tool reports the tradeoff and leaves the choice to the user.

![Figure 3: sensitivity of estimated non-heme iron uptake to soaking or sprouting, vitamin C source, and beverage choice](figures/fig3_sensitivity_vitc_tea.png)

**Figure 3.** Sensitivity of estimated non-heme iron uptake (% of non-heme iron in the meal) to (a) soaking or sprouting, (b) vitamin C source, and (c) beverage choice. Each panel varies one factor around the stated base meal. Relative percentage changes are shown against the panel baseline. Generated from `paper_metrics.json`.

**Table 5.** Engine outputs for the Figure 3 sensitivity scenarios. Absorbed is the midpoint estimate in mg; effective is the midpoint percentage of non-heme iron. Relative change is against the panel baseline and is computed from unrounded values.

| Panel | Scenario | Vit C (mg) | Ca (mg) | Absorbed (mg) | Effective % | Relative change |
|---|---|---:|---:|---:|---:|---:|
| (a) Prep | Regular | 2 | 65 | 0.291 | 5.20 | baseline |
|  | Soaked or sprouted | 2 | 65 | 0.373 | 6.66 | +28% |
| (b) Vitamin C | No added source | 1 | 50 | 0.208 | 5.20 | baseline |
|  | + Methi | 13 | 150 | 0.380 | 6.14 | +18% |
|  | + Lemon | 17 | 56 | 0.309 | 7.54 | +45% |
|  | + Lemon + tomato salad | 39 | 68 | 0.389 | 8.84 | +70% |
|  | + Amla | 91 | 62 | 0.480 | 10.92 | +110% |
| (c) Beverage | No drink | 17 | 56 | 0.309 | 7.54 | baseline |
|  | Chai | 17 | 116 | 0.077 | 1.89 | -75% |
|  | Coffee | 17 | 96 | 0.139 | 3.39 | -55% |
|  | Milk | 17 | 276 | 0.254 | 6.18 | -18% |

### 4.5 Automated verification and red-team audit

Table 6 records the final software gates executed in the repository. TypeScript checking exits with status 0 and no diagnostics. Vitest reports 7 passing files and 83 passing tests: 24 for bioavailability, 11 for the optimizer, 13 for the scheduler, 22 for Open Food Facts, 4 for price input, 3 for export text, and 6 application smoke tests. The production build exits with status 0, transforms 1761 modules, and emits a 1.14 kB HTML file (0.59 kB gzip), a 26.16 kB CSS file (5.90 kB gzip), and a 333.96 kB JavaScript file (95.44 kB gzip). The tests are deterministic unit and server-render checks, not a clinical or human-subject evaluation.

**Table 6.** Software verification gates and observed outputs from the repository at the evaluation commit.

| Command | Observed result | Detail |
|---|---|---|
| `npx tsc --noEmit` | Exit 0 | No TypeScript diagnostics. |
| `npx vitest run` | 7 files, 83 tests passed | Bioavailability 24; optimizer 11; scheduler 13; Open Food Facts 22; price input 4; export text 3; App smoke 6. |
| `npm run build` | Exit 0 | 1761 modules; `index.html` 1.14 kB (gzip 0.59); CSS 26.16 kB (gzip 5.90); JS 333.96 kB (gzip 95.44). |

An internal six-persona red-team audit was run after the milestone commits and before final gates [8]. The six critics covered clinical and public-health risk, adversarial QA and edge cases, asynchronous judging and documentation accuracy, security and privacy hygiene, local cultural realism for Indore households, and hackathon rule and story compliance. Table 7 reproduces the audit counts. Across 22 findings there were 0 BLOCKER, 5 HIGH, 11 MEDIUM, and 6 LOW issues. All BLOCKER and HIGH findings were fixed before the final gate run, with fixes recorded in commit `76538d1`. Examples include gating blocker and booster lists on positive raw iron, allowing a six-digit price input capped at ₹100000, adding a Hindi snack fallback test, and adding the test step to the GitHub Pages workflow. Accepted tradeoffs included one conservative milk-or-curd profile, a third-party Google Fonts request with system fallbacks, and version-tagged official GitHub actions for the hackathon scope. The audit was an internal review of the repository and its documentation; it was not an external clinical trial or peer review.

**Table 7.** Red-team audit findings by persona and severity from `docs/red_team_audit.md`. All BLOCKER and HIGH findings were resolved before the final gates; fixes were committed in `76538d1`.

| Persona | BLOCKER | HIGH | MEDIUM | LOW | Total |
|---|---:|---:|---:|---:|---:|
| Clinical and public-health skeptic | 0 | 1 | 1 | 1 | 3 |
| Adversarial QA and edge-case breaker | 0 | 1 | 4 | 1 | 6 |
| Asynchronous judge and documentation auditor | 0 | 1 | 3 | 1 | 5 |
| Security, privacy, and hygiene auditor | 0 | 0 | 1 | 2 | 3 |
| Local user and cultural realism critic | 0 | 1 | 1 | 1 | 3 |
| Hackathon rules and story auditor | 0 | 1 | 1 | 0 | 2 |
| **Total** | **0** | **5** | **11** | **6** | **22** |

## 5 Limitations, Ethics and Medical Safety

### 5.1 Model and evidence limitations

BioThali produces directional educational estimates, not clinical measurements. The coefficients are derived from the cited literature but are not fitted to individual absorption data, and the model has not been validated against blood biomarkers in this project. The heme coefficients use a 0.30 upper bound against a literature range reaching 35%; the non-heme rate, vitamin C tiers, calcium factors, and beverage penalties are simplified heuristics. The range multipliers of 0.72 and 1.28 and the clamp bounds are transparent uncertainty bands, not confidence intervals. The model uses one phytate level (the worst in the meal), one vitamin C total, one calcium total, and one heme indicator. It does not separately model oxalates, other polyphenol sources, meal matrix effects, gastric timing, individual iron status, menstrual losses, absorption adaptation, or interactions with medications. Milk and curd share one profile, as disclosed in the repository. The 40/60 heme split for chicken is a deliberately conservative simplification.

The optimizer is exact only over its finite template set. It searches 5 breakfast, 6 lunch, and 5 dinner templates using default or user-edited prices, with fixed preparation choices and no drinks inside the plan. The word "optimal" therefore means the highest-scoring feasible template triple under Eq. (13), not a clinically optimal diet. The four absorbed-iron planning references are illustrative lenses for the meter and warnings, not recommended dietary allowances and not prescriptions. Protein is capped at 55 g in the score, so additional protein beyond that point does not improve the objective. These constraints are intentional for a small educational prototype but limit generalization to real households with diverse recipes, portion sizes, and preferences.

### 5.2 Data, price, and software limitations

The 22 food records are approximate serving estimates, not laboratory analyses or official food-composition values. Serving sizes are typical but not individually measured; regional recipes may differ substantially. Default prices are illustrative and vary by city, season, and shop. The user can edit them, but the application does not fetch live regional prices in this version. The six fallback snacks are explicitly illustrative samples, not live product records. Open Food Facts is crowd-sourced and can be incomplete, outdated, or inconsistent; missing fields are shown as not listed, and product names in live results remain as the database returns them. The application has no service worker in this version: a cold load needs a network connection, while already loaded plate, optimizer, scheduler, share, print, and sources features work offline. Google Fonts are requested on page load with system fallbacks; this is a third-party request before any user action.

Privacy is minimal by design. There is no login, account, cookie, local storage, analytics, or backend. Plate, budget, timing, and profile values remain in memory in the browser. The only user-entered data sent to a third party is the packaged-snack query submitted explicitly to Open Food Facts over HTTPS. The code has no `dangerouslySetInnerHTML`, `eval`, or API keys, and the audit found no secrets in the repository history. These properties reduce exposure but do not guarantee that a public deployment is free of all operational or supply-chain risk; action pinning and dependency review remain future hardening items.

### 5.3 Ethics and medical safety

The primary ethical risk is misinterpretation: a user might treat an educational estimate as a diagnosis or replace prescribed treatment. BioThali mitigates this with persistent language that estimates are educational, not clinical measurements, and with a full disclaimer in the interface, share text, and print view. It explicitly states that it does not measure hemoglobin or ferritin, does not diagnose anemia, and is not a substitute for doctor-prescribed IFA or medical care. Users are told to continue prescribed IFA. The application also states that anemia has non-nutritional causes including malaria, inherited blood disorders such as thalassemia and sickle cell disease, and fluorosis, and that food pairing alone cannot fix them. The timing feature is a scheduling aid, not instructions to change a prescribed supplement. Pregnant users, caregivers of young children, and anyone with persistent tiredness, breathlessness, dizziness, or pallor are directed to a doctor or health worker. The optimizer's warning for low absorbed iron is deliberately explicit rather than silently suggesting that a cheap plan is adequate.

### 5.4 Evaluation honesty and browser-testing disclosure

This paper reports no human-subject study, survey, clinical trial, or external usability pilot, and contains no invented p-values, confidence intervals, or participant counts. The automated suite covers pure engine logic and React server-render smoke assertions, including the print summary, all seven source URLs, Hindi sample snack labels, and illustration mapping. A browser runtime was not available in the build environment, so visual and responsive behavior were checked through static layout review and server-render assertions rather than automated browser screenshots or cross-browser tests. The figures were inspected as rendered images, but no claim is made here about measured mobile performance, accessibility conformance audits, or real-world health outcomes. These are explicitly future evaluation tasks.

## 6 Conclusion and Future Work

BioThali reframes a familiar nutrition question from "how much iron is on the plate?" to "how much iron is the body likely to absorb, at what cost, and what small change would help?" The system combines a deterministic bioavailability model, a finite exhaustive budget optimizer, an interval-merging timing scheduler, an Open Food Facts snack check with honest fallback behavior, and bilingual share and print paths. Its built-in Before and After plates illustrate the central point: a raw-iron increase from 4.00 mg to 4.50 mg accompanies a modeled absorbed-iron change from 0.052 mg to 0.629 mg and a ₹2 cost reduction. The budget sweep and sensitivity panels make the model's assumptions inspectable, including its plateaus and its failure to clear the 1.8 mg adolescent-girl planning reference on the current templates. The repository passes 83 tests across 7 files, clean TypeScript checking, and a successful production build. These results support the software's internal consistency and transparency; they do not establish clinical efficacy.

Future work should proceed on four fronts. First, replace the illustrative food table with values aligned to IFCT 2017 and validate serving assumptions with local experts. Second, add live or periodically updated regional price feeds while preserving editable overrides and the offline-first behavior. Third, conduct a school-club usability pilot with informed consent, appropriate ethics approval, and pre-specified measures of comprehension and safe use rather than anecdotal impressions. Fourth, add PWA caching through a service worker so that a cold offline load and packaged-snack fallback can be audited under realistic network conditions. Additional foods, regional recipes, more detailed absorption modifiers, and a clinician-reviewed validation plan would be valuable, but any stronger claim would require ethics approval and domain-expert oversight. The current application is best understood as a transparent educational decision-support prototype, designed to make its assumptions visible and its medical limits explicit.

## References

1. Press Information Bureau, Government of India. *NFHS-5 Anemia Prevalence*. February 4, 2022. https://www.pib.gov.in/PressReleasePage.aspx?PRID=1795421
2. Press Information Bureau, Delhi. *India's Fight Against Anemia*. April 18, 2025. https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2122623
3. Food and Agriculture Organization of the United Nations. *The State of Food Security and Nutrition in the World 2025*. July 2025. https://digital-media.fao.org/archive/GLOBAL-FOOD-SECURITY-REPORT-2025-2A6XC52FBNPL.html
4. National Center for Biotechnology Information, NIH. *StatPearls: Biochemistry, Iron Absorption*. https://www.ncbi.nlm.nih.gov/books/NBK448204/
5. PubMed Central. *Iron Absorption: Factors, Limitations, and Improvement Methods (PMC9219084)*. https://pmc.ncbi.nlm.nih.gov/articles/PMC9219084/
6. Hurrell and Egli. *Hurrell and Egli (2010) / NIH ODS Review Summary*. 2010 review, summary page. https://gooddayvitamin.com/en/blog-detail/demir-hangi-besinlerde-bulunur-emilimini-neler-etkiler
7. Open Food Facts. *Open Food Facts Open Database and API*. Living database. https://world.openfoodfacts.org/data
8. A. Ramsinghani. *BioThali: bilingual iron bioavailability and rupee-budget meal optimizer*. GitHub repository, 2026. https://github.com/akihikopeace102-jpg/biothali
9. A. Ramsinghani. *BioThali live application*. 2026. https://biothali.vercel.app

## Appendix A Reproducibility Commands

The following commands reproduce the engine export, figures, verification gates, and PDF from a clean checkout. They require Node.js 20 or newer, Python 3 with ReportLab, Ghostscript, and Tectonic. The figure script searches common DejaVu Sans locations and also accepts `BIOTHALI_FONT_DIR`. In the development environment, Ghostscript 10.08.0, Python 3.14.10, Node v24.23.0, and Tectonic 0.17.0 were used; no development server is required.

```bash
git clone https://github.com/akihikopeace102-jpg/biothali.git
cd biothali
npm install
npx tsc --noEmit
npx vitest run
npm run build
npx vite-node scripts/paper_metrics.ts
python3 docs/paper/figures/make_figures.py
cd docs/paper
tectonic biothali_paper.tex
```

The generated data file `docs/paper/figures/paper_metrics.json` records the food table, case studies, budget sweep, sensitivity scenarios, default plan, scheduler outputs, and source metadata. The figure PDFs are vector outputs, and the PNGs are rendered from those PDFs at 250 dpi. Table values in this paper were checked against the JSON outputs and the test and build gates listed in Section 4.
