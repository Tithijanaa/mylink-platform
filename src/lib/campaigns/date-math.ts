/**
 * Pure, Client-Safe Date Range Calculation & Campaign Archetype Definitions
 * Free of Node.js runtime modules (fs, path) - safe for browser bundling.
 * Enforces strict UTC date-only math to prevent timezone skew in Western/Eastern timezones.
 */

export type PostArchetype =
  | "Mistake Teardown"
  | "Actionable Playbook"
  | "Case Study & Results"
  | "Contrarian Debate"
  | "Lead Magnet & Offer";

export interface ScheduledDay {
  dateStr: string;
  dayName: string;
  dayOfWeek: number;
  isWeekend: boolean;
  weekNum: number;
  pillar: "Authority" | "Contrarian" | "Story" | "Conversion";
  archetype: PostArchetype;
}

export interface DateRangeStats {
  totalDays: number;
  weekdayCount: number;
  weekendCount: number;
  scheduleCount: number;
}

export interface CampaignPostDraft {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  day_of_week: string; // e.g. "Monday"
  week_number: number;
  pillar: "Authority" | "Contrarian" | "Story" | "Conversion";
  archetype: PostArchetype;
  lead_strategy?: string;
  lead_magnet_keyword?: string | null;
  angle_title: string;
  hook: string;
  content: string;
  hashtags: string[];
  suggested_image_url?: string | null;
  why_it_works?: string;
  suggested_image_prompt?: string;
}

export interface GeneratedCampaign {
  campaign_name: string;
  strategy_summary: string;
  target_audience: string;
  total_posts?: number;
  start_date?: string;
  end_date?: string;
  stats?: DateRangeStats;
  scraped_site?: unknown;
  date_range?: {
    start: string;
    end: string;
    total_days: number;
    posting_mode: string;
  };
  posts: CampaignPostDraft[];
}

export const STRATEGIC_PILLARS = [
  "Authority",
  "Contrarian",
  "Story",
  "Conversion",
] as const;

export const ARCHETYPES: PostArchetype[] = [
  "Mistake Teardown",
  "Actionable Playbook",
  "Case Study & Results",
  "Contrarian Debate",
  "Lead Magnet & Offer",
];

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Safely parses a date-only (YYYY-MM-DD) or ISO string into a normalized UTC Date at 12:00:00 UTC.
 * Using 12:00:00 UTC eliminates daylight saving time boundary issues and ensures date parity.
 */
export function parseDateOnlyToUTC(dateStr: string): Date | null {
  if (!dateStr || typeof dateStr !== "string") return null;

  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    const d = new Date(Date.UTC(year, month, day, 12, 0, 0, 0));
    return isNaN(d.getTime()) ? null : d;
  }

  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 12, 0, 0, 0));
}

/**
 * Formats a UTC Date to a strict YYYY-MM-DD string regardless of host timezone.
 */
export function formatUTCDateOnly(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Calculates posting schedule days and summary statistics over a date range.
 * Fully timezone-independent and immune to UTC-vs-Local day skew in Western timezones.
 */
export function calculateDateRangeDays(
  startDateStr: string,
  endDateStr: string,
  postingMode: "weekdays" | "everyday" | "custom" = "weekdays",
  customDays: number[] = [1, 2, 3, 4, 5]
): { days: ScheduledDay[]; stats: DateRangeStats } {
  const start = parseDateOnlyToUTC(startDateStr);
  const end = parseDateOnlyToUTC(endDateStr);

  if (!start || !end || start.getTime() > end.getTime()) {
    const now = new Date();
    const todayStr = formatUTCDateOnly(now);
    const futureDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 30, 12, 0, 0));
    const futureStr = formatUTCDateOnly(futureDate);
    return calculateDateRangeDays(
      todayStr,
      futureStr,
      postingMode,
      customDays
    );
  }

  let totalDays = 0;
  let weekdayCount = 0;
  let weekendCount = 0;

  const matchedDays: {
    dateStr: string;
    dayName: string;
    dayOfWeek: number;
    isWeekend: boolean;
  }[] = [];

  let cur = new Date(start);
  while (cur.getTime() <= end.getTime()) {
    totalDays++;
    const dayOfWeek = cur.getUTCDay(); // 0 = Sun, 6 = Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (isWeekend) {
      weekendCount++;
    } else {
      weekdayCount++;
    }

    let shouldInclude = false;
    if (postingMode === "everyday") {
      shouldInclude = true;
    } else if (postingMode === "weekdays") {
      shouldInclude = !isWeekend;
    } else if (postingMode === "custom") {
      shouldInclude = customDays.includes(dayOfWeek);
    }

    if (shouldInclude) {
      const dateStr = formatUTCDateOnly(cur);
      matchedDays.push({
        dateStr,
        dayName: DAY_NAMES[dayOfWeek],
        dayOfWeek,
        isWeekend,
      });
    }

    cur = new Date(cur.getTime() + 24 * 60 * 60 * 1000);
  }

  const days: ScheduledDay[] = matchedDays.map((d, index) => {
    const weekNum = Math.floor(index / 5) + 1;
    const pillar = STRATEGIC_PILLARS[index % STRATEGIC_PILLARS.length];
    const archetype = ARCHETYPES[index % ARCHETYPES.length];

    return {
      dateStr: d.dateStr,
      dayName: d.dayName,
      dayOfWeek: d.dayOfWeek,
      isWeekend: d.isWeekend,
      weekNum,
      pillar,
      archetype,
    };
  });

  return {
    days,
    stats: {
      totalDays,
      weekdayCount,
      weekendCount,
      scheduleCount: days.length,
    },
  };
}
