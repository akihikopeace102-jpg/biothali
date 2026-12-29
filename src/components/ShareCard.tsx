import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, MessageCircle, Printer } from 'lucide-react';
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
 * Share and print tab: plain-text WhatsApp/SMS message for the current Meal Lab
 * plate or the Budget Thali plan, clipboard copy with a safe fallback, and print.
 */
export function ShareCard({ lang, meal, analysis, plan, profileId }: ShareCardProps) {
  const [mode, setMode] = useState<ShareMode>('meal');
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const previewRef = useRef<HTMLTextAreaElement>(null);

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
    <div>
      <p className="eyebrow">{t(lang, 'shareEyebrow')}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
        {t(lang, 'shareTitle')}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted break-anywhere">
        {t(lang, 'shareBody')}
      </p>

      <section className="card mt-4 p-5">
        <p className="field-label">{t(lang, 'shareWhatLabel')}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, 'shareWhatAria')}>
          <button
            type="button"
            className={`chip ${mode === 'meal' ? 'chip-active' : ''}`}
            aria-pressed={mode === 'meal'}
            onClick={() => setMode('meal')}
          >
            {t(lang, 'shareMealOption')}
          </button>
          <button
            type="button"
            className={`chip ${mode === 'plan' ? 'chip-active' : ''}`}
            aria-pressed={mode === 'plan'}
            onClick={() => setMode('plan')}
          >
            {t(lang, 'sharePlanOption')}
          </button>
        </div>

        <label htmlFor="share-preview" className="field-label mt-4">
          {t(lang, 'sharePreviewLabel')}
        </label>
        <textarea
          id="share-preview"
          ref={previewRef}
          readOnly
          value={shareText}
          rows={16}
          spellCheck={false}
          aria-label={t(lang, 'sharePreviewAria')}
          className="block h-80 w-full resize-y rounded-xl border border-hairline bg-subtle p-3 font-sans text-sm leading-relaxed text-ink tabular-nums break-anywhere"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              void handleCopy();
            }}
            aria-label={t(lang, 'shareCopyAria')}
          >
            {copyState === 'copied' ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copyState === 'copied' ? t(lang, 'shareCopied') : t(lang, 'shareCopy')}</span>
          </button>

          <a
            className="btn-secondary no-underline"
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t(lang, 'shareWhatsApp')}</span>
          </a>

          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{t(lang, 'sharePrint')}</span>
          </button>
        </div>

        <p className="mt-2 min-h-[1.25rem] text-xs font-medium break-anywhere" role="status" aria-live="polite">
          {copyState === 'copied' ? <span className="text-leaf">{t(lang, 'shareCopied')}</span> : null}
          {copyState === 'failed' ? <span className="text-alert">{t(lang, 'shareCopyFailed')}</span> : null}
        </p>

        <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">
          {t(lang, 'resultDisclaimer')}
        </p>
      </section>
    </div>
  );
}
