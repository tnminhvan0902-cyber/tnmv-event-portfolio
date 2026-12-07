import test from "node:test";
import assert from "node:assert/strict";
import { chapterAt, circleRadius, range, heroHandoffPosition, HERO_HANDOFF_DURATION } from "./homeMotion.ts";
import { eventSlideAt } from './useEventSlides.ts';

test('About handoff reveals, holds readable copy, then lands below the header', () => {
  const positions = Array.from({length: 53}, (_, i) => heroHandoffPosition(i * 50, 700, 1000, 1800));
  assert.equal(positions[0], 700);
  assert.ok(positions.every((p, i) => i === 0 || p >= positions[i - 1]));
  for (const time of [900, 1200, 1500, 1799]) assert.equal(heroHandoffPosition(time, 700, 1000, 1800), 1000);
  assert.equal(heroHandoffPosition(HERO_HANDOFF_DURATION, 700, 1000, 1800), 1800);
});

test("chapter navigation stops land inside each readable hold for all supported screen heights", () => {
  for (const [height, screens] of [
    [900, 2.2],
    [800, 2.2],
    [768, 2.2],
    [844, 2.15],
  ]) {
    const distance = height * screens - height;
    [0.12, 0.43, 0.74].forEach((stop, chapter) => {
      const progress = range(distance * stop, 0, distance);
      assert.equal(chapterAt(progress), chapter);
    });
    assert.equal(range(-80, 0, distance), 0);
    assert.equal(range(distance + 80, 0, distance), 1);
  }
});

test('event runway holds the first and last scene, reverses, and clamps overscroll', () => {
  assert.deepEqual([-.2, 0, .1, .3, .65, .95, 1.2].map(p => eventSlideAt(p, 4)), [0, 0, 0, 1, 2, 3, 3]);
  assert.deepEqual([1, 2 / 3, 1 / 3, 0].map(p => eventSlideAt(p, 4)), [3, 2, 1, 0]);
  assert.equal(eventSlideAt(.5, 1), 0);
});

test("circle closes completely at zero and covers every corner at the handoff", () => {
  for (const [width, height] of [
    [1440, 900],
    [1280, 800],
    [1024, 768],
    [390, 844],
  ]) {
    assert.equal(circleRadius(0, width, height), 0);
    for (const x of [0, width]) {
      for (const y of [0, height]) {
        assert.ok(
          circleRadius(1, width, height) >
            Math.hypot(x - width * 0.62, y - height * 0.42),
        );
      }
    }
  }
});
