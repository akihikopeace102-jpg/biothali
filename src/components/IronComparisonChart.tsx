import { useId } from 'react';
import { formatMg, t } from '../data/i18n';
import type { Language, MealAnalysis } from '../types/nutrition';

interface IronComparisonChartProps {
  lang: Language;
  analysis: MealAnalysis;
}

const PLOT_X = 20;
const PLOT_W = 320;

/**
 * Accessible SVG bar chart: total raw iron on the plate vs estimated absorbed iron
 * (midpoint bar with a conservative min-to-max range band).
 */
export function IronComparisonChart({ lang, analysis }: IronComparisonChartProps) {
  const titleId = useId();
  const descId = useId();

  const raw = Math.max(0, Number.isFinite(analysis.totalRawIronMg) ? analysis.totalRawIronMg : 0);
  const mid = Math.max(0, Number.isFinite(analysis.estAbsorbedMidMg) ? analysis.estAbsorbedMidMg : 0);
  const min = Math.max(0, Number.isFinite(analysis.estAbsorbedMinMg) ? analysis.estAbsorbedMinMg : 0);
  const max = Math.max(min, Number.isFinite(analysis.estAbsorbedMaxMg) ? analysis.estAbsorbedMaxMg : 0);

  if (raw <= 0) {
    return (
      <section className="card p-5" aria-label={t(lang, 'chartAria')}>
        <h3 className="text-base font-semibold text-ink">{t(lang, 'chartTitle')}</h3>
        <p className="mt-2 text-sm text-ink-muted break-anywhere">{t(lang, 'chartEmpty')}</p>
      </section>
    );
  }

  const scaleMax = Math.max(raw, max, 0.1) * 1.04;
  const x = (value: number) => PLOT_X + (Math.min(value, scaleMax) / scaleMax) * PLOT_W;
  const barW = (value: number) => Math.max(2, (Math.min(value, scaleMax) / scaleMax) * PLOT_W);

  const rawEnd = x(raw);
  const midW = barW(mid);
  const rangeStart = x(min);
  const rangeEnd = x(max);
  const rangeW = Math.max(3, rangeEnd - rangeStart);

  const desc = t(lang, 'chartDesc', {
    raw: formatMg(raw),
    mid: formatMg(mid),
    min: formatMg(min),
    max: formatMg(max),
  });

  return (
    <section className="card p-5" aria-label={t(lang, 'chartAria')}>
      <h3 className="text-base font-semibold text-ink">{t(lang, 'chartTitle')}</h3>

      <svg
        viewBox="0 0 360 150"
        className="mt-3 h-auto w-full"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <title id={titleId}>{t(lang, 'chartTitle')}</title>
        <desc id={descId}>{desc}</desc>

        {/* Raw iron row */}
        <text x={PLOT_X} y={20} fontSize="11" fontWeight="600" fill="var(--text-secondary)">
          {t(lang, 'heroRawLabel')}
        </text>
        <text
          x={PLOT_X + PLOT_W}
          y={20}
          fontSize="11"
          fontWeight="700"
          textAnchor="end"
          fill="var(--text-primary)"
        >
          {`${formatMg(raw)} ${t(lang, 'resultMgUnit')}`}
        </text>
        <rect x={PLOT_X} y={28} width={PLOT_W} height={16} rx={6} fill="var(--bg-subtle)" />
        <rect x={PLOT_X} y={28} width={Math.max(2, rawEnd - PLOT_X)} height={16} rx={6} fill="var(--text-secondary)" />

        {/* Absorbed iron row */}
        <text x={PLOT_X} y={78} fontSize="11" fontWeight="600" fill="var(--accent-green)">
          {t(lang, 'heroAbsorbedLabel')}
        </text>
        <text
          x={PLOT_X + PLOT_W}
          y={78}
          fontSize="11"
          fontWeight="700"
          textAnchor="end"
          fill="var(--text-primary)"
        >
          {`${formatMg(mid)} ${t(lang, 'resultMgUnit')}`}
        </text>
        <rect
          x={PLOT_X}
          y={86}
          width={PLOT_W}
          height={24}
          rx={7}
          fill="var(--bg-surface)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <rect x={rangeStart} y={86} width={rangeW} height={24} rx={7} fill="var(--accent-amber)" fillOpacity="0.32" />
        <rect x={PLOT_X} y={94} width={midW} height={8} rx={4} fill="var(--accent-green)" />

        {/* Range labels */}
        <text x={PLOT_X} y={130} fontSize="10" fill="var(--text-secondary)">
          {t(lang, 'heroRangeLabel')}
        </text>
        <text
          x={PLOT_X + PLOT_W}
          y={130}
          fontSize="10"
          fontWeight="600"
          textAnchor="end"
          fill="var(--text-primary)"
        >
          {t(lang, 'resultRangeValue', { min: formatMg(min), max: formatMg(max) })}
        </text>
      </svg>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-muted">
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-ink-muted" aria-hidden="true" />
          <span>{t(lang, 'chartRaw')}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-leaf" aria-hidden="true" />
          <span>{t(lang, 'heroAbsorbedLabel')}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-turmeric-soft" aria-hidden="true" />
          <span>{t(lang, 'heroRangeLabel')}</span>
        </li>
      </ul>

      <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">{t(lang, 'chartNote')}</p>
    </section>
  );
}
