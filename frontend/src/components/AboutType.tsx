import { useEffect, useMemo, useRef, useState } from 'react';

const reducedMotion = '(prefers-reduced-motion: reduce)';
const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

export function AboutType({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const [typed, setTyped] = useState(0);
  const parts = useMemo(() => text.split('**').map(part =>
    segmenter ? Array.from(segmenter.segment(part), item => item.segment) : Array.from(part.normalize('NFC')),
  ), [text]);
  const length = parts.reduce((total, part) => total + part.length, 0);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const preference = matchMedia(reducedMotion);
    if (preference.matches || !('IntersectionObserver' in window)) {
      setTyped(length);
      return;
    }
    let frame = 0;
    let start: number | undefined;
    const duration = Math.min(1200, Math.max(320, length * 24));
    const draw = (now: number) => {
      start ??= now;
      const next = Math.min(length, Math.floor((now - start) / duration * length) + 1);
      setTyped(next);
      if (next < length) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      frame = requestAnimationFrame(draw);
    }, { threshold: 0.2 });
    const onPreference = () => {
      if (!preference.matches) return;
      observer.disconnect();
      cancelAnimationFrame(frame);
      setTyped(length);
    };
    observer.observe(node);
    preference.addEventListener('change', onPreference);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      preference.removeEventListener('change', onPreference);
    };
  }, [length]);

  const renderText = (count: number) => {
    let remaining = count;
    return parts.map((part, index) => {
      const value = part.slice(0, Math.max(0, remaining)).join('');
      remaining -= part.length;
      return index % 2 && value ? <mark key={index}>{value}</mark> : value;
    });
  };
  const pending = typed < length;

  return (
    <span ref={root} className="about-type" data-typing={pending}>
      <span className="about-type-full">{renderText(length)}</span>
      {pending && <span className="about-type-preview" aria-hidden="true">
        {renderText(typed)}
        {typed > 0 && <span className="about-type-cursor" />}
      </span>}
    </span>
  );
}
