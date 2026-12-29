import { useMemo, useState } from 'react';
import { formatClock, formatDuration, formatPct, t, type TranslationKey } from '../data/i18n';
import {
  DAY_END_MIN,
  DAY_START_MIN,
  DEFAULT_SCHEDULE,
  buildSchedule,
  minutesToTimeInput,
  parseTimeInput,
} from '../lib/scheduler';
import type { Language, MealSlot } from '../types/nutrition';

interface TimingSchedulerProps {
  lang: Language;
}

const MEAL_FIELDS: Array<{ slot: MealSlot; labelKey: TranslationKey; id: string }> = [
  { slot: 'breakfast', labelKey: 'timingBreakfast', id: 'timing-breakfast' },
  { slot: 'lunch', labelKey: 'timingLunch', id: 'timing-lunch' },
  { slot: 'dinner', labelKey: 'timingDinner', id: 'timing-dinner' },
];

const TIMELINE_TICKS = [DAY_START_MIN, 10 * 60, 14 * 60, 18 * 60, DAY_END_MIN];
const DOT = '\u00B7';

type MarkerEdge = 'start' | 'mid' | 'end';

/** Markers at the active-day boundaries anchor inward so the dot is never clipped. */
function markerEdge(minutes: number): MarkerEdge {
  if (minutes <= DAY_START_MIN) return 'start';
  if (minutes >= DAY_END_MIN) return 'end';
  return 'mid';
}

function markerTranslate(edge: MarkerEdge): string {
  if (edge === 'start') return 'none';
  if (edge === 'end') return 'translateX(-100%)';
  return 'translateX(-50%)';
}

function markerDotClass(edge: MarkerEdge): string {
  const base = 'absolute bottom-1 h-2.5 w-2.5 rounded-full border-2 border-white';
  if (edge === 'start') return `${base} left-0`;
  if (edge === 'end') return `${base} right-0`;
  return `${base} left-1/2 -translate-x-1/2`;
}

function tickLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * When to Have Chai: a rounded 24-hour bar with quiet green safe windows,
 * meals and an optional prescribed IFA tablet, plus minimal time pickers.
 * Scheduling logic lives in lib/scheduler.ts; this component owns the inputs.
 */
