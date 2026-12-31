#!/usr/bin/env node
/**
 * Builds src/data/ifctFoods.ts from the Indian Food Composition Tables 2017
 * (ICMR-NIN, Hyderabad) dataset published at github.com/nodef/ifct2017
 * (compositions/index.csv, raw values in base SI units per 100 g edible portion).
 *
 * Usage:
 *   node scripts/build-ifct.mjs                 # download (cached) and rebuild
 *   IFCT_CSV=/path/to/compositions.csv node scripts/build-ifct.mjs
 *
 * Conversions verified against the published tables:
 *   enerc kJ/100 g  -> kcal/100 g (divide by 4.184)
 *   fe/ca/zn/vitc/phytac g/100 g -> mg/100 g (x 1000)
 *   folsum g/100 g -> micrograms/100 g (x 1,000,000)
 * Oils and ghee have enerc = 0 in the dataset and fat = 100 g; their energy is
 * calculated from fat at 9 kcal/g instead of showing a false zero.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const CACHE_DIR = resolve(HERE, '.cache');
const CACHE_FILE = resolve(CACHE_DIR, 'ifct2017-compositions.csv');
const OUT_FILE = resolve(ROOT, 'src/data/ifctFoods.ts');
const SOURCE_URL = 'https://raw.githubusercontent.com/nodef/ifct2017/main/compositions/index.csv';

async function loadCsv() {
  if (process.env.IFCT_CSV) {
    return readFile(process.env.IFCT_CSV, 'utf8');
  }
  try {
    return await readFile(CACHE_FILE, 'utf8');
  } catch {
    console.log('Downloading IFCT 2017 compositions...');
    const res = await fetch(SOURCE_URL);
    if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`);
    const text = await res.text();
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(CACHE_FILE, text);
    return text;
  }
}

/** RFC 4180 CSV parser (quoted fields, escaped quotes, embedded newlines). */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows;
  return body.map((values) => {
    const obj = {};
    header.forEach((key, index) => {
      obj[key] = values[index] ?? '';
    });
    return obj;
  });
}

const num = (value) => {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
};
const round = (value, digits) => {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};
const cleanName = (value) =>
  String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s*-\s*/g, ' - ')
    .trim();

// ---------------------------------------------------------------------------
// Group rules: category, default serving (grams or millilitres), and a rough
// illustrative retail price per kg/litre. Prices are editable by the user.
// ---------------------------------------------------------------------------
const GROUPS = {
  'Cereals and Millets': { category: 'grain', serve: 50, unit: 'g', priceKg: 60, raw: true, sprout: true },
  'Grain Legumes': { category: 'legume', serve: 30, unit: 'g', priceKg: 130, raw: true, sprout: true },
  'Green Leafy Vegetables': { category: 'green', serve: 100, unit: 'g', priceKg: 40 },
  'Other Vegetables': { category: 'vegetable', serve: 100, unit: 'g', priceKg: 40 },
  'Roots and Tubers': { category: 'vegetable', serve: 100, unit: 'g', priceKg: 35 },
  Fruits: { category: 'fruit', serve: 100, unit: 'g', priceKg: 100 },
  'Condiments and Spices': { category: 'spice', serve: 5, unit: 'g', priceKg: 400 },
  'Nuts and Oil Seeds': { category: 'nut_seed', serve: 15, unit: 'g', priceKg: 900 },
  'Edible Oils and Fats': { category: 'fat', serve: 5, unit: 'g', priceKg: 220 },
  'Milk and Milk Products': { category: 'dairy', serve: 100, unit: 'g', priceKg: 100 },
  'Animal Meat': { category: 'animal', serve: 100, unit: 'g', priceKg: 350 },
  Poultry: { category: 'animal', serve: 100, unit: 'g', priceKg: 260 },
  'Egg and Egg Products': { category: 'animal', serve: 100, unit: 'g', priceKg: 140 },
  'Marine Fish': { category: 'fish', serve: 100, unit: 'g', priceKg: 280 },
  'Fresh Water Fish and Shellfish': { category: 'fish', serve: 100, unit: 'g', priceKg: 240 },
  'Marine Shellfish': { category: 'fish', serve: 100, unit: 'g', priceKg: 350 },
  'Marine Mollusks': { category: 'fish', serve: 100, unit: 'g', priceKg: 300 },
  Sugars: { category: 'sweetener', serve: 20, unit: 'g', priceKg: 60 },
  Mushrooms: { category: 'vegetable', serve: 100, unit: 'g', priceKg: 200 },
  'Miscellaneous Foods': { category: 'fortified_or_misc', serve: 100, unit: 'ml', priceKg: 60 },
};

// Per-code serving / price overrides.
const OVERRIDES = {
  L001: { serve: 200, unit: 'ml', priceKg: 60 },
  L002: { serve: 200, unit: 'ml', priceKg: 60 },
  L003: { serve: 50, priceKg: 400 },
  L004: { serve: 50, priceKg: 350 },
  I001: { serve: 20, priceKg: 80 },
  I002: { serve: 200, unit: 'ml', priceKg: 20 },
  K001: { serve: 150, unit: 'ml', priceKg: 80 },
  K002: { serve: 200, unit: 'ml', priceKg: 40 },
  T013: { serve: 5, priceKg: 600 },
};

