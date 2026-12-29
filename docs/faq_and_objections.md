# BioThali: Judge FAQ and Objections

Eight honest answers to the hardest questions an asynchronous Devpost judge, clinician, or teacher might ask. Each answer is written to be pasted directly into a Devpost comment or README FAQ.

---

## 1. How accurate is your absorption math? Is it clinically validated?

**Short answer:** It is not a clinical measurement and has not been validated against blood tests. It is a transparent, conservative, literature-derived directional estimate for educational meal planning, and the app says so everywhere.

**Longer answer:**

- Every constant is anchored to the 7 verified sources in the Sources and method sheet. Heme iron uses 15% to 30% (midpoint 23%) inside the 15% to 35% range from NIH StatPearls. Non-heme iron starts at 8% with modifiers, and the final rate is clamped to 1% to 20%, inside the typical non-heme range of 2% to 20% summarized in the Hurrell and Egli review summary. Every result is shown as a midpoint with a conservative -28% to +28% band.
- Real absorption is highly individual. The Hurrell and Egli summary notes overall bioavailability of 14% to 18% for mixed diets versus 5% to 12% for vegetarian diets in people with depleted iron stores. A person's iron status, gut health, medications, and the full meal matrix all matter. A deterministic plate-level model cannot capture that.
- BioThali never converts its estimate into hemoglobin, ferritin, or a diagnosis. It never doses supplements. It shows ranges, labels the estimate as directional in every result, and publishes the exact rules in the app's Sources and method sheet, README, and `docs/architecture.md`.
- The strongest estimate we make in the demo is "about 12x more estimated absorbed iron" between two built-in plates. That is a comparison of two model runs, not a clinical trial result, and the demo script states this. The gap is driven by three visible, conservative rules: removing chai, adding Vitamin C, and soaking.
- What would make the model stronger: a prospective study comparing estimates with measured absorption or iron-status biomarkers, plus review by nutritionists and public health researchers. That needs ethics approval and expert oversight, and it is explicitly future work, not a current claim.

**Try it yourself:** Load the Before plate in Your Plate and check the active helpers and blockers listed under the result, which explain every multiplier applied to that plate.

---

## 2. Why not just ask ChatGPT or another chatbot?

**Short answer:** A general chatbot is a conversation partner, not a calculator. BioThali is deterministic, auditable, works offline after load, and is designed around one job: absorbed iron per rupee.

**Longer answer:**

| Need | General chatbot | BioThali |
| --- | --- | --- |
| Same input gives the same number | Varies between sessions and phrasings | Fixed pure functions; ties keep a fixed order; covered by tests |
| Source traceability | Can misstate or invent studies | Only 7 verified sources with exact URLs; visible in the Sources and method sheet |
| Rupee-budget optimization over real meal combinations | Improvised suggestion | Exhaustive search over curated breakfast, lunch, and dinner templates with a published score |
| Show every multiplier | Hidden in prose | Active blockers and boosters on screen; method notes in the app |
| Works on a weak connection | Usually needs a server and model access | Static bundle; everything except live snack search works offline after load |
| Privacy | Prompt leaves the device to a third party | Plate, budget, and profile never leave the browser |
| Safety framing | Inconsistent unless prompted carefully | Persistent disclaimers, IFA warning, and non-nutritional anemia note built into every surface |
| Cost and login | Account or API key, usage costs | Free, no login, no API key, no backend |

Could a chatbot use BioThali as a tool later? Sure. But the trustworthy part has to be a deterministic engine with visible rules and tests, which is what we built. We also deliberately avoided adding an AI recipe chat, because a plausible-sounding recipe does not answer "what is the cheapest change that helps this family absorb more iron today?".

---

## 3. Anemia is not only about iron. What about malaria, hemoglobinopathies, fluorosis, or other causes?

**Short answer:** We agree, and the app says so in plain language. BioThali is dietary support for meal planning only. It does not diagnose, treat, or replace prescribed IFA supplements or medical care.

**Longer answer:**

