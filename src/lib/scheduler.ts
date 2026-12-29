import type {
  BlockedWindow,
  SafeWindow,
  SchedulerInput,
  SchedulerResult,
  TimeInterval,
} from '../types/nutrition';

/** Active day shown on the timeline and used for the conflict-free percentage. */
export const DAY_START_MIN = 6 * 60; // 06:00
export const DAY_END_MIN = 22 * 60 + 30; // 22:30
export const SAFE_WINDOW_MIN_MINUTES = 20;

/** Meal ring: 1 hour before to 2 hours after. IFA ring: 2 hours before to 2 hours after. */
export const MEAL_BEFORE_MIN = 60;
export const MEAL_AFTER_MIN = 120;
export const IFA_BEFORE_MIN = 120;
export const IFA_AFTER_MIN = 120;

export const DEFAULT_SCHEDULE: SchedulerInput = {
  breakfastMin: 8 * 60,
  lunchMin: 13 * 60,
  dinnerMin: 20 * 60,
  ifaEnabled: false,
  ifaMin: 10 * 60 + 30,
};

function clampTime(value: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(1439, Math.max(0, Math.round(value)));
}

/** Convert minutes from midnight to an `<input type="time">` value ("HH:MM"). */
export function minutesToTimeInput(minutes: number): string {
  const safe = clampTime(minutes, 0);
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Parse "HH:MM" into minutes from midnight. Invalid input returns the fallback. */
export function parseTimeInput(value: string, fallback: number): number {
  if (typeof value !== 'string') return fallback;
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return fallback;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) return fallback;
  return h * 60 + m;
}

/** Half-open overlap check: [a.start, a.end) and [b.start, b.end). */
export function intervalsOverlap(a: TimeInterval, b: TimeInterval): boolean {
  return a.start < b.end && b.start < a.end;
}

function clipToActiveDay(window: BlockedWindow): BlockedWindow | null {
  const start = Math.max(DAY_START_MIN, window.start);
  const end = Math.min(DAY_END_MIN, window.end);
  if (end <= start) return null;
  return { ...window, start, end };
}

function mergeIntervals(windows: BlockedWindow[]): TimeInterval[] {
  const sorted = [...windows].sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: TimeInterval[] = [];
  for (const window of sorted) {
    const last = merged[merged.length - 1];
    if (last && window.start <= last.end) {
      last.end = Math.max(last.end, window.end);
    } else {
      merged.push({ start: window.start, end: window.end });
    }
  }
  return merged;
}

function safeWindowsFrom(blocked: TimeInterval[]): SafeWindow[] {
  const safe: SafeWindow[] = [];
  let cursor = DAY_START_MIN;

  const consider = (start: number, end: number) => {
    const durationMin = end - start;
    if (durationMin >= SAFE_WINDOW_MIN_MINUTES) {
      safe.push({ start, end, durationMin });
    }
  };

  for (const interval of blocked) {
    consider(cursor, interval.start);
    cursor = Math.max(cursor, interval.end);
  }
  consider(cursor, DAY_END_MIN);
  return safe;
}

/**
 * Build the 24-hour chai / coffee / calcium timing plan.
 *
 * - Each meal blocks [meal - 60, meal + 120].
 * - An enabled IFA tablet blocks [ifa - 120, ifa + 120].
 * - Rings are clipped to 06:00 to 22:30, merged when they overlap or touch, and the
 *   remaining gaps of at least 20 minutes are returned as safer windows.
 *
 * Educational scheduling aid only. It never tells anyone to skip prescribed IFA.
 */
export function buildSchedule(input: SchedulerInput): SchedulerResult {
  const breakfastMin = clampTime(input.breakfastMin, DEFAULT_SCHEDULE.breakfastMin);
  const lunchMin = clampTime(input.lunchMin, DEFAULT_SCHEDULE.lunchMin);
  const dinnerMin = clampTime(input.dinnerMin, DEFAULT_SCHEDULE.dinnerMin);
  const ifaMin = clampTime(input.ifaMin, DEFAULT_SCHEDULE.ifaMin);

  const rawWindows: BlockedWindow[] = [
    {
      kind: 'meal',
      slot: 'breakfast',
      start: breakfastMin - MEAL_BEFORE_MIN,
      end: breakfastMin + MEAL_AFTER_MIN,
    },
    {
      kind: 'meal',
      slot: 'lunch',
      start: lunchMin - MEAL_BEFORE_MIN,
      end: lunchMin + MEAL_AFTER_MIN,
    },
    {
      kind: 'meal',
      slot: 'dinner',
      start: dinnerMin - MEAL_BEFORE_MIN,
      end: dinnerMin + MEAL_AFTER_MIN,
    },
  ];

  if (input.ifaEnabled) {
    rawWindows.push({
      kind: 'ifa',
      start: ifaMin - IFA_BEFORE_MIN,
      end: ifaMin + IFA_AFTER_MIN,
    });
  }

  rawWindows.sort((a, b) => a.start - b.start || a.end - b.end);

  const clippedWindows = rawWindows
    .map(clipToActiveDay)
    .filter((window): window is BlockedWindow => window !== null);

  const mergedBlocked = mergeIntervals(clippedWindows);
  const safeWindows = safeWindowsFrom(mergedBlocked);

  const activeDayMinutes = DAY_END_MIN - DAY_START_MIN;
  const blockedMinutes = mergedBlocked.reduce((sum, interval) => sum + (interval.end - interval.start), 0);
  const conflictFreeMinutes = Math.max(0, activeDayMinutes - blockedMinutes);
  const conflictFreePct = activeDayMinutes > 0 ? (conflictFreeMinutes / activeDayMinutes) * 100 : 0;

  return {
    dayStartMin: DAY_START_MIN,
    dayEndMin: DAY_END_MIN,
    activeDayMinutes,
    rawWindows,
    clippedWindows,
    mergedBlocked,
    safeWindows,
    blockedMinutes,
    conflictFreeMinutes,
    conflictFreePct,
  };
}
