import { translateText as t } from "../i18n/translate.ts";
import React from 'react';
export function ChooBrand({variant = 'compact'}: {variant?: 'compact' | 'hero'}) {
  if (variant === 'hero') return <div className="choo-brand-lockup choo-brand-hero" aria-label={t("CHOO Communications agency, PEPSI client brand")}>
    <div className="choo-agency-identity"><span className="choo-brand-wordmark"><img src="/media/choo2026/brand/choo-red-transparent.png" width={1864} height={887} alt={t("CHOO Communications")}/></span><small>{t("Agency")}</small></div>
    <span className="choo-brand-relationship" aria-hidden="true">{t("×")}</span><div className="choo-client-identity"><img className="choo-pepsi-logo" src="/media/choo2026/brand/Pepsi_2023.svg" width={96} height={96} alt={t("PEPSI")}/><small>{t("Client / campaign brand")}</small></div>
  </div>;
  return <div className="choo-brand-lockup"><span className="choo-brand-wordmark"><img src="/media/choo2026/brand/choo-red-transparent.png" width={1864} height={887} alt={t("CHOO Communications")}/></span><span><small>{t("Agency")}</small>{t("CHOO Communications")}</span><span className="choo-client-name"><small>{t("Client brand")}</small>{t("PEPSI")}</span></div>;
}
