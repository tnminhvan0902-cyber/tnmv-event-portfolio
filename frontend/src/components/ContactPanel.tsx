import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Copy, Check, FileText } from "lucide-react";
import { CANDIDATE_PROFILE } from "../data/portfolioData.ts";
import { AboutCvAccess } from "./AboutCvAccess.tsx";
import { translateText as t } from "../i18n/translate.ts";
import { useLanguage } from "../i18n/LanguageProvider.tsx";
import { RevealWords } from "./RevealWords.tsx";
import "../contactPanel.css";

export function ContactPanel({ page = false }: { page?: boolean }) {
  useLanguage();
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copyEmail = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(CANDIDATE_PROFILE.email);
      setStatus("Email copied.");
    } catch {
      setStatus(
        "Copy unavailable. Select the email address or open your email app.",
      );
    }
    timer.current = setTimeout(() => setStatus(""), 4000);
  };
  const Heading = page ? "h1" : "h2";
  return (
    <section
      className={`contact-invitation ${page ? "contact-invitation--page" : ""}`}
      aria-labelledby="contact-invitation-title"
      data-home-reveal
    >
      <div className="contact-invitation-art" aria-hidden="true">
        <div className="contact-light-orbit" />
        <div className="contact-light-orbit contact-light-orbit--inner" />
        <span />
      </div>
      <div className="contact-invitation-content">
        <Heading id="contact-invitation-title">
          <RevealWords text={t("Let’s make")} />
          <br />
          <em><RevealWords text={t("it happen.")} /></em>
        </Heading>
        <p className="contact-invitation-intro" data-reveal-item="up">
          {t(
            "I welcome discussions regarding upcoming internship opportunities in Event Planning, Project Coordination, and Event Operations.",
          )}
        </p>
        <a
          className="contact-ticket"
          data-reveal-item="up"
          href="https://www.linkedin.com/in/v%C3%A2n-tr%E1%BA%A7n-nh%C6%B0-minh-bb8286379/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="contact-ticket-copy">
            <span>{t("Start a conversation")}</span>
            <small>LinkedIn · {CANDIDATE_PROFILE.name}</small>
          </span>
          <span className="contact-ticket-arrow">
            <ArrowUpRight aria-hidden="true" />
          </span>
        </a>
        <div className="contact-invitation-tools">
          <a href={`mailto:${CANDIDATE_PROFILE.email}`}>
            {t("Send an email")} <ArrowUpRight size={14} aria-hidden="true" />
            <span className="contact-email-address">{CANDIDATE_PROFILE.email}</span>
          </a>
          <button onClick={copyEmail}>
            {status === "Email copied." ? (
              <Check size={14} />
            ) : (
              <Copy size={14} />
            )}
            {t("Copy email")}
          </button>
          {!page && (
            <a href="#/contact">
              {t("Contact details")}
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
        <p className="contact-copy-status" role="status">
          {t(status)}
        </p>
      </div>
      <div className="contact-invitation-bottom">
        <div className="contact-cv-label">
          <FileText size={20} aria-hidden="true" />
          <div>
            <p>{t("Curriculum Vitae")}</p>
          </div>
        </div>
        <AboutCvAccess />
        <p className="contact-thankyou">
          {t("Thank you for your time.")}
          <span>{CANDIDATE_PROFILE.name}</span>
        </p>
      </div>
    </section>
  );
}
