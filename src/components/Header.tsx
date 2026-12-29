import { BookOpen, Leaf } from 'lucide-react';
import { t } from '../data/i18n';
import type { Language } from '../types/nutrition';

interface HeaderProps {
  lang: Language;
  onChangeLang: (next: Language) => void;
  onOpenEvidence: () => void;
}

/**
 * Top bar: brand, bilingual tagline, EN/HI toggle and the Evidence button.
 * Stacks cleanly on 375px screens with no horizontal scrolling.
 */
export function Header({ lang, onChangeLang, onOpenEvidence }: HeaderProps) {
  return (
    <header className="border-b border-hairline bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-2.5 no-underline">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf text-white"
            aria-hidden="true"
          >
            <Leaf className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-2xl font-semibold leading-none text-leaf">
              {t(lang, 'appName')}
            </span>
            <span className="mt-1 block text-xs leading-snug text-ink-muted">
              {t(lang, 'headerSubline')}
            </span>
          </span>
        </a>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-full border border-hairline bg-canvas p-0.5"
            role="group"
            aria-label={t(lang, 'languageLabel')}
          >
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                lang === 'en' ? 'bg-leaf text-white' : 'text-ink-muted hover:text-ink'
              }`}
              aria-pressed={lang === 'en'}
              aria-label={t(lang, 'switchToEnglishAria')}
              onClick={() => onChangeLang('en')}
            >
              {t(lang, 'langEn')}
            </button>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                lang === 'hi' ? 'bg-leaf text-white' : 'text-ink-muted hover:text-ink'
              }`}
              aria-pressed={lang === 'hi'}
              aria-label={t(lang, 'switchToHindiAria')}
              onClick={() => onChangeLang('hi')}
            >
              {t(lang, 'langHi')}
            </button>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={onOpenEvidence}
            aria-label={t(lang, 'evidenceButtonAria')}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{t(lang, 'evidenceButton')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
