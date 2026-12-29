# BioThali Red-Team Audit

After the six milestone commits, the build was attacked by six adversarial critics as required by the project brief. Every finding below was logged in the format `[Persona] | [Severity] | [File/Line or Flow] | [Issue] | [Fix Applied]`. All BLOCKER and HIGH findings were fixed before the final gate run. Fixes were committed in one follow-up commit on `main` (`76538d1`, "fix: resolve red-team audit findings"), then the live site was redeployed from that commit.

Line numbers refer to the pre-fix code where a line is quoted; symbols and flows are given so each finding stays findable after the fix.

Historical note: this audit was written against the earlier tabbed interface. Names it quotes such as Meal Lab, Budget Thali, Timing, Snack Check, and Evidence drawer refer to those screens at the time of the audit; the later UI redesign renamed them to Your Plate, Daily Meals, When to Have Chai, Packaged Snacks, and the Sources and method sheet, and the current test count is listed in README.

---

## 1. Ruthless Clinical and Public-Health Skeptic

- `[Clinical & Public-Health Skeptic] | [Severity: HIGH] | [src/lib/bioavailability.ts: activeBlockers / activeBoosters] | [A zero-iron plate still listed blockers and boosters. Milk alone showed "Calcium competition" and chai alone could show tea or coffee polyphenols with nothing for them to block, which a clinician would read as careless modelling.] | [Both lists are now gated on totalRawIronMg > 0. The milk-only test now expects no blockers, and a new zero-iron chai test asserts empty blocker and booster lists and no upgrade suggestion.]`
- `[Clinical & Public-Health Skeptic] | [Severity: MEDIUM] | [src/lib/bioavailability.ts: upgrade candidates for chai and coffee] | [With a price override of ₹0, the smartest-next-move message claimed it "saves ₹0" and returned a negative-zero cost change, an implausible money statement.] | [costAddedInr is now 0 when the price is 0 (never negative zero), the ratio denominator is floored at 1, and the savings clause is omitted in English and Hindi. New test in bioavailability.test.ts.]`
- `[Clinical & Public-Health Skeptic] | [Severity: LOW] | [README.md: Drink and prep toggles; src/data/foods.ts: milk] | [The "Milk or curd" option uses a single milk nutrient profile, so the model does not distinguish curd from milk.] | [Accepted as a conservative simplification and disclosed in README: the option uses one profile (0 mg iron, 220 mg calcium, ₹15) for both.]`

Verification passes for this persona, with no defect found: every number, percentage, URL and publication in `src/data/sources.ts`, the Evidence drawer, README and the Devpost entry maps to one of the 7 approved sources; no invented PMIDs or claims; absorbed iron is always labelled as a conservative, literature-derived directional estimate for education; the UI, share text and print summary state that BioThali is not a medical device, does not diagnose anemia, does not replace prescribed IFA tablets, and that anemia also has non-nutritional causes including malaria, thalassemia or sickle cell disease, and fluorosis.

---

## 2. Adversarial QA and Edge-Case Breaker

- `[Adversarial QA & Edge-Case Breaker] | [Severity: HIGH] | [src/components/MealLab.tsx: setPriceDigits and price input maxLength] | [The price field silently truncated input to five digits, so typing 100000 became 10000, while the engine and docs promised a cap of ₹100,000. This was a silent wrong price in a core flow.] | [Added src/lib/priceInput.ts with sanitizePriceDigits (digits only, six digits, clamped to PRICE_OVERRIDE_CAP_INR), used it in MealLab, raised maxLength to 6, widened the field to w-20, and added 4 unit tests in src/lib/priceInput.test.ts.]`
- `[Adversarial QA & Edge-Case Breaker] | [Severity: MEDIUM] | [src/components/TimingScheduler.tsx: timeline markers] | [Meal and IFA markers used a -50% translate inside an overflow-hidden track, so markers at 06:00 and 22:30 were half clipped.] | [Added markerEdge, markerTranslate and markerDotClass helpers so boundary markers anchor inward (left-0 at the day start, right-0 with translateX(-100%) at the day end). Verified by server-render probe.]`
- `[Adversarial QA & Edge-Case Breaker] | [Severity: MEDIUM] | [src/components/SnackChecker.tsx: result card key] | [React key was built from code and product name, which can collide when Open Food Facts returns duplicate or "unknown" codes.] | [Key now includes the list index, so duplicate records render without key collisions.]`
- `[Adversarial QA & Edge-Case Breaker] | [Severity: MEDIUM] | [src/lib/exportText.ts and src/components/PrintSummary.tsx: meal item lines] | [Food names already contain the serving size, so share text and print output repeated it, for example "(1 katori cooked) (1 katori cooked)".] | [Meal and plan exports now print the food name once with localized iron text via a new exportIronLine key. New tests in exportText.test.ts assert no repeated label.]`
- `[Adversarial QA & Edge-Case Breaker] | [Severity: MEDIUM] | [src/lib/exportText.ts: Hindi share and plan text] | [Hindi share text mixed in English units ("mg", "g") and the English word "to" in ranges.] | [Switched to resultMgUnit, resultGUnit and resultRangeValue so Hindi output uses मि.ग्रा., ग्राम and "से". Covered by exportText.test.ts.]`
- `[Adversarial QA & Edge-Case Breaker] | [Severity: LOW] | [src/components/Header.tsx: brand block] | [The visible page had no h1 heading on screen; the only h1 was in the print-only summary.] | [Brand name is now an h1, and the App smoke test asserts the h1 markup.]`

