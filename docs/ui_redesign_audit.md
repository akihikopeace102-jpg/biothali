# UI Redesign Audit

Date: 29 December 2026
Scope: BioThali front end (`index.html`, `src/index.css`, `tailwind.config.js`, `src/data/i18n.ts`, `src/App.tsx`, `src/components/*`, `src/data/presets.ts`, `src/types/nutrition.ts`, `src/lib/openFoodFacts.ts`).
Constraint: no changes to `src/lib/*` math, API fallback behaviour, verified sources, or business rules. The only library change is the optional Open Food Facts thumbnail field (`image_small_url`) and its defensive parser, which the live product image requirement needs.

## 1. AI design tells found in the previous UI

### A. Nested card borders and box-inside-a-box layouts

- [x] `MealLab` wrapped the whole builder in `.card` (rounded border + shadow), then wrapped selected foods, each selected row, metrics, and the result in more bordered boxes.
- [x] Hero cards used `.card` plus inner bordered boxes for absorbed iron, raw iron, and cost.
- [x] `BudgetOptimizer` used `.card` for controls and plan, then bordered cards per meal, then a bordered sub-box for absorbed/cost inside each meal.
- [x] `SnackChecker` used `.card` shell, bordered cards per snack, and bordered sub-boxes for every nutrient.
- [x] `EvidenceDrawer` wrapped every source in its own bordered card.
- [x] `ShareCard` used a card shell with a bordered textarea and rounded pill buttons.
- [x] `TimingScheduler` used card shell, inner soft box, bordered timeline, and bordered notes.

### B. Pill and chip clusters

- [x] Meal Lab had a row of filter pills, food chips as rounded pills, a second row of selected items, drink pills, prep pills, and status/tier pills.
- [x] Budget had quick-budget pills, diet pills, status pill, and soaked/sprouted pill on each meal.
- [x] Timing had safe-window pills and multiple legend pills.
- [x] Snacks had example pills, source pills, NOVA plus Nutri-Score pills, and swap pills.
- [x] Header had circular icon badge, pill language toggle, pill Sources button.
- [x] Share had pill mode buttons and pill action buttons.

### C. Icon spam and decorative icons

- [x] Tab row icons: UtensilsCrossed, Wallet, Clock, Search, Share2.
- [x] Header: BookOpen inside a button, Leaf in a colored circle.
- [x] Impact banner: HeartPulse, Users, Salad.
- [x] Meal Lab: Sparkles (x3), ArrowRight, Lightbulb, RefreshCw, Trash2, X, Check.
- [x] Budget: Wallet, AlertTriangle, ArrowRight.
- [x] Timing: ShieldCheck.
- [x] Snacks: Search, Loader2, Info, WifiOff, ArrowRight.
- [x] Share: Copy, Check, MessageCircle, Printer.
- [x] Evidence: ExternalLink, X.
- [x] Only nav, selection, or clear status icons are allowed after redesign.

### D. Text-only foods and missing imagery

- [x] All 22 foods (including chai, coffee, milk) rendered as text pills or rows. No visual identity for any food.
- [x] No visuals for the 6 curated fallback snacks.
- [x] Open Food Facts live product cards had no product photo even when OFF provides `image_small_url`.
- [x] No `public/foods/` imagery existed; only `public/favicon.svg`.

### E. Startup jargon and busy copy

- [x] "Meal Lab", "Budget Thali", "Snack Check", "Smartest next move", "Daily thali optimizer", "Rupee-first planning", "Rupee efficiency", "Iron bioavailability, made practical", "One-click aha moment".
- [x] Mixed with long multi-clause explanations and decorative serif (Fraunces) headings.
- [x] Duplicate metric tiles (9 tiles in the result card) and multiple competing tips.
- [x] Decorative eyebrows in amber uppercase on every section.

### F. Crowded fold

- [x] Default first screen was Impact Banner (3 cards) + tab pills + hero heading + two dense hero cards, before any visual food story.
- [x] No single headline statement of the product promise.
- [x] No alternating calm bands; warm cream canvas with many borders created visual noise.

### G. Underspecified or missing required elements

- [x] No translucent frosted sticky top nav with 4 text links and `EN | हिं` toggle.
- [x] No hero headline "Eat the same food. Absorb more iron." or NFHS-5 59.1% caption.
- [x] No Before/After food visuals or 12x comparison capsule-free statement.
- [x] No check-ring food tile grid, no hidden "Edit local prices" disclosure.
- [x] No single comparison bar with cost and one plain-language tip.
- [x] No rounded 24h timeline with quiet green safe bands.
- [x] No centered pill snack search with live OFF thumbnails and single processing indicator.
- [x] No quiet Share and Print action row, no "Sources" slide-over naming.

