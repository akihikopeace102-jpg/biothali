import { createElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from './App';
import { FoodVisual, hasFoodVisual } from './components/FoodVisual';
import { SnackChecker } from './components/SnackChecker';
import { FALLBACK_SNACKS } from './data/fallbackSnacks';
import { FOODS } from './data/foods';
import { SOURCES } from './data/sources';

function renderApp(): string {
  // React inserts <!-- --> markers between adjacent text nodes; strip them so
  // currency and unit assertions match what the browser displays.
  return renderToString(createElement(App)).replace(/<!-- -->/g, '');
}

describe('App smoke render', () => {
  it('server-renders the single-page English app shell without crashing', () => {
    const html = renderApp();
    expect(html).toContain('BioThali');
    expect(html).toContain('>Eat the same food. Absorb more iron.</h1>');
    expect(html).toContain('Your Plate');
    expect(html).toContain('Daily Meals');
    expect(html).toContain('When to Have Chai');
    expect(html).toContain('Packaged Snacks');
    expect(html).toContain('Sources');
    expect(html).toContain('Dal + Roti + Chai');
    expect(html).toContain('Sprouted Dal + Roti + Nimbu');
    expect(html).toContain('₹26');
    expect(html).toContain('₹24');
    expect(html).toContain('0.05');
    expect(html).toContain('0.63');
    expect(html).toContain('12.1x more absorbed iron');
    expect(html).toContain('Source: PIB, 2022');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('tabular-nums');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('undefined');
    expect(html).not.toContain('\u2014');
  });

  it('renders the print-only summary with all eight source URLs', () => {
    const html = renderApp();
    const printStart = html.indexOf('class="print-only"');
    expect(printStart).toBeGreaterThan(-1);
    const printHtml = html.slice(printStart);
    expect(SOURCES).toHaveLength(8);
    for (const source of SOURCES) {
      expect(printHtml).toContain(source.url);
    }
    expect(html).toContain('no-print');
  });

  it('shows Hindi names, brand lines and units for the curated snack samples', () => {
    const html = renderToStaticMarkup(createElement(SnackChecker, { lang: 'hi', onTrySwap: () => {} }));
    const hindiNames = [
      'ग्लूकोज़ बिस्किट',
      'इंस्टेंट मसाला नूडल्स',
      'मीठा फ्रूट ड्रिंक',
      'फ़ोर्टिफ़ाइड कॉर्न फ़्लेक्स',
      'नमकीन आलू चिप्स',
      'फ़्लेवर्ड दूध वाला ड्रिंक',
    ];
    for (const name of hindiNames) expect(html).toContain(name);
    expect(html).toContain('दिखाने के लिए बनाया नमूना (लाइव उत्पाद रिकॉर्ड नहीं)');
    expect(html).toContain('मि.ग्रा.');
    expect(html).toContain('ग्राम');
    expect(html).toContain('अल्ट्रा-प्रोसेस्ड');
    expect(html).not.toContain('Glucose Biscuits');
    expect(html).not.toContain('Illustrative sample');
    expect(html).not.toContain('\u2014');
  });

  it('uses one plain processing label per packaged snack card', () => {
    const html = renderToStaticMarkup(
      createElement(SnackChecker, { lang: 'en', onTrySwap: () => {} }),
    );
    expect(html).toContain('Ultra-processed');
    expect(html).toContain('Processed');
    expect(html).not.toContain('NOVA');
    expect(html).not.toContain('Unprocessed or minimally processed');
  });
});

describe('Food visuals', () => {
  it('maps every food and every curated fallback snack to its own illustration', () => {
    const ids = new Set<string>();
    for (const food of FOODS) {
      expect(hasFoodVisual(food.id)).toBe(true);
      ids.add(food.id);
    }
    for (const snack of FALLBACK_SNACKS) {
      expect(hasFoodVisual(snack.code)).toBe(true);
      ids.add(snack.code);
    }
    expect(ids.size).toBe(28);
    expect(hasFoodVisual('snack_generic')).toBe(true);
    expect(hasFoodVisual('not-a-real-food')).toBe(false);
  });

  it('renders an inline square SVG with no broken values for every food', () => {
    for (const food of FOODS) {
      const html = renderToStaticMarkup(
        createElement(FoodVisual, { id: food.id, name: food.name.en }),
      );
      expect(html).toContain('<svg');
      expect(html).toContain('viewBox="0 0 128 128"');
      expect(html).toContain('#F5F5F7');
      expect(html).not.toContain('NaN');
      expect(html).not.toContain('undefined');
    }
  });
});
