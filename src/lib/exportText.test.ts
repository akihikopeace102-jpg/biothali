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
