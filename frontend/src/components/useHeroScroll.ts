import {useCallback, useEffect, useRef, type RefObject} from 'react';
import {chapterAt, range, smooth, heroHandoffPosition, HERO_HANDOFF_DURATION} from './homeMotion.ts';
import {SlideGesture} from './slideGesture.ts';

const stops = [0, .43, .74];

/** One deliberate gesture per chapter; native scrolling resumes outside the hero. */
export function useHeroScroll(track: RefObject<HTMLElement | null>, stage: RefObject<HTMLElement | null>, disabled: boolean, ambientPaused = false) {
  const frame = useRef(0);
  const moving = useRef(false);
  const holdingStage = useRef(false);
  const cancel = useCallback(() => {
    cancelAnimationFrame(frame.current); moving.current = false;
    if (holdingStage.current) {
      holdingStage.current = false;
      window.dispatchEvent(new CustomEvent('portfolio-motion-change', {detail:{paused:ambientPaused}}));
    }
  }, [ambientPaused]);
  const navigate = useCallback((index: number) => {
    const element = track.current, viewport = stage.current;
    if (!element || !viewport || disabled) return;
    cancel();
    const start = scrollY;
    const top = start + element.getBoundingClientRect().top;
    const target = index >= 3 ? top + element.offsetHeight - 64
      : top + stops[Math.max(0,index)] * (element.offsetHeight - viewport.offsetHeight);
    const bridge = top + element.offsetHeight - viewport.offsetHeight;
    const handoff = index >= 3;
    if (handoff) {
      holdingStage.current = true;
      window.dispatchEvent(new CustomEvent('portfolio-motion-change', {detail:{paused:true}}));
    }
    const duration = handoff ? HERO_HANDOFF_DURATION : 460;
    let previous = performance.now(), elapsed = 0;
    moving.current = true;
    const draw = (now: number) => {
      // A slow frame must not skip the reveal or its reading hold.
      elapsed += handoff ? Math.min(50, now - previous) : now - previous;
      previous = now;
      const p = Math.min(1, elapsed / duration);
      scrollTo({top:handoff ? heroHandoffPosition(elapsed, start, bridge, target)
        : start + (target - start) * smooth(p), behavior:'instant'});
      if (p < 1) frame.current = requestAnimationFrame(draw);
      else cancel();
    };
    frame.current = requestAnimationFrame(draw);
  }, [cancel, disabled, stage, track]);

  useEffect(() => {
    if (disabled) return;
    const element = track.current, viewport = stage.current;
    if (!element || !viewport) return;
    // Allow for a delayed compositor frame at the theatre/About handoff:
    // an inertial tail must not become a new gesture and skip the next section.
    const gesture = new SlideGesture(520);
    let captured = false;
    const position = () => {
      const rect = element.getBoundingClientRect();
      const p = range(-rect.top, 0, rect.height - viewport.offsetHeight);
      return {inside:rect.top <= 64 && p < .94, index:chapterAt(p)};
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      const step = gesture.input(delta, event.timeStamp);
      if (!gesture.consumed) captured = false;
      if (moving.current || (captured && gesture.consumed)) {
        event.preventDefault(); gesture.consume(); captured = true; return;
      }
      const {inside, index} = position();
      const bounds = element.getBoundingClientRect();
      // Re-enter at the album when scrolling back across the hero's lower edge.
      if (!inside && delta < 0 && bounds.top < 0 && bounds.bottom - delta >= 64) {
        event.preventDefault();
        if (step) { gesture.consume(); captured = true; navigate(2); }
        return;
      }
      if (!inside || (index === 0 && delta < 0)) return;
      event.preventDefault();
      if (step) { gesture.consume(); captured = true; navigate(index + step); }
    };
    let touch: {x:number; y:number; claimed:boolean} | null = null;
    const start = (event: TouchEvent) => {
      touch = null;
      if (event.touches.length !== 1) return;
      if (!moving.current && (!element.contains(event.target as Node)
        || (event.target as HTMLElement).closest('.album-drag-card') || !position().inside)) return;
      touch = {x:event.touches[0].clientX, y:event.touches[0].clientY, claimed:false};
    };
    const move = (event: TouchEvent) => {
      if (!touch || event.touches.length !== 1) return;
      const dy = touch.y - event.touches[0].clientY;
      if (Math.abs(dy) < Math.abs(touch.x - event.touches[0].clientX)) return;
      const {index} = position();
      if (!touch.claimed && !moving.current && index === 0 && dy < 0) return;
      event.preventDefault();
      if (!touch.claimed && !moving.current && Math.abs(dy) >= 28) {
        touch.claimed = true; navigate(index + Math.sign(dy));
      }
    };
    const end = () => { touch = null; };
    const key = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || (event.target as HTMLElement).closest('a,button,input,textarea,select,[contenteditable=true]')) return;
      const direction = ['ArrowDown','PageDown'].includes(event.key) || (event.key === ' ' && !event.shiftKey) ? 1
        : ['ArrowUp','PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey) ? -1 : 0;
      if (direction && moving.current) { event.preventDefault(); return; }
      const {inside,index} = position();
      if (!direction || !inside || (index === 0 && direction < 0)) return;
      event.preventDefault();
      if (!moving.current && !event.repeat) navigate(index + direction);
    };
    window.addEventListener('wheel', wheel, {passive:false});
    window.addEventListener('touchstart', start, {passive:true});
    window.addEventListener('touchmove', move, {passive:false});
    window.addEventListener('touchend', end);
    window.addEventListener('touchcancel', end);
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', cancel);
    window.addEventListener('resize', cancel);
    return () => {
      cancel();
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', end);
      window.removeEventListener('touchcancel', end);
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('resize', cancel);
    };
  }, [cancel, disabled, navigate, stage, track]);
  return navigate;
}