---

## 3. Brutal Asynchronous Devpost Judge

- `[Brutal Async Devpost Judge] | [Severity: HIGH] | [docs/demo_video_script.md: 1:30 to 1:40 step] | [The script told the presenter to click "Open in Meal Lab" on the Before card after building the After plate. After that build the lab already equals the After preset, so the After card shows "Open in Meal Lab" and the Before card shows "Load this plate". Following the script would click the wrong control on camera.] | [Rewrote the step: click "Open in Meal Lab" on the After card, then "Load this plate" on the Before card to reset. Narration is unchanged and still 358 words.]`
- `[Brutal Async Devpost Judge] | [Severity: MEDIUM] | [docs/demo_video_script.md: 2:15 to 2:36 on-screen labels] | [Several quoted labels did not match the UI: "7 verified sources", "Method notes", "Copy", "Share on WhatsApp", "Print".] | [Replaced them with the real labels: "Verified sources (7)", "Plain-math absorption rules", "Copy for WhatsApp or SMS", "Open in WhatsApp", "Print plan".]`
- `[Brutal Async Devpost Judge] | [Severity: MEDIUM] | [README.md: Open Food Facts client] | [README called the endpoint the "Open Food Facts v2 search endpoint"; the client actually uses the legacy search endpoint /cgi/search.pl, and v2 is a different API. A technical judge could check this in ten seconds.] | [README now names the real URL used by buildOffSearchUrl. No other file had the v2 wording.]`
- `[Brutal Async Devpost Judge] | [Severity: MEDIUM] | [README.md, docs/devpost_submission.md, docs/faq_and_objections.md: test counts and project tree] | [Docs claimed 69 tests across 5 files after fixes added two test files and 10 tests, and the README tree omitted the new modules.] | [Updated all three docs to 79 tests across 7 files, added priceInput.test.ts and exportText.test.ts to the tree, and described the new coverage.]`
- `[Brutal Async Devpost Judge] | [Severity: LOW] | [README.md: Plate builder; docs/devpost_submission.md: features and optimizer] | ["22 foods" was ambiguous because the plate builder shows 19 chips and the other 3 items are drinks chosen with the drink toggle.] | [Clarified in both docs: 19 plate foods plus one smart snack as chips, three drinks via the drink toggle, and optimizer templates use plate foods only.]`

---

## 4. Security, Privacy and Hygiene Auditor

- `[Security, Privacy & Hygiene Auditor] | [Severity: MEDIUM] | [.github/workflows/deploy-pages.yml: build job] | [CI typechecked and built the app but never ran the test suite, so a regression could be published to GitHub Pages.] | [Added a "Run tests" step (npm test) before the build step and updated the README and architecture notes.]`
- `[Security, Privacy & Hygiene Auditor] | [Severity: LOW] | [.github/workflows/deploy-pages.yml: action references] | [Actions are referenced by major version tags such as actions/checkout@v4, which can move between releases.] | [Accepted for this hackathon scope: only official GitHub actions, least-privilege permissions block already present. Pinned commit SHAs are noted as future hardening.]`
- `[Security, Privacy & Hygiene Auditor] | [Severity: LOW] | [index.html: Google Fonts link; README.md: Privacy and offline-first design] | [Google Fonts is a third-party request on page load, before any user action.] | [Disclosed in README and architecture; system font fallbacks are declared and the app works without the fonts. Accepted tradeoff for the editorial typography.]`

Hygiene re-scan results, no defect found: full git history contains no API keys, tokens, or secrets; no `console.*` calls in `src/`; no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, or `document.write`; external links carry `target="_blank"` with `rel="noopener noreferrer"`; `.vercel/` and `dist/` are ignored and untracked; `package-lock.json` is tracked so `npm ci` is reproducible; no analytics or storage APIs.

---

## 5. Local User and Cultural Realism Critic (Indore / Indian Household)

