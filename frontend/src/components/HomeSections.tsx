import { ArrowUpRight } from "lucide-react";
import { ABOUT_CONTENT } from "../data/aboutContent.ts";
import { translateText as t } from "../i18n/translate.ts";
import { EventShowcase } from "./EventShowcase.tsx";
import { ContactPanel } from "./ContactPanel.tsx";
import { RevealWords } from "./RevealWords.tsx";

export function HomeSections() {
  return (
    <div className="home-sections">
      <section
        id="home-about"
        className="home-about home-section"
        aria-labelledby="home-about-title"
        tabIndex={-1}
        data-home-reveal
      >
        <figure className="home-portrait-lift">
          <div className="home-portrait-frame" data-reveal-item="clip">
          <img
            src="/media/about/van-about.png"
            width={1414}
            height={2000}
            alt={t("Portrait of Trần Như Minh Vân with Event Planner lettering.")}
            loading="lazy"
            decoding="async"
          />
          </div>
          <figcaption data-reveal-item="up">
            Trần Như Minh Vân · {t("Event Planning & Project Coordination")}
          </figcaption>
        </figure>
        <div className="home-about-copy">
          <p className="home-eyebrow" data-reveal-item="up">{t("The person behind the plan")}</p>
          <h2 id="home-about-title"><RevealWords text={t("A Little About Me.")} /></h2>
          <p data-reveal-item="up">{t(ABOUT_CONTENT.introduction[0])}</p>
          <p data-reveal-item="up">{t(ABOUT_CONTENT.introduction[1])}</p>
          <a className="home-link" href="#/about" data-reveal-item="up">
            {t("A little more about me")}
            <ArrowUpRight size={19} aria-hidden="true" />
          </a>
        </div>
      </section>
      <EventShowcase />
      <ContactPanel />
      <footer className="home-footer">
        <a
          href="#/"
          aria-label={t("Trần Như Minh Vân - Home")}
          onClick={(event) => {
            event.preventDefault();
            window.scrollTo({
              top: 0,
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            });
          }}
        >
          Trần Như Minh Vân
        </a>
        <p>{t("Event Planning & Project Coordination")}</p>
        <nav aria-label={t("Portfolio footer")}>
          <a href="#/experience/main">{t("Experience")}</a>
          <a href="#/about">{t("About")}</a>
          <a href="#/contact">{t("Contact")}</a>
        </nav>
      </footer>
    </div>
  );
}
