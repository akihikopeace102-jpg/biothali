import { useEffect, useMemo, useRef, useState } from 'react';
import { formatMealShareText, formatPlanShareText } from '../lib/exportText';
import { PROFILE_BY_ID, PROFILE_PRESETS } from '../data/presets';
import { t } from '../data/i18n';
import type { DailyPlan, Language, MealAnalysis, MealInput, ProfileId } from '../types/nutrition';

type ShareMode = 'meal' | 'plan';
type CopyState = 'idle' | 'copied' | 'failed';

interface ShareCardProps {
  lang: Language;
  meal: MealInput;
  analysis: MealAnalysis;
  plan: DailyPlan;
  profileId: ProfileId;
}

/**
 * Share and print: a quiet action row for the current plate or the daily meals
 * plan, plain-text copy with a safe fallback, WhatsApp, print and a collapsible
 * message preview.
 */
export function ShareCard({ lang, meal, analysis, plan, profileId }: ShareCardProps) {
  const [mode, setMode] = useState<ShareMode>('meal');
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const previewRef = useRef<HTMLTextAreaElement>(null);
  const previewDetailsRef = useRef<HTMLDetailsElement>(null);

  const profile = PROFILE_BY_ID[profileId] ?? PROFILE_PRESETS[0];

  const shareText = useMemo(
    () =>
      mode === 'meal'
        ? formatMealShareText(lang, meal, analysis)
        : formatPlanShareText(lang, plan, profile.label[lang]),
    [mode, lang, meal, analysis, plan, profile],
  );

  useEffect(() => {
    setCopyState('idle');
  }, [shareText]);

  useEffect(() => {
    if (copyState !== 'copied') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const fallbackCopy = (): boolean => {
    const details = previewDetailsRef.current;
    if (details) details.open = true;
    const node = previewRef.current;
    if (!node) return false;
    try {
      node.focus();
      node.select();
      node.setSelectionRange(0, node.value.length);
      return document.execCommand('copy');
    } catch {
      return false;
    }
  };

  const handleCopy = async () => {
    let ok = false;
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(shareText);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = fallbackCopy();
    setCopyState(ok ? 'copied' : 'failed');
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <section id="share" className="scroll-mt-28 bg-subtle md:scroll-mt-20" aria-labelledby="share-title">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
        <div className="max-w-2xl">
          <h2
            id="share-title"
            className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-5xl"
          >
            {t(lang, 'shareTitle')}
          </h2>
          <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-ink-muted sm:text-lg">
            {t(lang, 'shareBody')}
          </p>
        </div>

        <div className="mt-10 rounded-3xl bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="segmented self-start"
              role="group"
              aria-label={t(lang, 'shareWhatAria')}
            >
              <button
                type="button"
                className={`seg-option ${mode === 'meal' ? 'seg-option-active' : ''}`}
                aria-pressed={mode === 'meal'}
                onClick={() => setMode('meal')}
              >
                {t(lang, 'shareMealOption')}
              </button>
              <button
                type="button"
                className={`seg-option ${mode === 'plan' ? 'seg-option-active' : ''}`}
                aria-pressed={mode === 'plan'}
                onClick={() => setMode('plan')}
              >
                {t(lang, 'sharePlanOption')}
              </button>
            </div>

            <div
              className="flex flex-wrap items-center gap-2.5"
              role="group"
              aria-label={t(lang, 'shareActionsAria')}
            >
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  void handleCopy();
                }}
                aria-label={t(lang, 'shareCopyAria')}
              >
                {copyState === 'copied' ? t(lang, 'shareCopied') : t(lang, 'shareCopy')}
              </button>

              <a
                className="btn-secondary no-underline"
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(lang, 'shareWhatsApp')}
              </a>

              <button type="button" className="btn-secondary" onClick={() => window.print()}>
                {t(lang, 'sharePrint')}
              </button>
            </div>
          </div>

          <p className="mt-3 min-h-[1.25rem] text-xs font-medium break-anywhere" role="status" aria-live="polite">
            {copyState === 'copied' ? <span className="text-leaf">{t(lang, 'shareCopied')}</span> : null}
            {copyState === 'failed' ? <span className="text-alert">{t(lang, 'shareCopyFailed')}</span> : null}
          </p>

          <details ref={previewDetailsRef} className="mt-1 border-t border-black/[0.06] pt-4">
            <summary className="text-sm font-medium text-ink">{t(lang, 'sharePreviewLabel')}</summary>
            <label htmlFor="share-preview" className="sr-only">
              {t(lang, 'sharePreviewAria')}
            </label>
            <textarea
              id="share-preview"
              ref={previewRef}
              readOnly
              value={shareText}
              rows={16}
              spellCheck={false}
              aria-label={t(lang, 'sharePreviewAria')}
              className="mt-3 block h-80 w-full resize-y rounded-2xl bg-subtle p-4 text-sm leading-relaxed text-ink tabular-nums break-anywhere"
            />
          </details>

          <p className="mt-4 text-xs leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'resultDisclaimer')}
          </p>
        </div>
      </div>
    </section>
  );
}