// ---------------------------------------------------------------------------
// Hindi (Devanagari) names, Hinglish search aliases and a popularity score.
// Matching is on the IFCT English name, first pattern wins.
// ---------------------------------------------------------------------------
const D = [
  // Cereals and millets
  [/^Amaranth seed/i, 'राजगीरा', ['rajgira', 'ramdana', 'amaranth'], 50],
  [/^Bajra$/i, 'बाजरा', ['bajra', 'pearl millet'], 90],
  [/^Barley$/i, 'जौ', ['jau', 'barley'], 50],
  [/^Jowar$/i, 'ज्वार', ['jowar', 'sorghum'], 80],
  [/^Maize, dry/i, 'मक्का', ['makka', 'makai', 'maize', 'corn'], 70],
  [/^Maize, tender/i, 'मक्का (कोमल)', ['makka', 'bhutta', 'baby corn', 'sweet corn'], 50],
  [/^Quinoa$/i, 'क्विनोआ', ['quinoa'], 45],
  [/^Ragi$/i, 'रागी', ['ragi', 'finger millet', 'nachni', 'mandua'], 90],
  [/^Rice, flakes/i, 'पोहा', ['poha', 'chivda', 'aval', 'flattened rice'], 95],
  [/^Rice, puffed/i, 'मुरमुरे', ['murmura', 'puffed rice', 'churmuri'], 60],
  [/^Rice, raw, brown/i, 'ब्राउन चावल', ['brown rice', 'chawal'], 65],
  [/^Rice, parboiled/i, 'उसना चावल', ['usna chawal', 'parboiled rice', 'sela chawal'], 65],
  [/^Rice, raw, milled/i, 'चावल', ['chawal', 'rice', 'raw rice', 'safed chawal'], 100],
  [/^Samai$/i, 'सामई', ['samai', 'little millet'], 35],
  [/^Varagu$/i, 'वारगु', ['varagu', 'kodo millet'], 30],
  [/^Wheat flour, refined/i, 'मैदा', ['maida', 'refined flour'], 80],
  [/^Wheat flour, atta/i, 'गेहूँ का आटा', ['atta', 'wheat flour', 'gehun'], 100],
  [/^Wheat, whole/i, 'गेहूँ', ['gehun', 'wheat'], 85],
  [/^Wheat, bulgur/i, 'दलिया', ['dalia', 'bulgur', 'broken wheat'], 75],
  [/^Wheat, semolina/i, 'सूजी', ['suji', 'sooji', 'rava', 'semolina'], 80],
  [/^Wheat, vermicelli/i, 'सेवईं', ['sevai', 'sewai', 'vermicelli'], 50],
  // Legumes
  [/^Bengal gram, dal/i, 'चने की दाल', ['chana dal', 'chane ki dal', 'bengal gram dal'], 95],
  [/^Bengal gram, whole/i, 'काला चना', ['kala chana', 'chana', 'bengal gram', 'kabuli chana'], 90],
  [/^Black gram, dal/i, 'उड़द दाल', ['urad dal', 'udad dal', 'black gram dal'], 85],
  [/^Black gram, whole/i, 'उड़द', ['urad', 'black gram whole'], 60],
  [/^Cowpea/i, 'लोबिया', ['lobia', 'cowpea', 'rongi'], 75],
  [/^Field bean/i, 'सेम', ['sem', 'field bean', 'hyacinth bean'], 50],
  [/^Green gram, dal/i, 'मूंग दाल', ['moong dal', 'mung dal', 'green gram dal'], 100],
  [/^Green gram, whole/i, 'मूंग', ['moong', 'mung', 'green gram'], 85],
  [/^Horse gram/i, 'कुलथी', ['kulthi', 'horse gram', 'kollu'], 45],
  [/^Lentil, dal/i, 'मसूर दाल', ['masoor dal', 'lentil dal'], 95],
  [/^Lentil, whole/i, 'मसूर', ['masoor', 'whole lentil'], 65],
  [/^Moth bean/i, 'मोठ', ['moth', 'moth bean'], 35],
  [/^Peas, dry/i, 'सूखी मटर', ['sukhi matar', 'dry peas', 'matar'], 60],
  [/^Rajmah/i, 'राजमा', ['rajma', 'kidney beans'], 95],
  [/^Red gram, dal/i, 'अरहर दाल', ['toor dal', 'arhar dal', 'tur dal', 'red gram dal'], 100],
  [/^Red gram, whole/i, 'अरहर', ['arhar', 'toor', 'red gram whole'], 55],
  [/^Ricebean/i, 'राइसबीन', ['ricebean'], 25],
  [/^Soya bean/i, 'सोयाबीन', ['soya', 'soybean', 'soy'], 75],
  // Roots and tubers
  [/^Beetroot$/i, 'चुकंदर', ['chukandar', 'beetroot'], 65],
  [/^Carrot/i, 'गाजर', ['gajar', 'carrot'], 85],
  [/^Colocasia, stem/i, 'अरबी का डंठल', ['arbi stem', 'colocasia stem'], 25],
  [/^Colocasia$/i, 'अरबी', ['arbi', 'colocasia', 'taro'], 70],
  [/^Lotus root/i, 'कमल ककड़ी', ['kamal kakdi', 'lotus root'], 35],
  [/^Potato/i, 'आलू', ['aloo', 'alu', 'potato', 'batata'], 100],
  [/^Radish/i, 'मूली', ['mooli', 'muli', 'radish', 'daikon'], 80],
  [/^Sweet potato/i, 'शकरकंद', ['shakarkand', 'sweet potato'], 75],
  [/^Tapioca$/i, 'कसावा', ['tapioca', 'kasava', 'kandam'], 35],
  [/^Water Chestnut$/i, 'सिंघाड़ा', ['singhada', 'water chestnut'], 45],
  [/^Yam/i, 'सूरन', ['yam', 'zimikand', 'sooran'], 40],
  // Dairy, sugars, misc
  [/^Milk, whole, Buffalo/i, 'भैंस का दूध', ['bhains ka doodh', 'buffalo milk', 'doodh', 'milk'], 85],
  [/^Milk, whole, Cow/i, 'गाय का दूध', ['gai ka doodh', 'cow milk', 'doodh', 'milk'], 100],
  [/^Paneer$/i, 'पनीर', ['paneer', 'cottage cheese', 'chhena'], 100],
  [/^Khoa$/i, 'खोया', ['khoa', 'mawa', 'khoya'], 60],
  [/^Jaggery, cane/i, 'गुड़', ['gud', 'gur', 'jaggery'], 85],
  [/^Sugarcane, juice/i, 'गन्ने का रस', ['ganne ka ras', 'sugarcane juice'], 50],
  [/^Toddy$/i, 'ताड़ी', ['toddy', 'tadi'], 10],
  [/^Coconut water/i, 'नारियल पानी', ['nariyal pani', 'coconut water'], 60],
  // Eggs
  [/^Egg, poultry, whole, raw/i, 'अंडा (कच्चा)', ['anda', 'egg'], 80],
  [/^Egg, poultry, whole, boiled/i, 'उबला अंडा', ['ubla anda', 'boiled egg', 'anda'], 90],
  [/^Egg, country hen, whole, raw/i, 'देसी अंडा (कच्चा)', ['desi anda', 'country egg'], 55],
  [/^Egg, country hen, whole, boiled/i, 'देसी उबला अंडा', ['desi anda', 'boiled egg'], 65],
  [/^Egg, .*white, boiled/i, 'अंडे की सफेदी (उबली)', ['egg white', 'anda safedi'], 45],
  [/^Egg, .*white/i, 'अंडे की सफेदी', ['egg white', 'anda safedi'], 40],
  [/^Egg, .*yolk, boiled/i, 'अंडे की ज़र्दी (उबली)', ['egg yolk', 'anda zardi'], 45],
  [/^Egg, .*yolk/i, 'अंडे की ज़र्दी', ['egg yolk', 'anda zardi'], 40],
  [/^Egg, duck/i, 'बत्तख का अंडा', ['duck egg', 'batakh ka anda'], 30],
  [/^Egg, quial/i, 'बटेर का अंडा', ['quail egg', 'bater ka anda'], 30],
  [/omlet/i, 'अंडा ऑमलेट', ['omelette', 'omlet', 'anda bhurji'], 50],
  // Nuts and oil seeds
  [/^Almond$/i, 'बादाम', ['badam', 'almond'], 90],
  [/^Arecanut/i, 'सुपारी', ['supari', 'arecanut', 'betel nut'], 25],
  [/^Cashew nut/i, 'काजू', ['kaju', 'cashew'], 85],
  [/^Coconut, kernel/i, 'नारियल', ['nariyal', 'coconut', 'khopra'], 80],
  [/^Garden cress, seeds/i, 'आलिव बीज', ['halim', 'aliv', 'garden cress seeds'], 55],
  [/^Gingelly seeds/i, 'तिल', ['til', 'sesame', 'tal'], 85],
  [/^Ground nut/i, 'मूंगफली', ['moongphali', 'mungfali', 'peanut', 'groundnut'], 95],
  [/^Mustard seeds/i, 'सरसों', ['sarson', 'mustard seeds', 'rai'], 80],
  [/^Linseeds/i, 'अलसी', ['alsi', 'flaxseed', 'linseed'], 65],
  [/^Niger seeds/i, 'रामतिल', ['ramtil', 'niger seeds'], 30],
  [/^Pine seeds/i, 'चिलगोज़ा', ['chilgoza', 'pine nuts'], 30],
  [/^Pistachio/i, 'पिस्ता', ['pista', 'pistachio'], 60],
  [/^Safflower seeds/i, 'कुसुम बीज', ['kusum', 'safflower seeds'], 20],
  [/^Sunflower seeds/i, 'सूरजमुखी के बीज', ['surajmukhi', 'sunflower seeds'], 45],
  [/^Walnut$/i, 'अखरोट', ['akhrot', 'walnut'], 75],
  // Oils and fats
  [/^Coconut oil/i, 'नारियल तेल', ['nariyal tel', 'coconut oil'], 60],
  [/^Corn oil/i, 'मक्के का तेल', ['makka tel', 'corn oil'], 30],
  [/^Cotton seed oil/i, 'बिनौला तेल', ['binaula tel', 'cottonseed oil'], 30],
  [/^Gingelly oil/i, 'तिल का तेल', ['til ka tel', 'sesame oil'], 55],
  [/^Groundnut oil/i, 'मूंगफली का तेल', ['moongphali tel', 'groundnut oil', 'peanut oil'], 65],
  [/^Mustard oil/i, 'सरसों का तेल', ['sarson ka tel', 'mustard oil'], 85],
  [/^Palm oil/i, 'पाम तेल', ['palm oil'], 20],
  [/^Rice bran oil/i, 'चावल की भूसी का तेल', ['rice bran oil'], 50],
  [/^Safflower oil/i, 'कुसुम तेल', ['safflower oil'], 25],
  [/^Soyabean oil/i, 'सोयाबीन तेल', ['soya tel', 'soybean oil'], 55],
  [/^Sunflower oil/i, 'सूरजमुखी तेल', ['sunflower oil'], 65],
  [/^Ghee$/i, 'घी', ['ghee', 'desi ghee'], 95],
  [/^Vanaspati/i, 'वनस्पति', ['vanaspati', 'dalda'], 45],
  // Other vegetables
  [/^Ash gourd/i, 'पेठा', ['petha', 'ash gourd', 'winter melon'], 35],
  [/^Bitter gourd/i, 'करेला', ['karela', 'bitter gourd'], 75],
  [/^Bottle gourd/i, 'लौकी', ['lauki', 'ghiya', 'bottle gourd'], 80],
  [/^Brinjal/i, 'बैंगन', ['baingan', 'brinjal', 'eggplant', 'aubergine'], 80],
  [/^Broad beans/i, 'बकला', ['bakla', 'broad beans', 'fava beans'], 35],
  [/^Capsicum, green/i, 'हरी शिमला मिर्च', ['shimla mirch', 'capsicum', 'green bell pepper'], 75],
  [/^Capsicum, red/i, 'लाल शिमला मिर्च', ['red capsicum', 'red bell pepper'], 55],
  [/^Capsicum, yellow/i, 'पीली शिमला मिर्च', ['yellow capsicum', 'yellow bell pepper'], 45],
  [/^Cauliflower$/i, 'फूलगोभी', ['phool gobhi', 'gobi', 'cauliflower'], 90],
  [/^Celery/i, 'सेलरी', ['celery'], 25],
  [/^Cho-cho-marrow/i, 'चायोट', ['chayote', 'chow chow'], 25],
  [/^Cluster beans/i, 'ग्वार फली', ['gwar phali', 'cluster beans', 'guar'], 55],
  [/^Corn, baby/i, 'बेबी कॉर्न', ['baby corn'], 35],
  [/^Cucumber/i, 'खीरा', ['kheera', 'cucumber'], 75],
  [/^Drumstick, leaves|^Drumstick leaves/i, 'सहजन के पत्ते', ['sahjan patta', 'moringa leaves', 'drumstick leaves'], 55],
  [/^Drumstick$/i, 'सहजन', ['sahjan', 'drumstick', 'moringa'], 60],
  [/^Field beans, tender/i, 'पापड़ी', ['papdi', 'field beans', 'sem'], 35],
  [/^French beans/i, 'फ्रेंच बीन्स', ['french beans', 'beans'], 60],
  [/^Jack fruit, raw/i, 'कच्चा कटहल', ['kathal', 'jackfruit', 'katahal'], 55],
  [/^Jack fruit, seeds/i, 'कटहल के बीज', ['kathal ke beej', 'jackfruit seeds'], 25],
  [/^Knol - Khol$/i, 'गाँठ गोभी', ['knol khol', 'ganth gobhi', 'kohlrabi'], 35],
  [/^Kovai/i, 'कुंदरू', ['kundru', 'tindora', 'ivy gourd', 'kovai'], 45],
  [/^Ladies finger/i, 'भिंडी', ['bhindi', 'okra', 'lady finger'], 85],
  [/^Mango, green, raw/i, 'कच्चा आम', ['kachcha aam', 'raw mango', 'aam'], 70],
  [/^Onion, stalk/i, 'हरा प्याज़', ['hara pyaz', 'spring onion', 'onion stalk'], 55],
  [/^Onion, big/i, 'प्याज़', ['pyaz', 'onion', 'kanda'], 100],
  [/^Onion, small/i, 'छोटा प्याज़', ['chota pyaz', 'shallot', 'sambar onion'], 60],
  [/^Papaya, raw/i, 'कच्चा पपीता', ['kachcha papita', 'raw papaya'], 45],
  [/^Parwar/i, 'परवल', ['parwal', 'parwar', 'pointed gourd'], 50],
  [/^Peas, fresh/i, 'हरी मटर', ['hari matar', 'peas', 'green peas'], 80],
  [/^Plantain, flower/i, 'केले का फूल', ['kela phool', 'banana flower'], 35],
  [/^Plantain, green/i, 'कच्चा केला', ['kachcha kela', 'raw banana', 'plantain'], 55],
  [/^Plantain, stem/i, 'केले का तना', ['kela tana', 'banana stem'], 25],
  [/^Pumpkin, green/i, 'कद्दू (हरा)', ['kaddu', 'pumpkin'], 70],
  [/^Pumpkin, orange/i, 'कद्दू (नारंगी)', ['kaddu', 'pumpkin'], 55],
  [/^Red gram, tender/i, 'अरहर की फली', ['arhar phali', 'pigeon pea pods'], 25],
  [/^Ridge gourd/i, 'तोरई', ['tori', 'turai', 'ridge gourd'], 70],
  [/^Snake gourd/i, 'चिचिंडा', ['chichinda', 'snake gourd'], 45],
  [/^Tinda, tender/i, 'टिंडा', ['tinda', 'apple gourd'], 50],
  [/^Tomato, green/i, 'हरा टमाटर', ['hara tamatar', 'green tomato'], 35],
  [/^Tomato, ripe/i, 'टमाटर', ['tamatar', 'tomato'], 100],
  [/^Zucchini/i, 'ज़ुकीनी', ['zucchini'], 35],
  // Green leafy vegetables
  [/^Agathi leaves/i, 'अगस्ती के पत्ते', ['agathi', 'agasti'], 20],
  [/^Amaranth leaves/i, 'चौलाई', ['chaulai', 'lal saag', 'amaranth leaves'], 75],
  [/^Amaranth, spinous/i, 'कंटेली चौलाई', ['kateli chaulai', 'spiny amaranth'], 30],
  [/^Basella leaves/i, 'पोई साग', ['poi saag', 'basella', 'malabar spinach'], 50],
  [/^Bathua leaves/i, 'बथुआ', ['bathua', 'chenopodium'], 65],
  [/^Beetroot leaves/i, 'चुकंदर के पत्ते', ['chukandar saag', 'beet greens'], 30],
  [/^Betel leaves/i, 'पान के पत्ते', ['paan', 'betel leaves'], 25],
  [/^Brussels sprouts/i, 'ब्रसेल्स स्प्राउट्स', ['brussels sprouts'], 20],
  [/^Cabbage, Chinese/i, 'चाइनीज़ पत्तागोभी', ['chinese cabbage'], 25],
  [/^Cabbage, collard greens/i, 'कॉलार्ड ग्रीन्स', ['collard greens'], 20],
  [/^Cabbage, green/i, 'पत्तागोभी', ['patta gobhi', 'cabbage'], 85],
  [/^Cabbage, violet/i, 'लाल पत्तागोभी', ['red cabbage', 'violet cabbage'], 35],
  [/^Cauliflower leaves/i, 'फूलगोभी के पत्ते', ['gobhi patta', 'cauliflower leaves'], 30],
  [/^Colocasia leaves/i, 'अरबी के पत्ते', ['arbi patta', 'colocasia leaves'], 40],
  [/^Fenugreek leaves/i, 'मेथी', ['methi', 'fenugreek leaves'], 90],
  [/^Garden cress$/i, 'हलीम साग', ['halim saag', 'garden cress'], 40],
  [/^Gogu leaves/i, 'गोगू साग', ['gogu', 'gongura'], 25],
  [/^Knol-Khol, leaves/i, 'गाँठ गोभी के पत्ते', ['knol khol leaves'], 20],
  [/^Lettuce/i, 'सलाद पत्ती', ['lettuce', 'salad patti'], 35],
  [/^Mustard leaves/i, 'सरसों का साग', ['sarson ka saag', 'mustard greens'], 85],
  [/^Pak Choi/i, 'पाक चॉय', ['pak choi', 'bok choy'], 20],
  [/^Parsley/i, 'पार्सली', ['parsley', 'ajmod'], 25],
  [/^Ponnaganni/i, 'पोन्नंगन्नी', ['ponnaganni', 'kenaf leaves'], 15],
  [/^Pumpkin leaves/i, 'कद्दू के पत्ते', ['kaddu ke patte', 'pumpkin leaves'], 20],
  [/^Radish leaves/i, 'मूली के पत्ते', ['mooli ke patte', 'radish greens'], 35],
  [/^Rumex leaves/i, 'खट्टी पालक', ['khatti palak', 'rumex'], 20],
  [/^Spinach$/i, 'पालक', ['palak', 'spinach'], 100],
  [/^Tamarind leaves/i, 'इमली के पत्ते', ['imli ke patte', 'tamarind leaves'], 20],
  // Fruits
  [/^Apple/i, 'सेब', ['seb', 'apple'], 85],
  [/^Apricot, dried/i, 'सूखी खुबानी', ['khubani', 'dried apricot'], 45],
  [/^Apricot/i, 'खुबानी', ['khubani', 'apricot'], 35],
  [/^Avocado/i, 'एवोकाडो', ['avocado'], 40],
  [/^Bael fruit/i, 'बेल', ['bael', 'bel'], 40],
  [/^Banana/i, 'केला', ['kela', 'banana'], 95],
  [/^Black berry/i, 'ब्लैक बेरी', ['blackberry', 'black berry'], 20],
  [/^Cherries/i, 'चेरी', ['cherry', 'cherries'], 35],
  [/^Currants, black/i, 'किशमिश (काली)', ['black currant', 'kishmish'], 25],
  [/^Custard apple/i, 'सीताफल', ['sitaphal', 'custard apple', 'sharifa'], 60],
  [/^Dates, dry/i, 'खजूर', ['khajoor', 'khajur', 'dates'], 65],
  [/^Dates, processed/i, 'खजूर (प्रोसेस्ड)', ['khajoor', 'dates'], 30],
  [/^Fig$/i, 'अंजीर', ['anjeer', 'fig'], 45],
  [/^Goosberry/i, 'आंवला', ['amla', 'gooseberry', 'indian gooseberry'], 95],
  [/^Grapes/i, 'अंगूर', ['angoor', 'grapes'], 80],
  [/^Guava/i, 'अमरूद', ['amrud', 'amrood', 'guava'], 95],
  [/^Jack fruit, ripe/i, 'पका कटहल', ['kathal', 'ripe jackfruit'], 50],
  [/^Jambu fruit/i, 'जामुन', ['jamun', 'jambu', 'java plum'], 65],
  [/^Karonda fruit/i, 'करोंदा', ['karonda', 'carissa'], 30],
  [/^Lemon, juice/i, 'नींबू का रस', ['nimbu', 'neembu', 'lemon', 'lemon juice'], 95],
  [/^Lime, sweet/i, 'मौसंबी', ['mosambi', 'sweet lime'], 55],
  [/^Litchi/i, 'लीची', ['litchi', 'lychee'], 60],
  [/^Mango, ripe/i, 'आम', ['aam', 'mango'], 95],
  [/^Mangosteen/i, 'मैंगोस्टीन', ['mangosteen'], 20],
  [/^Manila tamarind/i, 'विलायती इमली', ['manila tamarind', 'vilayati imli'], 20],
  [/^Musk melon/i, 'खरबूजा', ['kharbuja', 'muskmelon'], 65],
  [/^Orange, pulp/i, 'संतरा', ['santra', 'orange'], 80],
  [/^Palm fruit/i, 'ताड़ गोला', ['palm fruit', 'targola'], 20],
  [/^Papaya, ripe/i, 'पपीता', ['papita', 'papaya'], 80],
  [/^Peach$/i, 'आड़ू', ['aadu', 'peach'], 40],
  [/^Pear$/i, 'नाशपाती', ['nashpati', 'pear'], 55],
  [/^Phalsa/i, 'फालसा', ['phalsa'], 25],
  [/^Pineapple/i, 'अनानास', ['ananas', 'pineapple'], 70],
  [/^Plum$/i, 'आलूबुखारा', ['aloo bukhara', 'plum'], 45],
  [/^Pomegranate/i, 'अनार', ['anaar', 'anar', 'pomegranate'], 80],
  [/^Pummelo/i, 'चकोतरा', ['chakotra', 'pummelo'], 30],
  [/^Raisins/i, 'किशमिश', ['kishmish', 'raisins'], 65],
  [/^Rambutan/i, 'रामबूटन', ['rambutan'], 15],
  [/^Sapota/i, 'चीकू', ['chikoo', 'sapota'], 65],
  [/^Soursop/i, 'सोरसॉप', ['soursop'], 15],
  [/^Star fruit/i, 'कमरख', ['kamrakh', 'star fruit'], 25],
  [/^Strawberry/i, 'स्ट्रॉबेरी', ['strawberry'], 45],
  [/^Tamarind, pulp/i, 'इमली', ['imli', 'tamarind'], 70],
  [/^Water melon/i, 'तरबूज', ['tarbooz', 'watermelon'], 75],
  [/^Wood apple/i, 'कैथ', ['kaith', 'wood apple'], 30],
  [/^Zizyphus/i, 'बेर', ['ber', 'zizyphus', 'jujube'], 45],
  // Condiments and spices
  [/^Chillies, green/i, 'हरी मिर्च', ['hari mirch', 'green chilli', 'mirchi'], 85],
  [/^Coriander leaves/i, 'धनिया के पत्ते', ['dhaniya patta', 'coriander leaves', 'cilantro'], 80],
  [/^Curry leaves/i, 'करी पत्ता', ['kadi patta', 'curry leaves', 'meetha neem'], 65],
  [/^Garlic/i, 'लहसुन', ['lahsun', 'lehsun', 'garlic'], 90],
  [/^Ginger, fresh/i, 'अदरक', ['adrak', 'ginger'], 85],
  [/^Mango ginger/i, 'आम आदरख', ['aam ada', 'mango ginger'], 15],
  [/^Mint leaves/i, 'पुदीना', ['pudina', 'mint'], 75],
  [/^Asafoetida/i, 'हींग', ['heeng', 'hing', 'asafoetida'], 70],
  [/^Cardamom, green/i, 'हरी इलायची', ['elaichi', 'choti elaichi', 'green cardamom'], 60],
  [/^Cardamom, black/i, 'काली इलायची', ['badi elaichi', 'black cardamom'], 40],
  [/^Chillies, red/i, 'सूखी लाल मिर्च', ['lal mirch', 'red chilli', 'mirchi'], 75],
  [/^Cloves/i, 'लौंग', ['laung', 'cloves'], 55],
  [/^Coriander seeds/i, 'धनिया', ['dhaniya', 'dhania', 'coriander seeds'], 75],
  [/^Cumin seeds/i, 'जीरा', ['jeera', 'zeera', 'cumin'], 85],
  [/^Fenugreek seeds/i, 'मेथी के दाने', ['methi dana', 'fenugreek seeds'], 55],
  [/^Mace$/i, 'जावित्री', ['javitri', 'mace'], 30],
  [/^Nutmeg/i, 'जायफल', ['jaiphal', 'nutmeg'], 40],
  [/^Omum/i, 'अजवायन', ['ajwain', 'ajowan', 'carom seeds'], 65],
  [/^Pippali/i, 'पिप्पली', ['pippali', 'long pepper'], 20],
  [/^Pepper, black/i, 'काली मिर्च', ['kali mirch', 'black pepper'], 70],
  [/^Poppy seeds/i, 'खसखस', ['khas khas', 'poppy seeds'], 45],
  [/^Turmeric powder/i, 'हल्दी', ['haldi', 'turmeric'], 85],
  // Mushrooms
  [/^Button mushroom/i, 'मशरूम', ['mushroom', 'button mushroom'], 50],
  [/^Chicken mushroom/i, 'चिकन मशरूम', ['mushroom', 'chicken mushroom'], 20],
  [/^Shiitake mushroom/i, 'शिटाके मशरूम', ['mushroom', 'shiitake'], 20],
  [/^Oyster mushroom/i, 'ऑयस्टर मशरूम', ['mushroom', 'oyster mushroom'], 20],
];

