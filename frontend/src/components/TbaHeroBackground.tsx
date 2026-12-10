import {useEffect, useRef, useState} from 'react';
import {useInView} from 'motion/react';
import {Pause, Play} from 'lucide-react';
import {translateText as t} from '../i18n/translate.ts';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const compactVideoQuery = '(max-width: 760px)';
// Silent stage and audience highlights from the supplied reel: https://www.facebook.com/reel/1622318215487632
const heroClip = '/media/tba2026/hero-stage.mp4';
const compactHeroClip = '/media/tba2026/hero-stage-mobile.mp4';

export function TbaHeroBackground() {
  const backdrop = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const visible = useInView(backdrop, {amount: .15});
  const [source] = useState(() => matchMedia(compactVideoQuery).matches ? compactHeroClip : heroClip);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia(reducedMotionQuery).matches);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const preference = matchMedia(reducedMotionQuery);
    const syncPreference = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setReady(false);
    };
    preference.addEventListener('change', syncPreference);
    return () => preference.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    const player = video.current;
    if (!player) return;

    const syncPlayback = () => {
      if (visible && !paused && !document.hidden) {
        // Autoplay may be blocked. In that case the existing hero poster stays visible.
        player.play().catch(() => {});
      } else {
        player.pause();
      }
    };
    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback);
      player.pause();
    };
  }, [visible, paused, reducedMotion]);

  const showVideo = ready && !reducedMotion;
  return (
    <>
      <div ref={backdrop} className="tba-hero-image" aria-hidden="true" data-video-ready={showVideo}>
        {!reducedMotion && (
          <video ref={video} muted loop playsInline preload="auto" tabIndex={-1}
            src={source} onPlaying={() => setReady(true)} onError={() => setReady(false)}/>
        )}
      </div>
      {showVideo && (
        <button className="tba-hero-video-toggle" type="button" onClick={() => setPaused(value => !value)}
          aria-label={t(paused ? 'Play background video' : 'Pause background video')}>
          {paused ? <Play size={17} aria-hidden="true"/> : <Pause size={17} aria-hidden="true"/>}
        </button>
      )}
    </>
  );
}
