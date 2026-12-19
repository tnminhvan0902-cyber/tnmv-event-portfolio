import {useState, type CSSProperties, type KeyboardEvent} from 'react';
import {translateText as t} from '../i18n/translate.ts';

const workflowMedia = '/media/tba2026/workflow/';
export const tbaConfirmationPhoto = {
  src: `${workflowMedia}confirmation.webp`,
  alt: 'Two colleagues reviewing a spreadsheet together.',
  width: 1536,
  height: 2048,
  squareFocus: 'center 35%',
};

const steps = [
  {
    title: 'Prepare and submit.',
    description: 'Collect project and vendor information, complete the required paperwork and submit it for relevant review.',
    authority: 'Project Admin → Project Lead / relevant teams',
    photo: {src: `${workflowMedia}prepare-submit.webp`, alt: 'The team working at a shared desk with laptops and paperwork.', width: 1536, height: 2048, squareFocus: 'center 36%'},
  },
  {
    title: 'Project Lead confirmation.',
    description: 'The Project Lead confirms the assigned workstream scope and commercial details.',
    authority: 'Project Lead / Account',
    photo: tbaConfirmationPhoto,
  },
  {
    title: 'Procurement review.',
    description: 'Procurement reviews the relevant costs and documentation; I follow up on missing information or requested corrections.',
    authority: 'Procurement',
    photo: {src: `${workflowMedia}procurement-track.webp`, alt: 'A laptop at the office workstation.', width: 1020, height: 1020},
  },
  {
    title: 'Sign and record.',
    description: 'Coordinate contract signing and required hard-copy tracking after authorized review.',
    authority: 'Authorized signatories · Project Admin coordinates records',
    photo: {src: `${workflowMedia}sign-record.webp`, alt: 'Close-up illustration of a document being signed.', width: 678, height: 452, squareFocus: 'right center'},
  },
  {
    title: 'Close and follow through.',
    description: 'Follow acceptance and liquidation documents, invoices and payment-related records as applicable. Sequence and timing can differ by workstream.',
    authority: 'Project Admin coordinates · Accounting / authorized parties review',
    photo: {src: `${workflowMedia}close-follow.webp`, alt: 'A blank dispatch form held in front of a courier.', width: 1536, height: 2048, squareFocus: 'center 76%'},
  },
];

export function TbaDocumentWorkflow() {
  const [step, setStep] = useState(0);
  const current = steps[step];

  function handleTabKeys(event: KeyboardEvent<HTMLElement>) {
    let next: number;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (step + steps.length - 1) % steps.length;
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        next = (step + 1) % steps.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = steps.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setStep(next);
    event.currentTarget.querySelectorAll('button')[next]?.focus();
  }

  return (
    <section className="tba-section" id="tba-process" tabIndex={-1}>
      <header>
        <p className="tba-kicker">{t('03 / THE APPROVAL PROCESS')}</p>
        <h2>{t('Document workflow')}</h2>
        <p>{t('I prepared, submitted and followed up on documentation; approval and financial authority remained with the designated teams.')}</p>
      </header>
      <div className="tba-process">
        <nav role="tablist" aria-label={t('Document coordination flow')} onKeyDown={handleTabKeys}>
          {steps.map(({title}, index) => (
            <button key={title} type="button" role="tab" id={`tba-routing-${index}`} aria-controls="tba-routing-panel"
              aria-selected={step === index} tabIndex={step === index ? 0 : -1} onClick={() => setStep(index)}>
              <span className="tba-step-number" aria-hidden="true">0{index + 1}</span>
              <span className="tba-step-label">{t(title.replace(/\.$/, ''))}</span>
            </button>
          ))}
        </nav>
        <div className="tba-routing-panel" id="tba-routing-panel" role="tabpanel" aria-labelledby={`tba-routing-${step}`} tabIndex={0}>
          <div className="tba-routing-folder">
            <div className="tba-routing-sheets" aria-hidden="true"><i/><i/><i/></div>
            <div className="tba-routing-page">
              <p className="tba-kicker">{t('DOCUMENT ROUTING / 0')}{step + 1}</p>
              <h3>{t(current.title)}</h3>
              <p>{t(current.description)}</p>
            </div>
          </div>
          <div className="tba-workflow-stack">
            {steps.map(({photo}, index) => {
              const depth = (index - step + steps.length) % steps.length;
              return (
                <div key={photo.src} className="tba-workflow-photo" aria-hidden={depth !== 0}
                  data-front={depth === 0} data-square={photo.height >= photo.width}
                  style={{'--stack-depth': depth} as CSSProperties}>
                  <img src={photo.src} alt={depth === 0 ? t(photo.alt) : ''} width={photo.width} height={photo.height}
                    style={'squareFocus' in photo ? {objectPosition: photo.squareFocus} : undefined}
                    loading="lazy" decoding="async"/>
                </div>
              );
            })}
          </div>
          <dl className="tba-routing-authority">
            <dt>{t('Handoff / Authority')}</dt>
            <dd>{t(current.authority)}</dd>
          </dl>
        </div>
      </div>
    </section>
  );
}
