import type { BeverageId, FoodItem } from '../types/nutrition';
import { IFCT_FOODS } from './ifctFoods';

/**
 * 22 everyday Indian foods with bilingual names and approximate typical serving values.
 *
 * ironMg, vitaminCMg, proteinG, calciumMg and the price are illustrative cooked/edible
 * serving approximations compiled for educational meal planning. They are not lab
 * measurements. Prices are editable by the user to match the local market.
 *
 * Note on ironType:
 * - 'non_heme': all iron is non-heme (plant foods and eggs; egg iron is mostly non-heme).
 * - 'mixed_heme': animal muscle food with both heme and non-heme iron (chicken).
 * - 'none': no heme iron is present. Any small iron amount still counts as non-heme.
 */
const CORE_FOODS: FoodItem[] = [
  {
    id: 'roti_wheat',
    name: { en: 'Whole Wheat Roti (2 medium)', hi: 'गेहूँ की रोटी (2)' },
    servingLabel: { en: '2 medium rotis', hi: '2 मध्यम रोटियाँ' },
    category: 'grain',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 2.2,
    ironType: 'non_heme',
    vitaminCMg: 0,
    proteinG: 5.2,
    phytateLevel: 'high',
    polyphenolBlocker: false,
    calciumMg: 20,
    defaultPriceInr: 6,
    canSproutOrSoak: false,
    note: {
      en: 'Whole wheat rotis carry phytate, which can hold back some plant iron. Pair with lemon, amla or guava.',
      hi: 'गेहूँ की रोटी में फाइटेट होता है, जो पौधों वाले आयरन का कुछ हिस्सा रोक सकता है। नींबू, आंवला या अमरूद के साथ खाएँ।',
    },
  },
  {
    id: 'rice_white',
    name: { en: 'Steamed White Rice (1 katori)', hi: 'उबले चावल (1 कटोरी)' },
    servingLabel: { en: '1 katori (about 150 g cooked)', hi: '1 कटोरी (लगभग 150 ग्राम पका हुआ)' },
    category: 'grain',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 0.4,
    ironType: 'non_heme',
    vitaminCMg: 0,
    proteinG: 2.7,
    phytateLevel: 'low',
    polyphenolBlocker: false,
    calciumMg: 10,
    defaultPriceInr: 5,
    canSproutOrSoak: false,
    note: {
      en: 'Low in iron, but gentle on the stomach and a comforting base for dal and vegetables.',
      hi: 'आयरन कम है, पर पचाने में हल्का और दाल-सब्ज़ी के साथ संतुलित आधार है।',
    },
  },
  {
    id: 'poha',
    name: { en: 'Flattened Rice / Poha (1 bowl)', hi: 'पोहा (1 कटोरी)' },
    servingLabel: { en: '1 bowl (about 150 g cooked)', hi: '1 कटोरी (लगभग 150 ग्राम पका हुआ)' },
    category: 'grain',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 2.4,
    ironType: 'non_heme',
    vitaminCMg: 0,
    proteinG: 3.0,
    phytateLevel: 'moderate',
    polyphenolBlocker: false,
    calciumMg: 15,
    defaultPriceInr: 10,
    canSproutOrSoak: false,
    note: {
      en: 'A quick breakfast with some iron. Squeeze lemon on top and add peanuts or sprouts.',
      hi: 'नाश्ते का झटपट विकल्प, थोड़ा आयरन भी देता है। ऊपर नींबू निचोड़ें और मूंगफली या अंकुरित दाल मिलाएँ।',
    },
  },
  {
    id: 'ragi_roti',
    name: { en: 'Ragi (Finger Millet) Roti (2)', hi: 'रागी की रोटी (2)' },
    servingLabel: { en: '2 medium rotis', hi: '2 मध्यम रोटियाँ' },
    category: 'grain',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 2.8,
    ironType: 'non_heme',
    vitaminCMg: 0,
    proteinG: 5.0,
    phytateLevel: 'high',
    polyphenolBlocker: false,
    calciumMg: 180,
    defaultPriceInr: 10,
    canSproutOrSoak: true,
    note: {
      en: 'Ragi is a calcium- and iron-rich millet. Soaking or sprouting the flour helps lower phytate.',
      hi: 'रागी कैल्शियम और आयरन से भरपूर अनाज है। आटा भिगोने या अंकुरित करने से फाइटेट कम होता है।',
    },
  },
  {
    id: 'bajra_roti',
    name: { en: 'Bajra (Pearl Millet) Roti (2)', hi: 'बाजरे की रोटी (2)' },
    servingLabel: { en: '2 medium rotis', hi: '2 मध्यम रोटियाँ' },
    category: 'grain',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 3.5,
    ironType: 'non_heme',
    vitaminCMg: 0,
    proteinG: 6.5,
    phytateLevel: 'high',
    polyphenolBlocker: false,
    calciumMg: 25,
    defaultPriceInr: 10,
    canSproutOrSoak: true,
    note: {
      en: 'Bajra brings iron and protein. Soaking or fermenting the dough reduces phytate.',
      hi: 'बाजरा आयरन और प्रोटीन देता है। आटा भिगोने या ख़मीर बनाने से फाइटेट घटता है।',
    },
  },
  {
    id: 'toor_dal',
    name: { en: 'Toor/Arhar Dal (1 katori cooked)', hi: 'अरहर दाल (1 कटोरी)' },
    servingLabel: { en: '1 katori cooked', hi: '1 कटोरी पकी हुई' },
    category: 'legume',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 1.8,
    ironType: 'non_heme',
    vitaminCMg: 1,
    proteinG: 6.5,
    phytateLevel: 'high',
    polyphenolBlocker: false,
    calciumMg: 30,
    defaultPriceInr: 12,
    canSproutOrSoak: true,
    note: {
      en: 'Soaking dal and discarding the water lowers phytate before cooking.',
      hi: 'दाल को भिगोकर पानी फेंकने से पकाने से पहले फाइटेट कम होता है।',
    },
  },
  {
    id: 'moong_dal',
    name: { en: 'Moong Dal (1 katori cooked)', hi: 'मूंग दाल (1 कटोरी)' },
    servingLabel: { en: '1 katori cooked', hi: '1 कटोरी पकी हुई' },
    category: 'legume',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 2.2,
    ironType: 'non_heme',
    vitaminCMg: 2,
    proteinG: 7.5,
    phytateLevel: 'moderate',
    polyphenolBlocker: false,
    calciumMg: 28,
    defaultPriceInr: 12,
    canSproutOrSoak: true,
    note: {
      en: 'Easy to digest and gentle on the gut. Sprouted moong adds Vitamin C.',
      hi: 'पचाने में आसान। अंकुरित मूंग में विटामिन C भी मिलता है।',
    },
  },
  {
    id: 'chana_kala',
    name: { en: 'Kala Chana / Black Chickpeas (1 katori)', hi: 'काला चना (1 कटोरी)' },
    servingLabel: { en: '1 katori cooked', hi: '1 कटोरी पका हुआ' },
    category: 'legume',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 3.4,
    ironType: 'non_heme',
    vitaminCMg: 2,
    proteinG: 8.5,
    phytateLevel: 'high',
    polyphenolBlocker: false,
    calciumMg: 45,
    defaultPriceInr: 12,
    canSproutOrSoak: true,
    note: {
      en: 'High in iron and protein. Soaking overnight and sprouting helps unlock more iron.',
      hi: 'आयरन और प्रोटीन से भरपूर। रात भर भिगोकर अंकुरित करने से आयरन ज़्यादा खुलता है।',
    },
  },
  {
    id: 'rajma',
    name: { en: 'Rajma / Kidney Beans (1 katori)', hi: 'राजमा (1 कटोरी)' },
    servingLabel: { en: '1 katori cooked', hi: '1 कटोरी पका हुआ' },
    category: 'legume',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 2.6,
    ironType: 'non_heme',
    vitaminCMg: 1,
    proteinG: 7.8,
    phytateLevel: 'high',
    polyphenolBlocker: false,
    calciumMg: 40,
    defaultPriceInr: 15,
    canSproutOrSoak: true,
    note: {
      en: 'Soak well and pressure cook. Serve with lemon or tomato to boost plant iron uptake.',
      hi: 'अच्छी तरह भिगोकर प्रेशर कुकर में पकाएँ। नींबू या टमाटर के साथ परोसें ताकि आयरन ज़्यादा मिले।',
    },
  },
  {
    id: 'soy_chunks',
    name: { en: 'Soy Chunks / Soya Wadi (40 g dry eq.)', hi: 'सोया चंक्स' },
    servingLabel: { en: '40 g dry (about 1 katori cooked)', hi: '40 ग्राम सूखा (लगभग 1 कटोरी पका हुआ)' },
    category: 'legume',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 3.6,
    ironType: 'non_heme',
    vitaminCMg: 0,
    proteinG: 20.0,
    phytateLevel: 'high',
    polyphenolBlocker: false,
    calciumMg: 120,
    defaultPriceInr: 12,
    canSproutOrSoak: true,
    note: {
      en: 'One of the strongest plant protein and iron options. Boil and squeeze before cooking.',
      hi: 'पौधों से मिलने वाले प्रोटीन और आयरन का बढ़िया स्रोत। पकाने से पहले उबालकर निचोड़ लें।',
    },
  },
  {
    id: 'palak',
    name: { en: 'Spinach / Palak (1 katori cooked)', hi: 'पालक की सब्ज़ी (1 कटोरी)' },
    servingLabel: { en: '1 katori cooked', hi: '1 कटोरी पकी हुई' },
    category: 'green',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 2.7,
    ironType: 'non_heme',
    vitaminCMg: 10,
    proteinG: 2.8,
    phytateLevel: 'moderate',
    polyphenolBlocker: false,
    calciumMg: 90,
    defaultPriceInr: 12,
    canSproutOrSoak: false,
    note: {
      en: 'Spinach has iron, but oxalates and polyphenols limit how much you absorb. Pair with lemon!',
      hi: 'पालक में आयरन है, पर ऑक्सलेट और पॉलीफेनॉल उसका अवशोषण कम करते हैं। नींबू के साथ खाएँ!',
    },
  },
  {
    id: 'methi',
    name: { en: 'Fenugreek Leaves / Methi (1 katori)', hi: 'मेथी की सब्ज़ी (1 कटोरी)' },
    servingLabel: { en: '1 katori cooked', hi: '1 कटोरी पकी हुई' },
    category: 'green',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 2.2,
    ironType: 'non_heme',
    vitaminCMg: 12,
    proteinG: 3.0,
    phytateLevel: 'low',
    polyphenolBlocker: false,
    calciumMg: 100,
    defaultPriceInr: 10,
    canSproutOrSoak: false,
    note: {
      en: 'Methi adds iron and Vitamin C, with less phytate than many other greens.',
      hi: 'मेथी आयरन और विटामिन C देती है, और कई सागों के मुकाबले इसमें फाइटेट कम होता है।',
    },
  },
  {
    id: 'lemon',
    name: { en: 'Fresh Lemon Squeeze (1/2 lemon)', hi: 'आधा नींबू का रस' },
    servingLabel: { en: 'Half a lemon', hi: 'आधा नींबू' },
    category: 'enhancer',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 0.1,
    ironType: 'none',
    vitaminCMg: 16,
    proteinG: 0.1,
    phytateLevel: 'none',
    polyphenolBlocker: false,
    calciumMg: 6,
    defaultPriceInr: 2,
    canSproutOrSoak: false,
    note: {
      en: 'A zero-effort Vitamin C boost that helps turn plant iron into a form your gut can absorb.',
      hi: 'थोड़ी सी मेहनत में विटामिन C, जो पौधों के आयरन को ऐसे रूप में बदलता है जिसे आंत सोख सके।',
    },
  },
  {
    id: 'amla',
    name: { en: 'Amla / Indian Gooseberry (1 medium)', hi: 'आंवला (1)' },
    servingLabel: { en: '1 medium amla', hi: '1 मध्यम आंवला' },
    category: 'enhancer',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 0.4,
    ironType: 'none',
    vitaminCMg: 90,
    proteinG: 0.3,
    phytateLevel: 'none',
    polyphenolBlocker: false,
    calciumMg: 12,
    defaultPriceInr: 4,
    canSproutOrSoak: false,
    note: {
      en: 'A Vitamin C powerhouse: one amla gives about 90 mg. Great with dal or roti.',
      hi: 'विटामिन C का ख़ज़ाना: एक आंवले में लगभग 90 मि.ग्रा. दाल या रोटी के साथ बढ़िया है।',
    },
  },
  {
    id: 'guava',
    name: { en: 'Guava / Amrood (1 medium)', hi: 'अमरूद (1)' },
    servingLabel: { en: '1 medium guava', hi: '1 मध्यम अमरूद' },
    category: 'enhancer',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 0.3,
    ironType: 'none',
    vitaminCMg: 120,
    proteinG: 1.5,
    phytateLevel: 'none',
    polyphenolBlocker: false,
    calciumMg: 18,
    defaultPriceInr: 10,
    canSproutOrSoak: false,
    note: {
      en: 'High in Vitamin C and easy to carry. Eat it with your meal to help plant iron absorption.',
      hi: 'विटामिन C से भरपूर और साथ ले जाने में आसान। भोजन के साथ खाने पर पौधों का आयरन ज़्यादा पचता है।',
    },
  },
  {
    id: 'tomato_salad',
    name: { en: 'Tomato + Raw Onion Salad (1 small bowl)', hi: 'टमाटर-प्याज सलाद' },
    servingLabel: { en: '1 small bowl (about 100 g)', hi: '1 छोटा कटोरा (लगभग 100 ग्राम)' },
    category: 'enhancer',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 0.3,
    ironType: 'none',
    vitaminCMg: 22,
    proteinG: 0.9,
    phytateLevel: 'none',
    polyphenolBlocker: false,
    calciumMg: 12,
    defaultPriceInr: 6,
    canSproutOrSoak: false,
    note: {
      en: 'Fresh salad adds Vitamin C and colour to the thali at very low cost.',
      hi: 'ताज़ा सलाद बहुत कम कीमत में विटामिन C और थाली में रंग भर देता है।',
    },
  },
  {
    id: 'egg_boiled',
    name: { en: 'Boiled Eggs (2)', hi: 'उबले अंडे (2)' },
    servingLabel: { en: '2 medium eggs', hi: '2 मध्यम अंडे' },
    category: 'animal',
    dietTags: ['eggetarian', 'mixed'],
    // Egg iron is mostly non-heme (vitellogenin-bound), so it is not counted as heme.
    ironMg: 1.8,
    ironType: 'non_heme',
    vitaminCMg: 0,
    proteinG: 12.6,
    phytateLevel: 'none',
    polyphenolBlocker: false,
    calciumMg: 50,
    defaultPriceInr: 14,
    canSproutOrSoak: false,
    note: {
      en: 'Egg protein is excellent, but egg iron is mostly non-heme, so pair with Vitamin C too.',
      hi: 'अंडे का प्रोटीन बहुत अच्छा है, पर अंडे का आयरन ज़्यादातर नॉन-हीम है, इसलिए विटामिन C के साथ भी खाएँ।',
    },
  },
  {
    id: 'chicken_curry',
    name: { en: 'Homestyle Chicken (80 g cooked)', hi: 'चिकन करी (80 ग्राम)' },
    servingLabel: { en: '80 g cooked pieces', hi: '80 ग्राम पका हुआ' },
    category: 'animal',
    dietTags: ['mixed'],
    ironMg: 1.3,
    ironType: 'mixed_heme',
    vitaminCMg: 0,
    proteinG: 22.0,
    phytateLevel: 'none',
    polyphenolBlocker: false,
    calciumMg: 15,
    defaultPriceInr: 45,
    canSproutOrSoak: false,
    note: {
      en: 'Chicken gives heme iron, which is absorbed more easily, and helps your gut take up plant iron from the same meal.',
      hi: 'चिकन में हीम आयरन है, जो आसानी से पचता है और उसी भोजन के पौधों वाले आयरन का अवशोषण भी बढ़ाता है।',
    },
  },
  {
    id: 'jaggery_til',
    name: { en: 'Roasted Peanut + Jaggery Chikki (25 g)', hi: 'मूंगफली गुड़ चिक्की' },
    servingLabel: { en: '25 g piece', hi: '25 ग्राम का टुकड़ा' },
    category: 'fortified_or_misc',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 1.2,
    ironType: 'non_heme',
    vitaminCMg: 0,
    proteinG: 4.0,
    phytateLevel: 'low',
    polyphenolBlocker: false,
    calciumMg: 20,
    defaultPriceInr: 5,
    canSproutOrSoak: false,
    note: {
      en: 'A smarter sweet snack: peanuts and jaggery bring some iron and protein. Keep the portion small.',
      hi: 'मीठे का समझदारी भरा विकल्प: मूंगफली और गुड़ थोड़ा आयरन और प्रोटीन देते हैं। मात्रा छोटी रखें।',
    },
  },
  {
    id: 'chai',
    name: { en: 'Masala Chai / Milk Tea (1 cup)', hi: 'चाय (1 कप)' },
    servingLabel: { en: '1 cup (about 150 ml)', hi: '1 कप (लगभग 150 मि.ली.)' },
    category: 'beverage',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 0,
    ironType: 'none',
    vitaminCMg: 0,
    proteinG: 1.5,
    phytateLevel: 'none',
    polyphenolBlocker: true,
    calciumMg: 60,
    defaultPriceInr: 8,
    canSproutOrSoak: false,
    note: {
      en: 'Tea polyphenols can block a large share of plant iron from food eaten around the same time.',
      hi: 'चाय के पॉलीफेनॉल उसी समय खाए भोजन के पौधों वाले आयरन का बड़ा हिस्सा रोक सकते हैं।',
    },
  },
  {
    id: 'coffee',
    name: { en: 'Filter/Instant Coffee (1 cup)', hi: 'कॉफी (1 कप)' },
    servingLabel: { en: '1 cup (about 150 ml)', hi: '1 कप (लगभग 150 मि.ली.)' },
    category: 'beverage',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 0,
    ironType: 'none',
    vitaminCMg: 0,
    proteinG: 0.5,
    phytateLevel: 'none',
    polyphenolBlocker: true,
    calciumMg: 40,
    defaultPriceInr: 10,
    canSproutOrSoak: false,
    note: {
      en: 'Coffee polyphenols also block plant iron. Leave a two-hour gap around iron-rich meals.',
      hi: 'कॉफी के पॉलीफेनॉल भी पौधों का आयरन रोकते हैं। आयरन वाले भोजन के आसपास दो घंटे का अंतर रखें।',
    },
  },
  {
    id: 'milk',
    name: { en: 'Warm Milk / Curd (1 glass/katori)', hi: 'दूध / दही' },
    servingLabel: { en: '1 glass (about 200 ml)', hi: '1 गिलास (लगभग 200 मि.ली.)' },
    category: 'beverage',
    dietTags: ['vegetarian', 'eggetarian', 'mixed'],
    ironMg: 0,
    ironType: 'none',
    vitaminCMg: 0,
    proteinG: 6.0,
    phytateLevel: 'none',
    polyphenolBlocker: false,
    calciumMg: 220,
    defaultPriceInr: 15,
    canSproutOrSoak: false,
    note: {
      en: 'Good calcium and protein, but calcium competes with iron when eaten in the same meal.',
      hi: 'कैल्शियम और प्रोटीन के लिए अच्छा, पर एक साथ खाने पर कैल्शियम आयरन से मुकाबला करता है।',
    },
  },
];

