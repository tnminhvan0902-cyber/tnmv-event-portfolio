import {useEffect, useRef} from 'react';

/** Two quiet, composited color pools; no continuous animation or React state. */
export function ExperienceScrollAtmosphere() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = layer.current;
    const page = element?.closest('.experience-index-page');
    if (!element || !page) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const bounds = page.getBoundingClientRect();
      const distance = Math.max(1, bounds.height - innerHeight);
      const progress = reduced.matches ? .35 : Math.min(1, Math.max(0, -bounds.top / distance));
      element.style.setProperty('--experience-scroll', progress.toFixed(4));
    };
    const queue = () => { if (!reduced.matches && !frame) frame = requestAnimationFrame(update); };
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else update();
    };
    const resize = new ResizeObserver(update);
    resize.observe(page);
    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', update);
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', update);
      reduced.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  return <div ref={layer} className="experience-scroll-atmosphere" aria-hidden="true" />;
}
