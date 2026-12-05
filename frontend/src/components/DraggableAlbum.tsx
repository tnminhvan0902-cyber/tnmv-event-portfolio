import { useEffect, useRef, useState, type RefObject } from "react";
import {
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  GripHorizontal,
  RotateCcw,
} from "lucide-react";
import { HOME_PROJECTS } from "../data/homeContent.ts";
import { useLanguage } from "../i18n/LanguageProvider.tsx";
import "./draggableAlbum.css";

const spring = {
  type: "spring" as const,
  stiffness: 180,
  damping: 25,
  mass: 0.7,
};
const positions = [
  { x: 0, y: 12, rotation: -3 },
  { x: -0.18, y: -8, rotation: -14 },
  { x: 0.18, y: -4, rotation: 13 },
  { x: 0.03, y: -25, rotation: 4 },
];
const vietnameseAlts = [
  "Biểu diễn trực tiếp trên sân khấu Nơi Bắt Đầu 2026.",
  "Sân khấu chương trình tri ân khách hàng Legacy Central trong ánh đèn vàng.",
  "Khách tham gia hoạt động PEPSI tại phố đi bộ Nguyễn Huệ.",
  "Sân khấu và khán phòng Guitar Show thuộc Hành Trình Trao Yêu Thương 2026.",
];
const labels = {
  en: {
    album: "Event photo album",
    previous: "Previous photo",
    next: "Next photo",
    reset: "Reset album",
    drag: "Drag photo",
    keyboard: "Move photo with the arrow keys. Home returns it to the stack.",
    explore: "Explore this event",
  },
  vi: {
    album: "Album ảnh sự kiện",
    previous: "Ảnh trước",
    next: "Ảnh tiếp theo",
    reset: "Xếp lại album",
    drag: "Kéo ảnh",
    keyboard:
      "Di chuyển ảnh bằng phím mũi tên. Phím Home đưa ảnh về vị trí ban đầu.",
    explore: "Khám phá sự kiện",
  },
};

type CardProps = {
  index: number;
  active: boolean;
  selected: boolean;
  onSelect: () => void;
  boundary: RefObject<HTMLDivElement | null>;
  size: { width: number; height: number };
  reset: number;
};

