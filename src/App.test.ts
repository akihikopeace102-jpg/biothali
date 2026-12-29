import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from './App';
import { SOURCES } from './data/sources';

function renderApp(): string {
  return renderToString(createElement(App));
}

describe('App smoke render', () => {
  it('server-renders the English app shell without crashing', () => {
    const html = renderApp();
    expect(html).toContain('BioThali');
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
});