function lookup(name) {
  for (const [pattern, hi, aliases, pop] of D) {
    if (pattern.test(name)) return { hi, aliases, pop };
  }
  return { hi: '', aliases: [], pop: 0 };
}

function hNameFromLang(lang) {
  const match = /(?:^|;\s*)H\.\s*([^;]+)/.exec(lang || '');
  return match ? match[1].trim() : '';
}

function dietTagsFor(tags) {
  if (/\bvegetarian\b/.test(tags)) return ['vegetarian', 'eggetarian', 'mixed'];
  if (/\beggetarian\b/.test(tags)) return ['eggetarian', 'mixed'];
  return ['mixed'];
}

const FRESH_ANIMAL_GROUPS = new Set([
  'Animal Meat',
  'Poultry',
  'Marine Fish',
  'Fresh Water Fish and Shellfish',
  'Marine Shellfish',
  'Marine Mollusks',
]);

const csv = await loadCsv();
const rows = parseCsv(csv);
if (rows.length < 500) throw new Error(`Unexpected IFCT row count: ${rows.length}`);

const generated = rows.map((row) => {
  const group = GROUPS[row.grup];
  if (!group) throw new Error(`Unmapped IFCT group: ${row.grup}`);
  const override = OVERRIDES[row.code] || {};
  const servingG = override.serve ?? group.serve;
  const unit = override.unit ?? group.unit ?? 'g';
  const priceKg = override.priceKg ?? group.priceKg;

  const per = servingG / 100;
  const ironPer100 = num(row.fe) * 1000;
  const vitCPer100 = num(row.vitc) * 1000;
  const calciumPer100 = num(row.ca) * 1000;
  const zincPer100 = num(row.zn) * 1000;
  const phytatePer100 = num(row.phytac) * 1000;
  const folatePer100 = num(row.folsum) * 1_000_000;
  const fatPer100 = num(row.fatce);
  let energyPer100 = num(row.enerc) / 4.184;
  if (energyPer100 === 0 && fatPer100 > 0) energyPer100 = fatPer100 * 9;

  const ironMg = round(ironPer100 * per, 2);
  const vitaminCMg = round(vitCPer100 * per, 2);
  const calciumMg = round(calciumPer100 * per, 2);
  const zincMg = round(zincPer100 * per, 2);
  const phytateMg = round(phytatePer100 * per, 0);
  const folateUg = round(folatePer100 * per, 0);
  const energyKcal = round(energyPer100 * per, 1);
  const proteinG = round(num(row.protcnt) * per, 2);
  const fatG = round(fatPer100 * per, 2);
  const carbsG = round(num(row.choavldf) * per, 2);
  const fiberG = round(num(row.fibtg) * per, 2);

  const phytateLevel = phytateMg >= 150 ? 'high' : phytateMg >= 50 ? 'moderate' : phytateMg >= 10 ? 'low' : 'none';
  const isFlesh = FRESH_ANIMAL_GROUPS.has(row.grup);
  const ironType = isFlesh ? 'mixed_heme' : ironMg > 0 ? 'non_heme' : 'none';
  const dietTags = dietTagsFor(row.tags || '');
  const mapped = lookup(cleanName(row.name));
  const hName = hNameFromLang(row.lang);
  const en = cleanName(row.name);
  const hi = mapped.hi || hName || en;
  const localNames = String(row.lang || '').replace(/\s+/g, ' ').trim();
  const aliases = [...new Set([...mapped.aliases, ...(hName ? [hName] : [])].filter(Boolean))];
  const price = Math.max(1, Math.round((priceKg * servingG) / 1000));
  const labelEn = group.raw
    ? `1 serving (${servingG} ${unit} raw)`
    : `1 serving (${servingG} ${unit})`;
  const labelHi = group.raw
    ? `1 परोस (${servingG} ${unit === 'ml' ? 'मि.ली.' : 'ग्राम'} सूखा)`
    : `1 परोस (${servingG} ${unit === 'ml' ? 'मि.ली.' : 'ग्राम'})`;

  return {
    id: `ifct_${row.code.toLowerCase()}`,
    sourceCode: row.code,
    name: { en, hi },
    servingLabel: { en: labelEn, hi: labelHi },
    category: group.category,
    dietTags,
    ironMg,
    ironType,
    vitaminCMg,
    proteinG,
    phytateLevel,
    polyphenolBlocker: false,
    calciumMg,
    defaultPriceInr: price,
    canSproutOrSoak: Boolean(group.sprout),
    note: {
      en: 'IFCT 2017 composition for this serving (values per 100 g scaled by serving weight). Change the portion to match what you eat.',
      hi: 'IFCT 2017 का संगठन, इस परोस के लिए (प्रति 100 ग्राम मान परोस के वज़न से बदला गया)। जितना खाते हैं उसी हिसाब से मात्रा बदलें।',
    },
    energyKcal,
    fatG,
    carbsG,
    fiberG,
    zincMg,
    folateUg,
    phytateMg,
    servingG,
    source: 'ifct2017',
    aliases,
    localNames,
    popularity: mapped.pop,
  };
});