## 2. Redesign targets and verification checklist

### Typography and palette

- [x] `Inter` for Latin, `Noto Sans Devanagari` for Hindi, system-ui fallback. Fraunces removed everywhere in the app.
- [x] Headlines: `font-semibold tracking-tight`. Body: `max-w-[56ch]`. `tabular-nums` only on numbers.
- [x] Canvas `#FFFFFF` alternating with `#F5F5F7`; ink `#1D1D1F` and `#6E6E73`; accent `#1B6B4F`; amber `#B45309`; terracotta `#B91C1C`; dividers `rgba(0,0,0,0.08)`.
- [x] Zero emdash (U+2014) or endash (U+2013) characters in source, docs, HTML, CSS, or built output.

### Navigation and hero

- [x] Translucent frosted sticky top nav: bowl mark + BioThali, 4 text links, `EN | हिं` toggle, Sources link. On small screens the links move to a second, horizontally scrollable row.
- [x] Hero headline "Eat the same food. Absorb more iron." / "वही खाना, शरीर को ज़्यादा आयरन।".
- [x] NFHS-5 59.1% caption links to the PIB source.
- [x] Two Before/After visual cards: `Dal + Roti + Chai` (₹26, ~0.05 mg) and `Sprouted Dal + Roti + Nimbu` (₹24, ~0.63 mg), about 12x more.
- [x] Hero cards can still load the preset into Your Plate, keeping local price overrides and avoiding duplicate food IDs.

### Your Plate

- [x] Tile grid with 19 plate foods, each its own `FoodVisual`, check ring on selection.
- [x] Drink and Prep segmented toggles with single-line hints.
- [x] One comparison bar, plate cost, cost per 0.5 mg, and one plain-language tip with apply action.
- [x] Price editing is hidden behind "Edit local prices" and preserves sanitize/clamp/reset behaviour.
- [x] Result area has `aria-live="polite"`, no `NaN` or `undefined` in either language or the empty state.

### Daily Meals Under ₹___

- [x] Dynamic heading with current budget, slider, diet segmented control, age-group picker.
- [x] 3 horizontal meal rows with mini food thumbnails, absorbed iron, cost, and open-in-Your-Plate action.
- [x] Within budget / over budget status and all planner warnings remain visible and honest.
- [x] "Open in Your Plate" preserves existing open-plan-meal behaviour, local price edits, and scrolls to `#plate`.

### When to Have Chai

- [x] Rounded 24h bar (06:00 to 22:30) with quiet green safe bands, light blocked bands, and minimal markers.
- [x] Minimal time pickers for 3 meals and prescribed IFA toggle/time.
- [x] Conflict-free percentage, blocked/free durations, safe windows list, rules and disclaimer remain.

### Packaged Snacks

- [x] Centered pill search bar, quiet text example queries, loading/fallback/live status text.
- [x] Product cards with live OFF image (`image_small_url`) when available; local FoodVisual fallback when missing, offline, or image error.
- [x] Exactly one processing indicator: `Whole`, `Processed`, `Ultra-processed` (unknown: not listed).
- [x] Swap tile with food visual and "Try in Your Plate" preserving `onTrySwap` behaviour.
- [x] 6 fallback snacks each map to their own visual.

### Imagery

- [x] `FoodVisual.tsx` covers all 22 food IDs, 6 fallback snack codes, and a generic packaged-snack fallback.
- [x] All 22 + 6 mappings verified by test; no missing IDs; no raw emojis.
- [x] One cohesive minimal flat illustration style: soft `#F5F5F7` square, rounded-xl, no external image requests, no broken paths.
- [x] Decision note: real open-license photo sourcing was evaluated. The Wikimedia network endpoint was reachable and ImageMagick is available, but 28 downloaded photos cannot guarantee one cohesive style, consistent square crops, sub-25 KB files, and zero licensing ambiguity. Original inline SVG illustrations were chosen instead: cohesive by construction, tiny, offline-first, and no third-party attribution burden. If real photos are added later, they belong in `public/foods/` at under 25 KB each with credits in README. The live Open Food Facts thumbnail is shown directly from OFF (`image_small_url`) when present, with local illustration fallback.

### Share, Sources sheet, and print

