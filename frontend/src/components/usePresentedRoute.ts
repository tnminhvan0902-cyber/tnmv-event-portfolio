import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { resolveHashRoute, type HashRoute } from "../router.ts";
import { createRoutePresentation, type RoutePhase, type RoutePresentation } from "./routePresentation.ts";
import { createRoutePaintTimer } from "./routePaintTimer.ts";

interface RouteEntry {
  route: HashRoute;
  id: string;
  restoreY?: number;
}
const ENTRY_KEY = "portfolioRouteEntry";
const newEntryId = () => `portfolio-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const historyState = () => typeof history.state === "object" && history.state !== null ? history.state : {};

/** Native links/history remain authoritative; presentation delays only the DOM swap. */
export function usePresentedRoute(main: RefObject<HTMLElement | null>) {
  const [presentation, setPresentation] = useState<RoutePresentation<RouteEntry>>(() => ({
    entry: { route: resolveHashRoute(location.hash), id: historyState()[ENTRY_KEY] || newEntryId() },
    phase: "idle",
    direction: "between",
  }));
  const initial = useRef(presentation.entry);
  const positions = useRef(new Map<string, { hash: string; y: number }>());
  const displayed = useRef(presentation.entry);
  const controller = useRef<ReturnType<typeof createRoutePresentation<RouteEntry>> | null>(null);
  const hasPresented = useRef(false);
  const lastPresentedId = useRef<string | null>(null);
  const committedPhase = useRef<RoutePhase>("idle");

  useLayoutEffect(() => { committedPhase.current = presentation.phase; }, [presentation.phase]);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    history.replaceState({ ...historyState(), [ENTRY_KEY]: initial.current.id }, "", initial.current.route.hash);
    positions.current.set(initial.current.id, { hash: initial.current.route.hash, y: scrollY });
    let lastRequest = `${initial.current.id}:${initial.current.route.hash}`;
    const current = createRoutePresentation(
      initial.current,
      (entry) => entry.route.hash,
      (entry) => entry.route.pageId === "home",
      setPresentation,
      createRoutePaintTimer(() => committedPhase.current === "exit"),
    );
    controller.current = current;

    const navigate = () => {
      const route = resolveHashRoute(location.hash);
      const storedId = historyState()[ENTRY_KEY] as string | undefined;
      const stored = storedId ? positions.current.get(storedId) : undefined;
      // Hash assignment creates an entry; traversal returns to an already tagged entry.
      const id = storedId && (!stored || stored.hash === route.hash) ? storedId : newEntryId();
      const requestKey = `${id}:${route.hash}`;
      if (requestKey === lastRequest) return;
      lastRequest = requestKey;
      const previous = displayed.current;
      positions.current.set(previous.id, { hash: previous.route.hash, y: scrollY });
      history.replaceState({ ...historyState(), [ENTRY_KEY]: id }, "", route.hash);
      current.request({ route, id, restoreY: stored?.hash === route.hash ? stored.y : undefined }, !motion.matches && !document.hidden);
    };
    const settle = () => {
      if (motion.matches || document.hidden) current.settle();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") current.settle();
    };
    window.addEventListener("hashchange", navigate);
    window.addEventListener("popstate", navigate);
    document.addEventListener("visibilitychange", settle);
    window.addEventListener("keydown", escape);
    motion.addEventListener("change", settle);
    return () => {
      current.dispose();
      controller.current = null;
      history.scrollRestoration = previousRestoration;
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("popstate", navigate);
      document.removeEventListener("visibilitychange", settle);
      window.removeEventListener("keydown", escape);
      motion.removeEventListener("change", settle);
    };
  }, []);

  useLayoutEffect(() => {
    const entry = presentation.entry;
    displayed.current = entry;
    if (entry.id === lastPresentedId.current) return;
    lastPresentedId.current = entry.id;
    const target = entry.route.projectId ? document.getElementById(entry.route.projectId) : null;
    if (hasPresented.current && entry.restoreY !== undefined) {
      scrollTo({ top: entry.restoreY, behavior: "instant" });
      main.current?.focus({ preventScroll: true });
    } else if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (hasPresented.current) {
      scrollTo({ top: 0, behavior: "instant" });
      main.current?.focus({ preventScroll: true });
    }
    hasPresented.current = true;
    window.dispatchEvent(new Event("stage-content-change"));
  }, [presentation.entry, main]);

  return { ...presentation, route: presentation.entry.route, settle: () => controller.current?.settle() };
}
