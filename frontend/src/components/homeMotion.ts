/** Native scroll is the sole timeline. All values are reversible and clamped. */
// A short desktop window, including browser zoom, keeps the dynamic stage.
// Keep in sync with the first-paint loader in index.html.
export const COMPACT_HERO_QUERY =
  '(max-width: 700px) and (max-height: 450px), (max-width: 767px) and (pointer: coarse), (max-height: 500px) and (pointer: coarse)';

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

export const HERO_HANDOFF_DURATION = 2600;
export function heroHandoffPosition(elapsed: number, start: number, bridge: number, target: number) {
  if (elapsed < 900) return start + (bridge - start) * smooth(range(elapsed, 0, 900));
  if (elapsed < 1800) return bridge;
  return bridge + (target - bridge) * smooth(range(elapsed, 1800, HERO_HANDOFF_DURATION));
}