- The full medical disclaimer in the Sources and method sheet, the printed summary, the README, and the Devpost story states: "Anemia can also have non-nutritional causes such as malaria, inherited blood disorders (for example thalassemia or sickle cell disease), and fluorosis; food pairing alone cannot fix these."
- The PIB April 2025 source explains that Anemia Mukt Bharat's 6x6x6 strategy covers prophylactic IFA supplementation, deworming, behavior change communication, digital test-and-treat, fortified foods, and non-nutritional causes. BioThali sits only in the behaviour-change and meal-planning corner of that picture, and it points users toward doctors and health workers for everything else.
- The When to Have Chai section tells users to follow their doctor or health worker for IFA tablets and only helps them plan tea, coffee, and meals around a prescribed tablet. The IFA toggle is off by default, and the app never recommends a dose, a brand, or starting or stopping supplementation.
- If a user feels persistently tired, breathless, dizzy, or pale, or is pregnant, the disclaimer tells them to consult a doctor or health worker. A meal planner should never be the reason someone delays a diagnosis.

---

## 4. Prices vary hugely across India. How realistic are your ₹ figures?

**Short answer:** Default prices are illustrative national examples, not a price index, and every single price can be edited in Your Plate under "Edit local prices". Edited prices flow into both the plate analysis and the Daily Meals optimizer.

**Longer answer:**

- A katori of dal costs different amounts in Indore, Delhi, Chennai, and a village market, and it changes by season and shop. Rather than pretend one number is correct, BioThali labels default prices as approximate and makes them editable.
- The price field strips non-digits, caps values at ₹100,000, accepts ₹0, rejects empty input by restoring the default, and supports a one-click reset. The engine validates prices again, so the UI is not the only line of defence.
- The optimizer uses the same edited prices and shows a note when edited prices are active, so the daily plan reflects the user's own market.
- Nutrition values are approximate typical serving values too. They are not from a single official food composition table, and we say that in the README and in the app.
- Future improvement: optional regional price packs contributed by local users, each with a visible "last updated" date. We did not fake regional precision in this version.

---

## 5. Does it really work offline? What happens on a weak connection?

**Short answer:** After the page loads once, Your Plate, Daily Meals, Chai Time, Share, Print, and Sources work with zero network. Packaged Snacks is the only feature that calls the internet, and it always falls back to a labelled sample list with a plain-language reason.

**Longer answer:**

- The app is a static bundle with no backend. Live network use is limited to loading the page itself, Google Fonts (with system fallbacks if they fail), and an Open Food Facts search (plus any product thumbnails Open Food Facts returns) when the user presses **Check** or one of the example queries. All other food and sample-snack art is inline SVG, so no local images are fetched.
- Snack searches have a 5-second `AbortController` timeout. If the browser reports offline, the request is skipped. Timeouts, network errors, HTTP errors, unreadable responses, and empty results are each classified and shown in a status line. The function never throws to the UI, and every path is covered by tests.
- The fallback list has 6 curated sample snacks that are clearly marked "Illustrative sample (not a live product record)", not live Open Food Facts records. We never silently pass sample data off as live.
- Honest limits: there is no service worker, so a cold load needs a network connection, and Google Fonts may not render offline (system fonts keep the layout readable). Bundle size is about 95 kB gzipped for JavaScript. An optional installable offline shell is on the roadmap, not in this build.

---

## 6. What data do you collect? What about privacy?

**Short answer:** Nothing. No account, no backend, no cookies, no local storage, no analytics, no ads, and no API keys. Your plate, budget, and profile stay in browser memory and disappear on refresh.

**Longer answer:**

- There is no server code and no database. No cookies, `localStorage`, `sessionStorage`, IndexedDB, or fingerprinting are used. The language, plate, budget, and plan reset on refresh by design.
- The only third-party data flow from user action is the snack search term, sent over HTTPS to Open Food Facts when the user explicitly submits it. Nothing about the plate, budget, diet, or profile is sent.
- Loading the page fetches static files from the host and font CSS from Google Fonts. Like any website, the hosting provider (for example Vercel or GitHub Pages) may keep standard request logs under its own policies. The application itself adds no tracking.
- The repository contains no secrets, tokens, API keys, or personal emails. External links use `target="_blank"` with `rel="noopener noreferrer"`. All user-visible data, including Open Food Facts responses, is rendered as React text, never with `dangerouslySetInnerHTML`, and no API value is turned into a link or script.

---

## 7. How would a student or school actually adopt this?

**Short answer:** Open the link on a phone or projector. No download, no signup, no training, no data collection. A 20-minute classroom activity already works with the Before vs After hero, the Hindi toggle, and the printed summary.

