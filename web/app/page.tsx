"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, domAnimation, LazyMotion, m } from "motion/react";
import { Check, ChevronLeft, ChevronRight, ExternalLink, LayoutGrid, Link2, Maximize2, Minimize2, Search, X } from "lucide-react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { preloadShowcaseView, SHOWCASE_VIEWS, type ShowcaseViewId } from "@/components/showcase-views";
import { ShowcaseErrorBoundary } from "@/components/showcase-error-boundary";

gsap.registerPlugin(ScrollTrigger);

const TRANSITION_EASE = [0.16, 1, 0.3, 1] as const;
const MAX_CACHED_NON_SCROLL = 4;

const SCROLL_VIEWS = new Set<ShowcaseViewId>([
  "hero-scrub",
  "helix",
  "elias",
  "arrival-palace",
  "stone-house",
  "editorial",
  "spotlight",
  "bloom-garden",
  "window-seat",
  "smoke-footer",
  "toybox-drive",
  "mascot-wave-split",
  "nimbu-mirchi",
  "henry",
  "spider-crawler",
  "aperture-lens",
]);

const isValidView = (value: string | null): value is ShowcaseViewId =>
  SHOWCASE_VIEWS.some((v) => v.id === value);

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

const VIEW_PREFETCH_URLS: Partial<Record<ShowcaseViewId, string[]>> = {
  "hero-scrub": [
    "https://raw.githubusercontent.com/duthiljean/ferrari-hero-demo/main/0001.webp",
    "https://raw.githubusercontent.com/duthiljean/ferrari-hero-demo/main/0002.webp",
  ],
  helix: [
    "https://kedhar-components.pages.dev/helix-ribbon-hero/portrait.webp",
    "https://kedhar-components.pages.dev/helix-ribbon-hero/client-01.webp",
    "https://kedhar-components.pages.dev/helix-ribbon-hero/client-02.webp",
  ],
  "morph-card": [
    "https://kedhar-components.pages.dev/reading-morph-card/scene-1.webp",
    "https://kedhar-components.pages.dev/reading-morph-card/scene-2.webp",
  ],
  "arc-gallery": [
    "https://reacthive.dev/library/photos/violet-blur.webp",
    "https://reacthive.dev/library/photos/orange-dancers.webp",
  ],
};

const prefetchedUrls = new Set<string>();

