import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { BurnImageHandle } from './BurnImage.tsx';
import { range, smooth } from './homeMotion.ts';

const HEADER = 64;
const DURATION = 850;

export function eventSlideAt(progress: number, count: number) {
  return Math.round(Math.max(0, Math.min(1, progress)) * Math.max(0, count - 1));
}

/** Native scroll drives a sticky stage. No wheel interception or document lock. */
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
  const requested = useRef(0);

  const navigate = useCallback((next: number) => {
    const element = track.current;
    if (!element || staticLayout || next < 0 || next >= count) return;
    const stage = element.querySelector<HTMLElement>('.event-showcase-stage');
    const distance = element.offsetHeight - (stage?.offsetHeight ?? innerHeight - HEADER);
    scrollTo({ top: scrollY + element.getBoundingClientRect().top - HEADER + distance * next / Math.max(1, count - 1), behavior: 'instant' });
  }, [count, staticLayout, track]);

  useEffect(() => {
    const element = track.current;
    const stage = element?.querySelector<HTMLElement>('.event-showcase-stage');
    if (!element || !stage || staticLayout) return;
    let paint = 0;
    let measureFrame = 0;
    let busy = false;
    let visible = false;
    let destination = current.current;

    const settle = (next: number) => {
      cancelAnimationFrame(paint);
      busy = false;
      current.current = next;
      image.current?.render(next, 0, next);
      setActive(next);
      setDeparting(-1);
      setTransitioning(false);
    };
    const animate = () => {
      if (busy || requested.current === current.current) return;
      if (!visible || document.hidden) { settle(requested.current); return; }
      const from = current.current;
      destination = requested.current;
      busy = true;
      setDeparting(from);
      setTransitioning(true);
      play();
      const started = performance.now();
      let copyChanged = false;
      const draw = (now: number) => {
        const progress = Math.min(1, (now - started) / DURATION);
        image.current?.render(from, smooth(progress), destination);
        if (progress >= .34 && !copyChanged) { setActive(destination); copyChanged = true; }
        if (progress < 1) paint = requestAnimationFrame(draw);
        else { settle(destination); animate(); }
      };
      paint = requestAnimationFrame(draw);
    };
    const measure = () => {
      measureFrame = 0;
      const rect = element.getBoundingClientRect();
      const distance = Math.max(1, element.offsetHeight - stage.offsetHeight);
      visible = rect.top < innerHeight && rect.bottom > HEADER;
      requested.current = eventSlideAt(range(HEADER - rect.top, 0, distance), count);
      if (!visible) { settle(requested.current); stop(); }
      else animate();
    };
    const schedule = () => { if (!measureFrame) measureFrame = requestAnimationFrame(measure); };
    const key = (event: KeyboardEvent) => {
      const rect = element.getBoundingClientRect();
      if (rect.top > HEADER + 2 || rect.bottom < innerHeight - 2 || event.altKey || event.ctrlKey || event.metaKey) return;
      if ((event.target as HTMLElement).closest('input,textarea,select,[contenteditable=true]')) return;
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1
        : ['ArrowDown', 'PageDown'].includes(event.key) ? requested.current + 1
        : ['ArrowUp', 'PageUp'].includes(event.key) ? requested.current - 1 : -1;
      if (next < 0 || next >= count || next === requested.current) return;
      event.preventDefault();
      if (!event.repeat) navigate(next);
    };
    const visibility = () => { if (document.hidden) { settle(requested.current); stop(); } else schedule(); };
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('keydown', key);
    document.addEventListener('visibilitychange', visibility);
    measure();
    return () => {
      cancelAnimationFrame(paint);
      cancelAnimationFrame(measureFrame);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', visibility);
      stop();
    };
  }, [count, image, navigate, play, staticLayout, stop, track]);

  return { active, transitioning, departing, navigate };
}
