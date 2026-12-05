import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { BurnImageHandle } from "./BurnImage.tsx";
import { SlideGesture } from "./slideGesture.ts";
import { smooth } from "./homeMotion.ts";

const DURATION = 1650;
const HEADER = 64;

export function useEventSlides({ track, image, count, staticLayout, play, stop }: {
  track: RefObject<HTMLElement | null>;
  image: RefObject<BurnImageHandle | null>;
  count: number;
  staticLayout: boolean;
  play: () => void;
  stop: () => void;
}) {
  const [active, setActive] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [departing, setDeparting] = useState(-1);
  const current = useRef(0);
  const busy = useRef(false);
  const frame = useRef(0);
  const destination = useRef(0);

  const finish = useCallback(() => {
    cancelAnimationFrame(frame.current);
    current.current = destination.current;
    image.current?.render(current.current, 0, current.current);
    setActive(current.current);
    busy.current = false;
    setTransitioning(false);
    setDeparting(-1);
  }, [image]);

  const navigate = useCallback((next: number) => {
    if (staticLayout || busy.current || next < 0 || next >= count || next === current.current) return;
    const from = current.current;
    destination.current = next;
    busy.current = true;
    setTransitioning(true);
    setDeparting(from);
    play();
    const start = performance.now();
    let copyChanged = false;
    const draw = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION);
      image.current?.render(from, smooth(progress), next);
      if (progress >= 0.34 && !copyChanged) {
        setActive(next);
        copyChanged = true;
      }
      if (progress < 1) frame.current = requestAnimationFrame(draw);
      else finish();
    };
    frame.current = requestAnimationFrame(draw);
  }, [count, finish, image, play, staticLayout]);

  // Keep the document stationary while reading an interior slide. First/last
  // slides release native scrolling; links, focus changes and route cleanup
  // can always leave the section without a global scroll trap.
  useEffect(() => {
    if (staticLayout) return;
    const element = track.current;
    if (!element) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflowY;
    const previousGutter = root.style.scrollbarGutter;
    let locked = false;
    const release = () => {
      if (!locked) return;
      root.style.overflowY = previousOverflow;
      root.style.scrollbarGutter = previousGutter;
      delete root.dataset.eventScrollLocked;
      locked = false;
    };
    const update = () => {
      const aligned = Math.abs(element.getBoundingClientRect().top - HEADER) <= 3;
      const interior = active > 0 && active < count - 1;
      if (!aligned || (!transitioning && !interior)) { release(); return; }
      if (!locked) {
        root.style.scrollbarGutter = 'stable';
        root.style.overflowY = 'hidden';
        root.dataset.eventScrollLocked = 'true';
        locked = true;
      }
    };
    const resize = () => {
      if (locked) scrollTo({ top: scrollY + element.getBoundingClientRect().top - HEADER, behavior: 'instant' });
      update();
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', resize);
      release();
    };
  }, [active, count, staticLayout, track, transitioning]);

  useEffect(() => {
    if (staticLayout) {
      finish();
      stop();
      return;
    }
    const element = track.current;
    if (!element) return;
    const gesture = new SlideGesture();
    let released = 0;
    let touchInput = false;
    let lastTop = element.getBoundingClientRect().top;
    let snapTimer: ReturnType<typeof setTimeout> | undefined;
    const aligned = () => Math.abs(element.getBoundingClientRect().top - HEADER) <= 3;
    const canMove = (direction: number) => current.current + direction >= 0 && current.current + direction < count;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.deltaY === 0) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      const direction = Math.sign(delta);
      const step = gesture.input(delta, event.timeStamp);
      const top = element.getBoundingClientRect().top;
      if (!aligned()) {
        const entering = (direction > 0 && top > HEADER && top - Math.min(delta, innerHeight) <= HEADER)
          || (direction < 0 && top < HEADER && top - Math.max(delta, -innerHeight) >= HEADER);
        if (entering) {
          event.preventDefault();
          scrollTo({ top: scrollY + top - HEADER, behavior: "instant" });
          gesture.consume();
        }
        return;
      }
      if (busy.current || gesture.consumed) {
        event.preventDefault();
        gesture.consume();
        return;
      }
      // Release the document at both ends. No wrapping and no scroll trap.
      if (!canMove(direction)) {
        released = direction;
        return;
      }
      event.preventDefault();
      if (step) {
        gesture.consume();
        navigate(current.current + step);
      }
    };

    let touch: { x: number; y: number; claimed: boolean } | null = null;
    let fingerDown = false;
    const touchStart = (event: TouchEvent) => {
      touchInput = true;
      fingerDown = true;
      touch = null;
      if (event.touches.length !== 1 || !aligned() || !element.contains(event.target as Node)) return;
      touch = { x: event.touches[0].clientX, y: event.touches[0].clientY, claimed: false };
    };
    const touchMove = (event: TouchEvent) => {
      if (!touch || event.touches.length !== 1) return;
      const delta = touch.y - event.touches[0].clientY;
      if (Math.abs(delta) < Math.abs(touch.x - event.touches[0].clientX)) return;
      // Cancel the browser pan from its first move, before committing the swipe.
      if (aligned() && (busy.current || touch.claimed || canMove(Math.sign(delta)))) event.preventDefault();
      if (!busy.current && !canMove(Math.sign(delta))) released = Math.sign(delta);
      if (Math.abs(delta) < 28) return;
      if (touch.claimed || busy.current) {
        event.preventDefault();
        touch.claimed = true;
      } else if (aligned() && canMove(Math.sign(delta))) {
        event.preventDefault();
        touch.claimed = true;
        navigate(current.current + Math.sign(delta));
      }
    };
    const touchEnd = () => {
      touch = null;
      fingerDown = false;
      clearTimeout(snapTimer);
      snapTimer = setTimeout(settleScroll, 180);
    };
    // Settle a native mobile pan near the section into its stationary view.
    // A boundary exit stays released, so a short swipe can leave the section.
    const settleScroll = () => {
      if (!touchInput || fingerDown || busy.current) return;
      const offset = element.getBoundingClientRect().top - HEADER;
      if (Math.abs(offset) <= 2 || Math.abs(offset) > Math.min(180, innerHeight * 0.22)) return;
      if (released && Math.sign(offset) === -released) return;
      scrollTo({ top: scrollY + offset, behavior: "instant" });
    };
    const scroll = () => {
      const top = element.getBoundingClientRect().top;
      const direction = Math.sign(lastTop - top);
      if (direction && direction !== released) released = 0;
      lastTop = top;
      clearTimeout(snapTimer);
      snapTimer = setTimeout(settleScroll, 180);
    };
    const key = (event: KeyboardEvent) => {
      if (!aligned() || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement;
      if (target.closest("input,textarea,select,[contenteditable=true]") || event.key === "Tab") return;
      const boundary = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : undefined;
      if (boundary !== undefined) {
        if (busy.current || boundary !== current.current) event.preventDefault();
        if (!busy.current && !event.repeat) navigate(boundary);
        return;
      }
      const direction = event.key === "ArrowDown" || event.key === "PageDown" ? 1
        : event.key === "ArrowUp" || event.key === "PageUp" ? -1 : 0;
      if (!direction) return;
      if (!canMove(direction)) released = direction;
      if (busy.current || event.repeat || canMove(direction)) event.preventDefault();
      if (!event.repeat && !busy.current && canMove(direction)) navigate(current.current + direction);
    };
    const visibility = () => {
      if (document.hidden && busy.current) {
        finish();
        stop();
      }
    };
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", touchStart, { passive: true });
    element.addEventListener("touchmove", touchMove, { passive: false });
    window.addEventListener("touchend", touchEnd);
    window.addEventListener("touchcancel", touchEnd);
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("wheel", wheel);
      clearTimeout(snapTimer);
      window.removeEventListener("touchstart", touchStart);
      element.removeEventListener("touchmove", touchMove);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", touchEnd);
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [count, finish, navigate, staticLayout, stop, track]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return { active, transitioning, departing, navigate };
}