- `[Local User & Cultural Realism Critic] | [Severity: HIGH] | [src/components/SnackChecker.tsx, src/data/fallbackSnacks.ts, src/types/nutrition.ts: Hindi snack cards] | [In Hindi mode the curated demo snacks still showed English product names and the English brand line "Illustrative sample (not a live product record)", and the nutrition values used Latin "mg" and "g". A Hindi-first user would see half a translation in the tab the demo video features.] | [PackagedSnack gained optional productNameHi and brandsHi fields used only for curated samples; all 6 demo snacks now have Hindi names and brand lines. Snack values use resultMgUnit and resultGUnit. Live Open Food Facts text stays as returned. New Hindi server-render test in src/App.test.ts.]`
- `[Local User & Cultural Realism Critic] | [Severity: MEDIUM] | [src/components/BudgetOptimizer.tsx, src/lib/exportText.ts, src/components/PrintSummary.tsx, src/components/IronComparisonChart.tsx: Hindi units] | [Hindi mode still wrote "mg" and "g" in plan summary tiles, meal iron lines, plan share text, the print summary, and both SVG bar labels.] | [Every one of those strings now uses the localized unit keys (मि.ग्रा., ग्राम); asserted by exportText.test.ts and a Hindi render probe across all tabs.]`
- `[Local User & Cultural Realism Critic] | [Severity: LOW] | [src/components/MealLab.tsx: price input width] | [After allowing six-digit prices, the w-16 field was narrower than "100000" plus its padding, so long values could scroll out of view while editing.] | [Widened the price field to w-20.]`

---

## 6. Hackathon Rules, Video and Story Auditor

- `[Hackathon Rules & Video/Story Auditor] | [Severity: HIGH] | [Publish flow: GitHub repository and https://biothali.vercel.app] | [At audit time the repository existed only locally and the live site served a build made before the audit fixes, while README, docs and the video script point judges to both.] | [Created the public repository, pushed main, redeployed Vercel production from the fix commit, and verified HTTP 200 plus the new JS asset hash on the live site. The Pages workflow now runs tests before building.]`
- `[Hackathon Rules & Video/Story Auditor] | [Severity: MEDIUM] | [docs/devpost_submission.md: execution rubric row] | [The row claimed "zero horizontal overflow at 375px" and cited "mobile view" as evidence, but this environment has no browser to capture that view; the claim needed to say how it was checked.] | [Reworded to "zero horizontal overflow at 375px by design (static layout review of wrapping, min-w-0, and break-anywhere rules)" and changed the evidence column to list the static layout review alongside mobile view.]`

Rule-compliance checks, no defect found: six milestone commits plus one audit-fix commit, all timestamped 2026-12-29, inside the hackathon window (27 Dec 2026 to 3 Jan 2027); narration is 358 words across four sections (72, 117, 85, 84) for a 2:50 runtime under the 3:00 Devpost cap; lower-third statistics match the verified sources; required docs exist (`README.md`, `docs/architecture.md`, `docs/devpost_submission.md`, `docs/demo_video_script.md`, `docs/faq_and_objections.md`); zero em dashes or en dashes in source, docs, and workflows.

---

## Summary

| Persona | BLOCKER | HIGH | MEDIUM | LOW | Total |
| --- | --- | --- | --- | --- | --- |
| Clinical & Public-Health Skeptic | 0 | 1 | 1 | 1 | 3 |
| Adversarial QA & Edge-Case Breaker | 0 | 1 | 4 | 1 | 6 |
| Brutal Async Devpost Judge | 0 | 1 | 3 | 1 | 5 |
| Security, Privacy & Hygiene Auditor | 0 | 0 | 1 | 2 | 3 |
| Local User & Cultural Realism Critic | 0 | 1 | 1 | 1 | 3 |
| Hackathon Rules & Video/Story Auditor | 0 | 1 | 1 | 0 | 2 |
| **Total** | **0** | **5** | **11** | **6** | **22** |

### BLOCKER and HIGH fixes

| Finding | Severity | Fix commit | Files touched |
| --- | --- | --- | --- |
| Zero-iron plates listed blockers and boosters | HIGH | `76538d1` | `src/lib/bioavailability.ts`, `src/lib/bioavailability.test.ts`, `docs/architecture.md` |
| Price input silently truncated at five digits | HIGH | `76538d1` | `src/lib/priceInput.ts`, `src/lib/priceInput.test.ts`, `src/components/MealLab.tsx` |
| Demo script clicked the wrong control at 1:30 to 1:40 | HIGH | `76538d1` | `docs/demo_video_script.md` |
| Hindi Snack Check samples and units were English | HIGH | `76538d1` | `src/types/nutrition.ts`, `src/data/fallbackSnacks.ts`, `src/components/SnackChecker.tsx`, `src/App.test.ts` |
| Repository not pushed and live site stale | HIGH | `76538d1`, then push and Vercel production deploy | Publish flow; `.github/workflows/deploy-pages.yml` |

### Post-fix gates

- `npx tsc --noEmit`: exit 0
- `npx vitest run`: 7 files, 79 tests passed
- `npm run build`: success (`dist/index.html` 1.17 kB, `dist/assets/index-DtNrp9Io.css` 20.04 kB / gzip 4.79 kB, `dist/assets/index-CBA8LbP7.js` 331.46 kB / gzip 94.24 kB)
- Em dash and en dash scan over `src/`, `docs/`, `README.md`, `.github/`: 0 matches
