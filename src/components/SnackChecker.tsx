import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Info, Loader2, Search, WifiOff } from 'lucide-react';
import { EXAMPLE_SNACK_QUERIES, FALLBACK_SNACKS } from '../data/fallbackSnacks';
import { getFood } from '../data/foods';
import { formatG, formatInr, formatMg, t, type TranslationKey } from '../data/i18n';
import { fallbackSnacksFor, searchSnacks } from '../lib/openFoodFacts';
import type { Language, SnackSearchReason, SnackSearchResult } from '../types/nutrition';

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

const NOVA_KEYS: Record<1 | 2 | 3 | 4, TranslationKey> = {
  1: 'snackNova1',
  2: 'snackNova2',
  3: 'snackNova3',
  4: 'snackNova4',
};

function novaBadgeClass(nova: 1 | 2 | 3 | 4 | null): string {
  if (nova === 4) return 'bg-alert-soft text-alert';
  if (nova === 3) return 'bg-turmeric-soft text-turmeric';
  if (nova === 1 || nova === 2) return 'bg-leaf-soft text-leaf';
  return 'bg-subtle text-ink-muted';
}

function nutriBadgeClass(grade: string | null): string {
  if (grade === 'a' || grade === 'b') return 'bg-leaf-soft text-leaf';
  if (grade === 'c') return 'bg-turmeric-soft text-turmeric';
  if (grade === 'd' || grade === 'e') return 'bg-alert-soft text-alert';
  return 'bg-subtle text-ink-muted';
}

