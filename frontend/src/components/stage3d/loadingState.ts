export type LoadPhase = 'loading' | 'ready' | 'opening' | 'complete' | 'error';
export const MILESTONES = { app: 10, fonts: 20, curtains: 25, environment: 20, frame: 25 } as const;
export type Milestone = keyof typeof MILESTONES;
export interface Readiness { phase: LoadPhase; reached: readonly Milestone[]; reduced: boolean }
export const initialReadiness: Readiness = { phase: 'loading', reached: [], reduced: false };
export function milestoneProgress(state: Readiness) {
  return state.reached.reduce((sum, key) => sum + MILESTONES[key], 0);
}
export function interpolateProgress(displayed: number, target: number, elapsedMs: number) {
  // The first rAF timestamp can precede effect initialization in the same frame.
  const delta = Math.max(0, Math.min(elapsedMs, 250));
  const verifiedTarget = Math.max(0, Math.min(target, 100));
  return Math.max(0, Math.min(100, displayed + (verifiedTarget - displayed) * (1 - Math.exp(-delta / 120))));
}
export function reachMilestone(state: Readiness, key: Milestone): Readiness {
  if (state.phase !== 'loading' || state.reached.includes(key)) return state;
  const reached = [...state.reached, key];
  return { ...state, reached, phase: reached.length === Object.keys(MILESTONES).length ? 'ready' : 'loading' };
}
export function transitionLoading(state: Readiness, phase: LoadPhase): Readiness {
  const allowed: Record<LoadPhase, readonly LoadPhase[]> = { loading: ['error'], ready: ['opening', 'error'], opening: ['complete', 'error'], complete: [], error: ['loading', 'complete'] };
  if (!allowed[state.phase].includes(phase)) return state;
  return { ...state, phase, ...(phase === 'loading' ? { reached: [] } : {}) };
}
