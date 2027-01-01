const day = 86_400_000;
const week = 7 * day;

export const learningTimeZone = 'Asia/Jakarta';
const calendar = new Intl.DateTimeFormat('en-US', {
  timeZone: learningTimeZone, year: 'numeric', month: 'numeric', day: 'numeric',
});

// Represent local calendar dates at UTC midnight only for whole-day arithmetic.
function monday(instant: Date) {
  const parts = Object.fromEntries(calendar.formatToParts(instant).map(p => [p.type, Number(p.value)]));
  return mondayOfDate(new Date(Date.UTC(parts.year, parts.month - 1, parts.day)));
}

function mondayOfDate(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - (date.getUTCDay() + 6) % 7);
}

function label(start: number) {
  // Tahun ISO mengikuti Kamis. Pekan pertama selalu memuat 4 Januari.
  const year = new Date(start + 3 * day).getUTCFullYear();
  const first = mondayOfDate(new Date(Date.UTC(year, 0, 4)));
  const number = String(1 + (start - first) / week).padStart(2, '0');
  return { week: number, isoWeek: year + '-W' + number };
}

export function weeklyStreak(events: Date[], now: Date, historyLength = 4) {
  const current = monday(now);
  const counts = new Map<number, number>();
  for (const event of events) {
    if (event > now) continue;
    const start = monday(event);
    counts.set(start, (counts.get(start) ?? 0) + 1);
  }
  const weeks = [...counts.keys()].sort((a, b) => a - b);
  let run = 0;
  let longest = 0;
  for (const start of weeks) {
    run = counts.has(start - week) ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  const last = weeks.at(-1);
  return {
    currentStreakWeeks: last !== undefined && current - last <= week ? run : 0,
    longestStreakWeeks: longest, totalActiveWeeks: weeks.length,
    lastActiveIsoWeek: last === undefined ? null : label(last).isoWeek,
    recentWeeks: Array.from({ length: historyLength }, (_, index) => {
      const offset = historyLength - 1 - index;
      const start = current - offset * week;
      const activities = counts.get(start) ?? 0;
      return { ...label(start), activities, active: activities > 0 };
    }),
  };
}
