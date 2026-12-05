const DAY = 86_400_000;
const calendarStart = Date.parse('2026-04-11T00:00:00Z');
const calendarEnd = Date.parse('2026-06-12T00:00:00Z');
const calendarDays = (calendarEnd - calendarStart) / DAY + 1;

/** All three lanes use one inclusive calendar, including Ký's single date. */
export function calendarSpan(start: string, end: string) {
  const from = Date.parse(`${start}T00:00:00Z`);
  const until = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(from + until) || from < calendarStart || until > calendarEnd || until < from) throw new RangeError('Date outside the HTTYT program calendar');
  return {left: (from - calendarStart) / DAY / calendarDays * 100, width: ((until - from) / DAY + 1) / calendarDays * 100, point: from === until};
}

/** An approximate duration on the same axis; deliberately exposes no verified preparation start date. */
export function approximatePreparationSpan(communityDay: string, estimatedDays = 14) {
  const day = calendarSpan(communityDay, communityDay);
  const end = day.left + day.width;
  const width = estimatedDays * day.width;
  if (!Number.isInteger(estimatedDays) || estimatedDays <= 0 || width > end) throw new RangeError('Estimated preparation duration outside the program calendar');
  return {left: end - width, width, approximate: true as const};
}

/** Shared by the two Rạp tabs and the photograph gallery. */
export function cyclicSelection(current: number, key: string, total: number): number | null {
  if (total < 1) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return total - 1;
  if (key === 'ArrowLeft') return (current - 1 + total) % total;
  if (key === 'ArrowRight') return (current + 1) % total;
  return null;
}

export function swipeSelection(start: {x: number; y: number}, end: {x: number; y: number}) {
  const x = end.x - start.x, y = end.y - start.y;
  if (Math.abs(x) < 48 || Math.abs(x) < Math.abs(y) * 1.5) return null;
  return x < 0 ? 'ArrowRight' : 'ArrowLeft';
}

/** Keep a matching content landmark at the same viewport position on tab change. */
export function preservedScroll(scrollY: number, beforeTop: number, afterTop: number, maxScroll: number) {
  return Math.min(Math.max(0, maxScroll), Math.max(0, scrollY + afterTop - beforeTop));
}
