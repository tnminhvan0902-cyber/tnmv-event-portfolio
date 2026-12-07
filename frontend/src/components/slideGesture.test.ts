import test from "node:test";
import assert from "node:assert/strict";
import { SlideGesture } from "./slideGesture.ts";

test('hero retains momentum ownership across a delayed frame at the About handoff', () => {
  const gesture = new SlideGesture(520);
  assert.equal(gesture.input(1800, 0), 1);
  gesture.consume();
  for (const time of [80, 160, 240, 400, 806, 930, 1010]) {
    assert.equal(gesture.input(70, time), 0);
    assert.equal(gesture.consumed, true);
  }
  assert.equal(gesture.input(120, 1600), 1);
});

test("one wheel notch triggers once, including a long inertial tail", () => {
  const gesture = new SlideGesture();
  assert.equal(gesture.input(120, 0), 1);
  gesture.consume();
  for (let time = 16; time < 1800; time += 16) {
    assert.equal(gesture.input(7, time), 0);
    assert.equal(gesture.consumed, true);
  }
  assert.equal(gesture.input(120, 2100), 1);
  assert.equal(gesture.consumed, false);
});

test("small trackpad deltas accumulate but jitter never advances a slide", () => {
  const gesture = new SlideGesture();
  [0, 16, 32, 48, 64].forEach(time => assert.equal(gesture.input(3, time), 0));
  assert.equal(gesture.input(3, 80), 1);
  gesture.consume();
  assert.equal(gesture.input(-120, 96), 0);
  assert.equal(gesture.input(-120, 400), -1);
});

test("direction reversal discards the opposite partial gesture", () => {
  const gesture = new SlideGesture();
  assert.equal(gesture.input(12, 0), 0);
  assert.equal(gesture.input(-12, 16), 0);
  assert.equal(gesture.input(-6, 32), -1);
});

test("boundary movement remains available when the caller releases scrolling", () => {
  const gesture = new SlideGesture();
  assert.equal(gesture.input(-100, 0), -1);
  assert.equal(gesture.input(-20, 16), -1);
  assert.equal(gesture.consumed, false);
});
