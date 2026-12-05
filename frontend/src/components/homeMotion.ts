/** Native scroll is the sole timeline. All values are reversible and clamped. */
// A short desktop window, including browser zoom, keeps the dynamic stage.
export const COMPACT_HERO_QUERY = '(max-width: 700px) and (max-height: 450px)';

export function range(value: number, from: number, to: number) {
  return to > from
    ? Math.min(1, Math.max(0, (value - from) / (to - from)))
    : Number(value >= to);
}

export function smooth(value: number) {
  return value * value * (3 - 2 * value);
}

export function chapterAt(progress: number) {
  return progress < 0.29 ? 0 : progress < 0.59 ? 1 : 2;
}

export function circleRadius(progress: number, width: number, height: number) {
  return Math.hypot(width * 0.62, height * 0.58) * progress * 1.02;
}
