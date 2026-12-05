import React, {useEffect, useId, useRef, useState, type RefObject} from 'react';

type Point = {x: number; y: number};
type Sample = Point & {distance: number};
const milestones = ['Idea', 'Planning', 'Coordination', 'Rehearsal', 'Showtime'];
const clamp = (value: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, value));

/** One controlled NBD route: straight rails joined by consistent rounded turns. */
export function NbdLuminousThread({container}: {container: RefObject<HTMLDivElement | null>}) {
  const svg = useRef<SVGSVGElement>(null);
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const id = useId().replaceAll(':', '');
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(preference.matches);
    preference.addEventListener('change',change); change();
    return () => preference.removeEventListener('change',change);
  },[]);
  useEffect(() => {
    const root = container.current, node = svg.current;
    if (!root || !node) return;
    const stops = [...root.querySelectorAll<HTMLElement>('.nbd-production-step')];
    const paths = [...node.querySelectorAll<SVGPathElement>('[data-thread-route]')];
    const base = paths[0], visited = node.querySelector<SVGPathElement>('[data-thread-visited]')!;
    const tails = [...node.querySelectorAll<SVGPathElement>('[data-thread-tail]')];
    const head = node.querySelector<SVGGElement>('[data-thread-head]')!;
    const gradient = node.querySelector<SVGLinearGradientElement>('linearGradient')!;
    const glow = node.querySelector<SVGFilterElement>('filter')!;
    const markers = [...node.querySelectorAll<SVGGElement>('[data-thread-marker]')];
    const sparkles = [...node.querySelectorAll<SVGGElement>('[data-thread-sparkle]')];
    let samples: Sample[] = [], markerDistances: number[] = [], total = 0, rootTop = 0;
    let measureFrame = 0, scrollFrame = 0, idle: ReturnType<typeof setTimeout> | undefined;
    let previousDistance = -1, mobile = false;

    const at = (distance: number): Sample => {
      const index = clamp(Math.floor(distance / total * (samples.length - 1)), 0, samples.length - 2);
      const a = samples[index], b = samples[index + 1], blend = clamp((distance - a.distance) / (b.distance - a.distance), 0, 1);
      return {x: a.x + (b.x - a.x) * blend, y: a.y + (b.y - a.y) * blend, distance};
    };
    // Used for milestone distances; the horizontal crossover is outside every block.
    const distanceAtY = (y: number) => {
      let low = 0, high = samples.length - 1;
      while (high - low > 1) {const middle = (low + high) >> 1; if (samples[middle].y < y) low = middle; else high = middle;}
      const a = samples[low], b = samples[high], blend = clamp((y - a.y) / Math.max(.001, b.y - a.y), 0, 1);
      return a.distance + (b.distance - a.distance) * blend;
    };
    const paint = () => {
      scrollFrame = 0;
      if (!total || samples.length < 2) return;
      // Chapter-local progress gives the light a steady speed around horizontal turns,
      // rather than jumping across a whole crossover at a single scroll position.
      const startY = samples[0].y, endY = samples[samples.length - 1].y;
      const progressAlongChapter = clamp((window.scrollY + window.innerHeight * .52 - rootTop - startY) / Math.max(1,endY - startY),0,1);
      const distance = reduced ? total : total * progressAlongChapter;
      if (distance === previousDistance) return;
      const progress = distance / total, point = at(distance);
      node.dataset.progress = progress.toFixed(5);
      visited.setAttribute('stroke-dasharray', `${distance} ${total + 1}`);
      visited.setAttribute('stroke-dashoffset', '0');
      const trail = Math.min(distance, mobile ? 65 : 118), start = at(distance - trail);
      for (const tail of tails) {tail.setAttribute('stroke-dasharray', `${trail} ${total + 1}`);tail.setAttribute('stroke-dashoffset', `${-(distance - trail)}`);}
      gradient.setAttribute('x1', `${start.x}`); gradient.setAttribute('y1', `${start.y}`);
      gradient.setAttribute('x2', `${point.x}`); gradient.setAttribute('y2', `${point.y + .01}`);
      head.setAttribute('transform', `translate(${point.x} ${point.y})`);
      // Restrict the blur raster to the short active tail and head, not the entire chapter.
      const region = Array.from({length: 9}, (_,i) => at(distance - trail + trail * i / 8));
      const minX = Math.min(...region.map(p => p.x)) - 22, minY = Math.min(...region.map(p => p.y)) - 22;
      glow.setAttribute('x', `${minX}`); glow.setAttribute('y', `${minY}`);
      glow.setAttribute('width', `${Math.max(...region.map(p => p.x)) - minX + 22}`);
      glow.setAttribute('height', `${Math.max(...region.map(p => p.y)) - minY + 22}`);
      let active = -1;
      markerDistances.forEach((threshold, index) => {if (distance >= threshold - .5) active = index;});
      markers.forEach((marker,index) => {
        const state = index === active ? 'current' : index < active ? 'passed' : 'upcoming';
        if (marker.dataset.state !== state) {marker.dataset.state = state;stops[index].dataset.threadState = state;}
      });
      if (!reduced && !mobile) {
        sparkles.forEach((sparkle,index) => {
          const position = Math.max(0,distance - 10 - index * 28), p = at(position);
          const before = at(Math.max(0,position - 2)), after = at(Math.min(total,position + 2));
          const dx = after.x - before.x, dy = after.y - before.y, magnitude = Math.max(.001,Math.hypot(dx,dy));
          const offset = [3,-3][index];
          sparkle.setAttribute('transform', `translate(${p.x - dy / magnitude * offset} ${p.y + dx / magnitude * offset})`);
          sparkle.style.opacity = `${.2 + .65 * Math.sin(progress * 56 + index * 1.9) ** 2}`;
        });
        if (previousDistance >= 0 && Math.abs(distance - previousDistance) > .15) {
          node.dataset.moving = 'true'; clearTimeout(idle);
          idle = setTimeout(() => {node.dataset.moving = 'false';}, 180);
        }
      }
      previousDistance = distance;
      node.dataset.ready = 'true';
    };
    const measure = () => {
      measureFrame = 0;
      const width = root.clientWidth, height = root.clientHeight;
      if (!width || !height || stops.length !== milestones.length) return;
      mobile = window.matchMedia('(max-width: 600px)').matches;
      const points = stops.map(stop => {
        const anchor = stop.querySelector<HTMLElement>('[data-flow-anchor]') || stop;
        const a = anchor.getBoundingClientRect(), s = stop.getBoundingClientRect();
        return {x: mobile ? 10 : stop.offsetLeft + a.left - s.left - 14, y: stop.offsetTop + a.top - s.top + Math.min(26,a.height / 2)};
      });
      const first = points[0];
      let path = `M ${first.x} ${Math.max(0,first.y - 48)} V ${first.y}`;
      points.slice(1).forEach((next,index) => {
        const previous = points[index], previousBottom = stops[index].offsetTop + stops[index].offsetHeight;
        if (Math.abs(next.x - previous.x) < .5) {path += ` V ${next.y}`; return;}
        const nextTop = stops[index + 1].offsetTop, crossingY = (previousBottom + nextTop) / 2;
        const radius = Math.max(0,Math.min(32,(nextTop - previousBottom - 8) / 2,Math.abs(next.x - previous.x) / 2));
        const direction = Math.sign(next.x - previous.x), handle = radius * .5522847498;
        // Two quarter-circle Beziers with tangent continuity. The horizontal span
        // stays at the centre of the existing inter-block gap; no layout changes.
        path += ` V ${crossingY - radius}`;
        path += ` C ${previous.x} ${crossingY - radius + handle} ${previous.x + direction * (radius - handle)} ${crossingY} ${previous.x + direction * radius} ${crossingY}`;
        path += ` H ${next.x - direction * radius}`;
        path += ` C ${next.x - direction * (radius - handle)} ${crossingY} ${next.x} ${crossingY + radius - handle} ${next.x} ${crossingY + radius}`;
        path += ` V ${next.y}`;
      });
      const last = points[points.length - 1], end = stops[stops.length - 1];
      path += ` V ${Math.min(height - 12,end.offsetTop + end.offsetHeight + 18)}`;
      // The mobile rail fits inside the content width; an oversized SVG viewport
      // would otherwise add a few pixels to the touch viewport's scrollable area.
      node.style.left = mobile ? '0' : '';
      node.style.width = mobile ? '100%' : '';
      node.setAttribute('viewBox', mobile ? `0 0 ${width} ${height}` : `-24 0 ${width + 48} ${height}`);
      paths.forEach(p => p.setAttribute('d',path));
      total = base.getTotalLength();
      const count = clamp(Math.ceil(total / 5),160,1000);
      samples = Array.from({length: count + 1},(_,index) => {const distance = total * index / count, p = base.getPointAtLength(distance);return {x:p.x,y:p.y,distance};});
      markerDistances = points.map((point,index) => {markers[index].setAttribute('transform',`translate(${point.x} ${point.y})`);return distanceAtY(point.y);});
      rootTop = window.scrollY + root.getBoundingClientRect().top;
      previousDistance = -1;
      paint();
    };
    const scheduleMeasure = () => {if (!measureFrame) measureFrame = requestAnimationFrame(measure);};
    const scheduleScroll = () => {if (!scrollFrame) scrollFrame = requestAnimationFrame(paint);};
    const observer = new ResizeObserver(scheduleMeasure);
    [root,document.body,...stops].forEach(element => observer.observe(element));
    window.addEventListener('resize',scheduleMeasure,{passive:true});
    if (!reduced) window.addEventListener('scroll',scheduleScroll,{passive:true});
    scheduleMeasure();
    return () => {
      observer.disconnect();window.removeEventListener('resize',scheduleMeasure);window.removeEventListener('scroll',scheduleScroll);
      cancelAnimationFrame(measureFrame);cancelAnimationFrame(scrollFrame);clearTimeout(idle);
      stops.forEach(stop => delete stop.dataset.threadState);
    };
  },[container,reduced]);
  return <svg ref={svg} className="nbd-production-thread nbd-luminous-thread" viewBox="0 0 1 1" preserveAspectRatio="none" fill="none" aria-hidden="true" data-reduced={reduced ? 'true' : 'false'}>
    <defs>
      <linearGradient id={`${id}-trail`} gradientUnits="userSpaceOnUse"><stop stopColor="#a1bbd7" stopOpacity="0"/><stop offset=".55" stopColor="#bfdae3" stopOpacity=".28"/><stop offset="1" stopColor="#fff3d9"/></linearGradient>
      <filter id={`${id}-glow`} filterUnits="userSpaceOnUse" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="2.6"/></filter>
    </defs>
    <path data-thread-route className="nbd-thread-base" stroke="#9fbfd2" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
    <path data-thread-route data-thread-visited className="nbd-thread-visited" stroke="#bdd6db" strokeWidth="1.7" vectorEffect="non-scaling-stroke"/>
    <path data-thread-route data-thread-tail className="nbd-thread-tail-glow" stroke={`url(#${id}-trail)`} strokeWidth="7" vectorEffect="non-scaling-stroke" filter={`url(#${id}-glow)`}/>
    <path data-thread-route data-thread-tail className="nbd-thread-tail-core" stroke={`url(#${id}-trail)`} strokeWidth="1.9" vectorEffect="non-scaling-stroke"/>
    {milestones.map(name => <g key={name} data-thread-marker data-state="upcoming" className="nbd-thread-marker"><circle className="nbd-thread-marker-halo" r="6.5" stroke="#c7e3e9" strokeWidth="1"/><circle className="nbd-thread-marker-point" r="3.25" fill="#19252d" stroke="#b5d0dc" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/></g>)}
    <g data-thread-head className="nbd-thread-head"><circle r="7" fill="#cae6ec" opacity=".65" filter={`url(#${id}-glow)`}/><circle r="3" fill="#fff6e5"/><circle r="1.25" fill="#fff"/></g>
    <g className="nbd-thread-sparkles">{[0,1].map(index => <g key={index} data-thread-sparkle><path d="M -2.2 0 H 2.2 M 0 -2.2 V 2.2" stroke="#e8f3ee" strokeWidth=".65"/><circle r=".8" fill="#fff5de"/></g>)}</g>
  </svg>;
}
