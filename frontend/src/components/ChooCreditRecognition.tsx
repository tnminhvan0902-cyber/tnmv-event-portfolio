import { translateText as t } from "../i18n/translate.ts";
import React from 'react';
import {chooPhoto} from '../data/choo2026.ts';
import {ChooPhoto, useChooGallery} from './ChooMedia.tsx';

// Coordinates refer to the untouched 1536 × 2048 credits-tower photograph.
// The detail shows the Operations Team block; the full source remains accessible.
export const CHOO_CREDIT_DETAIL = {
  viewBox: [460, 905, 690, 250],
  name: 'VÂN TRẦN',
  target: {cx: 874, cy: 987, rx: 95, ry: 23, rotation: -4},
} as const;

export function ChooCreditRecognition() {
  const photo = chooPhoto('event-credits');
  const open = useChooGallery();
  if (!photo || !open) return null;
  const {viewBox, target} = CHOO_CREDIT_DETAIL;
  return <section className="choo-credit-recognition" aria-labelledby="choo-credit-title">
    <header><p className="choo-kicker">{t("Official event credits")}</p><h3 id="choo-credit-title">{t("Operations Team — ")}<em>{t("Vân Trần")}</em></h3></header>
    <div className="choo-credit-layout"><figure className="choo-credit-detail">
      <button type="button" aria-label={t("View original credits photograph: Vân Trần in the Operations Team")} onClick={event => open(photo.id, event.currentTarget)}>
        <svg viewBox={viewBox.join(' ')} role="img" aria-label={t("Detail of the official Operations Team credits with VÂN TRẦN highlighted")}>
          <image href={photo.publicPath} width={photo.resolution.width} height={photo.resolution.height}/>
          <g className="choo-credit-annotation" transform={`rotate(${target.rotation} ${target.cx} ${target.cy})`}>
            <ellipse cx={target.cx} cy={target.cy} rx={target.rx} ry={target.ry} fill="#f8e6c608" stroke="#f7e0bc" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
            <path d="M 969 987 H 1004 L 1033 968" fill="none" stroke="#f7e0bc" strokeWidth="1" vectorEffect="non-scaling-stroke"/>
          </g>
        </svg>
      </button><figcaption><span className="choo-credit-name">{t("VÂN TRẦN")}</span><span>{t("Highlighted in the official Operations Team credits.")}</span><span>{t("Detail from the original photograph. Select to view the full image.")}</span></figcaption>
    </figure><ChooPhoto id="event-credits" className="choo-credit-original"/></div>
  </section>;
}
