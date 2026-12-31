import { describe, expect, it } from 'vitest';
import { BEFORE_AFTER_PRESETS } from '../data/presets';
import { analyzeMeal } from './bioavailability';
import { formatMealShareText, formatPlanShareText } from './exportText';
import { optimizeDailyPlan } from './optimizer';

const beforeMeal = BEFORE_AFTER_PRESETS[0].meal;

describe('exportText: WhatsApp and SMS share text', () => {
  it('does not repeat the serving label in the English meal summary', () => {
    const text = formatMealShareText('en', beforeMeal, analyzeMeal(beforeMeal));
    expect(text).toContain('- Toor/Arhar Dal (1 katori cooked): 1.80 mg iron, ₹12');
    expect(text).not.toContain('(1 katori cooked) (1 katori cooked)');
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('undefined');
  });

  it('uses Hindi units and range wording in the Hindi meal summary', () => {
    const text = formatMealShareText('hi', beforeMeal, analyzeMeal(beforeMeal));
    expect(text).toContain('मि.ग्रा.');
    expect(text).toContain('से');
    expect(text).toContain('आयरन');
    expect(text).not.toContain(' mg');
    expect(text).not.toContain('mg iron');
    expect(text).not.toContain(' to ');
  });

  it('formats the Hindi daily plan with localized units and three meals', () => {
    const plan = optimizeDailyPlan(90, 'vegetarian', 'adolescent_girl');
    const text = formatPlanShareText('hi', plan, 'किशोरी (13 से 19 वर्ष)');
    expect(text).toContain('किशोरी (13 से 19 वर्ष)');
    expect(text).toContain('मि.ग्रा.');
    expect(text).toContain('ग्राम');
    expect(text).not.toContain(' mg');
    expect(text).not.toContain(' mg iron');
    const bulletLines = text.split('\n').filter((line) => line.startsWith('- '));
    expect(bulletLines.length).toBeGreaterThanOrEqual(8);
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('undefined');
  });
});


describe('exportText: quantities and wider nutrition', () => {
  it('shows a quantity suffix and scaled iron and price when servings change', () => {
    const doubled = { ...beforeMeal, servings: { toor_dal: 2 } };
    const text = formatMealShareText('en', doubled, analyzeMeal(doubled));
    // Toor dal is ₹12 and 1.80 mg at one serving.
    expect(text).toContain('- Toor/Arhar Dal (1 katori cooked) x2: 3.60 mg iron, ₹24');
    expect(text).not.toContain('x1:');
    expect(text).toContain('Protein');
    expect(text).toContain('Energy');
    expect(text).toContain('Fibre');
    expect(text).toContain('Folate');
    expect(text).toContain('IFCT 2017');
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('undefined');
  });

  it('includes wider plan nutrients in both languages', () => {
    const plan = optimizeDailyPlan(110, 'vegetarian', 'adolescent_girl');
    const en = formatPlanShareText('en', plan, 'Adolescent girl');
    const hi = formatPlanShareText('hi', plan, 'किशोरी');
    for (const text of [en, hi]) {
      expect(text).toContain('IFCT 2017 (ICMR-NIN)');
      expect(text).not.toContain('NaN');
      expect(text).not.toContain('undefined');
    }
    expect(en).toContain('Energy');
    expect(en).toContain('Calcium');
    expect(en).toContain('Vitamin C');
    expect(hi).toContain('ऊर्जा');
    expect(hi).toContain('कैल्शियम');
  });
});
