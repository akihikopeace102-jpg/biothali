import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { SOURCES } from '../data/sources';
import { t, type TranslationKey } from '../data/i18n';
import type { Language } from '../types/nutrition';

interface EvidenceDrawerProps {
  lang: Language;
  open: boolean;
  onClose: () => void;
}

const METHOD_KEYS: TranslationKey[] = [
  'evidenceMethod1',
  'evidenceMethod2',
  'evidenceMethod3',
  'evidenceMethod4',
  'evidenceMethod5',
  'evidenceMethod6',
  'evidenceMethod7',
  'evidenceMethod8',
  'evidenceMethod9',
  'evidenceMethod10',
];

/**
 * Sources slide-over: seven verified sources, nine plain-math rules and the
 * full medical disclaimer. Handles Escape, backdrop click, focus trap and
 * focus restoration.
 */
export function EvidenceDrawer({ lang, open, onClose }: EvidenceDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end" role="presentation">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidence-title"
        className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-lift"
      >
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink-muted">{t(lang, 'appName')}</p>
            <h2 id="evidence-title" className="mt-0.5 text-xl font-semibold tracking-tight text-ink">
              {t(lang, 'evidenceTitle')}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="shrink-0 rounded-full p-2 text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
            onClick={onClose}
            aria-label={t(lang, 'evidenceCloseAria')}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          <p className="text-sm leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'evidenceIntro')}
          </p>

          <h3 className="mt-6 text-lg font-semibold tracking-tight text-ink">
            {t(lang, 'evidenceSourcesTitle', { count: SOURCES.length })}
          </h3>
          <ol className="mt-2 divide-y divide-black/[0.08]">
            {SOURCES.map((source) => (
              <li key={source.id} className="py-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 w-4 shrink-0 text-xs font-semibold text-ink-muted tabular-nums">
                    {source.number}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold leading-snug text-ink break-anywhere">
                      {source.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-ink-muted break-anywhere">
                      {source.publisher} | {source.date}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-ink">
                      {source.keyFindings.map((finding) => (
                        <li key={finding.en} className="break-anywhere">
                          {finding[lang]}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link mt-2 inline-block text-xs break-anywhere"
                      aria-label={t(lang, 'evidenceSourceLinkAria', { title: source.title })}
                    >
                      {source.shortLabel}
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <h3 className="mt-6 text-lg font-semibold tracking-tight text-ink">
            {t(lang, 'evidenceMethodTitle')}
          </h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink">
            {METHOD_KEYS.map((key) => (
              <li key={key} className="break-anywhere">
                {t(lang, key)}
              </li>
            ))}
          </ol>

          <p className="mt-5 rounded-2xl bg-subtle p-4 text-xs leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'evidenceDataNote')}
          </p>

          <div className="mt-4 rounded-2xl bg-subtle p-4">
            <h3 className="text-sm font-semibold text-ink">{t(lang, 'disclaimerTitle')}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink break-anywhere">
              {t(lang, 'disclaimerFull')}
            </p>
          </div>
          <div className="h-6" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
