import { translateText as t } from "../i18n/translate.ts";
import React from 'react';
import {ArrowRight, Camera, Check, ClipboardCheck, FileCheck2, Gift, ScanLine} from 'lucide-react';
import {CHOO_JOURNEY, chooPhoto} from '../data/choo2026.ts';
import {NbdAtmosphere} from './NbdAtmosphere.tsx';

type JourneyId = typeof CHOO_JOURNEY[number]['id'];
export function ChooJourneyVisual({step}: {step: JourneyId}) {
  if (step === 'verification') return <div className="choo-journey-visual choo-journey-illustration" data-state={step}>
    <p className="choo-kicker">{t("03 / Staff review")}</p>
    <div className="choo-verification-flow" role="img" aria-label={t("Illustrative QR scan, participation record review, and eligibility review")}>
      <div className="choo-review-stage"><div className="choo-scan-window"><ScanLine size={52}/><span/></div><strong>{t("QR scan")}</strong><small>{t("Access participation record")}</small></div>
      <ArrowRight className="choo-flow-arrow"/>
      <div className="choo-review-stage"><div className="choo-record-symbol"><ClipboardCheck size={38}/><i/><i/><i/></div><strong>{t("Participation record")}</strong><small>{t("Review relevant completion status")}</small></div>
      <ArrowRight className="choo-flow-arrow"/>
      <div className="choo-review-stage"><div className="choo-review-seal"><FileCheck2 size={40}/></div><strong>{t("Eligibility review")}</strong><small>{t("Check applicable conditions before redemption")}</small></div>
    </div>
    <p className="choo-illustration-note">{t("Illustrative staff review · no working QR code or participant data.")}</p>
  </div>;
  if (step === 'completion') return <div className="choo-journey-visual choo-journey-illustration" data-state={step}>
    <p className="choo-kicker">{t("05 / Closing the journey")}</p>
    <div className="choo-completion-flow" role="img" aria-label={t("Illustrative handover documentation followed by completion confirmation")}>
      <div className="choo-handover-record"><div className="choo-handover-symbol"><Gift size={44}/><Camera size={24}/></div><strong>{t("Gift handover")}</strong><small>{t("Handover documentation")}</small><span className="choo-status-before">{t("Before · completion pending")}</span></div>
      <ArrowRight className="choo-flow-arrow"/>
      <div className="choo-completion-record"><div className="choo-completion-seal"><Check size={44}/></div><strong>{t("Redemption complete")}</strong><small>{t("Completion status updated")}</small><span className="choo-status-after"><Check size={14}/>{t("After · marked complete")}</span></div>
    </div>
    <p className="choo-illustration-note">{t("Illustrative confirmation · no transaction or internal application screen.")}</p>
  </div>;
  const photo = chooPhoto(step === 'participation' ? 'activation-avenue-wide' : step === 'eligibility' ? 'campaign-identity' : 'redemption-zone');
  return <div className="choo-journey-visual" data-state={step} aria-hidden="true">{photo && <NbdAtmosphere src={photo.publicPath}/>}</div>;
}
