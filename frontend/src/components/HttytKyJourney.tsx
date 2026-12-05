import { translateText as t } from "../i18n/translate.ts";
import React, {useEffect, useRef, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {HttytArchiveButton, HttytGallery, HttytPhoto} from './HttytGallery.tsx';
import {HTTYT_KY_ESSAY, HTTYT_KY_INVOLVEMENT, HTTYT_KY_PHOTOS, HTTYT_OUTCOMES, KY_RESPONSIBILITIES} from '../data/httyt2026.ts';
import {KY_PREPARATION} from '../data/caseGuests2026.ts';

export function HttytKyJourney() {
  const reduced = useReducedMotion();
  const route = useRef<HTMLDivElement>(null);
  const [thread, setThread] = useState({viewBox: '0 0 1000 1600', path: 'M 0 40 C 900 250 900 450 0 600 S 900 1100 0 1350'});
  useEffect(() => {
    const node = route.current;
    if (!node) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const stops = [...node.querySelectorAll<HTMLElement>('.httyt-thread-stop')];
      const width = node.clientWidth, height = node.clientHeight;
      if (stops.length !== 3 || !width || !height) return;
      const points = stops.map(stop => ({x: stop.offsetLeft - 6, y: stop.offsetTop + 29}));
      let path = `M ${points[0].x} ${points[0].y - 70} Q 70 ${points[0].y - 40} ${points[0].x} ${points[0].y}`;
      points.slice(1).forEach((next, index) => {
        const prior = points[index], bend = width * (index === 0 ? .93 : .7), delta = next.y - prior.y;
        path += ` C ${bend} ${prior.y + delta * .3} ${bend} ${next.y - delta * .3} ${next.x} ${next.y}`;
      });
      const last = points[2];
      path += ` C ${width * .52} ${last.y + 120} ${width * .52} ${height - 100} ${width * .52} ${height - 12}`;
      setThread({viewBox: `-24 0 ${width + 48} ${height}`, path});
    };
    const schedule = () => {if (!frame) frame = requestAnimationFrame(measure);};
    const observer = new ResizeObserver(schedule); observer.observe(node); schedule();
    return () => {observer.disconnect(); cancelAnimationFrame(frame);};
  }, []);
  const reveal = {initial: reduced ? false as const : {opacity: .7, y: 12}, whileInView: {opacity: 1, y: 0}, viewport: {once: true, amount: .15}, transition: {duration: reduced ? 0 : .45}};
  return <HttytGallery photos={HTTYT_KY_PHOTOS} label={t("Ký community photographs")}>
    <div ref={route} className="httyt-thread-journey">
      <svg className="httyt-thread-line" viewBox={thread.viewBox} preserveAspectRatio="none" fill="none" aria-hidden="true">
        <motion.path d={thread.path} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"
          initial={reduced ? false : {pathLength: 0}} whileInView={{pathLength: 1}} viewport={{once: true, amount: .1}} transition={{duration: reduced ? 0 : 1.4, ease: 'easeOut'}}/>
      </svg>
      <header className="httyt-documentary-heading"><p className="httyt-eyebrow">{t("The journey of Ký")}</p><h3>{t("From Preparation to Purpose")}</h3></header>
      <motion.div {...reveal} className="httyt-thread-stop httyt-thread-preparation">
        <div className="case-reading"><p className="httyt-eyebrow">{t("01 · Preparation")}</p><h3>{t(KY_PREPARATION.duration)}</h3>
          <h4>{t("Pre-event Planning & Task Delegation")}</h4><ul>{KY_RESPONSIBILITIES.map(item => <li key={item}>{t(item)}</li>)}</ul><p>{t(HTTYT_KY_INVOLVEMENT)}</p>
        </div>
        <div className="httyt-site-preparation"><p className="httyt-eyebrow">{t("At the outreach site · Organizing Team")}</p><HttytPhoto {...HTTYT_KY_ESSAY.preparation}/></div>
      </motion.div>
      <motion.div {...reveal} className="httyt-thread-stop httyt-thread-community">
        <header className="httyt-community-day"><p className="httyt-eyebrow">{t("02 · Community Day")}</p><h3><time dateTime="2026-06-12">{t("12 June 2026")}</time></h3><p>{t("Onsite program delivered by the Organizing Team.")}</p></header>
        <HttytPhoto {...HTTYT_KY_ESSAY.supporting[1]} className="httyt-community-activity"/>
        <div className="httyt-community-music"><p className="httyt-eyebrow">{t("Music & community")}</p><HttytPhoto {...HTTYT_KY_ESSAY.activities[0]}/></div>
      </motion.div>
      <motion.div {...reveal} className="httyt-thread-stop httyt-thread-collective">
        <div className="httyt-community-anchor"><p className="httyt-eyebrow">{t("03 · Collective Moment")}</p><HttytPhoto {...HTTYT_KY_ESSAY.closing}/></div>
        <div className="httyt-community-impact"><HttytPhoto {...HTTYT_KY_ESSAY.giving}/></div>
          <div className="httyt-gifts case-reading"><p className="httyt-eyebrow">{t("Collective support outcome")}</p><h3><strong>{t(HTTYT_OUTCOMES.supportPackages + HTTYT_OUTCOMES.encouragementPackages)}</strong></h3>
            <p>{t("Recorded educational support gift packages · Collective outcome")}</p>
            <dl><div><dt>{t(HTTYT_OUTCOMES.supportPackages)}</dt><dd>{t("Educational support gift packages for students facing difficulties")}</dd></div><div><dt>{t(HTTYT_OUTCOMES.encouragementPackages)}</dt><dd>{t("Educational encouragement gift packages")}</dd></div></dl>
          </div>
      </motion.div>
      <div className="httyt-community-archive"><HttytArchiveButton id={HTTYT_KY_ESSAY.recap.id}/></div>
    </div>
  </HttytGallery>;
}
