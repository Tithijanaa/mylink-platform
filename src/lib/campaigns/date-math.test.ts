import { describe, it, expect } from "vitest";
import {
  calculateDateRangeDays,
  parseDateOnlyToUTC,
  formatUTCDateOnly,
  ARCHETYPES,
  STRATEGIC_PILLARS,
} from "./date-math";

describe("calculateDateRangeDays - Date & Timezone Integrity", () => {
  it("calculates correct days for a 7-day range with weekdays mode", () => {
    // 2026-11-01 is a Sunday. 2026-11-07 is Saturday.
    // In that range: Sunday (weekend), Mon-Fri (5 weekdays), Saturday (weekend) -> 7 total days
    const result = calculateDateRangeDays("2026-11-01", "2026-11-07", "weekdays");
    expect(result.stats.totalDays).toBe(7);
    expect(result.stats.weekdayCount).toBe(5);
    expect(result.stats.weekendCount).toBe(2);
    expect(result.stats.scheduleCount).toBe(5);
    expect(result.days).toHaveLength(5);
  });

  it("calculates correct days for everyday mode", () => {
    const result = calculateDateRangeDays("2026-11-01", "2026-11-07", "everyday");
    expect(result.stats.totalDays).toBe(7);
    expect(result.stats.scheduleCount).toBe(7);
    expect(result.days).toHaveLength(7);
  });

  it("calculates correct days for a single day range", () => {
    // 2026-11-02 is a Monday
    const result = calculateDateRangeDays("2026-11-02", "2026-11-02", "weekdays");
    expect(result.stats.totalDays).toBe(1);
    expect(result.stats.scheduleCount).toBe(1);
  });

  it("handles fallback if end date is before start date", () => {
    const result = calculateDateRangeDays("2026-11-10", "2026-11-01");
    expect(result.stats.totalDays).toBeGreaterThan(0);
    expect(result.days.length).toBeGreaterThan(0);
  });

  it("rotates pillars and archetypes across scheduled days", () => {
    const result = calculateDateRangeDays("2026-11-01", "2026-11-14", "everyday");
    expect(result.days[0].pillar).toBe(STRATEGIC_PILLARS[0]);
    expect(result.days[1].pillar).toBe(STRATEGIC_PILLARS[1]);
    expect(result.days[0].archetype).toBe(ARCHETYPES[0]);
    expect(result.days[1].archetype).toBe(ARCHETYPES[1]);
  });

  describe("Western Timezone & UTC Boundary Regression Tests", () => {
    it("never skews a date backwards by 1 day for 2026-05-01 (Friday)", () => {
      // In US/Pacific or US/Eastern, new Date('2026-05-01') is April 30th local time
      // The UTC date parser must guarantee dateStr is 2026-05-01 and day is Friday
      const result = calculateDateRangeDays("2026-05-01", "2026-05-01", "everyday");
      expect(result.days).toHaveLength(1);
      expect(result.days[0].dateStr).toBe("2026-05-01");
      expect(result.days[0].dayName).toBe("Friday");
      expect(result.days[0].dayOfWeek).toBe(5);
    });

    it("accurately crosses month boundaries without skipping or duplicating days", () => {
      // 2026-04-30 (Thursday) to 2026-05-02 (Saturday)
      const result = calculateDateRangeDays("2026-04-30", "2026-05-02", "everyday");
      expect(result.stats.totalDays).toBe(3);
      expect(result.days.map((d) => d.dateStr)).toEqual([
        "2026-04-30",
        "2026-05-01",
        "2026-05-02",
      ]);
      expect(result.days.map((d) => d.dayName)).toEqual([
        "Thursday",
        "Friday",
        "Saturday",
      ]);
    });

    it("accurately crosses year boundary from 2026-12-31 to 2027-01-02", () => {
      const result = calculateDateRangeDays("2026-12-31", "2027-01-02", "everyday");
      expect(result.stats.totalDays).toBe(3);
      expect(result.days.map((d) => d.dateStr)).toEqual([
        "2026-12-31",
        "2027-01-01",
        "2027-01-02",
      ]);
      expect(result.days[0].dayName).toBe("Thursday");
      expect(result.days[1].dayName).toBe("Friday");
      expect(result.days[2].dayName).toBe("Saturday");
    });

    it("handles leap year February accurately (2028-02-28 to 2028-03-01)", () => {
      const result = calculateDateRangeDays("2028-02-28", "2028-03-01", "everyday");
      expect(result.stats.totalDays).toBe(3);
      expect(result.days.map((d) => d.dateStr)).toEqual([
        "2028-02-28",
        "2028-02-29",
        "2028-03-01",
      ]);
    });

    it("parseDateOnlyToUTC returns noon UTC Date matching input year, month, and day", () => {
      const parsed = parseDateOnlyToUTC("2026-07-04");
      expect(parsed).not.toBeNull();
      expect(parsed!.getUTCFullYear()).toBe(2026);
      expect(parsed!.getUTCMonth()).toBe(6); // July is 0-indexed month 6
      expect(parsed!.getUTCDate()).toBe(4);
      expect(parsed!.getUTCHours()).toBe(12);
      expect(formatUTCDateOnly(parsed!)).toBe("2026-07-04");
    });
  });
});
