import { initialReadiness, reachMilestone, transitionLoading, type Milestone, type Readiness } from './loadingState.ts';
let state: Readiness = { ...initialReadiness, reached: [] };
const listeners = new Set<() => void>();
export const readiness = {
  read: () => state,
  subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  mark(key: Milestone) { const next = reachMilestone(state, key); if (next !== state) { state = next; listeners.forEach(listener => listener()); } },
  phase(phase: Readiness['phase']) { state = transitionLoading(state, phase); listeners.forEach(listener => listener()); },
  fail() { if (state.phase !== 'complete') readiness.phase('error'); },
};
