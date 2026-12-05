import type { RouteDirection, RoutePhase } from "./routePresentation.ts";
import "../routeTransition.css";

/** An amber light seam carries the cut while the next page mounts underneath. */
export function RouteLightCue({ phase, direction }: { phase: RoutePhase; direction: RouteDirection }) {
  return <div className="route-light-cue" data-phase={phase} data-direction={direction} aria-hidden="true">
    <span className="route-light-seam" />
    <span className="route-light-pool" />
  </div>;
}
