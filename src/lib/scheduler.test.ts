import { describe, expect, it } from 'vitest';
import type { SchedulerInput } from '../types/nutrition';
import {
  DAY_END_MIN,
  DAY_START_MIN,
  DEFAULT_SCHEDULE,
  SAFE_WINDOW_MIN_MINUTES,
  buildSchedule,
  intervalsOverlap,
  minutesToTimeInput,
  parseTimeInput,
} from './scheduler';

function schedule(overrides: Partial<SchedulerInput> = {}): SchedulerInput {
  return { ...DEFAULT_SCHEDULE, ...overrides };
}

describe('scheduler: safe windows never overlap meal rings', () => {
  it('never returns a safe tea window overlapping [meal - 60, meal + 120] across many schedules', () => {
    const times = [0, 300, 360, 480, 540, 570, 690, 720, 780, 900, 1080, 1140, 1200, 1230, 1320, 1380, 1439];
    let checked = 0;

    for (const breakfastMin of times) {
      for (const lunchMin of [480, 780, 840, 1200]) {
        for (const dinnerMin of [660, 900, 1140, 1320, 1380]) {
          for (const ifaEnabled of [false, true]) {
            const result = buildSchedule(schedule({ breakfastMin, lunchMin, dinnerMin, ifaEnabled, ifaMin: 630 }));
            const rawMealRings = result.rawWindows.filter((w) => w.kind === 'meal');
            expect(rawMealRings).toHaveLength(3);

            for (const safe of result.safeWindows) {
              expect(safe.start).toBeGreaterThanOrEqual(DAY_START_MIN);
              expect(safe.end).toBeLessThanOrEqual(DAY_END_MIN);
              expect(safe.durationMin).toBeGreaterThanOrEqual(SAFE_WINDOW_MIN_MINUTES);
              expect(safe.end - safe.start).toBe(safe.durationMin);
              for (const ring of result.rawWindows) {
                expect(intervalsOverlap(safe, ring)).toBe(false);
              }
              for (const blocked of result.mergedBlocked) {
                expect(intervalsOverlap(safe, blocked)).toBe(false);
              }
            }
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('returns sorted, non-overlapping safe windows that stay inside the active day', () => {
    const result = buildSchedule(DEFAULT_SCHEDULE);
    for (let i = 0; i < result.safeWindows.length; i += 1) {
      const current = result.safeWindows[i];
      expect(current.start).toBeGreaterThanOrEqual(DAY_START_MIN);
      expect(current.end).toBeLessThanOrEqual(DAY_END_MIN);
      expect(current.durationMin).toBeGreaterThanOrEqual(SAFE_WINDOW_MIN_MINUTES);
      if (i > 0) {
        expect(current.start).toBeGreaterThanOrEqual(result.safeWindows[i - 1].end);
      }
    }
  });
});

describe('scheduler: merging overlapping rings', () => {
  it('merges all three meal rings when meals are within an hour of each other', () => {
    const result = buildSchedule(schedule({ breakfastMin: 720, lunchMin: 750, dinnerMin: 780 }));
    // Rings: [660, 840], [690, 870], [720, 900] -> one merged ring [660, 900].
    expect(result.mergedBlocked).toEqual([{ start: 660, end: 900 }]);
    expect(result.safeWindows).toEqual([
      { start: 360, end: 660, durationMin: 300 },
      { start: 900, end: 1350, durationMin: 450 },
    ]);
  });

  it('merges touching rings and reports no zero-length gaps', () => {
    // Breakfast at 10:00 rings [540, 720]; lunch at 13:00 rings [720, 900]: touching, so they merge.
    const result = buildSchedule(schedule({ breakfastMin: 600, lunchMin: 780, dinnerMin: 1200 }));
    expect(result.mergedBlocked).toEqual([
      { start: 540, end: 900 },
      { start: 1140, end: 1320 },
    ]);
    expect(result.safeWindows).toEqual([
      { start: 360, end: 540, durationMin: 180 },
      { start: 900, end: 1140, durationMin: 240 },
      { start: 1320, end: 1350, durationMin: 30 },
    ]);
    for (const safe of result.safeWindows) {
      expect(safe.durationMin).toBeGreaterThanOrEqual(SAFE_WINDOW_MIN_MINUTES);
    }
    const blockedMinutes = result.mergedBlocked.reduce((sum, w) => sum + (w.end - w.start), 0);
    expect(result.blockedMinutes).toBe(blockedMinutes);
    expect(result.conflictFreeMinutes).toBe(result.activeDayMinutes - blockedMinutes);
  });

  it('keeps the default schedule safe windows consistent with the conflict-free percentage', () => {
    const result = buildSchedule(DEFAULT_SCHEDULE);
    expect(result.activeDayMinutes).toBe(990);
    // Meals at 08:00, 13:00, 20:00 block [420,600], [720,900], [1140,1320].
    expect(result.mergedBlocked).toEqual([
      { start: 420, end: 600 },
      { start: 720, end: 900 },
      { start: 1140, end: 1320 },
    ]);
    expect(result.safeWindows.map((w) => [w.start, w.end])).toEqual([
      [360, 420],
      [600, 720],
      [900, 1140],
      [1320, 1350],
    ]);
    const safeTotal = result.safeWindows.reduce((sum, w) => sum + w.durationMin, 0);
    expect(safeTotal).toBe(result.conflictFreeMinutes);
    expect(result.conflictFreePct).toBeCloseTo((result.conflictFreeMinutes / 990) * 100, 9);
    expect(result.conflictFreePct).toBeGreaterThanOrEqual(0);
    expect(result.conflictFreePct).toBeLessThanOrEqual(100);
  });
});

describe('scheduler: IFA tablet ring', () => {
  it('blocks [ifa - 120, ifa + 120] when the IFA tablet is enabled', () => {
    const result = buildSchedule(schedule({ ifaEnabled: true, ifaMin: 630 }));
    const ifaWindow = result.rawWindows.find((w) => w.kind === 'ifa');
    expect(ifaWindow).toBeDefined();
    expect(ifaWindow?.start).toBe(510);
    expect(ifaWindow?.end).toBe(750);

    const clippedIfa = result.clippedWindows.find((w) => w.kind === 'ifa');
    expect(clippedIfa).toEqual({ kind: 'ifa', start: 510, end: 750 });

    for (const safe of result.safeWindows) {
      expect(intervalsOverlap(safe, { start: 510, end: 750 })).toBe(false);
    }
    // IFA at 10:30 bridges breakfast [420,600] and lunch [720,900] into one ring.
    expect(result.mergedBlocked).toContainEqual({ start: 420, end: 900 });
  });

  it('does not add an IFA ring when the tablet is not enabled', () => {
    const result = buildSchedule(schedule({ ifaEnabled: false, ifaMin: 630 }));
    expect(result.rawWindows.some((w) => w.kind === 'ifa')).toBe(false);
    expect(result.clippedWindows.some((w) => w.kind === 'ifa')).toBe(false);
    // The 10:00 to 12:00 gap is free again.
    expect(result.safeWindows).toContainEqual({ start: 600, end: 720, durationMin: 120 });
  });

  it('merges an IFA ring that sits directly on top of lunch', () => {
    const result = buildSchedule(schedule({ ifaEnabled: true, ifaMin: 780 }));
    // IFA ring [660, 900] and lunch ring [720, 900] merge into [660, 900].
    expect(result.mergedBlocked).toContainEqual({ start: 660, end: 900 });
    for (const safe of result.safeWindows) {
      expect(intervalsOverlap(safe, { start: 660, end: 900 })).toBe(false);
    }
  });
});

describe('scheduler: odd schedules and input safety', () => {
  it('clips a late-night 23:00 dinner to the active day without negative durations', () => {
    const result = buildSchedule(schedule({ dinnerMin: 1380 }));
    const clippedDinner = result.clippedWindows.find((w) => w.kind === 'meal' && w.slot === 'dinner');
    expect(clippedDinner).toEqual({ kind: 'meal', slot: 'dinner', start: 1320, end: 1350 });
    for (const safe of result.safeWindows) {
      expect(safe.durationMin).toBeGreaterThanOrEqual(SAFE_WINDOW_MIN_MINUTES);
    }
    expect(result.safeWindows[result.safeWindows.length - 1].end).toBe(1320);
  });

  it('drops rings completely outside the active day and still returns finite results', () => {
    const result = buildSchedule(
      schedule({ breakfastMin: 120, lunchMin: 780, dinnerMin: 1200, ifaEnabled: true, ifaMin: 30 }),
    );
    expect(result.clippedWindows.some((w) => w.kind === 'meal' && w.slot === 'breakfast')).toBe(false);
    expect(result.clippedWindows.some((w) => w.kind === 'ifa')).toBe(false);
    expect(result.mergedBlocked).toEqual([
      { start: 720, end: 900 },
      { start: 1140, end: 1320 },
    ]);
    expect(Number.isFinite(result.conflictFreePct)).toBe(true);
    expect(result.safeWindows.every((w) => w.durationMin >= SAFE_WINDOW_MIN_MINUTES)).toBe(true);
  });

  it('keeps only gaps of 20 minutes or more when rings chain across the day', () => {
    const result = buildSchedule(
      schedule({
        breakfastMin: 480,
        lunchMin: 780,
        dinnerMin: 1080,
        ifaEnabled: true,
        ifaMin: 630,
      }),
    );
    // Rings: [420,600], [510,750], [720,900], [1020,1200] -> merged [420,900] and [1020,1200].
    expect(result.mergedBlocked).toEqual([
      { start: 420, end: 900 },
      { start: 1020, end: 1200 },
    ]);
    expect(result.safeWindows).toEqual([
      { start: 360, end: 420, durationMin: 60 },
      { start: 900, end: 1020, durationMin: 120 },
      { start: 1200, end: 1350, durationMin: 150 },
    ]);
    expect(result.conflictFreePct).toBeGreaterThan(0);
    expect(result.conflictFreePct).toBeLessThanOrEqual(100);
  });

  it('falls back to defaults for non-finite meal times', () => {
    const result = buildSchedule({
      breakfastMin: Number.NaN,
      lunchMin: Number.POSITIVE_INFINITY,
      dinnerMin: 1200,
      ifaEnabled: false,
      ifaMin: Number.NaN,
    });
    expect(result.mergedBlocked).toEqual([
      { start: 420, end: 600 },
      { start: 720, end: 900 },
      { start: 1140, end: 1320 },
    ]);
    for (const safe of result.safeWindows) {
      expect(Number.isFinite(safe.durationMin)).toBe(true);
    }
  });

  it('converts between time input strings and minutes safely', () => {
    expect(minutesToTimeInput(480)).toBe('08:00');
    expect(minutesToTimeInput(630)).toBe('10:30');
    expect(minutesToTimeInput(1439)).toBe('23:59');
    expect(minutesToTimeInput(-50)).toBe('00:00');
    expect(minutesToTimeInput(Number.NaN)).toBe('00:00');
    expect(parseTimeInput('08:00', 480)).toBe(480);
    expect(parseTimeInput('8:05', 480)).toBe(485);
    expect(parseTimeInput('10:30', 0)).toBe(630);
    expect(parseTimeInput('25:00', 480)).toBe(480);
    expect(parseTimeInput('08:75', 480)).toBe(480);
    expect(parseTimeInput('', 480)).toBe(480);
    expect(parseTimeInput('nonsense', 480)).toBe(480);
  });
});
