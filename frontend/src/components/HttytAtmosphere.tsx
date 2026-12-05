import { translateText as t } from "../i18n/translate.ts";
import React, {useEffect, useState} from 'react';

type Scene = {src: string; tone: 'stage' | 'amber' | 'community'; focal: string; mobileFocal: string};

/** Keep the photograph, focal position and its lighting together until the next scene has decoded. */
export function HttytAtmosphere({scene}: {scene: Scene}) {
  const [layers, setLayers] = useState<{current: Scene | null; previous: Scene | null}>({current: null, previous: null});
  useEffect(() => {
    let cancelled = false;
    const image = new Image(); image.src = scene.src;
    image.decode().then(() => {
      if (!cancelled) setLayers(old => old.current?.src === scene.src ? old : {current: scene, previous: old.current});
    }).catch(() => {});
    return () => {cancelled = true;};
  }, [scene.src, scene.tone, scene.focal, scene.mobileFocal]);
  useEffect(() => {
    if (!layers.previous) return;
    const timer = window.setTimeout(() => setLayers(old => ({...old, previous: null})), 850);
    return () => window.clearTimeout(timer);
  }, [layers.current]);
  return <div className="httyt-environment" aria-hidden="true">
    {[layers.previous, layers.current].filter((item): item is Scene => !!item).map(item => <div key={item.src}
      className={`httyt-environment-layer${item === layers.current ? ' httyt-environment-current' : ''}`} data-tone={item.tone}
      style={{'--scene-focal': item.focal, '--scene-mobile-focal': item.mobileFocal} as React.CSSProperties}>
      <img src={item.src} alt={t("")}/>
    </div>)}
  </div>;
}
