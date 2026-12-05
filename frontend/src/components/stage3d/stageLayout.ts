/** Shared world-space composition; no UI text is rendered in WebGL. */
export const THEATRE = {
  black: '#050303',
  gold: '#ba9360',
  ivory: '#ffe4b5',
  velvet: '#39050e',
  outerRadius: 5.35,
  innerRadius: 3,
  ringDepth: 0.72,
};

export function computeStageLayout(aspect: number) {
  const compact = aspect < 1.15;
  const visibleWidth = 2 * 24 * Math.tan((34 * Math.PI) / 360) * aspect;
  return {
    compact,
    outerY: compact ? 8.7 : 7.75,
    innerY: compact ? 7.75 : 6.9,
    floorY: compact ? -2.15 : -1,
    ringScale: compact ? Math.min(0.82, visibleWidth / 13) : 0.9,
    stageScale: compact ? Math.min(0.9, visibleWidth / 14.5) : 1,
    curtainScale: compact ? visibleWidth / 22 : 1,
    strands: aspect < 0.7 ? 112 : 176,
  };
}

export type StageLayout = ReturnType<typeof computeStageLayout>;
