import { translateText as t } from "../i18n/translate.ts";
import {useEffect, useId, useRef, useState, type KeyboardEvent} from 'react';
import './tbaProjectArchive.css';

const projects = [
  {
    name: 'Kim Oanh',
    workstreams: [
      'Male MC', 'Guest singer', 'Event organization & direction', 'LED',
      'Event materials', 'Female MC', 'Event personnel', 'Stage construction',
      'Stage effects', 'Audio & lighting', 'Star curtain', 'Generator rental',
    ],
  },
  {
    name: 'Gemadept',
    workstreams: [
      'Stage effects', 'Event directing', 'Male MC', 'Visual content production',
      'Photography & videography', 'Personnel & LED equipment', 'Floral decoration',
      'Audio & lighting', 'Stage production', '3D design',
    ],
  },
];

export function TbaProjectArchive() {
  const id = useId();
  const sheetId = `${id}-record`;
  const trigger = useRef<HTMLButtonElement>(null);
  const archive = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [project, setProject] = useState(0);

  useEffect(() => {
    const element = archive.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setOpen(true); observer.disconnect(); }
    }, { rootMargin: '0px 0px -25% 0px', threshold: .12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function handleTabKeys(event: KeyboardEvent<HTMLDivElement>) {
    let next: number;
    switch (event.key) {
      case 'ArrowLeft':
        next = (project + projects.length - 1) % projects.length;
        break;
      case 'ArrowRight':
        next = (project + 1) % projects.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = projects.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setProject(next);
    tabs.current[next]?.focus();
  }

  function handleEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented || !open) return;
    event.preventDefault();
    trigger.current?.focus({preventScroll: true});
    setOpen(false);
  }

  return (
    <div ref={archive} className="tba-archive" data-open={open} onKeyDown={handleEscape}>
      <button
        ref={trigger}
        className="tba-archive__trigger"
        type="button"
        aria-expanded={open}
        aria-controls={sheetId}
        onClick={() => setOpen(value => !value)}
      >
        <span aria-hidden="true">{t("⌁")}</span>
        {t(open ? 'Close the Project Archive' : 'Open the Project Archive')}
      </button>

      <div className="tba-archive__folder">
        <div className="tba-archive__back" aria-hidden="true" />
        <div className="tba-archive__sheet tba-archive__sheet--blue" aria-hidden="true" />
        <div className="tba-archive__sheet tba-archive__sheet--peach" aria-hidden="true" />

        <div className="tba-archive__rail">
          <div className="tba-archive__pocket">
            <div className="tba-archive__record" id={sheetId} inert={!open}>
              <div className="tba-archive__record-head">
                <span>{t("Archive / 2026")}</span>
                <h3>{t("Project workstreams")}</h3>
              </div>
              <div className="tba-archive__record-body">
                <div
                  className="tba-archive__tabs"
                  role="tablist"
                  aria-label={t("Project workstreams")}
                  onKeyDown={handleTabKeys}
                >
                  {projects.map(({name, workstreams}, index) => (
                    <button
                      key={name}
                      ref={element => { tabs.current[index] = element; }}
                      id={`${id}-tab-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={project === index}
                      aria-controls={`${id}-panel-${index}`}
                      tabIndex={project === index ? 0 : -1}
                      onClick={() => setProject(index)}
                    >
                      {t(name)}{t(" · ")}{t(workstreams.length)}
                    </button>
                  ))}
                </div>
                <div className="tba-archive__panels">
                  {projects.map(({name, workstreams}, index) => (
                    <div
                      key={name}
                      id={`${id}-panel-${index}`}
                      role="tabpanel"
                      aria-labelledby={`${id}-tab-${index}`}
                      aria-hidden={project !== index}
                      tabIndex={project === index ? 0 : -1}
                    >
                      <ol className="tba-archive__ledger" role="list">
                        {workstreams.map((item, number) => (
                          <li key={item}>
                            <span aria-hidden="true">{t(String(number + 1).padStart(2, '0'))}</span>
                            {t(item)}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="tba-archive__flap" aria-hidden={open}>
          <p className="tba-archive__cover-label">{t("TBA / Administrative Records / 2026")}</p>
          <p className="tba-archive__cover-title">{t("Project")}<br />{t("Records.")}</p>
          <div className="tba-archive__cover-footer">
            <span>{t("Kim Oanh · Gemadept")}</span>
            <span>{t("22 Workstreams")}</span>
          </div>
        </div>
        <div className="tba-archive__edge" aria-hidden="true" />
      </div>
    </div>
  );
}
