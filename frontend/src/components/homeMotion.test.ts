import test from "node:test";
import assert from "node:assert/strict";
import { chapterAt, circleRadius, range } from "./homeMotion.ts";

test("chapter navigation stops land inside each readable hold for all supported screen heights", () => {
  for (const [height, screens] of [
    [900, 3.1],
    [800, 3.1],
    [768, 3.1],
    [844, 2.8],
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
