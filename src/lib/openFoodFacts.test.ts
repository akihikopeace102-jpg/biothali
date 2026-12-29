import { afterEach, describe, expect, it, vi } from 'vitest';
import { FALLBACK_SNACKS } from '../data/fallbackSnacks';
import { getFood } from '../data/foods';
import {
  OffSearchError,
  buildOffSearchUrl,
  fallbackSnacksFor,
  fetchLiveSnacks,
  parseImageUrl,
  parseIronMg,
  parseOffProduct,
  parseSodiumMg,
  parseSugarG,
  pickSwapSuggestion,
  searchSnacks,
} from './openFoodFacts';

const sampleProduct = {
  code: '1234567890',
  product_name: '  Test Masala   Noodles ',
  brands: 'Demo Brand',
  nova_group: 4,
  nutriscore_grade: 'd',
  nutriments: { iron_100g: 0.0023, sugars_100g: 4.5, sodium_100g: 0.45 },
};

type FetchArgs = Parameters<typeof fetch>;

function stubResponse(payload: unknown, ok = true, status = 200): typeof fetch {
  return (async () => ({
    ok,
    status,
    json: async () => payload,
  })) as unknown as typeof fetch;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Open Food Facts parsing', () => {
  it('parses a full product and converts grams to milligrams', () => {
    const snack = parseOffProduct(sampleProduct);
    expect(snack).toEqual({
      code: '1234567890',
      productName: 'Test Masala Noodles',
      brands: 'Demo Brand',
      novaGroup: 4,
      nutriScore: 'd',
      ironPer100gMg: 2.3,
      sugarPer100gG: 4.5,
      sodiumPer100gMg: 450,
      source: 'open_food_facts',
      swapSuggestionId: 'moong_dal',
    });
  });

  it('treats missing fields as null instead of throwing', () => {
    const snack = parseOffProduct({ product_name: 'Mystery Snack', nutriments: null });
    expect(snack).not.toBeNull();
    expect(snack).toMatchObject({
      code: 'unknown',
      productName: 'Mystery Snack',
      brands: 'Brand not listed',
      novaGroup: null,
      nutriScore: null,
      ironPer100gMg: null,
      sugarPer100gG: null,
      sodiumPer100gMg: null,
      source: 'open_food_facts',
    });
  });

  it('keeps only plausible http(s) thumbnail URLs and omits them otherwise', () => {
    expect(parseImageUrl(' https://images.openfoodfacts.org/front.jpg ')).toBe(
      'https://images.openfoodfacts.org/front.jpg',
    );
    expect(parseImageUrl('http://images.openfoodfacts.org/front.jpg')).toBe(
      'http://images.openfoodfacts.org/front.jpg',
    );
    expect(parseImageUrl('javascript:alert(1)')).toBeUndefined();
    expect(parseImageUrl('data:image/png;base64,abc')).toBeUndefined();
    expect(parseImageUrl('ftp://example.com/a.jpg')).toBeUndefined();
    expect(parseImageUrl('')).toBeUndefined();
    expect(parseImageUrl('   ')).toBeUndefined();
    expect(parseImageUrl(null)).toBeUndefined();
    expect(parseImageUrl(42)).toBeUndefined();
    expect(parseImageUrl(`https://images.openfoodfacts.org/${'a'.repeat(500)}`)).toBeUndefined();

    const withImage = parseOffProduct({
      product_name: 'Test Biscuit',
      image_small_url: ' https://images.openfoodfacts.org/front.jpg ',
    });
    expect(withImage?.imageUrl).toBe('https://images.openfoodfacts.org/front.jpg');

    const withoutImage = parseOffProduct({ product_name: 'Test Biscuit', image_small_url: 'not-a-url' });
    expect(withoutImage).not.toBeNull();
    expect(withoutImage?.imageUrl).toBeUndefined();
    expect('imageUrl' in (withoutImage as object)).toBe(false);
  });

  it('returns null for products without a usable name', () => {
    expect(parseOffProduct({ product_name: '' })).toBeNull();
    expect(parseOffProduct({ product_name: '   ' })).toBeNull();
    expect(parseOffProduct({})).toBeNull();
    expect(parseOffProduct(null)).toBeNull();
    expect(parseOffProduct('not an object')).toBeNull();
  });

  it('rejects implausible or negative nutrient values safely', () => {
    expect(parseIronMg(0.002)).toBe(2);
    expect(parseIronMg('0.002')).toBe(2);
    expect(parseIronMg(0)).toBe(0);
    expect(parseIronMg(0.5)).toBeNull();
    expect(parseIronMg(8)).toBeNull();
    expect(parseIronMg(-0.01)).toBeNull();
    expect(parseIronMg('abc')).toBeNull();
    expect(parseIronMg(null)).toBeNull();
    expect(parseIronMg(Number.NaN)).toBeNull();

    expect(parseSodiumMg(0.45)).toBe(450);
    expect(parseSodiumMg(0)).toBe(0);
    expect(parseSodiumMg(30)).toBeNull();
    expect(parseSodiumMg(-1)).toBeNull();
    expect(parseSodiumMg(undefined)).toBeNull();

    expect(parseSugarG(4.5)).toBe(4.5);
    expect(parseSugarG('4,5')).toBe(4.5);
    expect(parseSugarG(101)).toBeNull();
    expect(parseSugarG(-2)).toBeNull();
    expect(parseSugarG('')).toBeNull();
  });

  it('accepts numeric strings and ignores invalid NOVA or Nutri-Score grades', () => {
    const snack = parseOffProduct({
      code: 42,
      product_name: 'X',
      nova_group: '3',
      nutriscore_grade: 'UNKNOWN',
      nutriments: { iron_100g: '0.001', sugar_100g: 3, sodium_100g: '0.2' },
    });
    expect(snack?.code).toBe('42');
    expect(snack?.novaGroup).toBe(3);
    expect(snack?.nutriScore).toBeNull();
    expect(snack?.sugarPer100gG).toBe(3);
    expect(snack?.ironPer100gMg).toBe(1);
    expect(snack?.sodiumPer100gMg).toBe(200);

    expect(parseOffProduct({ product_name: 'Y', nova_group: 9 })?.novaGroup).toBeNull();
    expect(parseOffProduct({ product_name: 'Y', nutriScore: 'a' })?.nutriScore).toBeNull();
    expect(parseOffProduct({ product_name: 'Y', nutriscore_grade: 'A' })?.nutriScore).toBe('a');
  });

  it('picks sensible swaps from keywords', () => {
    expect(pickSwapSuggestion('Chocolate Biscuits')).toBe('jaggery_til');
    expect(pickSwapSuggestion('Salted Potato Chips')).toBe('chana_kala');
    expect(pickSwapSuggestion('Mango Fruit Drink')).toBe('guava');
    expect(pickSwapSuggestion('Instant Masala Noodles')).toBe('moong_dal');
    expect(pickSwapSuggestion('Flavoured Milk')).toBe('milk');
    expect(pickSwapSuggestion('Fortified Corn Flakes')).toBe('chana_kala');
    expect(pickSwapSuggestion('Plain Puffed Rice')).toBe('jaggery_til');
  });

  it('ships six distinct fallback samples linked to valid foods', () => {
    expect(FALLBACK_SNACKS).toHaveLength(6);
    expect(new Set(FALLBACK_SNACKS.map((s) => s.code)).size).toBe(6);
    for (const snack of FALLBACK_SNACKS) {
      expect(snack.source).toBe('offline_fallback');
      expect(getFood(snack.swapSuggestionId)).toBeDefined();
      expect(snack.productName.length).toBeGreaterThan(0);
    }
  });
});

