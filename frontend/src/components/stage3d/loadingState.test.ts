import test from 'node:test';
import assert from 'node:assert/strict';
import { initialReadiness, MILESTONES, reachMilestone, milestoneProgress, transitionLoading, interpolateProgress } from './loadingState.ts';

test('a first-frame timestamp before initialization never makes progress negative', () => {
  assert.equal(interpolateProgress(0, 10, -1), 0);
  assert.ok(interpolateProgress(0, 75, 60000) < 75);
  assert.ok(interpolateProgress(99, 100, 16) < 100);
});

test('readiness reaches 100 only after every critical resource and first frame', () => {
  let state = initialReadiness;
  for (const key of ['app', 'fonts', 'curtains', 'environment'] as const) state = reachMilestone(state, key);
  assert.equal(state.phase, 'loading');
  assert.equal(milestoneProgress(state), 75);
  assert.equal(transitionLoading(state, 'opening'), state);
  assert.equal(reachMilestone(state, 'fonts'), state);
  state = reachMilestone(state, 'frame');
  assert.equal(state.phase, 'ready');
  assert.equal(milestoneProgress(state), 100);
  assert.equal(Object.values(MILESTONES).reduce<number>((sum, value) => sum + value, 0), 100);
  state = transitionLoading(state, 'opening');
  state = transitionLoading(state, 'complete');
  assert.equal(transitionLoading(state, 'loading'), state);
  assert.equal(reachMilestone(state, 'frame'), state);
});
test('failure and reduced-effects continuation do not invent completed resource milestones', () => {
  const partial = reachMilestone(initialReadiness, 'app');
  const failed = transitionLoading(partial, 'error');
  assert.equal(reachMilestone(failed, 'frame'), failed);
  assert.equal(milestoneProgress(transitionLoading(failed, 'complete')), 10);
  assert.deepEqual(transitionLoading(failed, 'loading').reached, []);
});
