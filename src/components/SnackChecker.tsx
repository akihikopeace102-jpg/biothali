import { useEffect, useRef, useState, type FormEvent } from 'react';
import { EXAMPLE_SNACK_QUERIES, FALLBACK_SNACKS } from '../data/fallbackSnacks';
import { getFood } from '../data/foods';
import { formatG, formatInr, formatMg, t, type TranslationKey } from '../data/i18n';
import { fallbackSnacksFor, searchSnacks } from '../lib/openFoodFacts';
import type { Language, SnackSearchReason, SnackSearchResult } from '../types/nutrition';
import { FoodVisual, hasFoodVisual } from './FoodVisual';

interface SnackCheckerProps {
  lang: Language;
  onTrySwap: (foodId: string) => void;
}

const REASON_KEYS: Record<SnackSearchReason, TranslationKey> = {
  timeout: 'snackReasonTimeout',
  network: 'snackReasonNetwork',
  http: 'snackReasonHttp',
  invalid: 'snackReasonInvalid',
  no_results: 'snackReasonNoResults',
  empty_query: 'snackReasonEmptyQuery',
};

/** One plain processing label from NOVA: Whole, Processed, Ultra-processed, or not listed. */
function processInfo(nova: 1 | 2 | 3 | 4 | null): { key: TranslationKey; className: string } {
  if (nova === 1) return { key: 'snackProcessWhole', className: 'text-leaf' };
  if (nova === 2 || nova === 3) return { key: 'snackProcessProcessed', className: 'text-turmeric' };
  if (nova === 4) return { key: 'snackProcessUltra', className: 'text-alert' };
  return { key: 'snackProcessUnknown', className: 'text-ink-muted' };
}

function nutriTextClass(grade: string | null): string {
  if (grade === 'a' || grade === 'b') return 'text-leaf';
  if (grade === 'c') return 'text-turmeric';
  if (grade === 'd' || grade === 'e') return 'text-alert';
  return 'text-ink-muted';
}

/**
 * Packaged Snacks: centered pill search, Open Food Facts live results with
 * product thumbnails (image_small_url) and a safe local fallback, one plain
 * processing label per card, and a whole-food swap tile. Live results are
 * fetched only when the user presses Check or a suggested query.
 */
