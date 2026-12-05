import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Volume2, VolumeX } from "lucide-react";
import { HOME_PROJECTS } from "../data/homeContent.ts";
import { useLanguage } from "../i18n/LanguageProvider.tsx";
import { BurnImage, type BurnImageHandle } from "./BurnImage.tsx";
import { useBurnSound } from "./useBurnSound.ts";
import { useEventSlides } from "./useEventSlides.ts";
import { RevealWords } from "./RevealWords.tsx";
import "../eventShowcase.css";

const eventDetails = [
  {
    viCategory: "Âm nhạc trực tiếp · CLB Guitar UEH · 2026",
    viRole: "Trưởng ban Sự kiện",
    viDescription:
      "Kết nối kế hoạch sáng tạo, hoạt động quảng bá và điều phối nhân sự trong ngày diễn Ngược Dòng.",
    viAlt: "Một tiết mục trên sân khấu Nơi Bắt Đầu 2026.",
    bullets: [
      "Develop creative ideas and translate them into preparation tasks.",
      "Coordinate promotional activities and departmental follow-up.",
      "Support staff readiness and coordination on show day.",
    ],
    viBullets: [
      "Phát triển ý tưởng sáng tạo và chuyển thành các đầu việc chuẩn bị.",
      "Điều phối hoạt động quảng bá và theo sát công việc giữa các ban.",
      "Theo sát sự sẵn sàng của nhân sự và điều phối trong ngày diễn.",
    ],
  },
  {
    viCategory: "Sự kiện doanh nghiệp · 2026",
    viRole: "Cộng tác viên Quản trị Dự án",
    viDescription:
      "Điều phối hợp đồng, trao đổi với nhà cung cấp và theo dõi hồ sơ xuyên suốt hai sự kiện doanh nghiệp.",
    viAlt: "Sân khấu tri ân khách hàng Legacy Central dưới ánh đèn vàng.",
    bullets: [
      "Follow assigned service and vendor workstreams across two productions.",
      "Prepare documentation and follow up the relevant approvals.",
      "Coordinate signing, acceptance and administrative records.",
    ],
    viBullets: [
      "Theo dõi các hạng mục dịch vụ và nhà cung cấp được giao tại hai sự kiện.",
      "Chuẩn bị hồ sơ và theo sát các bước phê duyệt liên quan.",
      "Điều phối việc ký kết, nghiệm thu và lưu trữ hồ sơ hành chính.",
    ],
  },
  {
    viCategory: "Kích hoạt thương hiệu · 2026",
    viRole: "Điều phối viên Sự kiện",
    viDescription:
      "Hỗ trợ khách tham gia, giám sát nhân sự được phân công và theo dõi vận hành quà tặng tại activation.",
    viAlt: "Khách tham gia chương trình PEPSI tại phố đi bộ Nguyễn Huệ.",
    bullets: [
      "Supervise four assigned staff members throughout the activation.",
      "Guide guests through participation and reward collection.",
      "Track giveaway operations and communicate issues to the activation lead.",
    ],
    viBullets: [
      "Giám sát bốn nhân sự được phân công trong chương trình.",
      "Hướng dẫn khách tham gia hoạt động và nhận quà.",
      "Theo dõi vận hành quà tặng và báo cáo vấn đề cho trưởng activation.",
    ],
  },
  {
    viCategory: "Hành Trình Trao Yêu Thương · 2026",
    viRole: "Trưởng ban Sự kiện",
    viDescription:
      "Lập kế hoạch và điều phối hoạt động gây quỹ, workshop, guitar show và giai đoạn chuẩn bị chuyến thiện nguyện.",
    viAlt:
      "Sân khấu và khán phòng Guitar Show của Hành Trình Trao Yêu Thương 2026.",
    bullets: [
      "Plan fundraising activity and follow up team preparation.",
      "Coordinate workshop readiness, rehearsals and the guitar show.",
      "Allocate and follow up Event Department tasks before the outreach trip.",
    ],
    viBullets: [
      "Lập kế hoạch gây quỹ và theo sát công tác chuẩn bị của đội ngũ.",
      "Điều phối khâu chuẩn bị workshop, tập luyện và guitar show.",
      "Phân công và theo sát đầu việc của ban Sự kiện trước chuyến thiện nguyện.",
    ],
  },
] as const;

const staticQuery =
  "(prefers-reduced-motion: reduce), (max-height: 650px), (max-width: 700px) and (max-height: 720px), (max-width: 359px)";