/**
 * Open Food Facts snack checker with an automatic curated demo fallback.
 * Live results are fetched only when the user presses Check snack or a Try chip.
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

  return (
    <div>
      <p className="eyebrow">{t(lang, 'snackEyebrow')}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
        {t(lang, 'snackTitle')}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted break-anywhere">
        {t(lang, 'snackBody')}
      </p>

      <section className="card mt-4 p-5">
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="snack-query" className="field-label">
            {t(lang, 'snackSearchLabel')}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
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
              className="w-full min-w-0 flex-1 rounded-full border border-hairline bg-surface px-4 py-2.5 text-base text-ink placeholder:text-ink-muted sm:text-sm"
            />
            <button type="submit" className="btn-primary shrink-0" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{loading ? t(lang, 'snackSearching') : t(lang, 'snackSearchButton')}</span>
            </button>
          </div>
          {emptyError ? (
            <p id="snack-query-error" role="alert" className="mt-1.5 text-xs font-medium text-alert">
              {t(lang, 'snackEmptyQuery')}
            </p>
          ) : null}
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-ink-muted">{t(lang, 'snackTryLabel')}</span>
          {EXAMPLE_SNACK_QUERIES.map((item) => (
            <button
              key={item.query}
              type="button"
              className="chip"
              onClick={() => tryExample(item.query)}
            >
              {item.label[lang]}
            </button>
          ))}
        </div>

        <div className="mt-4" aria-live="polite">
          {loading ? (
            <p className="flex items-start gap-2 rounded-xl bg-subtle px-3 py-2 text-sm text-ink-muted break-anywhere">
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              <span>{t(lang, 'snackSearching')}</span>
            </p>
          ) : (
            <div
              className={`flex items-start gap-2 rounded-xl px-3 py-2 text-sm text-ink break-anywhere ${
                result.mode === 'live' ? 'bg-leaf-soft' : 'bg-turmeric-soft'
              }`}
            >
              {result.mode === 'live' ? (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
              ) : (
                <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-turmeric" aria-hidden="true" />
              )}
              <span>
                {result.mode === 'live' ? t(lang, 'snackModeLive') : t(lang, 'snackModeFallback')}
                {result.mode === 'fallback' && result.reason !== null
                  ? ` ${t(lang, REASON_KEYS[result.reason])}`
                  : ''}
                {result.mode === 'fallback' && result.reason === null && !hasSearched
                  ? ` ${t(lang, 'snackModeInitialExtra')}`
                  : ''}
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-ink">{resultsHeading}</h3>
          <span className="text-xs font-medium text-ink-muted tabular-nums">
            {result.snacks.length}
          </span>
        </div>
        <p className="sr-only" role="status">
          {loading ? t(lang, 'snackSearching') : `${resultsHeading}: ${result.snacks.length}`}
        </p>

        <div
          className="mt-3 grid gap-3 md:grid-cols-2"
          aria-busy={loading}
          aria-label={t(lang, 'snackResultsAria')}
        >
          {result.snacks.map((snack, index) => {
            const swapFood = getFood(snack.swapSuggestionId);
            const nova = snack.novaGroup;
            const displayName =
              lang === 'hi' && snack.productNameHi ? snack.productNameHi : snack.productName;
            const displayBrands = lang === 'hi' && snack.brandsHi ? snack.brandsHi : snack.brands;
            return (
              <article
                key={`${snack.code}-${snack.productName}-${index}`}
                className="flex flex-col rounded-xl border border-hairline bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 basis-40">
                    <h4 className="text-base font-semibold leading-snug text-ink break-anywhere">
                      {displayName}
                    </h4>
                    <p className="text-xs text-ink-muted break-anywhere">{displayBrands}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      snack.source === 'open_food_facts'
                        ? 'bg-leaf-soft text-leaf'
                        : 'bg-turmeric-soft text-turmeric'
                    }`}
                  >
                    {snack.source === 'open_food_facts'
                      ? t(lang, 'snackSourceLive')
                      : t(lang, 'snackSourceFallback')}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-ink-muted tabular-nums break-anywhere">
                  {t(lang, 'snackCode', { code: snack.code })}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold break-anywhere ${novaBadgeClass(nova)}`}
                  >
                    {nova !== null
                      ? `${t(lang, 'snackNova', { group: nova })}: ${t(lang, NOVA_KEYS[nova])}`
                      : t(lang, 'snackNovaUnknown')}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${nutriBadgeClass(snack.nutriScore)}`}
                  >
                    {snack.nutriScore !== null
                      ? t(lang, 'snackNutriScore', { grade: snack.nutriScore.toUpperCase() })
                      : t(lang, 'snackNutriUnknown')}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-subtle p-2">
                    <p className="text-[11px] leading-snug text-ink-muted break-anywhere">
                      {t(lang, 'snackIronPer100')}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums break-anywhere">
                      {snack.ironPer100gMg !== null
                        ? `${formatMg(snack.ironPer100gMg, 1)} ${t(lang, 'resultMgUnit')}`
                        : t(lang, 'snackNotListed')}
                    </p>
                  </div>
                  <div className="rounded-lg bg-subtle p-2">
                    <p className="text-[11px] leading-snug text-ink-muted break-anywhere">
                      {t(lang, 'snackSugarPer100')}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums break-anywhere">
                      {snack.sugarPer100gG !== null
                        ? `${formatG(snack.sugarPer100gG, 1)} ${t(lang, 'resultGUnit')}`
                        : t(lang, 'snackNotListed')}
                    </p>
                  </div>
                  <div className="rounded-lg bg-subtle p-2">
                    <p className="text-[11px] leading-snug text-ink-muted break-anywhere">
                      {t(lang, 'snackSodiumPer100')}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums break-anywhere">
                      {snack.sodiumPer100gMg !== null
                        ? `${Math.round(snack.sodiumPer100gMg)} ${t(lang, 'resultMgUnit')}`
                        : t(lang, 'snackNotListed')}
                    </p>
                  </div>
                </div>

                <p className="mt-2 text-[11px] leading-relaxed text-ink-muted break-anywhere">
                  {t(lang, 'snackNutriScaleNote')}
                </p>

                {swapFood ? (
                  <div className="mt-3 rounded-xl bg-leaf-soft p-3">
                    <h5 className="text-sm font-semibold text-ink">{t(lang, 'snackSwapTitle')}</h5>
                    <p className="mt-1 text-xs leading-relaxed text-ink tabular-nums break-anywhere">
                      {t(lang, 'snackSwapBody', {
                        food: swapFood.name[lang],
                        iron: formatMg(swapFood.ironMg, 1),
                        protein: formatG(swapFood.proteinG, 1),
                        price: formatInr(swapFood.defaultPriceInr),
                      })}
                    </p>
                    <button
                      type="button"
                      className="btn-secondary mt-2 w-full"
                      onClick={() => onTrySwap(swapFood.id)}
                      aria-label={t(lang, 'snackSwapAria', { food: swapFood.name[lang] })}
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      <span>{t(lang, 'snackSwapTry')}</span>
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-ink-muted break-anywhere">
          {t(lang, 'snackDisclaimer')}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted break-anywhere">
          {t(lang, 'snackOffNote')}
        </p>
      </section>
    </div>
  );
}
