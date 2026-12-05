import test from "node:test";
import assert from "node:assert/strict";
import { createRoutePresentation, ROUTE_DIM_MS, ROUTE_REVEAL_MS } from "./routePresentation.ts";
import { createRoutePaintTimer } from "./routePaintTimer.ts";

function rig() {
  let now = 0, id = 0;
  const jobs = new Map<number, { at: number; callback: () => void }>();
  const controller = createRoutePresentation("home", value => value, value => value === "home", () => undefined, {
    set(callback, milliseconds) { const key = ++id; jobs.set(key, { at: now + milliseconds, callback }); return key; },
    clear(handle) { jobs.delete(handle as number); },
  });
  const advance = (milliseconds: number) => {
    const end = now + milliseconds;
    while (true) {
      const next = [...jobs.entries()].filter(([, job]) => job.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      now = next[1].at; jobs.delete(next[0]); next[1].callback();
    }
    now = end;
  };
  return { controller, advance, jobs };
}

test("the outgoing route survives until darkness, then the incoming route reveals", () => {
  const { controller, advance } = rig();
  controller.request("experience");
  advance(ROUTE_DIM_MS - 1);
  assert.deepEqual(controller.read(), { entry: "home", phase: "exit", direction: "from-home" });
  advance(1);
  assert.deepEqual(controller.read(), { entry: "experience", phase: "enter", direction: "from-home" });
  advance(ROUTE_REVEAL_MS);
  assert.equal(controller.read().phase, "idle");
});

test("rapid route intents replace the destination without extending the dim", () => {
  const { controller, advance } = rig();
  controller.request("experience"); advance(100); controller.request("about"); advance(100); controller.request("contact"); advance(40);
  assert.equal(controller.read().entry, "contact");
  assert.equal(controller.read().phase, "enter");
});

test("returning to the visible route cancels a pending swap without stale timers", () => {
  const { controller, advance } = rig();
  controller.request("experience"); advance(90); controller.request("home"); advance(1000);
  assert.equal(controller.read().entry, "home");
  assert.equal(controller.read().phase, "idle");
});

test("a new intent during reveal owns a fresh dim and the previous timer cannot finish it", () => {
  const { controller, advance } = rig();
  controller.request("experience"); advance(ROUTE_DIM_MS + 200);
  controller.request("home"); advance(ROUTE_DIM_MS);
  assert.equal(controller.read().entry, "home");
  assert.equal(controller.read().direction, "to-home");
  advance(ROUTE_REVEAL_MS);
  assert.equal(controller.read().phase, "idle");
});

test("reduced motion, hidden tabs and disposal settle or cancel pending work", () => {
  const { controller, advance, jobs } = rig();
  controller.request("experience", false);
  assert.equal(controller.read().entry, "experience");
  assert.equal(controller.read().phase, "idle");
  controller.request("about"); controller.settle(); advance(1000);
  assert.equal(controller.read().entry, "about");
  assert.equal(controller.read().phase, "idle");
  controller.request("contact"); controller.dispose();
  assert.equal(jobs.size, 0);
});

test("history entry changes for the same URL keep their scroll metadata without a lighting cut", () => {
  const original = { hash: "#/experience/more?project=beyond-boats", id: "first", restoreY: 0 };
  const controller = createRoutePresentation(original, entry => entry.hash, () => false, () => undefined);
  const restored = { ...original, id: "back", restoreY: 980 };
  controller.request(restored);
  assert.equal(controller.read().entry, restored);
  assert.equal(controller.read().phase, "idle");
  controller.dispose();
});

function paintRig() {
  let id = 0, committed = false;
  const frames = new Map<number, () => void>();
  const timeouts = new Map<number, { callback: () => void; milliseconds: number }>();
  const timer = createRoutePaintTimer(() => committed, {
    frame(callback) { const key = ++id; frames.set(key, callback); return key; },
    cancelFrame(handle) { frames.delete(handle); },
    timeout(callback, milliseconds) { const key = ++id; timeouts.set(key, { callback, milliseconds }); return key; },
    cancelTimeout(handle) { timeouts.delete(handle); },
  });
  const paint = () => { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback()); };
  return { timer, frames, timeouts, paint, commit: () => { committed = true; } };
}

test("the dim clock waits for a committed exit and a paint before counting down", () => {
  const { timer, timeouts, paint, commit } = paintRig();
  let swapped = false;
  timer.set(() => { swapped = true; }, ROUTE_DIM_MS);
  paint(); paint();
  assert.equal(timeouts.size, 0, "React has not committed the dim yet");
  commit(); paint();
  assert.equal(timeouts.size, 0, "the committed exit needs a paint first");
  paint();
  assert.equal(timeouts.size, 1);
  const timeout = [...timeouts.values()][0];
  assert.equal(timeout.milliseconds, ROUTE_DIM_MS);
  assert.equal(swapped, false);
  timeout.callback();
  assert.equal(swapped, true);
});

test("cancelling navigation clears pending paint frames and the eventual dim timeout", () => {
  const { timer, frames, timeouts, paint, commit } = paintRig();
  const waiting = timer.set(() => assert.fail("cancelled frame fired"), ROUTE_DIM_MS);
  timer.clear(waiting); paint();
  assert.equal(frames.size, 0); assert.equal(timeouts.size, 0);
  commit();
  const dimming = timer.set(() => assert.fail("cancelled timer fired"), ROUTE_DIM_MS);
  paint(); paint();
  timer.clear(dimming);
  assert.equal(frames.size, 0); assert.equal(timeouts.size, 0);
  timer.set(() => undefined, ROUTE_REVEAL_MS);
  assert.equal(timeouts.size, 1, "reveal completion does not add a paint delay");
});
