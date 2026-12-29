import { useId } from 'react';
import { formatMg, formatPct, t } from '../data/i18n';
import type { Language, MealAnalysis } from '../types/nutrition';

interface IronComparisonChartProps {
  lang: Language;
  analysis: MealAnalysis;
}

/**
 * One quiet comparison bar: the full track is the iron on the plate, the green
 * fill is the estimated absorbed iron, and the soft amber band is the
 * conservative absorbed range. No second bar, no card border.
 */
export function IronComparisonChart({ lang, analysis }: IronComparisonChartProps) {
  const titleId = useId();
  const descId = useId();

  const raw = Math.max(0, Number.isFinite(analysis.totalRawIronMg) ? analysis.totalRawIronMg : 0);
  const mid = Math.max(0, Number.isFinite(analysis.estAbsorbedMidMg) ? analysis.estAbsorbedMidMg : 0);
  const min = Math.max(0, Number.isFinite(analysis.estAbsorbedMinMg) ? analysis.estAbsorbedMinMg : 0);
  const max = Math.max(min, Number.isFinite(analysis.estAbsorbedMaxMg) ? analysis.estAbsorbedMaxMg : 0);

  const heading = (
    <h4 id={titleId} className="text-xs font-medium text-ink-muted">
      {t(lang, 'chartTitle')}
    </h4>
  );

  if (raw <= 0) {
    return (
      <div className="mt-5">
        {heading}
        <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">{t(lang, 'chartEmpty')}</p>
      </div>
    );
  }

  const pct = (value: number) => `${Math.max(0, Math.min(100, (value / raw) * 100))}%`;
  const rangeWidth = `${Math.max(0, Math.min(100, ((max - min) / raw) * 100))}%`;

  const desc = t(lang, 'chartDesc', {
    raw: formatMg(raw),
    mid: formatMg(mid),
    min: formatMg(min),
    max: formatMg(max),
  });

  return (
    <div className="mt-5">
      {heading}
      <div role="img" aria-labelledby={`${titleId} ${descId}`}>
        <p id={descId} className="sr-only">
          {desc}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs">
          <span className="text-ink-muted">
            {t(lang, 'chartRaw')}{' '}
            <span className="font-semibold text-ink tabular-nums">
              {formatMg(raw)} {t(lang, 'resultMgUnit')}
            </span>
          </span>
          <span className="font-medium text-leaf">
            {t(lang, 'chartAbsorbed')}{' '}
            <span className="font-semibold tabular-nums">
              {formatMg(mid)} {t(lang, 'resultMgUnit')}
            </span>
          </span>
        </div>
        <div className="relative mt-2 h-3.5 w-full overflow-hidden rounded-full bg-black/[0.06]">
          <div
            className="absolute inset-y-0 rounded-full bg-turmeric/35"
            style={{ left: pct(min), width: `max(4px, ${rangeWidth})` }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-leaf"
            style={{ width: `max(4px, ${pct(mid)})` }}
            aria-hidden="true"
          />
        </div>
        <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 text-[11px] text-ink-muted tabular-nums">
          <span>
            {t(lang, 'heroRangeLabel')}:{' '}
            {t(lang, 'resultRangeValue', { min: formatMg(min), max: formatMg(max) })}
          </span>
          <span>
            {t(lang, 'resultEffectiveLabel')}: {formatPct(analysis.effectivePctMid)}
          </span>
        </div>
      </div>
    </div>
  );
}
