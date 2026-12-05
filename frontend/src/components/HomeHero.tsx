import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { PageId } from "../types.ts";
import { HOME_CAPABILITIES } from "../data/homeContent.ts";
import { HomeSections } from "./HomeSections.tsx";
import { chapterAt, circleRadius, range, smooth } from "./homeMotion.ts";
import "../home.css";
import "../landingMotion.css";
import { DraggableAlbum } from "./DraggableAlbum.tsx";
import { RevealWords } from "./RevealWords.tsx";
import { translateText as t } from "../i18n/translate.ts";

const chapters = ["Introduction", "My approach", "In the field"];
const chapterStops = [0.12, 0.43, 0.74];

export function HomeHero(_props: { onNavigate: (page: PageId) => void }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [paused, setPaused] = useState(false);
  const [staticLayout, setStaticLayout] = useState(
    () => reduced || matchMedia("(max-height: 600px)").matches,
  );

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-height: 600px)");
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
    const element = track.current;
    const viewport = stage.current;
    if (!element || !viewport) return;
    let frame = 0;
    let previousChapter = -1;
    const measure = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const height = viewport.clientHeight;
      const progress = staticLayout
        ? 0
        : range(-rect.top, 0, rect.height - height);
      const first = 1 - smooth(range(progress, 0.23, 0.32));
      const second =
        smooth(range(progress, 0.26, 0.35)) *
        (1 - smooth(range(progress, 0.54, 0.63)));
      const third = smooth(range(progress, 0.57, 0.67));
      const bridge = smooth(range(progress, 0.85, 1));
      viewport.style.setProperty("--intro-opacity", String(first));
      viewport.style.setProperty("--intro-y", `${-55 * (1 - first)}px`);
      viewport.style.setProperty("--skills-opacity", String(second));
      viewport.style.setProperty(
        "--skills-progress",
        String(range(progress, 0.27, 0.43)),
      );
      viewport.style.setProperty(
        "--skills-y",
        `${(1 - smooth(range(progress, 0.26, 0.35))) * 55 - range(progress, 0.54, 0.63) * 55}px`,
      );
      viewport.style.setProperty("--album-opacity", String(third));
      viewport.style.setProperty(
        "--album-enter",
        String(smooth(range(progress, 0.57, 0.74))),
      );
      viewport.style.setProperty(
        "--bridge-radius",
        `${circleRadius(bridge, viewport.clientWidth, height)}px`,
      );
      viewport.style.setProperty(
        "--bridge-rim",
        `${circleRadius(bridge > 0 ? Math.min(1, bridge + 0.008) : 0, viewport.clientWidth, height)}px`,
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
        window.dispatchEvent(
          new CustomEvent("portfolio-hero-chapter", {
            detail: { chapter: Math.min(next, 2) },
          }),
        );
      }
      const portrait = content.current?.querySelector<HTMLElement>(
        ".home-portrait-lift",
      );
      if (portrait && !staticLayout) {
        const sectionTop = document
          .getElementById("home-about")!
          .getBoundingClientRect().top;
        const entry = smooth(
          range(window.innerHeight - sectionTop, 0, window.innerHeight * 0.85),
        );
        portrait.style.setProperty("--portrait-entry", String(entry));
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    resize.observe(viewport);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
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

  const goToChapter = (index: number) => {
    if (!track.current || !stage.current) return;
    const rect = track.current.getBoundingClientRect();
    window.scrollTo({
      top:
        window.scrollY +
        rect.top +
        chapterStops[index] * (rect.height - stage.current.clientHeight),
      behavior: reduced ? "instant" : "smooth",
    });
  };
  const skipTo = (id: string) => {
    const section = document.getElementById(id);
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({
      behavior: reduced ? "instant" : "smooth",
      block: "start",
    });
  };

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
                "UEH Event & Leisure Management student with hands-on experience in event planning, project administration, and on-site coordination.",
              )}
            </p>
            <div className="home-intro-actions">
              <button
                className="home-hero-link"
                onClick={() => skipTo("home-projects")}
              >
                {t("Explore My Experience")} <ArrowUpRight size={17} />
              </button>
              <a
                className="home-hero-link home-hero-link--quiet"
                href="#/about"
              >
                {t("About Me")}
              </a>
            </div>
          </div>
          <section
            className="home-story-panel home-story-skills"
            inert={!staticLayout && chapter !== 1}
            aria-hidden={!staticLayout && chapter !== 1}
            aria-labelledby="home-skills-heading"
          >
            <div className="home-skills-heading">
              <p className="home-eyebrow">{t("The work behind the moment")}</p>
              <h2 id="home-skills-heading">
                <RevealWords text={t("A thoughtful plan.")} />
                <br />
                <em><RevealWords text={t("A human touch.")} /></em>
              </h2>
              <p>
                {t(
                  "From the first idea to the final cue, I care about the details that bring people together.",
                )}
              </p>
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
                <br /> <em><RevealWords text={t("the moment.")} /></em>
              </h2>
              <p>
                {t(
                  "Corporate events, live music and brand experiences. A few pages from my journey.",
                )}
              </p>
            </div>
            <DraggableAlbum
              active={chapter === 2 || staticLayout}
              reduced={reduced || staticLayout}
            />
          </section>
          <div
            className="home-story-bottom"
            inert={!staticLayout && chapter === 3}
            aria-hidden={!staticLayout && chapter === 3}
          >
            <button
              className="home-scroll-hint"
              onClick={() =>
                chapter < 2 ? goToChapter(chapter + 1) : skipTo("home-about")
              }
            >
              <ArrowDown size={15} />
              {t("Scroll to discover")}
            </button>
            <nav
              className="home-chapter-nav"
              aria-label={t("Introduction chapters")}
            >
              {chapters.map((label, index) => (
                <button
                  key={label}
                  onClick={() => goToChapter(index)}
                  aria-current={chapter === index ? "step" : undefined}
                >
                  <span />
                  {t(label)}
                </button>
              ))}
            </nav>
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
              <p className="home-eyebrow">{t("The person behind the plan")}</p>
              <p className="home-bridge-title">
                {t("Every moment starts")}
                <br />
                <em>{t("with someone who cares.")}</em>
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
