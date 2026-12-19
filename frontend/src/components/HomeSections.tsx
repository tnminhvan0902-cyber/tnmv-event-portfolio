import { ArrowUpRight } from "lucide-react";
import { HOME_ABOUT_INTRO } from "../data/homeContent.ts";
import { translateText as t } from "../i18n/translate.ts";
import { EventShowcase } from "./EventShowcase.tsx";
import { ContactPanel } from "./ContactPanel.tsx";
import { RevealWords } from "./RevealWords.tsx";
import { HomeBrandRibbon } from "./HomeBrandRibbon.tsx";

const aboutEmphasis = /(Trần Như Minh Vân|Event and Leisure Service Management|Quản trị sự kiện và dịch vụ giải trí)/g;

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
            src="/media/about/van-about-home.webp"
            width={954}
            height={1350}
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
          <h2 id="home-about-title"><RevealWords text={t("A Little About Me.")} /></h2>
          <p data-reveal-item="up">
            {t(HOME_ABOUT_INTRO).split(aboutEmphasis).map((part, index) => index % 2 ? <strong key={part}>{part}</strong> : part)}
          </p>
          <img className="home-ueh-logo" src="/media/home-brands/ueh.webp" alt="UEH University"
            width={512} height={132} loading="lazy" decoding="async" data-reveal-item="up"/>
          <a className="home-link" href="#/about" data-reveal-item="up">
            {t("A little more about me")}
            <ArrowUpRight size={19} aria-hidden="true" />
          </a>
        </div>
      </section>
      <HomeBrandRibbon />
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