describe('Open Food Facts URL and fallback matching', () => {
  it('builds an encoded search URL with the required parameters', () => {
    const url = buildOffSearchUrl('chai & biscuits');
    expect(url.startsWith('https://world.openfoodfacts.org/cgi/search.pl?')).toBe(true);
    expect(url).toContain('search_terms=chai%20%26%20biscuits');
    expect(url).toContain('search_simple=1');
    expect(url).toContain('action=process');
    expect(url).toContain('json=1');
    expect(url).toContain('page_size=6');
    expect(url).toContain(
      'fields=code%2Cproduct_name%2Cbrands%2Cnova_group%2Cnutriscore_grade%2Cnutriments%2Cimage_small_url',
    );
  });

  it('filters fallback samples by query and falls back to all six when nothing matches', () => {
    const biscuits = fallbackSnacksFor('glucose biscuits');
    expect(biscuits[0].productName).toBe('Glucose Biscuits');
    expect(biscuits.every((snack) => /biscuit/i.test(snack.productName))).toBe(true);

    const noodles = fallbackSnacksFor('instant noodles');
    expect(noodles[0].productName).toBe('Instant Masala Noodles');

    expect(fallbackSnacksFor('zzzzqqq')).toHaveLength(6);
    expect(fallbackSnacksFor('')).toHaveLength(6);
  });
});

