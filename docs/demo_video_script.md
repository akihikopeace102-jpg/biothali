# BioThali Demo Video Script

**Target runtime:** 2:50 (hard cap from Devpost: 3:00)  
**Narration length:** 358 spoken words (target range: 350 to 410 for a calm, natural 2:50 pace)  
**Format:** 1080p or 720p screen recording with voiceover, English narration, burned-in English captions if possible. Show the real live app at [https://biothali.vercel.app](https://biothali.vercel.app).

## Before you record

- Use a desktop browser window about 1280px wide and 100% zoom. Record at 1080p or 720p, 30 fps.
- Clear browser cache or open an incognito window so the app starts in its default state: English, Meal Lab tab, Before plate loaded, Budget ₹90 vegetarian adolescent girl, IFA toggle off.
- Pre-open the Evidence drawer and the print preview once so you know where everything sits. Close them again before recording.
- Keep the Open Food Facts network test ready. If the public API is slow on recording day, let the 5-second timeout finish and keep the fallback banner on screen; the narration already explains it. Edit out dead waiting time with a jump cut.
- Source captions are already in the app (PIB, Feb 2022; PIB, Apr 2025; FAO SOFI 2025). Do not add unverified statistics as overlays. Keep any text overlay to the app name, tagline, the verified figures below, or the on-screen labels in this script.
- Speak at a calm pace. Pause briefly at each section change. Do not speed up to fit; total must stay under 3:00.

---

## 0:00 to 0:30 | Hook and the problem

**On screen (opens on the live app landing page, desktop width):**

1. 0:00 to 0:04: Landing page at `biothali.vercel.app`. Cursor near the BioThali header and tagline "Don't Just Count Iron. Unlock It."
2. 0:04 to 0:16: Cursor moves slowly across the three Impact Banner cards so the viewer can read the stats and source links.
3. 0:16 to 0:30: Scroll down just enough to reveal the two hero cards ("Before: Dal + Roti + Chai" and "After: Smart pairing") and the tab row. Hover, do not click yet.
4. Lower-third overlay from 0:02 to 0:30: "BioThali | Don't Just Count Iron. Unlock It. | 59.1% of adolescent girls 15 to 19 in India are anemic (NFHS-5 via PIB, Feb 2022)."

**Narration:**

> Fifty-nine point one percent of adolescent girls in India are anemic. Three in four Indian women eat too little iron. And two point six billion people cannot afford even the cheapest healthy diet. Here is what most diet apps miss: iron on a plate is not iron in your blood. Chai blocks it. Phytates block it. A squeeze of lemon can unlock it. BioThali shows you how in seconds, with no login.

---

## 0:30 to 1:40 | Before vs After, rupee efficiency, and the chai removal aha

**On screen:**

1. 0:30 to 0:38: Start at the Before card. Say "Before: dal, roti, and chai." Scroll down to the live result card: big number **0.05 mg**, tier "Low absorption", "Plate cost ₹26", and "Per 0.5 mg absorbed iron ₹250".
2. 0:38 to 0:50: In the "Smartest next move" panel, click **Apply this fix** once (the suggestion is "Skip chai with this meal"). The result updates live: **0.21 mg**, "Plate cost ₹18", and the upgrade line shows "Saves ₹8". Let it sit for a second.
3. 0:50 to 1:08: Scroll up to the builder. Click **Soaked or sprouted**. In the food chips, tap **Fresh Lemon Squeeze** and **Amla / Indian Gooseberry**. Each tap updates the result live: 0.27 mg, then 0.40 mg, then 0.63 mg. Keep the final state visible: **0.63 mg**, "High absorption", range "0.45 to 0.81 mg", "Plate cost ₹24", "Per 0.5 mg absorbed iron ₹19", and "Effective absorption 14.0%".
4. 1:08 to 1:20: Scroll to the top hero row. Point at the yellow banner: "12.1x the estimated absorbed iron" and "Saves ₹2 vs Before". Also flash the After card: "Load this plate" has become "Open in Meal Lab", and the hero numbers for the After plate are 0.63 mg and ₹24.
5. 1:20 to 1:30: Scroll to the chart "Raw iron vs estimated absorbed iron". Trace the raw bar (4.50 mg), the absorbed bar (0.63 mg), and the range band.
6. 1:30 to 1:40: The After card now shows **Open in Meal Lab** because the lab already matches it. Click **Open in Meal Lab** on the After card once to show the one-click state, then click **Load this plate** on the Before card to reset the lab to the default Before plate for the next section. Small overlay at 1:33: "Conservative, literature-derived directional estimates. Not a blood test or diagnosis."

**Narration:**

> This is the Meal Lab. Before: dal, roti, and chai. Four milligrams of iron, but the model estimates only zero point zero five milligrams is absorbed. That is two hundred fifty rupees per half milligram absorbed. Now watch the smartest next move. Skip chai. Same food, zero point two one milligrams, and we save eight rupees. Soak the dal. Add lemon. Add amla. Zero point six three milligrams absorbed for twenty-four rupees. Nineteen rupees per half milligram. About twelve times the absorbed iron, and two rupees cheaper. These are conservative, literature-derived estimates for learning, not a lab test. The chart shows the gap between raw iron and what the body can use. That gap is the opportunity.

---

## 1:40 to 2:15 | Budget Thali, Timing, Hindi toggle, and Snack Check

Use quick jump cuts between tabs so all four highlights fit. Let each state settle for at least one second before cutting.

**On screen:**

1. 1:40 to 1:47: Click the **Budget Thali** tab. Show the default plan: "Plan cost: ₹65", "Within budget", three meal cards, and the yellow benchmark note. Click the **₹60** quick chip and let the plan and numbers update.
2. 1:47 to 1:54: Click the **Timing** tab. Show the active-day timeline. Tick **Include my prescribed IFA tablet**. The blocked area grows, the conflict-free percentage drops, and the safer windows list changes. Do not touch anything else.
3. 1:54 to 2:00: Click **हिंदी** in the header. Labels switch to Hindi on the timing screen (for example the tab row and timeline copy). Hold for about two seconds, then click **EN** to switch back.
4. 2:00 to 2:15: Click the **Snack Check** tab. Click the **Biscuits** example chip. Hold on the loading text "Checking Open Food Facts..." briefly, then show the result cards with NOVA, Nutri-Score, iron, sugar, and sodium per 100 g and the green "Smarter swap" card. If the live API is slow or offline, let the banner appear ("Offline/demo mode: showing curated sample packaged foods") and pause on it; the banner is the honest failure state.

**Narration:**

> Next, Budget Thali. Ninety rupees, vegetarian, adolescent girl. BioThali checks every meal combination that fits, then returns three meals with absorbed iron and cost. When the plan falls below the planning reference, it says so instead of hiding it. Timing shows when chai, coffee, or calcium collide with meals and a prescribed IFA tablet, and highlights safer windows. One tap switches everything to Hindi. Snack Check pulls live Open Food Facts data with a five-second timeout, and falls back to clearly labelled samples when offline.

---

## 2:15 to 2:50 | Evidence, honesty, share and print, and the school-club roadmap

**On screen:**

1. 2:15 to 2:27: Click **Evidence and method** in the header. The drawer opens. Scroll slowly past the **Verified sources (7)** list and the **Plain-math absorption rules** list, then the Method notes. Pause on the red-tinted **Medical disclaimer** card at the bottom so the line "not a medical device, does not diagnose anemia..." is readable. Close with the X button (or Escape).
2. 2:27 to 2:36: Click the **Share and Print** tab. Show the plain-text preview, click **Copy for WhatsApp or SMS** once so the **Copied** status appears. Hover or click **Open in WhatsApp** and show the button; then click **Print plan** once and show the black-on-white print preview (with the sources and disclaimer) for a beat, then cancel the print dialog.
3. 2:36 to 2:50: Return to the Meal Lab hero or keep the print preview visible. Overlay end card: "BioThali | Don't Just Count Iron. Unlock It. | biothali.vercel.app | github.com/akihikopeace102-jpg/biothali". Optional second line: "Next: a school nutrition-club kit for offline classroom use."

**Narration:**

> Every number is traceable. The Evidence drawer lists seven verified sources and nine plain-math rules. BioThali is honest about limits: it is not a diagnosis, it does not replace prescribed IFA tablets, and anemia also has non-nutritional causes like malaria, thalassemia, and fluorosis. Take it home: copy a plain-text plan for WhatsApp, or print a one-page summary with sources. Our next step is a school nutrition-club kit, so students can run this activity offline with no accounts. BioThali: don't just count iron. Unlock it.

---

## Timing check

| Section | Time window | Spoken words (approx.) |
| --- | --- | --- |
| Hook and problem | 0:00 to 0:30 | 72 |
| Before vs After and the chai aha | 0:30 to 1:40 | 117 |
| Budget, Timing, Hindi, Snack Check | 1:40 to 2:15 | 85 |
| Evidence, limits, share, roadmap | 2:15 to 2:50 | 84 |
| **Total** | **2:50** | **358** |

Read the narration aloud once with a stopwatch before recording. If you finish before 2:45, slow down slightly or add a one-second pause between sections. If you run long, cut only optional overlay text, never the medical honesty line.

## Do not do these in the video

- Do not claim BioThali diagnoses anemia, replaces IFA tablets, or gives clinical measurements.
- Do not say "clinically proven", "accurate to the milligram", or "doctor approved".
- Do not show any statistic or source that is not in the app's Evidence drawer.
- Do not speed through the Hindi toggle; give viewers a real pause to read it.
- Do not exceed 2:50 total. Trim setup, not the honesty section.
