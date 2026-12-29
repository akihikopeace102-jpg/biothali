import { ExternalLink, HeartPulse, Salad, Users } from 'lucide-react';
import { t } from '../data/i18n';
import { SOURCES } from '../data/sources';
import type { Language } from '../types/nutrition';

interface ImpactBannerProps {
  lang: Language;
}

function sourceUrl(id: string): string {
  return SOURCES.find((source) => source.id === id)?.url ?? '';
}

const STAT_IDS = [
  { icon: HeartPulse, textKey: 'impactGirls', sourceKey: 'impactLinkNfhs', sourceId: 'nfhs5_pib_2022' },
  { icon: Users, textKey: 'impactWomen', sourceKey: 'impactLinkPib', sourceId: 'pib_anemia_2025' },
  { icon: Salad, textKey: 'impactFood', sourceKey: 'impactLinkFao', sourceId: 'fao_sofi_2025' },
] as const;

/**
 * Compact verified-stat strip (NFHS-5 via PIB 2022, PIB 2025, FAO SOFI 2025).
 * Only the statistics from the project brief are shown here, each linked to
 * its primary source.
 */
export function ImpactBanner({ lang }: ImpactBannerProps) {
  return (
    <section
      className="grid gap-3 sm:grid-cols-3"
      aria-label={t(lang, 'impactAria')}
    >
      {STAT_IDS.map((stat) => {
        const Icon = stat.icon;
        const url = sourceUrl(stat.sourceId);
        return (
          <div key={stat.sourceId} className="card flex items-start gap-3 p-4">
            <span
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-turmeric-soft text-turmeric"
              aria-hidden="true"
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-snug text-ink tabular-nums break-anywhere">
                {t(lang, stat.textKey)}
              </p>
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link mt-1.5 inline-flex items-start gap-1 text-xs"
                >
                  <span className="break-anywhere">{t(lang, stat.sourceKey)}</span>
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <p className="mt-1.5 text-xs text-ink-muted break-anywhere">{t(lang, stat.sourceKey)}</p>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
