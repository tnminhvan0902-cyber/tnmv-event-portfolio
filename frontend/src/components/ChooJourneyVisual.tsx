import React from 'react';
import {ArrowRight, Camera, Check, ClipboardCheck, FileCheck2, Gift, ScanLine} from 'lucide-react';
import {CHOO_JOURNEY, chooPhoto} from '../data/choo2026.ts';
import {NbdAtmosphere} from './NbdAtmosphere.tsx';

type JourneyId = typeof CHOO_JOURNEY[number]['id'];
export function ChooJourneyVisual({step}: {step: JourneyId}) {
  if (step === 'verification') return <div className="choo-journey-visual choo-journey-illustration" data-state={step}>
    <p className="choo-kicker">03 / Staff review</p>
    <div className="choo-verification-flow" role="img" aria-label="Illustrative QR scan, participation record review, and eligibility review">
      <div className="choo-review-stage"><div className="choo-scan-window"><ScanLine size={52}/><span/></div><strong>QR scan</strong><small>Access participation record</small></div>
      <ArrowRight className="choo-flow-arrow"/>
      <div className="choo-review-stage"><div className="choo-record-symbol"><ClipboardCheck size={38}/><i/><i/><i/></div><strong>Participation record</strong><small>Review relevant completion status</small></div>
      <ArrowRight className="choo-flow-arrow"/>
      <div className="choo-review-stage"><div className="choo-review-seal"><FileCheck2 size={40}/></div><strong>Eligibility review</strong><small>Check applicable conditions before redemption</small></div>
    </div>
    <p className="choo-illustration-note">Illustrative staff review · no working QR code or participant data.</p>
  </div>;
  if (step === 'completion') return <div className="choo-journey-visual choo-journey-illustration" data-state={step}>
    <p className="choo-kicker">05 / Closing the journey</p>
    <div className="choo-completion-flow" role="img" aria-label="Illustrative handover documentation followed by completion confirmation">
      <div className="choo-handover-record"><div className="choo-handover-symbol"><Gift size={44}/><Camera size={24}/></div><strong>Gift handover</strong><small>Handover documentation</small><span className="choo-status-before">Before · completion pending</span></div>
      <ArrowRight className="choo-flow-arrow"/>
      <div className="choo-completion-record"><div className="choo-completion-seal"><Check size={44}/></div><strong>Redemption complete</strong><small>Completion status updated</small><span className="choo-status-after"><Check size={14}/>After · marked complete</span></div>
    </div>
    <p className="choo-illustration-note">Illustrative confirmation · no transaction or internal application screen.</p>
  </div>;
  const photo = chooPhoto(step === 'participation' ? 'activation-avenue-wide' : step === 'eligibility' ? 'campaign-identity' : 'redemption-zone');
  return <div className="choo-journey-visual" data-state={step} aria-hidden="true">{photo && <NbdAtmosphere src={photo.publicPath}/>}</div>;
}