describe('Open Food Facts live fetch safety', () => {
  it('returns parsed live snacks on success', async () => {
    const fetchMock = vi.fn(stubResponse({ products: [sampleProduct, { product_name: '' }, null] }));
    const snacks = await fetchLiveSnacks('noodles', fetchMock as unknown as typeof fetch);
    expect(snacks).toHaveLength(1);
    expect(snacks[0].productName).toBe('Test Masala Noodles');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('search_terms=noodles');
  });

  it('throws a typed http error for a non-OK response', async () => {
    const fetchMock = stubResponse({ error: 'down' }, false, 503);
    await expect(fetchLiveSnacks('biscuits', fetchMock)).rejects.toMatchObject({
      name: 'OffSearchError',
      reason: 'http',
    });
  });

  it('throws typed invalid errors for an unreadable payload', async () => {
    await expect(fetchLiveSnacks('x', stubResponse({ count: 0 }))).rejects.toMatchObject({ reason: 'invalid' });

    const brokenJson = (async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('bad json');
      },
    })) as unknown as typeof fetch;
    await expect(fetchLiveSnacks('x', brokenJson)).rejects.toMatchObject({ reason: 'invalid' });
  });

  it('throws a typed network error when fetch rejects', async () => {
    const failing = (async () => {
      throw new TypeError('network down');
    }) as unknown as typeof fetch;
    await expect(fetchLiveSnacks('biscuits', failing)).rejects.toBeInstanceOf(OffSearchError);
    await expect(fetchLiveSnacks('biscuits', failing)).rejects.toMatchObject({ reason: 'network' });
  });

  it('aborts after the timeout and throws a typed timeout error', async () => {
    const hanging = ((_url: FetchArgs[0], init?: FetchArgs[1]) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
      })) as unknown as typeof fetch;

    await expect(fetchLiveSnacks('slow snack', hanging, 20)).rejects.toMatchObject({ reason: 'timeout' });
  });
});

describe('searchSnacks never rejects and always explains its mode', () => {
  it('returns live results when the API answers', async () => {
    vi.stubGlobal('fetch', vi.fn(stubResponse({ products: [sampleProduct] })));
    const result = await searchSnacks('noodles');
    expect(result.mode).toBe('live');
    expect(result.reason).toBeNull();
    expect(result.snacks[0].source).toBe('open_food_facts');
  });

  it('falls back to curated samples on HTTP 500', async () => {
    vi.stubGlobal('fetch', vi.fn(stubResponse({}, false, 500)));
    const result = await searchSnacks('biscuits');
    expect(result.mode).toBe('fallback');
    expect(result.reason).toBe('http');
    expect(result.snacks.length).toBeGreaterThan(0);
    expect(result.snacks.every((snack) => snack.source === 'offline_fallback')).toBe(true);
  });

  it('falls back when offline', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline');
      }),
    );
    const result = await searchSnacks('chips');
    expect(result.mode).toBe('fallback');
    expect(result.reason).toBe('network');
    expect(result.snacks[0].productName).toBe('Salted Potato Chips');
  });

  it('falls back when live results are empty', async () => {
    vi.stubGlobal('fetch', vi.fn(stubResponse({ products: [] })));
    const result = await searchSnacks('rare snack');
    expect(result.mode).toBe('fallback');
    expect(result.reason).toBe('no_results');
    expect(result.snacks).toHaveLength(6);
  });

  it('does not touch the network for an empty query', async () => {
    const fetchMock = vi.fn(stubResponse({ products: [sampleProduct] }));
    vi.stubGlobal('fetch', fetchMock);
    const result = await searchSnacks('   ');
    expect(result.mode).toBe('fallback');
    expect(result.reason).toBe('empty_query');
    expect(result.snacks).toHaveLength(6);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('skips the network when the browser reports offline', async () => {
    const fetchMock = vi.fn(stubResponse({ products: [sampleProduct] }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('navigator', { onLine: false });
    const result = await searchSnacks('biscuits');
    expect(result.mode).toBe('fallback');
    expect(result.reason).toBe('network');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.snacks.length).toBeGreaterThan(0);
  });

  it('handles weird characters without throwing or dropping the fallback', async () => {
    const fetchMock = vi.fn(stubResponse({}, false, 400));
    vi.stubGlobal('fetch', fetchMock);
    const result = await searchSnacks('<script>alert("x")</script> & ₹ "chai"');
    expect(result.mode).toBe('fallback');
    expect(result.reason).toBe('http');
    expect(result.snacks).toHaveLength(6);
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).not.toContain('<script>');
    expect(url).toContain('%3Cscript%3E');
  });
});
