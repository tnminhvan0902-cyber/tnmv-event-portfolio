import type { ABOUT_CONTENT } from "./aboutContent.ts";

export const HOME_CAPABILITY_SUMMARIES = {
  "Event Planning & Preparation": "Event timelines, rundowns and preparation.",
  "Project & Team Coordination": "Task delegation, vendor coordination and project follow-up.",
  "On-site Execution & Problem-solving": "Rehearsals, show flow and resolving issues on-site.",
  "Communication & Presentation": "Public speaking, event hosting and guest interaction.",
} satisfies Record<(typeof ABOUT_CONTENT.capabilities)[number]["title"], string>;

export const HOME_ABOUT_INTRO =
  "I'm Trần Như Minh Vân, an Event and Leisure Service Management student at the University of Economics Ho Chi Minh City (UEH), with hands-on experience in event planning, project coordination, and on-site operations.";

export const HOME_PROJECTS = [
  {
    title: "Nơi Bắt Đầu",
    category: "Live music · UEH Guitar Club · 2026",
    role: "Head of Event Department",
    description:
      "Connecting creative planning, promotional activities and show-day staff coordination for Ngược Dòng.",
    image: "/media/nbd2026/hero-live.webp",
    alt: "Live performance on the Nơi Bắt Đầu 2026 stage.",
    href: "#/experience/uehg/nbd-2026",
  },
  {
    title: "TBA Communication",
    category: "Corporate events · 2026",
    role: "Freelance Project Admin",
    description:
      "Coordinating contracts, vendor communication and administrative follow-through across two corporate events.",
    image: "/media/tba2026/kim-oanh/kim-oanh-01.webp",
    alt: "The Legacy Central customer appreciation event stage under amber lights.",
    href: "#/experience/tba",
  },
  {
    title: "CHOO × PEPSI",
    category: "Brand activation · 2026",
    role: "Event Coordinator",
    description:
      "Supporting guests, supervising assigned staff and following giveaway operations at the activation.",
    image: "/media/choo2026/campaign/activation-audience-wide.webp",
    alt: "Visitors gathering at the PEPSI activation on Nguyen Hue Walking Street.",
    href: "#/experience/choo",
  },
  {
    title: "Mộng Rạp Ký",
    category: "Hành Trình Trao Yêu Thương · 2026",
    role: "Head of Event Department",
    description:
      "Planning and coordination across fundraising, a workshop, a guitar show and outreach preparation.",
    image: "/media/httyt2026/rap-show/rap-show-auditorium-wide.webp",
    alt: "The Guitar Show stage and auditorium at Hành Trình Trao Yêu Thương 2026.",
    href: "#/experience/uehg/httyt-2026",
  },
] as const;