**Longer answer:**

- A teacher can project the live app, load the Before plate, apply the "One easy change" suggestion (skip chai with this meal), and let students watch the absorbed-iron estimate and cost change in real time. Students can then build their own thali on a shared phone and print or copy the summary.
- Hindi and English are both first-class. Labels are plain language. The print summary works on paper for schools with limited devices.
- After the page loads, no internet is needed, which matters for classrooms with weak connectivity.
- Anemia Mukt Bharat already emphasizes behaviour change communication alongside IFA supplementation, deworming, fortification, and testing. A classroom tool that makes one concrete behaviour (pair Vitamin C, soak dal, separate chai) visible fits that agenda. It does not replace the school health programme or IFA distribution.
- We have not yet run a classroom pilot. The next step is a facilitator guide, a one-page worksheet, and a small pilot with a school nutrition club to see what students change and what they find confusing. No claims of adoption before that happens.
- Teachers are not asked to give medical advice: the app's disclaimers and printout direct students and families to doctors or health workers for anemia testing and prescribed IFA.

---

## 8. Is this sustainable? Who pays for it after the hackathon?

**Short answer:** Infrastructure cost is close to zero because it is a static site with no backend and a free, open data source. The real cost is people time: reviewing food data, keeping it current, and running pilots. There is no advertising, affiliate, or data-selling business model.

**Longer answer:**

- Hosting: the static bundle runs on free tiers such as Vercel or GitHub Pages. There is no server, database, or API key to pay for. Open Food Facts is a free, open, non-profit database under the Open Database License and is optional for core features. Google Fonts is free and can be self-hosted later.
- Maintenance: dependencies need occasional updates; food values and prices need periodic review; the Open Food Facts endpoint could change, which is why the fallback exists. The strict test suite and pure engines keep maintenance bounded.
- Risks we acknowledge: free hosting tiers can change; Open Food Facts availability and accuracy are outside our control; long-term food data review needs a named owner; classroom rollouts need a facilitator guide and ideally a small evaluation. If the project continued, realistic options are school or NGO partnerships and public-health grants for content review and evaluation, not advertising or selling user data.
- What does not change: no login, no ads, no tracking, no data sale, and no paid API keys. Those choices keep the tool cheap and trustworthy.

---

## Quick-fire questions

**Is "12x" exaggerated?**
It is the ratio between two specific model runs for the built-in Before and After plates (0.05 mg versus 0.63 mg estimated absorbed iron). The three drivers are visible: removing chai, adding lemon and amla, and soaking dal. The app shows the conservative range for every number and states repeatedly that this is a directional estimate. We do not claim a measured 12x clinical effect.

**Why only 22 foods? Couldn't you add hundreds?**
22 commonly eaten thali items cover the core combinations across grains, legumes, greens, Vitamin C boosters, egg, chicken, and a snack without pretending to be a complete food composition table. Each item has bilingual names, serving notes, and approximate values. Adding more is straightforward; we chose coverage of real meals and transparent values over a long, unverified list.

**Why is the IFA time toggle off by default?**
Because BioThali must never imply that someone should take an IFA tablet. It is an optional planning ring for a tablet the user's doctor or health worker has already prescribed, with a note to follow their guidance.

**What if I am vegan?**
Choose the Vegetarian food preference in Daily Meals and the optimizer plans only plant-based meals, leaving out egg and chicken. The default Before vs After plates are vegetarian. The app notes that vegetarian diets need roughly 1.8x standard mixed-diet iron intake recommendations according to the NIH ODS summary cited in source 6, while avoiding any individual prescription.

**How do I verify your claims quickly?**
Open Sources in the app. In the repo, check `src/data/sources.ts` for the exact 7 sources, `src/lib/bioavailability.ts` for every constant, `docs/architecture.md` for the math and data flow, and run `npx vitest run` for the 83 tests. No claim in the UI should exist without one of those.

**What if Open Food Facts gives wrong or missing data?**
Missing fields show "Not listed" instead of a guess. Out-of-range values are rejected by the parser. Results show the product code so users can check the source. Open Food Facts is crowd-sourced and may be incomplete; we label it as approximate and not a medical rating, and we always offer a whole-food swap rather than declaring a product "good" or "bad".
