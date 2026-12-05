import React, {useEffect, useState, type RefObject} from 'react';
import {motion, useReducedMotion} from 'motion/react';

type Point = {x: number; y: number};

/** Route beside content blocks and cross columns only in the measured gaps between them. */
export function FlowingThread({container, steps, className}: {container: RefObject<HTMLDivElement | null>; steps: string; className: string}) {
  const reduced = useReducedMotion();
  const [drawing, setDrawing] = useState({viewBox: '0 0 1 1', path: '', points: [] as Point[]});
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const stops = [...root.querySelectorAll<HTMLElement>(steps)];
      const width = root.clientWidth, height = root.clientHeight;
      if (!width || !height || !stops.length) return;
      const points = stops.map(stop => {
        const anchor = stop.querySelector<HTMLElement>('[data-flow-anchor]') || stop;
        const a = anchor.getBoundingClientRect(), s = stop.getBoundingClientRect();
        // Subtract the stop's own transform so reveal animations do not move the route.
        return {x: stop.offsetLeft + a.left - s.left - 14, y: stop.offsetTop + a.top - s.top + Math.min(26, a.height / 2)};
      });
      const first = points[0];
      let path = `M ${first.x} ${Math.max(0, first.y - 48)} Q ${first.x - 6} ${first.y - 24} ${first.x} ${first.y}`;
      points.slice(1).forEach((next, index) => {
        const previous = points[index];
        const previousBottom = stops[index].offsetTop + stops[index].offsetHeight;
        const nextTop = stops[index + 1].offsetTop;
        const gap = (previousBottom + nextTop) / 2;
        const radius = Math.max(2, Math.min(14, (nextTop - previousBottom) / 3));
        path += ` C ${previous.x - 6} ${previous.y + (gap - previous.y) / 2} ${previous.x} ${gap - radius - 12} ${previous.x} ${gap - radius}`;
        path += ` C ${previous.x} ${gap + radius} ${next.x} ${gap - radius} ${next.x} ${gap + radius}`;
        path += ` C ${next.x} ${gap + radius + 12} ${next.x - 6} ${next.y - 24} ${next.x} ${next.y}`;
      });
      const last = points[points.length - 1], end = stops[stops.length - 1];
      path += ` Q ${last.x - 6} ${(last.y + end.offsetTop + end.offsetHeight) / 2} ${last.x} ${Math.min(height - 12, end.offsetTop + end.offsetHeight + 18)}`;
      const viewBox = `-24 0 ${width + 48} ${height}`;
      setDrawing(old => old.path === path && old.viewBox === viewBox ? old : {viewBox, path, points});
    };
    const schedule = () => {if (!frame) frame = requestAnimationFrame(measure);};
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    root.querySelectorAll(steps).forEach(node => observer.observe(node));
    schedule();
    return () => {observer.disconnect(); cancelAnimationFrame(frame);};
  }, [container, steps]);
  return <svg className={className} viewBox={drawing.viewBox} preserveAspectRatio="none" fill="none" aria-hidden="true">
    <motion.path d={drawing.path} stroke="currentColor" strokeWidth="1.75" vectorEffect="non-scaling-stroke"
      initial={reduced ? false : {pathLength: 0}} whileInView={{pathLength: 1}} viewport={{once: true, amount: .02}}
      transition={{duration: reduced ? 0 : 1.3, ease: 'easeOut'}}/>
    {drawing.points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="4" fill="var(--thread-dot-fill,#19252d)" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>)}
  </svg>;
}