export function TimingScheduler({ lang }: TimingSchedulerProps) {
  const [times, setTimes] = useState<Record<MealSlot, number>>({
    breakfast: DEFAULT_SCHEDULE.breakfastMin,
    lunch: DEFAULT_SCHEDULE.lunchMin,
    dinner: DEFAULT_SCHEDULE.dinnerMin,
  });
  const [ifaEnabled, setIfaEnabled] = useState<boolean>(DEFAULT_SCHEDULE.ifaEnabled);
  const [ifaMin, setIfaMin] = useState<number>(DEFAULT_SCHEDULE.ifaMin);

  const schedule = useMemo(
    () =>
      buildSchedule({
        breakfastMin: times.breakfast,
        lunchMin: times.lunch,
        dinnerMin: times.dinner,
        ifaEnabled,
        ifaMin,
      }),
    [times, ifaEnabled, ifaMin],
  );

  const activeSpan = DAY_END_MIN - DAY_START_MIN;
  const pct = (minutes: number) => {
    const clamped = Math.min(DAY_END_MIN, Math.max(DAY_START_MIN, minutes));
    return ((clamped - DAY_START_MIN) / activeSpan) * 100;
  };

  const setMealTime = (slot: MealSlot, value: string) => {
    setTimes((prev) => {
      const parsed = parseTimeInput(value, prev[slot]);
      return parsed === prev[slot] ? prev : { ...prev, [slot]: parsed };
    });
  };

  const markers = MEAL_FIELDS.map((field) => ({
    ...field,
    minutes: times[field.slot],
  }));

  const timelineSummary = [
    ...markers.map((marker) =>
      t(lang, 'timingMealAt', {
        meal: t(lang, marker.labelKey),
        time: formatClock(marker.minutes, lang),
      }),
    ),
    ifaEnabled
      ? t(lang, 'timingIfaAt', { time: formatClock(ifaMin, lang) })
      : t(lang, 'timingNoIfa'),
    t(lang, 'timingConflictFree', { pct: formatPct(schedule.conflictFreePct) }),
  ].join(` ${DOT} `);

  const ifaInputId = 'timing-ifa';
  const conflictPct = formatPct(schedule.conflictFreePct);

  return (
    <section id="timing" className="scroll-mt-28 bg-subtle md:scroll-mt-20" aria-labelledby="timing-title">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
        <div className="max-w-2xl">
          <h2
            id="timing-title"
            className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-5xl"
          >
            {t(lang, 'timingTitle')}
          </h2>
          <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-ink-muted sm:text-lg">
            {t(lang, 'timingBody')}
          </p>
        </div>

        <div className="mt-10 rounded-3xl bg-white p-5 sm:p-8">
          <h3 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
            {t(lang, 'timingMealsTitle')}
          </h3>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MEAL_FIELDS.map((field) => (
              <div key={field.slot} className="min-w-0">
                <label htmlFor={field.id} className="text-xs font-medium text-ink-muted">
                  {t(lang, field.labelKey)}
                </label>
                <input
                  id={field.id}
                  type="time"
                  value={minutesToTimeInput(times[field.slot])}
                  onChange={(event) => setMealTime(field.slot, event.target.value)}
                  className="mt-1.5 w-full min-w-0 rounded-xl bg-subtle px-3 py-2.5 text-base tabular-nums text-ink sm:text-sm"
                />
              </div>
            ))}
            <div className="min-w-0">
              <label htmlFor={ifaInputId} className="text-xs font-medium text-ink-muted">
                {t(lang, 'timingIfaTime')}
              </label>
              <input
                id={ifaInputId}
                type="time"
                value={minutesToTimeInput(ifaMin)}
                disabled={!ifaEnabled}
                onChange={(event) => {
                  const parsed = parseTimeInput(event.target.value, ifaMin);
                  setIfaMin(parsed);
                }}
                className="mt-1.5 w-full min-w-0 rounded-xl bg-subtle px-3 py-2.5 text-base tabular-nums text-ink disabled:text-ink-muted/60 sm:text-sm"
              />
            </div>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={ifaEnabled}
              onChange={(event) => setIfaEnabled(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
              style={{ accentColor: 'var(--accent-green)' }}
            />
            <span className="break-anywhere">{t(lang, 'timingIfaToggle')}</span>
          </label>
          <p className="mt-1.5 max-w-[56ch] text-xs leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'timingIfaNote')}
          </p>

          <div className="mt-8">
            <h3 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
              {t(lang, 'timingTimelineTitle')}
            </h3>

            <div className="mt-4">
              <div
                className="relative h-16 w-full overflow-hidden rounded-2xl bg-subtle sm:h-20"
                role="img"
                aria-label={timelineSummary}
              >
                {schedule.safeWindows.map((window) => (
                  <div
                    key={`safe-${window.start}`}
                    className="absolute inset-y-0 bg-leaf-soft"
                    style={{
                      left: `${pct(window.start)}%`,
                      width: `${((window.end - window.start) / activeSpan) * 100}%`,
                    }}
                    aria-hidden="true"
                  />
                ))}
                {schedule.mergedBlocked.map((blocked) => (
                  <div
                    key={`blocked-${blocked.start}`}
                    className="absolute inset-y-0 bg-alert-soft"
                    style={{
                      left: `${pct(blocked.start)}%`,
                      width: `${((blocked.end - blocked.start) / activeSpan) * 100}%`,
                    }}
                    aria-hidden="true"
                  />
                ))}

                {markers.map((marker) => {
                  const edge = markerEdge(marker.minutes);
                  return (
                    <div
                      key={`marker-${marker.slot}`}
                      className="absolute inset-y-0 w-0.5 bg-leaf-dark"
                      style={{ left: `${pct(marker.minutes)}%`, transform: markerTranslate(edge) }}
                      title={t(lang, 'timingMealAt', {
                        meal: t(lang, marker.labelKey),
                        time: formatClock(marker.minutes, lang),
                      })}
                      aria-hidden="true"
                    >
                      <span className={`${markerDotClass(edge)} bg-leaf-dark`} />
                    </div>
                  );
                })}

                {ifaEnabled
                  ? (() => {
                      const edge = markerEdge(ifaMin);
                      return (
                        <div
                          className="absolute inset-y-0 w-0.5 bg-turmeric"
                          style={{ left: `${pct(ifaMin)}%`, transform: markerTranslate(edge) }}
                          title={t(lang, 'timingIfaAt', { time: formatClock(ifaMin, lang) })}
                          aria-hidden="true"
                        >
                          <span className={`${markerDotClass(edge)} bg-turmeric`} />
                        </div>
                      );
                    })()
                  : null}
              </div>

              <div className="relative mt-1.5 h-4 text-[10px] text-ink-muted tabular-nums" aria-hidden="true">
                {TIMELINE_TICKS.map((tick, index) => {
                  const position = pct(tick);
                  const isFirst = index === 0;
                  const isLast = index === TIMELINE_TICKS.length - 1;
                  return (
                    <span
                      key={tick}
                      className="absolute top-0"
                      style={{
                        left: `${position}%`,
                        transform: isFirst ? 'none' : isLast ? 'translateX(-100%)' : 'translateX(-50%)',
                      }}
                    >
                      {tickLabel(tick)}
                    </span>
                  );
                })}
              </div>

              <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-muted">
                <li className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-0.5 rounded-full bg-leaf-dark" aria-hidden="true" />
                  <span>{t(lang, 'timingLegendMeal')}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-0.5 rounded-full bg-turmeric" aria-hidden="true" />
                  <span>{t(lang, 'timingLegendIfa')}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-4 rounded-sm bg-leaf-soft" aria-hidden="true" />
                  <span>{t(lang, 'timingLegendSafe')}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-4 rounded-sm bg-alert-soft" aria-hidden="true" />
                  <span>{t(lang, 'timingLegendBlocked')}</span>
                </li>
              </ul>

              <p className="mt-2 text-xs leading-relaxed text-ink-muted tabular-nums break-anywhere">
                {markers
                  .map((marker) =>
                    t(lang, 'timingMealAt', {
                      meal: t(lang, marker.labelKey),
                      time: formatClock(marker.minutes, lang),
                    }),
                  )
                  .join(` ${DOT} `)}
                {` ${DOT} `}
                {ifaEnabled
                  ? t(lang, 'timingIfaAt', { time: formatClock(ifaMin, lang) })
                  : t(lang, 'timingNoIfa')}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 border-t border-black/[0.08] pt-6 md:grid-cols-2">
            <div>
              <p className="text-2xl font-semibold leading-snug tracking-tight text-leaf sm:text-3xl">
                {t(lang, 'timingConflictFree', { pct: conflictPct })}
              </p>
              <p className="mt-2 text-sm text-ink-muted tabular-nums break-anywhere">
                {t(lang, 'timingBlockedLabel')}: {formatDuration(schedule.blockedMinutes, lang)}
                {' · '}
                {t(lang, 'timingFreeLabel')}: {formatDuration(schedule.conflictFreeMinutes, lang)}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-ink">{t(lang, 'timingSafeTitle')}</h4>
              {schedule.safeWindows.length === 0 ? (
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted break-anywhere">
                  {t(lang, 'timingSafeEmpty')}
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5 text-sm text-ink tabular-nums">
                  {schedule.safeWindows.map((window) => (
                    <li key={`safe-item-${window.start}`} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-leaf"
                        aria-hidden="true"
                      />
                      <span className="break-anywhere">
                        {t(lang, 'timingSafeItem', {
                          start: formatClock(window.start, lang),
                          end: formatClock(window.end, lang),
                          duration: formatDuration(window.durationMin, lang),
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <details className="mt-6 border-t border-black/[0.08] pt-4">
            <summary className="text-sm font-medium text-ink">{t(lang, 'timingRulesTitle')}</summary>
            <p className="mt-2 max-w-[56ch] text-xs leading-relaxed text-ink-muted break-anywhere">
              {t(lang, 'timingRulesBody')}
            </p>
          </details>

          <p className="mt-4 text-xs leading-relaxed text-ink-muted break-anywhere">
            {t(lang, 'timingDisclaimer')}
          </p>
        </div>
      </div>
    </section>
  );
}