/**
 * Richer nutrition, physical serving weights and search terms for the core
 * cooked foods. Energy, fat, carbohydrate, fibre, zinc and folate are typical
 * serving approximations (the same illustrative basis as the other core
 * values above) and are used for the wider nutrition display and daily plan.
 * servingG is the approximate edible weight of one default serving.
 */
type CoreExtra = Pick<
  FoodItem,
  'energyKcal' | 'fatG' | 'carbsG' | 'fiberG' | 'zincMg' | 'folateUg' | 'servingG' | 'aliases' | 'popularity'
>;

const CORE_EXTRAS: Record<string, CoreExtra> = {
  roti_wheat: {
    energyKcal: 210, fatG: 4, carbsG: 36, fiberG: 5, zincMg: 1.2, folateUg: 40,
    servingG: 80, aliases: ['roti', 'chapati', 'phulka', 'wheat roti'], popularity: 100,
  },
  rice_white: {
    energyKcal: 195, fatG: 0.5, carbsG: 42, fiberG: 0.9, zincMg: 0.8, folateUg: 9,
    servingG: 150, aliases: ['rice', 'chawal', 'bhaat', 'steamed rice'], popularity: 100,
  },
  poha: {
    energyKcal: 220, fatG: 4.5, carbsG: 39, fiberG: 1.5, zincMg: 0.9, folateUg: 15,
    servingG: 150, aliases: ['poha', 'aval', 'flattened rice', 'chivda'], popularity: 90,
  },
  ragi_roti: {
    energyKcal: 200, fatG: 2, carbsG: 38, fiberG: 6, zincMg: 1.4, folateUg: 35,
    servingG: 80, aliases: ['ragi roti', 'finger millet roti', 'nachni roti'], popularity: 75,
  },
  bajra_roti: {
    energyKcal: 215, fatG: 3, carbsG: 37, fiberG: 6.5, zincMg: 1.7, folateUg: 40,
    servingG: 80, aliases: ['bajra roti', 'pearl millet roti'], popularity: 75,
  },
  toor_dal: {
    energyKcal: 165, fatG: 3.5, carbsG: 22, fiberG: 5.5, zincMg: 1.4, folateUg: 75,
    servingG: 150, aliases: ['toor dal', 'arhar dal', 'dal', 'tur dal'], popularity: 100,
  },
  moong_dal: {
    energyKcal: 155, fatG: 2, carbsG: 22, fiberG: 5, zincMg: 1.3, folateUg: 95,
    servingG: 150, aliases: ['moong dal', 'mung dal', 'dal'], popularity: 95,
  },
  chana_kala: {
    energyKcal: 185, fatG: 3, carbsG: 26, fiberG: 6.5, zincMg: 1.6, folateUg: 110,
    servingG: 150, aliases: ['kala chana', 'chana', 'chole', 'black chana'], popularity: 85,
  },
  rajma: {
    energyKcal: 175, fatG: 2.5, carbsG: 25, fiberG: 6.5, zincMg: 1.4, folateUg: 90,
    servingG: 150, aliases: ['rajma', 'kidney beans'], popularity: 85,
  },
  soy_chunks: {
    energyKcal: 140, fatG: 0.5, carbsG: 8, fiberG: 5.5, zincMg: 1.8, folateUg: 100,
    servingG: 40, aliases: ['soya chunks', 'soya', 'soy chunks', 'nutrela'], popularity: 80,
  },
  palak: {
    energyKcal: 45, fatG: 1, carbsG: 4.5, fiberG: 2.5, zincMg: 0.6, folateUg: 90,
    servingG: 100, aliases: ['palak', 'spinach', 'palak sabzi'], popularity: 90,
  },
  methi: {
    energyKcal: 45, fatG: 1, carbsG: 5, fiberG: 3, zincMg: 0.5, folateUg: 80,
    servingG: 100, aliases: ['methi', 'fenugreek', 'methi sabzi'], popularity: 80,
  },
  lemon: {
    energyKcal: 9, fatG: 0.1, carbsG: 3, fiberG: 0.8, zincMg: 0, folateUg: 3,
    servingG: 30, aliases: ['nimbu', 'lemon', 'neembu'], popularity: 90,
  },
  amla: {
    energyKcal: 18, fatG: 0.1, carbsG: 3.3, fiberG: 1, zincMg: 0, folateUg: 2,
    servingG: 30, aliases: ['amla', 'indian gooseberry'], popularity: 80,
  },
  guava: {
    energyKcal: 102, fatG: 1.4, carbsG: 21.5, fiberG: 7.5, zincMg: 0.4, folateUg: 74,
    servingG: 150, aliases: ['amrud', 'guava', 'amrood'], popularity: 85,
  },
  tomato_salad: {
    energyKcal: 25, fatG: 0.2, carbsG: 5, fiberG: 1.5, zincMg: 0.2, folateUg: 12,
    servingG: 100, aliases: ['salad', 'tomato salad', 'kheera', 'cucumber'], popularity: 70,
  },
  egg_boiled: {
    energyKcal: 155, fatG: 10.6, carbsG: 1.1, fiberG: 0, zincMg: 1.3, folateUg: 44,
    servingG: 100, aliases: ['egg', 'anda', 'boiled egg', 'eggs'], popularity: 90,
  },
  chicken_curry: {
    energyKcal: 150, fatG: 7, carbsG: 2, fiberG: 0.3, zincMg: 1.5, folateUg: 6,
    servingG: 80, aliases: ['chicken', 'murga', 'chicken curry'], popularity: 85,
  },
  jaggery_til: {
    energyKcal: 120, fatG: 6, carbsG: 14.5, fiberG: 1.2, zincMg: 0.8, folateUg: 8,
    servingG: 25, aliases: ['chikki', 'peanut chikki', 'gud', 'jaggery'], popularity: 65,
  },
  chai: {
    energyKcal: 60, fatG: 2, carbsG: 8, fiberG: 0, zincMg: 0.2, folateUg: 2,
    servingG: 150, aliases: ['chai', 'tea', 'masala chai'], popularity: 100,
  },
  coffee: {
    energyKcal: 40, fatG: 1.5, carbsG: 5, fiberG: 0, zincMg: 0.1, folateUg: 1,
    servingG: 150, aliases: ['coffee', 'filter coffee'], popularity: 60,
  },
  milk: {
    energyKcal: 125, fatG: 6.5, carbsG: 9.5, fiberG: 0, zincMg: 0.8, folateUg: 10,
    servingG: 200, aliases: ['doodh', 'milk', 'curd', 'dahi', 'yogurt'], popularity: 95,
  },
};