export function SnackChecker({ lang, onTrySwap }: SnackCheckerProps) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SnackSearchResult>({
    snacks: FALLBACK_SNACKS,
    mode: 'fallback',
    reason: null,
  });
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [emptyError, setEmptyError] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const seqRef = useRef(0);

  useEffect(() => {
    return () => {
      // Ignore any in-flight response after unmount.
      seqRef.current += 1;
    };
  }, []);

  const runSearch = async (raw: string) => {
    const cleaned = raw.trim();
    if (cleaned === '') {
      setEmptyError(true);
      return;
    }
    setEmptyError(false);
    setFailedImages({});
    const seq = seqRef.current + 1;
    seqRef.current = seq;
    setLoading(true);
    setHasSearched(true);
    try {
      const next = await searchSnacks(cleaned);
      if (seqRef.current !== seq) return;
      setResult(next);
    } catch {
      // searchSnacks never rejects, but keep a safe net so no state can hang.
      if (seqRef.current !== seq) return;
      setResult({ snacks: fallbackSnacksFor(cleaned), mode: 'fallback', reason: 'network' });
    } finally {
      if (seqRef.current === seq) setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runSearch(query);
  };

  const tryExample = (exampleQuery: string) => {
    setQuery(exampleQuery);
    void runSearch(exampleQuery);
  };

  const resultsHeading =
    result.mode === 'live' ? t(lang, 'snackResultsLive') : t(lang, 'snackResultsFallback');

  const markImageFailed = (url: string | undefined) => {
    if (!url) return;
    setFailedImages((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  return (
    <section id="snacks" className="scroll-mt-28 bg-canvas md:scroll-mt-20" aria-labelledby="snacks-title">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
        <div className="max-w-2xl">
          <h2
            id="snacks-title"
            className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-5xl"
          >
            {t(lang, 'snackTitle')}
          </h2>
          <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-ink-muted sm:text-lg">
            {t(lang, 'snackBody')}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mx-auto mt-10 max-w-xl">
          <label htmlFor="snack-query" className="sr-only">
            {t(lang, 'snackSearchLabel')}
          </label>
          <div
            className={`flex items-center gap-2 rounded-full bg-subtle p-1.5 pl-5 transition-shadow focus-within:ring-2 focus-within:ring-leaf ${
              emptyError ? 'ring-2 ring-alert' : ''
            }`}
          >
            <input
              id="snack-query"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder={t(lang, 'snackSearchPlaceholder')}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                if (emptyError) setEmptyError(false);
              }}
              aria-invalid={emptyError}
              aria-describedby={emptyError ? 'snack-query-error' : undefined}
              className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink outline-none placeholder:text-ink-muted sm:text-sm"
            />
            <button type="submit" className="btn-primary shrink-0" disabled={loading}>
              {t(lang, 'snackSearchButton')}
            </button>
          </div>
          {emptyError ? (
            <p id="snack-query-error" role="alert" className="mt-2 text-center text-xs font-medium text-alert">
              {t(lang, 'snackEmptyQuery')}
            </p>
          ) : null}
        </form>

        <div className="mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm">
          <span className="text-ink-muted">{t(lang, 'snackTryLabel')}</span>
          {EXAMPLE_SNACK_QUERIES.map((item) => (
            <button
              key={item.query}
              type="button"
              className="text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
              onClick={() => tryExample(item.query)}
            >
              {item.label[lang]}
            </button>
          ))}
        </div>

        <div className="mt-5 text-center" aria-live="polite">
          {loading ? (
            <p className="text-sm font-medium text-ink">{t(lang, 'snackSearching')}</p>
          ) : (
            <p className="mx-auto max-w-[56ch] text-sm leading-relaxed text-ink-muted break-anywhere">
              <span
                className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle ${
                  result.mode === 'live' ? 'bg-leaf' : 'bg-turmeric'
                }`}
                aria-hidden="true"
              />
              {result.mode === 'live' ? t(lang, 'snackModeLive') : t(lang, 'snackModeFallback')}
              {result.mode === 'fallback' && result.reason !== null
                ? ` ${t(lang, REASON_KEYS[result.reason])}`
                : ''}
              {result.mode === 'fallback' && result.reason === null && !hasSearched
                ? ` ${t(lang, 'snackModeInitialExtra')}`
                : ''}
            </p>
          )}
        </div>

        <div className="mx-auto mt-10 max-w-5xl">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">{resultsHeading}</h3>
            <span className="text-xs font-medium text-ink-muted tabular-nums">{result.snacks.length}</span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">{t(lang, 'snackNutriScaleNote')}</p>
          <p className="sr-only" role="status">
            {loading ? t(lang, 'snackSearching') : `${resultsHeading}: ${result.snacks.length}`}
          </p>

          <div
            className="mt-4 grid gap-4 md:grid-cols-2"
            aria-busy={loading}
            aria-label={t(lang, 'snackResultsAria')}
          >
            {result.snacks.map((snack, index) => {
              const swapFood = getFood(snack.swapSuggestionId);
              const displayName =
                lang === 'hi' && snack.productNameHi ? snack.productNameHi : snack.productName;
              const displayBrands = lang === 'hi' && snack.brandsHi ? snack.brandsHi : snack.brands;
              const process = processInfo(snack.novaGroup);
              const showLiveImage = Boolean(snack.imageUrl) && !failedImages[snack.imageUrl as string];
              const visualId = hasFoodVisual(snack.code) ? snack.code : 'snack_generic';

              return (
                <article
                  key={`${snack.code}-${snack.productName}-${index}`}
                  className="flex flex-col rounded-3xl bg-subtle p-4 sm:p-5"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl sm:h-24 sm:w-24">
                      {showLiveImage ? (
                        <img
                          src={snack.imageUrl}
                          alt={t(lang, 'snackImageAlt', { name: displayName })}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full rounded-2xl bg-white object-contain"
                          onError={() => markImageFailed(snack.imageUrl)}
                        />
                      ) : (
                        <FoodVisual
                          id={visualId}
                          name={displayName}
                          decorative
                          className="block h-full w-full rounded-xl"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-base font-semibold leading-snug tracking-tight text-ink break-anywhere">
                        {displayName}
                      </h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-muted break-anywhere">
                        {displayBrands}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-muted tabular-nums break-anywhere">
                        {t(lang, 'snackCode', { code: snack.code })}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${process.className}`}>
                      <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
                      <span className="sr-only">{t(lang, 'snackProcessLabel')}: </span>
                      {t(lang, process.key)}
                    </span>
                    <span className="text-ink-muted" aria-hidden="true">
                      ·
                    </span>
                    <span className={`text-sm font-medium ${nutriTextClass(snack.nutriScore)}`}>
                      {snack.nutriScore !== null
                        ? t(lang, 'snackNutriScore', { grade: snack.nutriScore.toUpperCase() })
                        : t(lang, 'snackNutriUnknown')}
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-black/[0.08] pt-3">
                    <div>
                      <dt className="text-[11px] leading-snug text-ink-muted break-anywhere">
                        {t(lang, 'snackIronPer100')}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-ink tabular-nums break-anywhere">
                        {snack.ironPer100gMg !== null
                          ? `${formatMg(snack.ironPer100gMg, 1)} ${t(lang, 'resultMgUnit')}`
                          : t(lang, 'snackNotListed')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] leading-snug text-ink-muted break-anywhere">
                        {t(lang, 'snackSugarPer100')}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-ink tabular-nums break-anywhere">
                        {snack.sugarPer100gG !== null
                          ? `${formatG(snack.sugarPer100gG, 1)} ${t(lang, 'resultGUnit')}`
                          : t(lang, 'snackNotListed')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] leading-snug text-ink-muted break-anywhere">
                        {t(lang, 'snackSodiumPer100')}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-ink tabular-nums break-anywhere">
                        {snack.sodiumPer100gMg !== null
                          ? `${Math.round(snack.sodiumPer100gMg)} ${t(lang, 'resultMgUnit')}`
                          : t(lang, 'snackNotListed')}
                      </dd>
                    </div>
                  </dl>

                  {swapFood ? (
                    <div className="mt-4 rounded-2xl bg-white p-3">
                      <div className="flex items-start gap-3">
                        <div className="h-11 w-11 shrink-0">
                          <FoodVisual
                            id={swapFood.id}
                            name={swapFood.name[lang]}
                            decorative
                            className="block h-full w-full rounded-xl"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-ink">{t(lang, 'snackSwapTitle')}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-ink-muted tabular-nums break-anywhere">
                            {t(lang, 'snackSwapBody', {
                              food: swapFood.name[lang],
                              iron: formatMg(swapFood.ironMg, 1),
                              protein: formatG(swapFood.proteinG, 1),
                              price: formatInr(swapFood.defaultPriceInr),
                            })}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-quiet mt-1.5 w-full"
                        onClick={() => onTrySwap(swapFood.id)}
                        aria-label={t(lang, 'snackSwapAria', { food: swapFood.name[lang] })}
                      >
                        {t(lang, 'snackSwapTry')}
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          <p className="mt-6 text-xs leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'snackDisclaimer')}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'snackOffNote')}
          </p>
        </div>
      </div>
    </section>
  );
}
