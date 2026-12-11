import { useEffect } from 'react';
import { readiness } from './readiness.ts';
import { milestoneProgress, interpolateProgress } from './loadingState.ts';
import { living, finishOpening, OPENING_MS } from './livingStage.ts';
import { translateText } from '../../i18n/translate.ts';
import { COMPACT_HERO_QUERY } from '../homeMotion.ts';

/** Controls the first-paint HTML curtain. The R3F stage reports actual readiness. */
export function LoadingGate({ home }: { home: boolean }) {
  useEffect(() => {
    const root=document.getElementById('root');
    const overlay = document.getElementById('stage-loader');
    if (!overlay) return;
    const initialTimer = (window as Window & { stageBootTimeout?: number }).stageBootTimeout;
    clearTimeout(initialTimer);
    if (!home || readiness.read().phase === 'complete') {
      if(root)root.inert=false;
      overlay.hidden = true;
      delete document.documentElement.dataset.stageLoading;
      return;
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia(COMPACT_HERO_QUERY);
    let displayed = 0, frame = 0, hold = 0, openingTimer = 0, deadline = 0;
    let lastPercent = -1, finished = false, posterOpening = false;
    let last = performance.now();
    const counter = overlay.querySelector<HTMLElement>('[data-stage-percent]')!;
    const label = overlay.querySelector<HTMLElement>('[data-stage-label]')!;
    const error = overlay.querySelector<HTMLElement>('[data-stage-error]')!;
    const continueButton = overlay.querySelector<HTMLButtonElement>('[data-stage-continue]')!;
    const retryButton = overlay.querySelector<HTMLButtonElement>('[data-stage-retry]')!;
    const skipButton = overlay.querySelector<HTMLButtonElement>('[data-stage-skip]')!;
    const finish = () => {
      finished = true;
      clearTimeout(deadline); clearTimeout(hold); clearTimeout(openingTimer); cancelAnimationFrame(frame);
      if(readiness.read().phase==='opening' && !reduced.matches && living.revealAt<0) living.revealAt=performance.now();
      // Static continuation completes the presentation without inventing GPU milestones.
      if (readiness.read().phase === 'loading' || readiness.read().phase === 'ready') readiness.phase('error');
      readiness.phase('complete');
      finishOpening();
      if (root) root.inert = false;
      overlay.hidden = true;
      delete overlay.dataset.posterOpening;
      delete document.documentElement.dataset.stageLoading;
      delete document.documentElement.dataset.openingBeat;
    };
    const fallback = () => {
      document.documentElement.dataset.stageBypassed = 'true';
      overlay.dataset.reduced = 'true';
      window.dispatchEvent(new Event('stage-effects-reduced'));
      finish();
    };
    const openWithPoster = () => {
      if (finished || posterOpening) return;
      clearTimeout(deadline); clearTimeout(hold); clearTimeout(openingTimer); cancelAnimationFrame(frame);
      if (reduced.matches || compact.matches || document.hidden) { fallback(); return; }

      posterOpening = true;
      document.documentElement.dataset.stageBypassed = 'true';
      window.dispatchEvent(new Event('stage-effects-reduced'));
      overlay.dataset.posterOpening = 'true';
      overlay.dataset.phase = 'opening';
      performance.mark('stage:poster-opening');
      openingTimer = window.setTimeout(finish, 1550);
    };
    const skip = () => {
      const {phase} = readiness.read();
      if (phase === 'opening' || phase === 'ready') finish();
      else fallback();
    };
    const preference = () => { if (reduced.matches || compact.matches) finish(); };
    reduced.addEventListener('change', preference);
    compact.addEventListener('change', preference);
    if (reduced.matches || compact.matches) {
      finish();
      reduced.removeEventListener('change', preference);
      compact.removeEventListener('change', preference);
      return;
    }
    const retry = () => location.reload();
    retryButton.onclick=null; continueButton.onclick=null;
    skipButton.onclick=null;
    if (document.documentElement.dataset.stageBypassed === 'true') {
      finish();
      reduced.removeEventListener('change', preference);
      compact.removeEventListener('change', preference);
      return;
    }
    performance.mark('stage:app');
    overlay.hidden = false;
    if (root) root.inert = true;
    document.documentElement.dataset.stageLoading = 'true';
    living.open = 0;
    living.light = 0;
    living.opening = 0;
    document.documentElement.style.setProperty('--opening-name', '0');
    document.documentElement.style.setProperty('--opening-support', '0');
    retryButton.addEventListener('click', retry);
    continueButton.addEventListener('click', fallback);
    skipButton.addEventListener('click', skip);
    const update = () => {
      if (finished || posterOpening) return;
      const { phase, reached } = readiness.read();
      if (overlay.dataset.phase !== phase) performance.mark(`stage:${phase}`);
      overlay.dataset.phase = phase;
      overlay.setAttribute('aria-label', translateText('Stage loading'));
      error.hidden = phase !== 'error';
      label.textContent = translateText(phase === 'ready' ? 'Stage ready' :
        reached.includes('fonts') ? 'Preparing curtains and lighting' : 'PREPARING THE STAGE');
      for (const [selector, source] of [['[data-stage-failure]', 'The stage could not finish loading.'], ['[data-stage-retry]', 'Retry loading'], ['[data-stage-continue]', 'Continue with reduced effects']]) {
        overlay.querySelector(selector)!.textContent = translateText(source);
      }
      if (phase === 'error') {
        cancelAnimationFrame(frame); clearTimeout(hold); clearTimeout(openingTimer); clearTimeout(deadline);
        deadline = window.setTimeout(openWithPoster, 0);
      }
    };
    const tick = (now: number) => {
      const state = readiness.read();
      if (state.phase === 'error' || state.phase === 'complete') return;
      const delta = now - last; last = now;
      const target = milestoneProgress(state);
      displayed = interpolateProgress(displayed, target, delta);
      const percent = target === 100 || target - displayed < 2 ? target : Math.round(displayed);
      if (percent !== lastPercent) {
        lastPercent = percent;
        counter.textContent = percent + '%';
        counter.setAttribute('aria-valuenow', String(percent));
        overlay.dataset.progress = String(percent);
      }
      if (percent === 100 && !hold) {
        hold = window.setTimeout(() => {
          if (readiness.read().phase !== 'ready') return;
          clearTimeout(deadline);
          readiness.phase('opening');
          overlay.dataset.reduced = String(reduced.matches);
          living.pending = !reduced.matches; living.start = reduced.matches ? -1 : performance.now(); living.open = reduced.matches ? 1 : 0;
          window.dispatchEvent(new Event('stage-opening-start'));
          openingTimer = window.setTimeout(finish, reduced.matches ? 180 : OPENING_MS + 80);
        }, 100);
      }
      frame = requestAnimationFrame(tick);
    };
    const unsubscribe = readiness.subscribe(update);
    deadline = window.setTimeout(() => {
      if (readiness.read().phase !== 'ready') openWithPoster();
    }, 5000);
    readiness.mark('app');
    Promise.all([document.fonts.load('16px "Be Vietnam Pro"'), document.fonts.load('32px Newsreader')]).then(fonts => {
      if (finished) return;
      if (fonts.every(family => family.length > 0)) readiness.mark('fonts'); else readiness.fail();
    }).catch(() => { if (!finished) readiness.fail(); });
    update(); frame = requestAnimationFrame(tick);
    return () => {
      unsubscribe(); cancelAnimationFrame(frame); clearTimeout(hold); clearTimeout(openingTimer); clearTimeout(deadline);
      retryButton.removeEventListener('click', retry); continueButton.removeEventListener('click', fallback); skipButton.removeEventListener('click', skip);
      reduced.removeEventListener('change', preference); compact.removeEventListener('change', preference);
      if (readiness.read().phase !== 'complete') { readiness.phase('error'); readiness.phase('complete'); finishOpening(); }
      if(root)root.inert=false;
      overlay.hidden = true; delete document.documentElement.dataset.stageLoading;
      delete overlay.dataset.posterOpening;
      delete document.documentElement.dataset.openingBeat;
    };
  }, [home]);
  return null;
}
