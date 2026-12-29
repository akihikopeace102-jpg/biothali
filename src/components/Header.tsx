import { t, type TranslationKey } from '../data/i18n';
import type { Language } from '../types/nutrition';

interface HeaderProps {
  lang: Language;
  onChangeLang: (next: Language) => void;
  onOpenEvidence: () => void;
}

const NAV_LINKS: Array<{ href: string; labelKey: TranslationKey }> = [
  { href: '#plate', labelKey: 'tabMealLab' },
  { href: '#budget', labelKey: 'tabBudget' },
  { href: '#timing', labelKey: 'tabTiming' },
  { href: '#snacks', labelKey: 'tabSnacks' },
];

function BowlMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-leaf" aria-hidden="true" fill="none">
      <path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z" fill="currentColor" />
      <path d="M12 8.5c.1-2.3 1.9-3.8 4.4-3.7-.2 2.3-1.7 3.9-4.4 3.7Z" fill="currentColor" opacity="0.8" />
      <path d="M8 21h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Translucent frosted top nav: bowl mark and wordmark, four section links,
 * a quiet EN | HI language toggle and the Sources link. On small screens the
 * links move to a second, horizontally scrollable row.
 */
export function Header({ lang, onChangeLang, onOpenEvidence }: HeaderProps) {
  return (
    <header className="frosted sticky top-0 z-40 border-b border-black/[0.08]">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-3">
          <a href="#top" className="flex shrink-0 items-center gap-2 no-underline">
            <BowlMark />
            <span className="text-[17px] font-semibold tracking-tight text-ink">{t(lang, 'appName')}</span>
          </a>

          <nav aria-label={t(lang, 'navLabel')} className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-ink-muted no-underline transition-colors hover:text-ink"
              >
                {t(lang, item.labelKey)}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <div
              className="flex items-center text-[13px] font-medium"
              role="group"
              aria-label={t(lang, 'languageLabel')}
            >
              <button
                type="button"
                className={`rounded px-0.5 py-1 transition-colors ${
                  lang === 'en' ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
                aria-pressed={lang === 'en'}
                aria-label={t(lang, 'switchToEnglishAria')}
                onClick={() => onChangeLang('en')}
              >
                {t(lang, 'langEn')}
              </button>
              <span aria-hidden="true" className="mx-1 text-black/20">
                |
              </span>
              <button
                type="button"
                className={`rounded px-0.5 py-1 transition-colors ${
                  lang === 'hi' ? 'text-ink' : 'text-ink-muted hover:text-ink'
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
              className="rounded py-1 text-[13px] font-medium text-leaf transition-colors hover:text-leaf-dark"
              onClick={onOpenEvidence}
              aria-label={t(lang, 'evidenceButtonAria')}
            >
              {t(lang, 'evidenceButton')}
            </button>
          </div>
        </div>

        <nav
          aria-label={t(lang, 'navLabelMobile')}
          className="no-scrollbar -mx-1 flex items-center gap-5 overflow-x-auto px-1 pb-2.5 md:hidden"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 whitespace-nowrap text-[13px] font-medium text-ink-muted no-underline transition-colors hover:text-ink"
            >
              {t(lang, item.labelKey)}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