export default function Home() {
  const [activeId, setActiveId] = useState<ShowcaseViewId>("hero-scrub");
  const [cachedNonScroll, setCachedNonScroll] = useState<ShowcaseViewId[]>([]);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const isScrollView = SCROLL_VIEWS.has(activeId);

  useEffect(() => {
    if (!isScrollView) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      prevent: (node) => Boolean(node.closest("[data-lenis-prevent]")),
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isScrollView]);

  const activateView = useCallback((id: ShowcaseViewId) => {
    setActiveId(id);
    if (!SCROLL_VIEWS.has(id)) {
      setCachedNonScroll((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)];
        return next.slice(0, MAX_CACHED_NON_SCROLL);
      });
    }
  }, []);

  useEffect(() => {
    const readFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get("view");
      activateView(isValidView(param) ? param : "hero-scrub");
    };
    readFromUrl();
    window.addEventListener("popstate", readFromUrl);
    return () => window.removeEventListener("popstate", readFromUrl);
  }, [activateView]);

  useEffect(() => {
    if (directoryOpen) {
      lenisRef.current?.stop();
      requestAnimationFrame(() => searchRef.current?.focus());
    } else {
      lenisRef.current?.start();
    }
  }, [directoryOpen]);

  const navigate = useCallback(
    (id: ShowcaseViewId) => {
      document.documentElement.style.overflow = "";
      setDirectoryOpen(false);
      setQuery("");
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      const url = new URL(window.location.href);
      if (id === "hero-scrub") url.searchParams.delete("view");
      else url.searchParams.set("view", id);
      window.history.pushState({}, "", url.toString());

      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const doc = document as DocumentWithVT;
      if (!reduced && typeof doc.startViewTransition === "function") {
        doc.startViewTransition(() => activateView(id));
      } else {
        activateView(id);
      }
      requestAnimationFrame(() => ScrollTrigger.refresh());
    },
    [activateView]
  );

  const currentIndex = SHOWCASE_VIEWS.findIndex((v) => v.id === activeId);
  const activeView = SHOWCASE_VIEWS[currentIndex] ?? SHOWCASE_VIEWS[0];
  const ActiveScrollComponent = isScrollView ? activeView.Component : null;

  useEffect(() => {
    document.title = `${activeView.number} ${activeView.label} — Bellamkonda Vyutpanna Samrat`;
  }, [activeView.number, activeView.label]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const copyViewLink = useCallback(async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable in restricted context
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fullscreen unavailable or blocked
    }
  }, []);

  const goPrev = useCallback(() => {
    const prevIndex = (currentIndex - 1 + SHOWCASE_VIEWS.length) % SHOWCASE_VIEWS.length;
    navigate(SHOWCASE_VIEWS[prevIndex].id);
  }, [currentIndex, navigate]);

  const goNext = useCallback(() => {
    const nextIndex = (currentIndex + 1) % SHOWCASE_VIEWS.length;
    navigate(SHOWCASE_VIEWS[nextIndex].id);
  }, [currentIndex, navigate]);

  useEffect(() => {
    const nextId = SHOWCASE_VIEWS[(currentIndex + 1) % SHOWCASE_VIEWS.length].id;
    const prevId = SHOWCASE_VIEWS[(currentIndex - 1 + SHOWCASE_VIEWS.length) % SHOWCASE_VIEWS.length].id;
    const urls = [...(VIEW_PREFETCH_URLS[nextId] ?? []), ...(VIEW_PREFETCH_URLS[prevId] ?? [])].filter(
      (u) => !prefetchedUrls.has(u)
    );

    const run = () => {
      preloadShowcaseView(nextId);
      preloadShowcaseView(prevId);
      for (const u of urls) {
        prefetchedUrls.add(u);
        const img = new window.Image();
        img.decoding = "async";
        img.src = u;
      }
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(run, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(run, 400);
    return () => window.clearTimeout(t);
  }, [currentIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        if (e.key === "Escape" && directoryOpen) setDirectoryOpen(false);
        return;
      }
      if (e.key === "Escape" && directoryOpen) {
        setDirectoryOpen(false);
        return;
      }
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (!e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "g") {
        e.preventDefault();
        setDirectoryOpen((v) => !v);
      } else if (!e.altKey && !e.ctrlKey && !e.metaKey && e.key === "Home") {
        e.preventDefault();
        navigate(SHOWCASE_VIEWS[0].id);
      } else if (!e.altKey && !e.ctrlKey && !e.metaKey && e.key === "End") {
        e.preventDefault();
        navigate(SHOWCASE_VIEWS[SHOWCASE_VIEWS.length - 1].id);
      } else if (!e.altKey && !e.ctrlKey && !e.metaKey && /^[0-9]$/.test(e.key)) {
        const idx = e.key === "0" ? 9 : Number(e.key) - 1;
        if (SHOWCASE_VIEWS[idx]) navigate(SHOWCASE_VIEWS[idx].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [directoryOpen, goPrev, goNext, navigate]);

  const filteredViews = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SHOWCASE_VIEWS;
    return SHOWCASE_VIEWS.filter(
      (v) =>
        v.label.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.number.includes(q)
    );
  }, [query]);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      {ActiveScrollComponent && (
        <div key={activeView.id} className="w-full">
          <ShowcaseErrorBoundary key={activeView.id} viewLabel={`${activeView.number} ${activeView.label}`}>
            <ActiveScrollComponent />
          </ShowcaseErrorBoundary>
        </div>
      )}

      {cachedNonScroll.map((id) => {
        const view = SHOWCASE_VIEWS.find((v) => v.id === id);
        if (!view) return null;
        const Comp = view.Component;
        const visible = activeId === id;
        return (
          <div key={id} style={{ display: visible ? "block" : "none" }} className="w-full">
            <ShowcaseErrorBoundary key={id} viewLabel={`${view.number} ${view.label}`}>
              <Comp />
            </ShowcaseErrorBoundary>
          </div>
        );
      })}

      <LazyMotion features={domAnimation}>
      <AnimatePresence>
        {directoryOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: TRANSITION_EASE }}
            className="fixed inset-0 z-[105] flex items-center justify-center bg-black/75 p-4 pb-24"
            onClick={() => setDirectoryOpen(false)}
          >
            <m.div
              role="dialog"
              aria-modal="true"
              aria-label="All 39 UI/UX Showcase Views"
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.985 }}
              transition={{ duration: 0.2, ease: TRANSITION_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-neutral-950 text-white shadow-2xl"
            >
              <div className="flex flex-col gap-3 border-b border-white/10 p-5 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold tracking-tight">
                    Bellamkonda Vyutpanna Samrat &middot; 39 UI/UX Components
                  </h2>
                  <p className="text-xs text-white/55">
                    Press <kbd className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px]">G</kbd> to toggle,{" "}
                    <kbd className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px]">Alt+←/→</kbd> to step
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-56">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-white/45" />
                    <input
                      ref={searchRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Filter components..."
                      className="h-8 w-full rounded-lg border border-white/15 bg-white/5 pr-3 pl-8 text-xs text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setDirectoryOpen(false)}
                    aria-label="Close directory"
                    className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              <div data-lenis-prevent className="grid grid-cols-1 gap-2.5 overflow-y-auto p-5 sm:grid-cols-2">
                {filteredViews.map((view) => {
                  const active = view.id === activeView.id;
                  return (
                    <div
                      key={view.id}
                      onMouseEnter={() => preloadShowcaseView(view.id)}
                      onFocus={() => preloadShowcaseView(view.id)}
                      className={`group flex items-start justify-between gap-3 rounded-xl border p-3.5 transition ${
                        active
                          ? "border-white/40 bg-white/10"
                          : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => navigate(view.id)}
                        className="flex flex-1 cursor-pointer flex-col items-start text-left"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-white/50">{view.number}</span>
                          <span className="text-sm font-medium text-white">{view.label}</span>
                          {active && (
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-neutral-950">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-white/60">{view.description}</p>
                      </button>
                      {view.route !== "/" && (
                        <a
                          href={view.route}
                          title={`Open ${view.label} standalone`}
                          aria-label={`Open ${view.label} standalone`}
                          className="grid size-7 shrink-0 place-items-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white"
                        >
                          <ExternalLink className="size-3.5" />
                        </a>
                      )}
                    </div>
                  );
                })}
                {filteredViews.length === 0 && (
                  <p className="col-span-full py-8 text-center text-xs text-white/50">
                    No components match &ldquo;{query}&rdquo;.
                  </p>
                )}
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
      </LazyMotion>

      <nav
        aria-label="Showcase views"
        className="fixed bottom-4 left-1/2 z-[100] flex max-w-[calc(100vw-20px)] -translate-x-1/2 transform-gpu items-center gap-1 rounded-full border border-white/15 bg-neutral-950/92 p-1.5 text-white shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
      >
        <button
          type="button"
          onClick={goPrev}
          onMouseEnter={() =>
            preloadShowcaseView(
              SHOWCASE_VIEWS[(currentIndex - 1 + SHOWCASE_VIEWS.length) % SHOWCASE_VIEWS.length].id
            )
          }
          aria-label="Previous view (Alt+Left)"
          title="Previous view (Alt+Left)"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ChevronLeft className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => setDirectoryOpen((v) => !v)}
          aria-expanded={directoryOpen}
          aria-label="Switch view (open all 39)"
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-neutral-950 shadow-sm transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="font-mono text-[11px] font-semibold text-neutral-500">
            {activeView.number} / {SHOWCASE_VIEWS.length}
          </span>
          <span className="font-semibold">{activeView.label}</span>
          <LayoutGrid className="size-3.5 text-neutral-600" />
        </button>

        <button
          type="button"
          onClick={goNext}
          onMouseEnter={() =>
            preloadShowcaseView(SHOWCASE_VIEWS[(currentIndex + 1) % SHOWCASE_VIEWS.length].id)
          }
          aria-label="Next view (Alt+Right)"
          title="Next view (Alt+Right)"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ChevronRight className="size-4" />
        </button>

        <button
          type="button"
          onClick={copyViewLink}
          title={copied ? "Link copied" : "Copy link to this view"}
          aria-label={copied ? "Link copied" : "Copy link to this view"}
          className="hidden size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/65 transition hover:bg-white/10 hover:text-white active:scale-95 sm:grid"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Link2 className="size-3.5" />}
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="hidden size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/65 transition hover:bg-white/10 hover:text-white active:scale-95 sm:grid"
        >
          {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
        </button>

        {activeView.route !== "/" && (
          <a
            href={activeView.route}
            title={`Open ${activeView.label} standalone`}
            aria-label={`Open ${activeView.label} standalone`}
            className="hidden size-8 shrink-0 place-items-center rounded-full text-white/65 transition hover:bg-white/10 hover:text-white sm:grid"
          >
            <ExternalLink className="size-3.5" />
          </a>
        )}
      </nav>
    </div>
  );
}
