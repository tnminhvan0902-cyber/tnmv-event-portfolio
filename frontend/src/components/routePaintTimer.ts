import { ROUTE_DIM_MS } from "./routePresentation.ts";

interface PaintClock {
  frame: (callback: () => void) => number;
  cancelFrame: (handle: number) => void;
  timeout: (callback: () => void, milliseconds: number) => number;
  cancelTimeout: (handle: number) => void;
}
interface PaintJob { frame?: number; timeout?: number; cancelled: boolean }

/** Measure the dim from a painted exit, not from a potentially deferred React update. */
export function createRoutePaintTimer(exitCommitted: () => boolean, clock: PaintClock = {
  frame: callback => requestAnimationFrame(callback),
  cancelFrame: handle => cancelAnimationFrame(handle),
  timeout: (callback, milliseconds) => window.setTimeout(callback, milliseconds),
  cancelTimeout: handle => clearTimeout(handle),
}) {
  return {
    set(callback: () => void, milliseconds: number): PaintJob {
      const job: PaintJob = { cancelled: false };
      const start = () => {
        job.frame = undefined;
        if (!job.cancelled) job.timeout = clock.timeout(callback, milliseconds);
      };
      const awaitExit = () => {
        if (job.cancelled) return;
        // A commit check followed by another frame gives CSS an exit paint first.
        job.frame = clock.frame(exitCommitted() ? start : awaitExit);
      };
      if (milliseconds === ROUTE_DIM_MS) job.frame = clock.frame(awaitExit);
      else start();
      return job;
    },
    clear(handle: unknown) {
      const job = handle as PaintJob | undefined;
      if (!job) return;
      job.cancelled = true;
      if (job.frame !== undefined) clock.cancelFrame(job.frame);
      if (job.timeout !== undefined) clock.cancelTimeout(job.timeout);
    },
  };
}