function AlbumCard({
  index,
  active,
  selected,
  onSelect,
  boundary,
  size,
  reset,
}: CardProps) {
  const { language } = useLanguage();
  const copy = labels[language];
  const project = HOME_PROJECTS[index];
  const card = useRef<HTMLElement>(null);
  const dragControls = useDragControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-1, 1], [7, -7]), spring);
  const rotateY = useSpring(useTransform(mouseX, [-1, 1], [-7, 7]), spring);
  const glare = useSpring(
    useTransform(mouseX, [-1, 0, 1], [0.18, 0, 0.18]),
    spring,
  );
  const [dragging, setDragging] = useState(false);
  const stopReset = useRef<(() => void) | null>(null);
  const pose = positions[index];
  const restX = pose.x * Math.min(size.width, 420);
  const restY = pose.y;

  useEffect(() => {
    dragControls.cancel();
    setDragging(false);
    mouseX.set(0);
    mouseY.set(0);
    stopReset.current?.();
    const animations = [animate(x, restX, spring), animate(y, restY, spring)];
    const stop = () => animations.forEach((animation) => animation.stop());
    stopReset.current = stop;
    return () => stopReset.current?.();
  }, [
    active,
    reset,
    restX,
    restY,
    size.height,
    x,
    y,
    mouseX,
    mouseY,
    dragControls,
  ]);

  const settleTilt = () => {
    mouseX.set(0);
    mouseY.set(0);
  };
  const resetPosition = () => {
    stopReset.current?.();
    const animations = [animate(x, restX, spring), animate(y, restY, spring)];
    stopReset.current = () =>
      animations.forEach((animation) => animation.stop());
  };

  return (
    <motion.article
      ref={card}
      className="album-drag-card"
      data-selected={selected}
      data-dragging={dragging}
      drag={active}
      dragListener={false}
      dragControls={dragControls}
      dragConstraints={boundary}
      dragElastic={0.035}
      dragMomentum
      dragTransition={{
        power: 0.24,
        timeConstant: 340,
        bounceStiffness: 280,
        bounceDamping: 26,
        restDelta: 0.4,
      }}
      onDragStart={() => {
        stopReset.current?.();
        setDragging(true);
        settleTilt();
      }}
      onDragEnd={() => {
        setDragging(false);
        settleTilt();
      }}
      onPointerDown={(event) => {
        if (!active) return;
        onSelect();
        if (
          event.button === 0 &&
          !(event.target as Element).closest("a,button")
        ) {
          stopReset.current?.();
          settleTilt();
          dragControls.start(event);
        }
      }}
      onPointerMove={(event) => {
        if (!active || dragging || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        mouseX.set(
          Math.max(
            -1,
            Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1),
          ),
        );
        mouseY.set(
          Math.max(
            -1,
            Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1),
          ),
        );
      }}
      onPointerLeave={settleTilt}
      style={{
        x,
        y,
        rotateX,
        rotateY,
        rotateZ: pose.rotation,
        zIndex: selected ? 10 : 5 - index,
      }}
    >
      <button
        type="button"
        className="album-drag-handle"
        tabIndex={selected ? 0 : -1}
        aria-label={`${copy.drag} — ${project.title}. ${copy.keyboard}`}
        onPointerDown={(event) => {
          if (!active) return;
          stopReset.current?.();
          settleTilt();
          onSelect();
          dragControls.start(event);
        }}
        onPointerCancel={() => {
          setDragging(false);
          settleTilt();
        }}
        onKeyDown={(event) => {
          if (event.key === "Home") {
            event.preventDefault();
            resetPosition();
            return;
          }
          const horizontal =
            event.key === "ArrowLeft"
              ? -12
              : event.key === "ArrowRight"
                ? 12
                : 0;
          const vertical =
            event.key === "ArrowUp" ? -12 : event.key === "ArrowDown" ? 12 : 0;
          if (!horizontal && !vertical) return;
          event.preventDefault();
          stopReset.current?.();
          const width = card.current?.offsetWidth ?? 210;
          const height = card.current?.offsetHeight ?? 220;
          const limitX = Math.max(0, (size.width - width) / 2 - 25);
          const limitY = Math.max(0, (size.height - height) / 2 - 12);
          x.set(Math.max(-limitX, Math.min(limitX, x.get() + horizontal)));
          y.set(Math.max(-limitY, Math.min(limitY, y.get() + vertical)));
        }}
      >
        <GripHorizontal size={15} aria-hidden="true" />
        <span>{copy.drag}</span>
      </button>
      <img
        src={project.image}
        alt={language === "vi" ? vietnameseAlts[index] : project.alt}
        width={900}
        height={600}
        draggable={false}
        decoding="async"
      />
      <a
        className="album-drag-caption"
        href={project.href}
        tabIndex={selected ? 0 : -1}
        aria-label={`${copy.explore} — ${project.title}`}
      >
        <span>{project.title}</span>
        <ArrowUpRight size={13} aria-hidden="true" />
      </a>
      <motion.div
        className="album-drag-glare"
        aria-hidden="true"
        style={{ opacity: glare }}
      />
    </motion.article>
  );
}

export function DraggableAlbum({
  active,
  reduced,
}: {
  active: boolean;
  reduced: boolean;
}) {
  const { language } = useLanguage();
  const copy = labels[language];
  const boundary = useRef<HTMLDivElement>(null);
  const constraints = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const [reset, setReset] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = boundary.current;
    if (!element || reduced) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!active) setSelected(0);
  }, [active]);

  if (reduced)
    return (
      <div className="album-drag-static" aria-label={copy.album}>
        {HOME_PROJECTS.map((project, index) => (
          <a key={project.href} href={project.href}>
            <img
              src={project.image}
              alt={language === "vi" ? vietnameseAlts[index] : project.alt}
              width={900}
              height={600}
              loading="lazy"
            />
            <span>
              {project.title}
              <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>
    );

  return (
    <div className="album-drag" aria-label={copy.album}>
      <div className="album-drag-boundary" ref={boundary}>
        <div
          className="album-drag-limits"
          ref={constraints}
          aria-hidden="true"
        />
        {HOME_PROJECTS.map((project, index) => (
          <AlbumCard
            key={project.href}
            index={index}
            active={active}
            selected={selected === index}
            onSelect={() => setSelected(index)}
            boundary={constraints}
            size={size}
            reset={reset}
          />
        ))}
      </div>
      <div className="album-drag-toolbar">
        <button
          type="button"
          aria-label={copy.previous}
          onClick={() =>
            setSelected(
              (value) =>
                (value + HOME_PROJECTS.length - 1) % HOME_PROJECTS.length,
            )
          }
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <p aria-live="polite" aria-atomic="true">
          {HOME_PROJECTS[selected].title}
        </p>
        <button
          type="button"
          aria-label={copy.next}
          onClick={() =>
            setSelected((value) => (value + 1) % HOME_PROJECTS.length)
          }
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
        <button
          className="album-drag-reset"
          type="button"
          aria-label={copy.reset}
          onClick={() => {
            setSelected(0);
            setReset((value) => value + 1);
          }}
        >
          <RotateCcw size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