// Compact tuple rows keep the generated module small.
const DIET = { all: 0, egg: 1, mixed: 2 };
const IRON_TYPE = { none: 0, non_heme: 1, mixed_heme: 2 };
const PHYTATE = { none: 0, low: 1, moderate: 2, high: 3 };
const tuples = generated.map((f) => [
  f.sourceCode,
  f.name.en,
  f.name.hi,
  f.aliases.join(' | '),
  f.localNames,
  f.category,
  f.dietTags.length === 3 ? DIET.all : f.dietTags.includes('eggetarian') ? DIET.egg : DIET.mixed,
  f.ironMg,
  IRON_TYPE[f.ironType],
  f.vitaminCMg,
  f.proteinG,
  PHYTATE[f.phytateLevel],
  f.calciumMg,
  f.defaultPriceInr,
  f.energyKcal,
  f.fatG,
  f.carbsG,
  f.fiberG,
  f.zincMg,
  f.folateUg,
  f.phytateMg,
  f.servingG,
  / raw\)/.test(f.servingLabel.en) ? 1 : 0,
  f.canSproutOrSoak ? 1 : 0,
  f.popularity,
]);

const header = `// AUTO-GENERATED by scripts/build-ifct.mjs. Do not edit by hand.
//
// Source: Indian Food Composition Tables 2017, ICMR-NIN, Hyderabad.
// Dataset: https://github.com/nodef/ifct2017 (compositions/index.csv).
// Values are per serving: IFCT per-100 g values scaled to the serving grams.
// Energy for oils and ghee (enerc = 0 in the dataset) is calculated from fat.
// Devanagari names are curated for common foods; others use IFCT's Hindi name.
import type { DietType, FoodCategory, FoodItem, FoodSource } from '../types/nutrition';

type DietCode = 0 | 1 | 2;
type IronTypeCode = 0 | 1 | 2;
type PhytateCode = 0 | 1 | 2 | 3;
type Row = [
  code: string,
  nameEn: string,
  nameHi: string,
  aliases: string,
  localNames: string,
  category: FoodCategory,
  diet: DietCode,
  ironMg: number,
  ironType: IronTypeCode,
  vitaminCMg: number,
  proteinG: number,
  phytate: PhytateCode,
  calciumMg: number,
  priceInr: number,
  energyKcal: number,
  fatG: number,
  carbsG: number,
  fiberG: number,
  zincMg: number,
  folateUg: number,
  phytateMg: number,
  servingG: number,
  isRaw: 0 | 1,
  sprout: 0 | 1,
  popularity: number,
];

const DIET_TAGS: Record<DietCode, DietType[]> = {
  0: ['vegetarian', 'eggetarian', 'mixed'],
  1: ['eggetarian', 'mixed'],
  2: ['mixed'],
};
const IRON_TYPES: Record<IronTypeCode, FoodItem['ironType']> = {
  0: 'none',
  1: 'non_heme',
  2: 'mixed_heme',
};
const PHYTATE_LEVELS: Record<PhytateCode, FoodItem['phytateLevel']> = {
  0: 'none',
  1: 'low',
  2: 'moderate',
  3: 'high',
};
const SOURCE: FoodSource = 'ifct2017';

// prettier-ignore
const ROWS: Row[] = ${JSON.stringify(tuples)};

export const IFCT_FOODS: FoodItem[] = ROWS.map((row) => {
  const [
    code, nameEn, nameHi, aliases, localNames, category, diet, ironMg, ironType, vitaminCMg,
    proteinG, phytate, calciumMg, priceInr, energyKcal, fatG, carbsG, fiberG, zincMg, folateUg,
    phytateMg, servingG, isRaw, sprout, popularity,
  ] = row;
  const isMl =
    (category === 'dairy' && code !== 'L003' && code !== 'L004') ||
    code === 'I002' ||
    code === 'K001' ||
    code === 'K002';
  const unit = isMl ? 'ml' : 'g';
  const servingLabel = isRaw
    ? { en: \`1 serving (\${servingG} \${unit} raw)\`, hi: \`1 परोस (\${servingG} ग्राम सूखा)\` }
    : { en: \`1 serving (\${servingG} \${unit})\`, hi: \`1 परोस (\${servingG} \${unit === 'ml' ? 'मि.ली.' : 'ग्राम'})\` };
  return {
    id: \`ifct_\${code.toLowerCase()}\`,
    sourceCode: code,
    name: { en: nameEn, hi: nameHi },
    servingLabel,
    category,
    dietTags: DIET_TAGS[diet],
    ironMg,
    ironType: IRON_TYPES[ironType],
    vitaminCMg,
    proteinG,
    phytateLevel: PHYTATE_LEVELS[phytate],
    polyphenolBlocker: false,
    calciumMg,
    defaultPriceInr: priceInr,
    canSproutOrSoak: sprout === 1,
    note: {
      en: 'IFCT 2017 composition for this serving (values per 100 g scaled by serving weight). Change the portion to match what you eat.',
      hi: 'IFCT 2017 का संगठन, इस परोस के लिए (प्रति 100 ग्राम मान परोस के वज़न से बदला गया)। जितना खाते हैं उसी हिसाब से मात्रा बदलें।',
    },
    energyKcal,
    fatG,
    carbsG,
    fiberG,
    zincMg,
    folateUg,
    phytateMg,
    servingG,
    source: SOURCE,
    aliases: aliases ? aliases.split(' | ') : [],
    localNames,
    popularity,
  };
});
`;

await writeFile(OUT_FILE, header);
const sha = createHash('sha256').update(csv).digest('hex').slice(0, 12);
console.log(`Wrote ${generated.length} IFCT foods to ${OUT_FILE}`);
console.log(`Rows: ${rows.length}; source csv sha256: ${sha}; bytes: ${header.length}`);
console.log('Examples:');
for (const id of ['ifct_f006', 'ifct_c033', 'ifct_a003', 'ifct_b001', 'ifct_l002', 'ifct_t013']) {
  const f = generated.find((x) => x.id === id);
  if (f) {
    console.log(
      `  ${f.sourceCode} ${f.name.en} | hi ${f.name.hi} | ${f.servingLabel.en} | ${f.ironMg} mg Fe, ${f.energyKcal} kcal, ${f.proteinG} g protein, Ca ${f.calciumMg}, C ${f.vitaminCMg}, phyt ${f.phytateLevel} (${f.phytateMg} mg), Rs ${f.defaultPriceInr}, ${f.category}, ${f.dietTags.join('/')}, ${f.ironType}`,
    );
  }
}
