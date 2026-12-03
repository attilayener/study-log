import { datePlusDays } from '../dates.js';
import { dayKind } from '../holidays.js';

// The plan of a schedule, worked out from its dates and amounts alone (#34, rule sections 1-2).

// A year at most, so a schedule reads the holidays of two years at most: the request waits for them.
export const maxScheduleDays = 366;
const dayMs = 86_400_000;

// Both ends counted.
export const daysInPeriod = (start: string, end: string) =>
  (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / dayMs + 1;

export type DailyAmounts = { weekdayMinutes: number; restDayMinutes: number };
export type PlannedItem = { date: string; targetMinutes: number };

// One item for each day that has study time. A holiday and a weekend take the same amount.
// Counted in days rather than compared by date: datePlusDays stops at the last date it accepts.
export function plannedItems(
  start: string,
  end: string,
  holidays: ReadonlySet<string>,
  { weekdayMinutes, restDayMinutes }: DailyAmounts,
): PlannedItem[] {
  return Array.from({ length: daysInPeriod(start, end) }, (_, index) => {
    const date = datePlusDays(start, index);
    const kind = dayKind(date, holidays);
    return { date, targetMinutes: kind === 'weekday' ? weekdayMinutes : restDayMinutes };
  }).filter((item) => item.targetMinutes > 0);
}

// Which chapters each day holds, as indexes, for days with these targets (rule section 2). Chapter k of n
// ends on the first day whose running total reaches total × k ÷ n, compared in whole numbers. The
// next one starts that same day when the total went past the boundary, and on the next day when it
// landed exactly on it.
export function chapterDays(targets: number[], chapters: number): number[][] {
  const total = targets.reduce((sum, target) => sum + target, 0);
  let running = 0;
  let chapter = 0;
  return targets.map((target) => {
    running += target;
    const today: number[] = [];
    while (chapter < chapters) {
      today.push(chapter);
      const left = running * chapters - total * (chapter + 1);
      if (left < 0) break;
      chapter += 1;
      if (left === 0) break;
    }
    return today;
  });
}
