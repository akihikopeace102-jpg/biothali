import { createElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from './App';
import { SnackChecker } from './components/SnackChecker';
import { SOURCES } from './data/sources';

function renderApp(): string {
  return renderToString(createElement(App));
}

describe('App smoke render', () => {
  it('server-renders the English app shell without crashing', () => {
    const html = renderApp();
    expect(html).toContain('BioThali');
    expect(html).toContain('>BioThali</h1>');
    expect(html).toContain('Meal Lab');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('tabular-nums');
    expect(html).toContain('Budget');
    expect(html).toContain('Timing');
    expect(html).toContain('Snack');
    expect(html).toContain('Share');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('undefined');
    expect(html).not.toContain('\u2014');
  });

  it('renders the print-only summary with all seven source URLs', () => {
    const html = renderApp();
    const printStart = html.indexOf('class="print-only"');
    expect(printStart).toBeGreaterThan(-1);
    const printHtml = html.slice(printStart);
    expect(SOURCES).toHaveLength(7);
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
    expect(html).not.toContain('Glucose Biscuits');
    expect(html).not.toContain('Illustrative sample');
    expect(html).not.toContain('\u2014');
  });
});
