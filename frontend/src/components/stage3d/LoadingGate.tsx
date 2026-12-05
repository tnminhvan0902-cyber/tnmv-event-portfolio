import { useEffect } from 'react';
import { readiness } from './readiness.ts';
import { milestoneProgress, interpolateProgress } from './loadingState.ts';
import { living, finishOpening } from './livingStage.ts';
import { translateText } from '../../i18n/translate.ts';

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
    overlay.hidden = false;
    if(root)root.inert=true;
    document.documentElement.dataset.stageLoading = 'true';
    living.open = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let displayed = 0, frame = 0, hold = 0, openingTimer = 0;
    let last = performance.now();
    const counter = overlay.querySelector<HTMLElement>('[data-stage-percent]')!;
    const label = overlay.querySelector<HTMLElement>('[data-stage-label]')!;
    const error = overlay.querySelector<HTMLElement>('[data-stage-error]')!;
    const continueButton = overlay.querySelector<HTMLButtonElement>('[data-stage-continue]')!;
    const retryButton = overlay.querySelector<HTMLButtonElement>('[data-stage-retry]')!;
    const finish = () => {
      if(readiness.read().phase==='opening' && !reduced.matches && living.revealAt<0) living.revealAt=performance.now();
      readiness.phase('complete');
      finishOpening();
      if (root) root.inert = false;
      overlay.hidden = true;
      delete document.documentElement.dataset.stageLoading;
    };
    const fallback = () => { overlay.dataset.reduced = 'true'; window.dispatchEvent(new Event('stage-effects-reduced')); finish(); };
    const retry = () => location.reload();
    retryButton.onclick=null; continueButton.onclick=null;
    retryButton.addEventListener('click', retry);
    continueButton.addEventListener('click', fallback);
    const update = () => {
      const { phase } = readiness.read();
      overlay.dataset.phase = phase;
      overlay.setAttribute('aria-label', translateText('Stage loading'));
      error.hidden = phase !== 'error';
      label.textContent = translateText(phase === 'ready' ? 'Stage ready' : 'PREPARING THE STAGE');
      for (const [selector, source] of [['[data-stage-failure]', 'The stage could not finish loading.'], ['[data-stage-retry]', 'Retry loading'], ['[data-stage-continue]', 'Continue with reduced effects']]) {
        overlay.querySelector(selector)!.textContent = translateText(source);
      }
      if (phase === 'error') { cancelAnimationFrame(frame); clearTimeout(hold); clearTimeout(openingTimer); }
    };
    const tick = (now: number) => {
      const state = readiness.read();
      if (state.phase === 'error' || state.phase === 'complete') return;
      const delta = now - last; last = now;
      const target = milestoneProgress(state);
      displayed = interpolateProgress(displayed, target, delta);
      const percent = target === 100 && displayed > 99.7 ? 100 : Math.min(99, Math.floor(displayed));
      counter.textContent = percent + '%';
      counter.setAttribute('aria-valuenow',String(percent));
      overlay.dataset.progress = String(percent);
      if (percent === 100 && !hold) {
        hold = window.setTimeout(() => {
          if (readiness.read().phase !== 'ready') return;
          readiness.phase('opening');
          overlay.dataset.reduced = String(reduced.matches);
          living.pending = !reduced.matches; living.start = reduced.matches ? -1 : performance.now(); living.open = reduced.matches ? 1 : 0;
          window.dispatchEvent(new Event('stage-opening-start'));
          openingTimer = window.setTimeout(finish, reduced.matches ? 180 : 1850);
        }, 300);
      }
      frame = requestAnimationFrame(tick);
    };
    const unsubscribe = readiness.subscribe(update);
    const timeout = window.setTimeout(() => readiness.fail(), 30000);
    readiness.mark('app');
    Promise.all([document.fonts.load('16px "Be Vietnam Pro"'), document.fonts.load('32px Newsreader')]).then(fonts => {
      if (fonts.every(family => family.length > 0)) readiness.mark('fonts'); else readiness.fail();
    }).catch(() => readiness.fail());
    update(); frame = requestAnimationFrame(tick);
    return () => {
      unsubscribe(); cancelAnimationFrame(frame); clearTimeout(hold); clearTimeout(openingTimer); clearTimeout(timeout);
      retryButton.removeEventListener('click', retry); continueButton.removeEventListener('click', fallback);
      if (readiness.read().phase !== 'complete') { readiness.phase('error'); readiness.phase('complete'); finishOpening(); }
      if(root)root.inert=false;
      overlay.hidden = true; delete document.documentElement.dataset.stageLoading;
    };
  }, [home]);
  return null;
}