- [x] Quiet action row: This plate / Daily meals, Copy text, WhatsApp, Print; preview in a disclosure; copy status and execCommand fallback intact.
- [x] Slide-over Sources sheet keeps 7 verified source URLs, 9 method rules, full disclaimer, focus trap, Escape, backdrop close, focus restoration.
- [x] Print-only summary still contains all 7 source URLs and all disclaimers.

### Documentation and checks

- [x] `src/App.test.ts` selectors updated only for renamed copy; new tests cover food visual mapping, single processing labels, and FoodVisual SVG safety.
- [x] All original tests still pass; 4 tests added (1 thumbnail parser test in `openFoodFacts.test.ts`, 3 in `App.test.ts`), total 83. The existing `fields=` URL assertion in `openFoodFacts.test.ts` was extended to include `image_small_url` because the feature requires requesting that field; no engine math or fallback behaviour tests changed.
- [x] `npx tsc --noEmit` exit 0.
- [x] `npx vitest run` exit 0.
- [x] `npm run build` exit 0.
- [x] Built output scanned for zero emdash/endash and zero missing local asset paths.
- [x] Static responsive review at 375px, 768px, 1280px recorded below (no browser runtime available in Termux).
- [x] Demo script, README, Devpost, FAQ, architecture, and audit docs updated for the new labels, illustration decision, fonts, and test count.

## 3. Static responsive and runtime verification notes

No Chromium or Playwright runtime is available in this Termux environment. Verification uses TypeScript, Vitest SSR renders, Vite production build, a local HTTP server with curl, and static class/layout review.

- [x] 375px: no fixed widths wider than viewport except the horizontally scrollable mobile nav links (`overflow-x-auto` with `no-scrollbar`); header row fits about 280px of content; Your Plate tile grid 2 columns; result panel stacks below the builder; meal rows stack; time pickers 2 columns; snack cards single column; action row wraps; long labels use `min-w-0` and `break-anywhere`.
- [x] 768px: nav links visible in one row; hero cards 2 columns; Your Plate tile grid 3 columns; Daily Meals controls and plan stack until lg but meal rows are horizontal from md; snack cards 2 columns.
- [x] 1280px: content max width 72rem (`max-w-6xl`); Your Plate builder and result two columns; Daily Meals controls and plan two columns; meal rows horizontal; result panel sticky below the header; no overflow.
- [x] SSR English and Hindi probes: no `NaN`, no `undefined`, no emdash/endash, no unresolved `{placeholder}`; EN and HI interpolation placeholder sets match for every key.
- [x] Keyboard/focus: visible `:focus-visible` outline in accent green; anchors padded by `scroll-padding-top` plus `scroll-mt-*` per section; Sources sheet focus trap, Escape, backdrop click, focus restoration intact; disclosure price editor and preview use native `details`/`summary`.
- [x] Print: `.no-print` hidden, `.print-only` shown, seven source URLs present in print HTML; print button calls `window.print()`.
- [x] Reduced motion: `scroll-behavior` and transitions disabled under `prefers-reduced-motion`.
- [x] Offline: no local image files or external illustration requests; only Google Fonts and optional OFF search/thumbnail requests need the network.

## 4. Results

- `npx tsc --noEmit`: exit 0.
- `npx vitest run`: 7 files, 83 tests passed (includes 77 library tests and 6 App/FoodVisual tests).
- `npm run build`: exit 0. `dist/index.html` 1.14 kB (gzip 0.59 kB), `dist/assets/index-BktPIziZ.css` 26.16 kB (gzip 5.90 kB), `dist/assets/index-DCluGiUt.js` 333.96 kB (gzip 95.44 kB).
- Dist checks: `./favicon.svg`, JS, and CSS references all exist; local HTTP server returned 200 for `/`, `/favicon.svg`, JS, and CSS; built JS and CSS contain zero emdash/endash; CSS includes the new palette tokens and `backdrop-filter`.
- Emdash/endash scan over `.ts`, `.tsx`, `.md`, `.html`, `.css`, `.json`, `.yml`, `.yaml` (excluding `node_modules`, `dist`, `.git`, `.vercel`): 0 hits.
- Image path check: no `<img src>` local paths exist; all food and fallback snack art is inline SVG; the only `<img>` source is the optional live Open Food Facts thumbnail with an `onError` fallback to inline SVG.
- Remaining icons: bowl/leaf mark (brand), lucide `Check` (selection state), lucide `X` (close Sources sheet). No decorative icons remain.
- Visual verification was static only: no browser screenshot runtime was available in Termux.