export function EventShowcase() {
  const { language } = useLanguage();
  const vietnamese = language === "vi";
  const track = useRef<HTMLElement>(null);
  const image = useRef<BurnImageHandle>(null);
  const [staticLayout, setStaticLayout] = useState(
    () => matchMedia(staticQuery).matches,
  );
  const [nearby, setNearby] = useState(false);
  const projects = useMemo(
    () =>
      HOME_PROJECTS.map((project, index) => {
        const detail = eventDetails[index];
        return {
          ...project,
          category: vietnamese ? detail.viCategory : project.category,
          role: vietnamese ? detail.viRole : project.role,
          description: vietnamese ? detail.viDescription : project.description,
          alt: vietnamese ? detail.viAlt : project.alt,
          bullets: vietnamese ? detail.viBullets : detail.bullets,
        };
      }),
    [vietnamese],
  );

  useEffect(() => {
    const media = matchMedia(staticQuery);
    const change = () => setStaticLayout(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearby(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const sound = useBurnSound();
  const { active, transitioning, departing, navigate } = useEventSlides({
    track,
    image,
    count: projects.length,
    staticLayout,
    play: sound.play,
    stop: sound.stop,
  });

  return (
    <section
      id="home-projects"
      ref={track}
      className="event-showcase"
      data-static={staticLayout}
      data-transitioning={transitioning}
      tabIndex={-1}
      aria-labelledby="home-projects-title"
    >
      <div className="event-showcase-stage">
        <header className="event-showcase-heading" data-home-reveal>
          <div>
            <p className="home-eyebrow" data-reveal-item="up">
              {vietnamese ? "Kinh nghiệm tiêu biểu" : "Selected experience"}
            </p>
            <h2 id="home-projects-title">
              <RevealWords text={vietnamese ? "Phía sau sân khấu." : "Behind the scenes."} />
              <br />
              <em>
                <RevealWords text={vietnamese
                  ? "Tận tâm trong từng khoảnh khắc."
                  : "At the heart of it."} />
              </em>
            </h2>
          </div>
          <a className="event-all-link" href="#/experience/main">
            {vietnamese ? "Tất cả trải nghiệm" : "All experience"}{" "}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </header>
        {!staticLayout && (
          <div className="event-showcase-composition">
            <div className="event-showcase-visual">
              <BurnImage
                ref={image}
                images={projects}
                activeIndex={active}
                enabled={nearby}
              />
            </div>
            <div className="event-showcase-copy">
              {projects.map((project, index) => (
                <article
                  key={project.href}
                  className="event-story-panel"
                  data-active={index === active}
                  data-leaving={index === departing}
                  inert={index !== active}
                  aria-hidden={index !== active}
                >
                  <p className="event-category">{project.category}</p>
                  <h3><RevealWords text={project.title} /></h3>
                  <p className="event-role">{project.role}</p>
                  <p className="event-description">{project.description}</p>
                  <ul>
                    {project.bullets.map((bullet, bulletIndex) => (
                      <li key={bullet} style={{ "--bullet-index": bulletIndex } as CSSProperties}>{bullet}</li>
                    ))}
                  </ul>
                  <a className="event-case-link" href={project.href}>
                    {vietnamese ? "Khám phá dự án" : "Explore the project"}{" "}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}
        {!staticLayout && (
          <div className="event-showcase-controls">
            <p aria-live="polite" aria-atomic="true">
              <span>{String(active + 1).padStart(2, "0")} / 04</span>
              {vietnamese ? "Cuộn để khám phá" : "Scroll to explore"}
            </p>
            <button
              type="button"
              className="event-sound-toggle"
              aria-pressed={sound.audible}
              aria-label={sound.audible
                ? (vietnamese ? "Tắt âm thanh đốt" : "Mute burn sound")
                : (vietnamese ? "Bật âm thanh đốt" : "Enable burn sound")}
              onClick={sound.toggle}
            >
              {sound.audible ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
              {sound.audible
                ? (vietnamese ? "Âm thanh bật" : "Sound on")
                : (vietnamese ? "Âm thanh tắt" : "Sound off")}
            </button>
          </div>
        )}
        {staticLayout && (
          <div className="event-static-list">
            {projects.map((project, index) => (
              <article
                key={project.href}
                id={`home-event-${index}`}
                className="event-static-project"
              >
                <img
                  src={project.image}
                  alt={project.alt}
                  width={1600}
                  height={1100}
                  loading="lazy"
                />
                <div className="event-static-copy">
                  <p className="event-category">{project.category}</p>
                  <h3>{project.title}</h3>
                  <p className="event-role">{project.role}</p>
                  <p className="event-description">{project.description}</p>
                  <ul>
                    {project.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                  <a className="event-case-link" href={project.href}>
                    {vietnamese ? "Khám phá dự án" : "Explore the project"}{" "}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
        {!staticLayout && (
          <nav
            className="event-showcase-nav"
            aria-label={vietnamese ? "Chọn sự kiện" : "Select an event"}
          >
            {projects.map((project, index) => (
              <button
                key={project.href}
                type="button"
                onClick={() => {
                  if (track.current) scrollTo({
                    top: scrollY + track.current.getBoundingClientRect().top - 64,
                    behavior: "instant",
                  });
                  navigate(index);
                }}
                aria-disabled={transitioning}
                aria-current={index === active ? "step" : undefined}
              >
                <span aria-hidden="true" />
                {project.title}
              </button>
            ))}
          </nav>
        )}
      </div>

    </section>
  );
}
