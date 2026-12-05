export const ROUTE_DIM_MS = 240;
export const ROUTE_REVEAL_MS = 460;
export type RoutePhase = "idle" | "exit" | "enter";
export type RouteDirection = "to-home" | "from-home" | "between";

export interface RoutePresentation<T> {
  entry: T;
  phase: RoutePhase;
  direction: RouteDirection;
}

interface Timer {
  set: (callback: () => void, milliseconds: number) => unknown;
  clear: (handle: unknown) => void;
}

/** Keep the old page until the lights are down; the latest intent owns the swap. */
export function createRoutePresentation<T>(
  initial: T,
  key: (entry: T) => string,
  isHome: (entry: T) => boolean,
  publish: (state: RoutePresentation<T>) => void,
  timer: Timer = {
    set: (callback, milliseconds) => setTimeout(callback, milliseconds),
    clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
  },
) {
  let state: RoutePresentation<T> = { entry: initial, phase: "idle", direction: "between" };
  let pending: T | null = null;
  let handle: unknown;
  const clear = () => { timer.clear(handle); handle = undefined; };
  const emit = () => publish({ ...state });
  const complete = () => { handle = undefined; state.phase = "idle"; emit(); };
  const reveal = () => {
    state.phase = "enter";
    emit();
    handle = timer.set(complete, ROUTE_REVEAL_MS);
  };
  const settle = () => {
    clear();
    if (pending) state.entry = pending;
    pending = null;
    state.phase = "idle";
    emit();
  };

  return {
    request(entry: T, animate = true) {
      if (key(entry) === key(state.entry)) {
        const wasMoving = state.phase !== "idle";
        clear();
        pending = null;
        state.entry = entry;
        if (wasMoving && animate) reveal();
        else { state.phase = "idle"; emit(); }
        return;
      }
      pending = entry;
      if (!animate) { settle(); return; }
      // Repeated clicks during the dim only replace the destination, never the timer.
      if (state.phase === "exit") return;
      clear();
      state.direction = isHome(entry) ? "to-home" : isHome(state.entry) ? "from-home" : "between";
      state.phase = "exit";
      emit();
      handle = timer.set(() => {
        if (pending) state.entry = pending;
        pending = null;
        reveal();
      }, ROUTE_DIM_MS);
    },
    settle,
    dispose: clear,
    read: () => ({ ...state }),
  };
}
