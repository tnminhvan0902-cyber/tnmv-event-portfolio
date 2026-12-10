import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { PageId } from "../types.ts";
import { HOME_CAPABILITIES } from "../data/homeContent.ts";
import { HomeSections } from "./HomeSections.tsx";
import { chapterAt, circleRadius, range, smooth, COMPACT_HERO_QUERY } from "./homeMotion.ts";
import "../home.css";
import "../landingMotion.css";
import { EventPhotoRibbon } from "./EventPhotoRibbon.tsx";
import { RevealWords } from "./RevealWords.tsx";
import { useHeroScroll } from './useHeroScroll.ts';
import { CV_DOCUMENTS } from './cvDocument.ts';
import { translateText as t } from "../i18n/translate.ts";

export function HomeHero(_props: { onNavigate: (page: PageId) => void }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [ribbonRequested, setRibbonRequested] = useState(false);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [paused, setPaused] = useState(false);
  const [staticLayout, setStaticLayout] = useState(
    () => reduced || matchMedia(COMPACT_HERO_QUERY).matches,
  );
  const goToChapter = useHeroScroll(track, stage, staticLayout, paused);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia(COMPACT_HERO_QUERY);
    const update = () => {
      setReduced(preference.matches);
      setStaticLayout(preference.matches || compact.matches);
    };
    update();
    preference.addEventListener("change", update);
    compact.addEventListener("change", update);
    return () => {
      preference.removeEventListener("change", update);
      compact.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new Event("stage-content-change"));
  }, [chapter]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio-motion-change", { detail: { paused } }),
    );
  }, [paused]);

  useEffect(() => {
    if (staticLayout) return;
    const element = track.current;
    const viewport = stage.current;
    if (!element || !viewport) return;
    let frame = 0;
    let previousChapter = -1;
    let previousProgress = -1;
    let previousPortrait = -1;
    const portrait = content.current?.querySelector<HTMLElement>('.home-portrait-lift');
    const about = document.getElementById('home-about');
    const measure = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const height = viewport.clientHeight;
      const width = viewport.clientWidth;
      // Batch geometry reads before changing any style, avoiding forced layout.
      const sectionTop = about?.getBoundingClientRect().top ?? innerHeight;
      const entry = smooth(range(innerHeight - sectionTop, 0, innerHeight * .85));
      if (portrait && entry !== previousPortrait) {
        portrait.style.setProperty('--portrait-entry', String(entry));
        previousPortrait = entry;
      }
      const progress = range(-rect.top, 0, rect.height - height);
      if (progress === previousProgress) return;
      previousProgress = progress;
      const first = 1 - smooth(range(progress, 0.23, 0.32));
      const third = smooth(range(progress, 0.57, 0.67));
      const bridge = smooth(range(progress, 0.85, 1));
      viewport.style.setProperty("--intro-opacity", String(first));
      viewport.style.setProperty("--intro-y", `${-55 * (1 - first)}px`);
      viewport.style.setProperty("--album-opacity", String(third));
      viewport.style.setProperty(
        "--album-enter",
        String(smooth(range(progress, 0.57, 0.74))),
      );
      viewport.style.setProperty(
        "--bridge-radius",
        `${circleRadius(bridge, width, height)}px`,
      );
      viewport.style.setProperty(
        "--bridge-rim",
        `${circleRadius(bridge > 0 ? Math.min(1, bridge + 0.008) : 0, width, height)}px`,
      );
      viewport.style.setProperty(
        "--bridge-copy",
        String(smooth(range(progress, 0.935, 0.99))),
      );
      viewport.style.setProperty(
        "--rail-opacity",
        String(1 - smooth(range(progress, 0.84, 0.91))),
      );
      const next = progress >= 0.94 ? 3 : chapterAt(progress);
      if (next !== previousChapter) {
        previousChapter = next;
        setChapter(next);
        if (next >= 1) setRibbonRequested(true);
        window.dispatchEvent(
          new CustomEvent("portfolio-hero-chapter", {
            detail: { chapter: Math.min(next, 2) },
          }),
        );
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const resized = () => { previousProgress = -1; schedule(); };
    const resize = new ResizeObserver(resized);
    resize.observe(element);
    resize.observe(viewport);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resized);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resized);
    };
  }, [staticLayout]);

  useEffect(() => {
    const elements =
      content.current?.querySelectorAll<HTMLElement>("[data-home-reveal]");
    if (!elements || reduced) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.revealState = "shown";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    elements.forEach((element) => {
      element.querySelectorAll<HTMLElement>("[data-reveal-item]").forEach((child, index) => child.style.setProperty("--reveal-index", String(index)));
      if (element.getBoundingClientRect().top > innerHeight * .9) {
        element.dataset.revealState = "armed";
        observer.observe(element);
      }
    });
    return () => {
      observer.disconnect();
      elements.forEach((element) =>
        delete element.dataset.revealState,
      );
    };
  }, [reduced]);


  return (
    <div className="home-landing" data-static={staticLayout}>
      <section
        id="home-scroll-story"
        className="home-scroll-story"
        ref={track}
        aria-label={t("Meet Minh Vân")}
      >
        <div id="hero-3d-stage" className="home-story-stage" ref={stage}>
          <div className="home-story-shade" aria-hidden="true" />
          <div
            className="home-story-panel home-story-intro"
            inert={!staticLayout && chapter !== 0}
            aria-hidden={!staticLayout && chapter !== 0}
          >
            <p className="home-eyebrow">
              {t("Event Planning & Project Coordination")}
            </p>
            <h1>
              <span>Trần Như</span>
              <span>
                Minh Vân<span className="home-name-period">.</span>
              </span>
            </h1>
            <p className="home-intro-line">
              {t(
                "UEH Event and Leisure Service Management student with hands-on experience in event planning, project administration, and on-site coordination.",
              )}
            </p>
            <div className="home-intro-actions">
              <a className="home-hero-link home-hero-link--framed" href="#/experience/main">
                {t("Explore My Experience")} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a
                className="home-hero-link"
                href={CV_DOCUMENTS[0].url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(CV_DOCUMENTS[0].label)}
              </a>
            </div>
            {staticLayout && (
              <button
                type="button"
                className="home-scroll-hint home-scroll-hint--native"
                onClick={() => {
                  const heading = document.getElementById('home-skills-heading');
                  heading?.focus({ preventScroll: true });
                  heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
                }}
              >
                <ArrowDown size={15} aria-hidden="true" />
                {t("Scroll for more")}
              </button>
            )}
          </div>
          <section
            className="home-story-panel home-story-skills"
            inert={!staticLayout && chapter !== 1}
            aria-hidden={!staticLayout && chapter !== 1}
            aria-labelledby="home-skills-heading"
          >
            <div className="home-skills-heading">
              <h2 id="home-skills-heading" tabIndex={-1}>
                {t("Professional Capabilities")}
              </h2>
            </div>
            <ul className="home-skill-list">
              {HOME_CAPABILITIES.map((skill, index) => (
                <li
                  key={skill.title}
                  style={{ "--skill-index": index } as CSSProperties}
                >
                  <span className="home-skill-dot" aria-hidden="true" />
                  <div>
                    <h3>{t(skill.title)}</h3>
                    <p>{t(skill.detail)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section
            className="home-story-panel home-story-album"
            inert={!staticLayout && chapter !== 2}
            aria-hidden={!staticLayout && chapter !== 2}
            aria-labelledby="home-album-heading"
          >
            <div className="home-album-copy">
              <p className="home-eyebrow">{t("In the field")}</p>
              <h2 id="home-album-heading">
                <RevealWords text={t("Part of")} />
                <br />{' '}<em><RevealWords text={t("the moment.")} /></em>
              </h2>
              <p>
                {t(
                  "Corporate events, live music and brand experiences.",
                )}
              </p>
            </div>
            {(staticLayout || ribbonRequested) && <EventPhotoRibbon
              active={chapter === 2 || staticLayout}
              reduced={reduced || staticLayout}
              paused={paused}
            />}
          </section>
          <div
            className="home-story-bottom"
            inert={!staticLayout && chapter === 3}
            aria-hidden={!staticLayout && chapter === 3}
          >
            <button
              className="home-scroll-hint"
              onClick={() =>
                goToChapter(chapter + 1)
              }
            >
              <ArrowDown size={15} />
              {t("Scroll for more")}
            </button>
            <button
              className="home-motion-toggle"
              onClick={() => setPaused((value) => !value)}
              aria-pressed={paused}
              aria-label={t(
                paused ? "Resume ambient motion" : "Pause ambient motion",
              )}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
              <span>{t(paused ? "Play motion" : "Pause motion")}</span>
            </button>
          </div>
          <div className="home-circle-rim" aria-hidden="true" />
          <div className="home-circle-bridge" aria-hidden="true">
            <div>
              <p className="home-bridge-title">
                {t("A Little About Me.")}
              </p>
              <ArrowDown size={25} />
            </div>
          </div>
        </div>
      </section>
      <div className="home-content" ref={content}>
        <HomeSections />
      </div>
    </div>
  );
}
