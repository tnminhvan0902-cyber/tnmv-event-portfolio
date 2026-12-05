import { translateText as t } from "../i18n/translate.ts";
import React, {useEffect, useState} from 'react';

export function NbdAtmosphere({src, fixed = false}: {src: string; fixed?: boolean}) {
  const [layers, setLayers] = useState<{current: string | null; previous: string | null}>({current: null, previous: null});

  useEffect(() => {
    let cancelled = false;
    const photo = new Image();
    photo.src = src;
    photo.decode().then(() => {
      if (!cancelled) setLayers(old => old.current === src ? old : {current: src, previous: old.current});
    }).catch(() => {
      // Retain the decoded background when the next photograph is unavailable.
    });
    return () => {cancelled = true;};
  }, [src]);

  return <div className={`nbd-atmosphere${fixed ? ' nbd-atmosphere-fixed' : ''}`} aria-hidden="true">
    {layers.previous && <img key={`previous-${layers.previous}`} src={layers.previous} alt={t("")}/>}
    {layers.current && <img key={layers.current} className="nbd-atmosphere-enter" src={layers.current} alt={t("")}/>}
  </div>;
}
