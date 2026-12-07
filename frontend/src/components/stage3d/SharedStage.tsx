import { lazy, Suspense, useLayoutEffect, useState } from "react";
import { PageId } from "../../types.ts";
import { StagePoster, StageErrorBoundary } from "./StagePoster.tsx";
import { routeCue } from "./lightingPresets.ts";
import { living, finishOpening } from "./livingStage.ts";
import { COMPACT_HERO_QUERY } from '../homeMotion.ts';

const StageCanvas = lazy(() =>
  import("./StageCanvas.tsx").then((module) => ({
    default: module.StageCanvas,
  })),
);

/** Retain one world across routes. Only its viewport controls renderer size. */
export function SharedStage({ page }: { page: PageId }) {
  const home = page === "home";
  const [mounted, setMounted] = useState(home);
  const [heroVisible, setHeroVisible] = useState(home);
  const [paused, setPaused] = useState(false);
  const [bypassed, setBypassed] = useState(() => document.documentElement.dataset.stageBypassed === 'true');
  const [staticStage, setStaticStage] = useState(
    () =>
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      matchMedia(COMPACT_HERO_QUERY).matches,
  );
  const [height, setHeight] = useState(() => window.innerHeight);

  useLayoutEffect(() => {
    const motion = (event: Event) => {
      const next = Boolean(
        (event as CustomEvent<{ paused: boolean }>).detail?.paused,
      );
      setPaused(next);
      if (next) finishOpening();
    };
    const chapter = (event: Event) => {
      living.chapter = Math.max(
        0,
        Math.min(2, (event as CustomEvent<{ chapter: number }>).detail.chapter),
      );
      if (living.home && !living.reduced) living.burstAt = performance.now();
    };
    const bypass = () => setBypassed(true);
    window.addEventListener("portfolio-motion-change", motion);
    window.addEventListener("portfolio-hero-chapter", chapter);
    window.addEventListener("stage-effects-reduced", bypass);
    return () => {
      window.removeEventListener("portfolio-motion-change", motion);
      window.removeEventListener("portfolio-hero-chapter", chapter);
      window.removeEventListener("stage-effects-reduced", bypass);
    };
  }, []);

  useLayoutEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia(COMPACT_HERO_QUERY);
    const update = () => {
      living.reduced = reduced.matches || compact.matches;
      setStaticStage(living.reduced);
      if (living.reduced) finishOpening();
    };
    const scroll = () => {
      if (living.pending && window.scrollY > 4) finishOpening();
    };
    update();
    reduced.addEventListener("change", update);
    compact.addEventListener("change", update);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      reduced.removeEventListener("change", update);
      compact.removeEventListener("change", update);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  useLayoutEffect(() => {
    living.home = home && heroVisible && !paused && !staticStage;
    if (!living.home) {
      living.drag.target = 0;
      living.ringTarget = 0;
      living.pointer.x = 2;
      living.pointer.y = 2;
    }
  }, [home, heroVisible, paused, staticStage]);

  useLayoutEffect(() => { if (!home) setPaused(false); }, [home]);

  useLayoutEffect(() => {
    if (!home) return;
    setMounted(true);
    const viewport = document.getElementById("hero-3d-stage");
    const track = document.getElementById("home-scroll-story") ?? viewport;
    if (!viewport || !track) return;
    const update = () =>
      setHeight(
        Math.min(viewport.getBoundingClientRect().height, window.innerHeight),
      );
    update();
    const bounds = track.getBoundingClientRect();
    setHeroVisible(bounds.bottom > 0 && bounds.top < window.innerHeight);
    const resize = new ResizeObserver(update);
    resize.observe(viewport);
    const intersection = new IntersectionObserver(([entry]) => {
      setHeroVisible(entry.isIntersecting);
      if (!entry.isIntersecting) finishOpening();
    });
    intersection.observe(track);
    return () => {
      resize.disconnect();
      intersection.disconnect();
    };
  }, [home, staticStage]);

  // Route presentation owns the cut. This world is retained but hidden off Home.
  const active = home && heroVisible;
  return (
    <div
      className="shared-stage"
      data-active={active}
      data-paused={home && paused}
      data-cue={routeCue(page)}
      style={{ height, position: home ? "fixed" : undefined }}
      aria-hidden="true"
    >
      {mounted && !staticStage && !bypassed ? (
        <StageErrorBoundary>
          <Suspense fallback={<StagePoster />}>
            <StageCanvas
              active={active}
              paused={home && paused}
              cue={routeCue(page)}
              heroElementId="home-scroll-story"
            />
          </Suspense>
        </StageErrorBoundary>
      ) : home ? (
        <StagePoster />
      ) : null}
    </div>
  );
}
