import React from "react";
import { finishOpening } from "./livingStage.ts";
import { readiness } from "./readiness.ts";

/** A captured view of the same stage also serves as its loading presentation. */
export function StagePoster() {
  return (
    <picture
      data-testid="stage-fallback"
      className="absolute inset-0"
      aria-hidden="true"
    >
      <source
        media="(max-width: 599px)"
        srcSet="/media/home-stage-mobile.png"
      />
      <img
        src="/media/home-stage-desktop.png"
        alt=""
        fetchPriority="high"
        className="h-full w-full object-cover"
      />
    </picture>
  );
}

export class StageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    readiness.fail();
    finishOpening();
  }
  render() {
    return this.state.failed ? <StagePoster /> : this.props.children;
  }
}
