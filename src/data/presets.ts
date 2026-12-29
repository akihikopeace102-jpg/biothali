import type { MealInput, ProfileId, ProfilePreset } from '../types/nutrition';

/**
 * Educational planning lenses. `dailyAbsorbedBenchmarkMg` is an illustrative
 * BioThali planning reference for the absorbed-iron meter only. It is NOT a
 * Recommended Dietary Allowance, a clinical target, or a prescription.
 */
export const PROFILE_PRESETS: ProfilePreset[] = [
  {
    id: 'adolescent_girl',
    label: { en: 'Adolescent girl (13 to 19)', hi: 'किशोरी (13 से 19 वर्ष)' },
    refContextNote: {
      en: 'NFHS-5: 59.1% of adolescent girls aged 15 to 19 are anemic. This lens is for meal planning only, not diagnosis.',
      hi: 'NFHS-5: 15 से 19 वर्ष की 59.1% किशोरियाँ एनीमिक हैं। यह नज़रिया सिर्फ़ भोजन की योजना के लिए है, निदान के लिए नहीं।',
    },
    dailyAbsorbedBenchmarkMg: 1.8,
  },
  {
    id: 'adolescent_boy',
    label: { en: 'Adolescent boy (13 to 19)', hi: 'किशोर (13 से 19 वर्ष)' },
    refContextNote: {
      en: 'NFHS-5: 31.1% of adolescent boys aged 15 to 19 are anemic. Use this lens to plan iron-rich family meals.',
      hi: 'NFHS-5: 15 से 19 वर्ष के 31.1% किशोर एनीमिक हैं। आयरन वाले पारिवारिक भोजन की योजना के लिए यह नज़रिया अपनाएँ।',
    },
    dailyAbsorbedBenchmarkMg: 2.0,
  },
  {
    id: 'child',
    label: { en: 'Child (6 to 12)', hi: 'बच्चा (6 से 12 वर्ष)' },
    refContextNote: {
      en: 'NFHS-5: 67.1% of children aged 6 to 59 months are anemic. Use this lens for shared family meals; younger children need smaller portions and a doctor\'s advice.',
      hi: 'NFHS-5: 6 से 59 महीने के 67.1% बच्चे एनीमिक हैं। साझा पारिवारिक भोजन के लिए यह नज़रिया अपनाएँ; छोटे बच्चों को कम मात्रा और डॉक्टर की सलाह चाहिए।',
    },
    dailyAbsorbedBenchmarkMg: 1.2,
  },
  {
    id: 'adult_woman',
    label: { en: 'Adult woman (20 to 49)', hi: 'वयस्क महिला (20 से 49 वर्ष)' },
    refContextNote: {
      en: 'NFHS-5: 57.0% of women aged 15 to 49 are anemic, and 3 in 4 Indian women have low dietary iron intake (PIB, 2025).',
      hi: 'NFHS-5: 15 से 49 वर्ष की 57.0% महिलाएँ एनीमिक हैं, और 4 में से 3 भारतीय महिलाओं में आहार-आयरन कम है (PIB, 2025)।',
    },
    dailyAbsorbedBenchmarkMg: 1.8,
  },
];

export const PROFILE_BY_ID: Record<ProfileId, ProfilePreset> = PROFILE_PRESETS.reduce(
  (acc, preset) => {
    acc[preset.id] = preset;
    return acc;
  },
  {} as Record<ProfileId, ProfilePreset>,
);

export interface MealPreset {
  id: 'before' | 'after';
  title: { en: string; hi: string };
  summary: { en: string; hi: string };
  meal: MealInput;
}

/**
 * The one-click Before vs After story.
 * Before: dal + roti with chai, cooked normally, no Vitamin C source.
 * After: the same dal + roti, chai removed, dal soaked, lemon and amla added.
 * Prices use the default illustrative serving prices.
 */
export const BEFORE_AFTER_PRESETS: [MealPreset, MealPreset] = [
  {
    id: 'before',
    title: { en: 'Before: Dal + Roti + Chai', hi: 'पहले: दाल + रोटी + चाय' },
    summary: {
      en: 'Tea with the meal, no Vitamin C, regular cooking.',
      hi: 'भोजन के साथ चाय, विटामिन C नहीं, सामान्य पकाना।',
    },
    meal: {
      foodIds: ['toor_dal', 'roti_wheat'],
      beverage: 'chai',
      prepMethod: 'regular',
    },
  },
  {
    id: 'after',
    title: { en: 'After: Smart pairing', hi: 'बाद में: समझदार जोड़' },
    summary: {
      en: 'Chai skipped, dal soaked, lemon and amla added.',
      hi: 'चाय छोड़ी, दाल भिगोई, नींबू और आंवला जोड़ा।',
    },
    meal: {
      foodIds: ['toor_dal', 'roti_wheat', 'lemon', 'amla'],
      beverage: 'none',
      prepMethod: 'soaked_sprouted',
    },
  },
];