/** 22 curated everyday cooked foods, enriched with typical wider nutrition. */
export const FOODS: FoodItem[] = CORE_FOODS.map((food) => ({
  ...food,
  ...CORE_EXTRAS[food.id],
  source: 'curated',
}));

export const FOOD_BY_ID: ReadonlyMap<string, FoodItem> = new Map(FOODS.map((food) => [food.id, food]));

/** IFCT 2017 foods indexed by id, generated by scripts/build-ifct.mjs. */
export const IFCT_BY_ID: ReadonlyMap<string, FoodItem> = new Map(
  IFCT_FOODS.map((food) => [food.id, food]),
);

/** Custom foods added in this browser, registered at runtime by App. */
let customFoods: FoodItem[] = [];

export function registerCustomFoods(foods: FoodItem[]): void {
  customFoods = Array.isArray(foods) ? foods : [];
}

export function getCustomFoods(): FoodItem[] {
  return customFoods;
}

/**
 * Look up any food: the curated core list, the IFCT 2017 library, or a
 * user-added custom food. Returns undefined for unknown ids.
 */
export function getFood(id: string): FoodItem | undefined {
  const base = FOOD_BY_ID.get(id);
  if (base) return base;
  const ifct = IFCT_BY_ID.get(id);
  if (ifct) return ifct;
  return customFoods.find((food) => food.id === id);
}

/** Food items a person can put on the plate. Beverages are chosen separately. */
export const PLATE_FOODS: FoodItem[] = FOODS.filter((food) => food.category !== 'beverage');

/** IDs used for beverages in MealInput.beverage and priceOverrides. */
export const BEVERAGE_FOOD_IDS: ReadonlyArray<Exclude<BeverageId, 'none'>> = ['chai', 'coffee', 'milk'];
