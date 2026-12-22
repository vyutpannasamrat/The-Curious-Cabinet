You are given a task to integrate an existing React component in the codebase

The codebase should support:
- shadcn project structure  
- Tailwind CSS
- Typescript

If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.

Determine the default path for components and styles. 
If default path for components is not /components/ui, provide instructions on why it's important to create this folder
Copy-paste this component to /components/ui folder:
```tsx
cinematic-travel-hero-window-seat.tsx
"use client";

import { memo, useId, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ArrowUpLeft, Clock3, CloudSun, Moon, Pause, Plane, Play, Plus, Sun } from "lucide-react";
import { geoDistance, geoEquirectangular, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import rawAtlas from "world-atlas/countries-110m.json";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/latin-400-italic.css";

// Edit the route, itinerary and sample conditions here. See mattes for each aerial view.
// Photography via Unsplash: Louie Martinez (Tokyo), Jonathan Gallegos (Oia),
// Michael Discenza (Manhattan). The aerial image credits and licenses travel
// with the photos in the markup. The code license does not replace those terms.

const destinations = [
  {
    code: "HND",
    city: "Tokyo",
    country: "Japan",
    airport: "Haneda",
    image: "https://cdn.21st.dev/assets/mirror/64/6402bddab1e15dbdbe947e458852f98ef412e1a13e224afa2a16e583a295a65d.jpg",
    position: "15% 50%",
    flight: "WS 128",
    date: "18 APR",
    boarding: "08:45",
    gate: "B12",
    zone: "Asia/Tokyo",
    weather: "18° C",
    sky: "Clear",
    itinerary: [
      [
        "08:30",
        "Tsukiji Outer Market",
        "Pick up a warm tamagoyaki and wander the narrow lanes before the lunch crowd.",
      ],
      [
        "13:00",
        "Meiji Jingū",
        "Walk under the cedar torii, then take the long path through the forest to the shrine.",
      ],
      [
        "17:30",
        "Shibuya Sky",
        "Watch the scramble crossing light up below the observation deck as the day fades.",
      ],
    ],
  },
  {
    code: "JTR",
    city: "Santorini",
    country: "Greece",
    airport: "Thira",
    image: "https://cdn.21st.dev/assets/mirror/df/df041787950dd3f9b197da5b33116cc977a14150f32e2c4544e25640d829c1da.jpg",
    position: "60% 48%",
    flight: "WS 306",
    date: "26 MAY",
    boarding: "11:20",
    gate: "A08",
    zone: "Europe/Athens",
    weather: "24° C",
    sky: "Sunny",
    itinerary: [
      [
        "09:00",
        "Fira to Imerovigli",
        "Follow the cliffside path past whitewashed chapels and stop for coffee above the caldera.",
      ],
      [
        "13:30",
        "Ammoudi Bay",
        "Settle into a waterfront taverna for grilled fish beside the red cliffs.",
      ],
      [
        "19:00",
        "Oia at sunset",
        "Find the old castle ruins above the village and watch the light move across the domes.",
      ],
    ],
  },
  {
    code: "JFK",
    city: "New York",
    country: "United States",
    airport: "Kennedy",
    image: "https://cdn.21st.dev/assets/mirror/fe/feb3da4db0ba37d9946da732e7dab6c28998e4afd97338de206590b1b6b46770.jpg",
    position: "53% 46%",
    flight: "WS 412",
    date: "09 JUN",
    boarding: "14:10",
    gate: "C24",
    zone: "America/New_York",
    weather: "22° C",
    sky: "Partly cloudy",
    itinerary: [
      [
        "08:00",
        "Brooklyn Bridge",
        "Start in DUMBO and cross the wooden promenade toward Lower Manhattan.",
      ],
      [
        "12:30",
        "Chelsea Market",
        "Grab lunch in the old biscuit factory, then head up to the High Line.",
      ],
      [
        "18:30",
        "Top of the Rock",
        "Catch the last light over the Empire State Building from the open-air terrace.",
      ],
    ],
  },
] as const;
type Flight = (typeof destinations)[number];
type Airport = Flight["code"];
const cloud = "https://cdn.21st.dev/assets/mirror/10/104811289f0eb64964f3ad0c50fb960fc705b2accc56f8620669be4449e5309b.png";

const schedule = [
  ["06:15", "472", "HONOLULU", "D9", "DEPARTED"],
  ["06:40", "893", "SAN FRANCISCO", "A4", "DEPARTED"],
  ["07:10", "304", "LONDON", "B6", "ON TIME"],
  ["07:35", "738", "PARIS", "C7", "BOARDING"],
  ["07:50", "213", "SINGAPORE", "F5", "GATE OPEN"],
  ["08:05", "621", "VANCOUVER", "D1", "FINAL CALL"],
  ["08:20", "825", "MEXICO CITY", "A3", "ON TIME"],
  ["08:45", "128", "TOKYO", "B12", "BOARDING"],
  ["09:20", "532", "AUCKLAND", "D8", "ON TIME"],
  ["09:40", "178", "BANGKOK", "B8", "ON TIME"],
  ["10:25", "844", "ROME", "C6", "DELAYED"],
  ["10:50", "986", "SYDNEY", "A2", "ON TIME"],
  ["11:20", "306", "SANTORINI", "A8", "ON TIME"],
  ["12:55", "728", "BARCELONA", "F4", "GATE OPEN"],
  ["14:10", "412", "NEW YORK", "C24", "ON TIME"],
];
const Board = memo(function Board({ city }: { city: string }) {
  return (
    <div className="ws-departures" aria-hidden="true">
      <div className="ws-flaps">
        {schedule.map(([time, number, destination, gate, status]) => (
          <div key={number} className={city.toUpperCase() === destination ? "ws-boarding" : ""}>
            {[time, "WS" + number, destination.padEnd(14), gate.padStart(3), status.padEnd(10)].map(
              (field, i) => (
                <div key={i}>
                  {Array.from(field).map((letter, j) => (
                    <i key={j}>{letter}</i>
                  ))}
                </div>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

function Wings() {
  return (
    <svg width="40" height="30" viewBox="0 0 47 32" aria-hidden="true" fill="currentColor">
      <path d="M0 5h34l-5 5H5zM8 13h19l-5 5h-9zM16 21h9L40 5h7L24 29z" />
    </svg>
  );
}

function Scenery({ flight: f }: { flight: Flight }) {
  const scenery = useRef< HTMLDivElement>(null);
  useEffect(() => {
    // Decode each unique photo ahead of the first visible cabin frame.
    // The four cloud layers and skyline mattes reuse the same bitmaps.
    const images = new Set< string>();
    scenery.current?.querySelectorAll("img").forEach((img) => {
      if (!images.has(img.src)) {
        images.add(img.src);
        void img.decode?.().catch(() => {}); // Normal image loading remains available.
      }
    });
  }, [f.code]);
  return (
    <div className="ws-scenery" ref={scenery} aria-hidden="true">
      <Skyline flight={f} />
      <div className="ws-banks">
        <img className="ws-distant" alt="" src={cloud} />
        <img className="ws-wisp" alt="" src={cloud} />
        <img className="ws-left" alt="" src={cloud} />
        <img className="ws-right" alt="" src={cloud} />
      </div>
      <div className="ws-shade" />
      <div className="ws-frame">
        <AircraftWing />
        <Cabin />
      </div>
    </div>
  );
}

export type Conditions = { temperature: string; description: string; icon: "sun" | "cloud" | "moon" };
function Guide({ flight: f, conditions }: { flight: Flight; conditions?: Conditions }) {
  const [selected, setSelected] = useState< number | null>(0);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);
  const local = new Intl.DateTimeFormat("en-US", {
    timeZone: f.zone,
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
  const Icon = conditions
    ? { sun: Sun, moon: Moon, cloud: CloudSun }[conditions.icon]
    : f.code === "JFK"
      ? CloudSun
      : Sun;
  return (
    <div className="ws-glass">
      <div className="ws-conditions">
        <div>
          <small>Local time</small>
          <b>
            <Clock3 />
            {local}
          </b>
        </div>
        <div>
          <small>{conditions?.description ?? "Sample weather"}</small>
          <b>
            <Icon />
            {conditions?.temperature ?? f.weather}
          </b>
        </div>
      </div>
      <h3>Your first day</h3>
      <div className="ws-stops">
        {f.itinerary.map(([time, spot, detail], i) => (
          <div key={spot} className="ws-stop">
            <button
              type="button"
              aria-expanded={i === selected}
              onClick={() => setSelected(i === selected ? null : i)}
            >
              <time>{time}</time>
              <strong>{spot}</strong>
              <Plus size={16} aria-hidden />
            </button>
            <div className="ws-details" aria-hidden={i !== selected}>
              <div>
                <p>{detail}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export type WindowSeatProps = {
  initialDestination?: Airport;
  conditions?: Partial< Record< Airport, Conditions>>;
  autoPlay?: boolean;
  startWithMotion?: boolean;
};

function useWindowSeatLight(track: RefObject< HTMLElement | null>) {
  const [light, setLight] = useState(false);
  useLayoutEffect(() => {
    const root = track.current!;
    const read = () => {
      const host = root.parentElement?.closest(".dark, .light, [data-theme='light'], [data-theme='dark']");
      setLight(!!host?.matches(".light, [data-theme='light']"));
    };
    const observer = new MutationObserver(read);
    for (let host = root.parentElement; host; host = host.parentElement) {
      observer.observe(host, { attributeFilter: ["class", "data-theme"] });
    }
    read();
    return () => observer.disconnect();
  }, [track]);
  return light;
}

export function WindowSeat({
  initialDestination = "HND",
  conditions,
  autoPlay = true,
  startWithMotion = false,
}: WindowSeatProps) {
  const [city, setCity] = useState(initialDestination);
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    const portrait = matchMedia("(max-width:600px) and (max-aspect-ratio:4/5)");
    const update = () => setCompact(portrait.matches);
    portrait.addEventListener("change", update);
    update();
    return () => portrait.removeEventListener("change", update);
  }, []);
  const f = destinations.find((d) => d.code === city) ?? destinations[0];
  const { track, stage, present, phase, reduced, systemReduced, setOptIn } = useJourney(startWithMotion);
  const light = useWindowSeatLight(track);
  const tour = useTour(track, stage, present, autoPlay && !reduced, reduced, light);
  const atGate = phase === "boarding",
    landed = phase === "arrival";
  useEffect(() => {
    const node = stage.current!;
    if (reduced) return;
    const tilt = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || node.dataset.phase !== "boarding") return;
      node.style.setProperty("--mx", String((e.clientX / window.innerWidth - 0.5) * 2));
      node.style.setProperty("--my", String((e.clientY / window.innerHeight - 0.5) * 2));
    };
    const reset = () => {
      node.style.setProperty("--mx", "0");
      node.style.setProperty("--my", "0");
    };
    node.addEventListener("pointermove", tilt);
    node.addEventListener("pointerleave", reset);
    return () => {
      node.removeEventListener("pointermove", tilt);
      node.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [reduced]);
  return (
    <section
      className="ws-rail"
      ref={track}
      aria-label="Window Seat travel experience"
      data-motion={reduced ? "reduced" : "full"}
      data-ws-theme={light ? "light" : "dark"}
    >
      <div className="ws-stage" ref={stage} data-playing={tour.playing} data-paused={tour.paused}>
        <style>{windowSeatStyles}</style>
        <Board city={f.city} />
        <div className="ws-holder">
          <div className="ws-bob">
            <div key={f.code} className="ws-present">
              <BoardingPass flight={f} reduced={reduced} compact={compact} />
              {atGate && autoPlay && !tour.paused && (
                <button
                  type="button"
                  className="ws-board-flight"
                  aria-label={reduced ? "Play this flight with motion" : "Board this flight"}
                  onClick={() => reduced ? setOptIn(true) : tour.choose()}
                />
              )}
            </div>
          </div>
        </div>
        <div className="ws-globe">
          <FlightGlobe code={f.code} reduced={reduced} light={light} />
        </div>
        <div className="ws-flight" aria-hidden="true">
          <span>LAX</span>
          <div>
            <i />
            <Plane fill="currentColor" />
          </div>
          <span>{f.code}</span>
        </div>
        <Scenery flight={f} />
        <header className="ws-head">
          <div className="ws-name">
            <Wings />
            Window Seat
          </div>
          <div className="ws-tools">
            {systemReduced && !landed && (atGate || reduced) && (
              <button
                type="button"
                className="ws-preference"
                onClick={() => setOptIn(reduced)}
              >
                {reduced && autoPlay && <Play size={14} fill="currentColor" />}
                {reduced ? (autoPlay ? "Play flight" : "Enable motion") : "Reduce motion"}
              </button>
            )}
            {landed && !tour.returning && (
              <button
                type="button"
                className="ws-restart"
                onClick={tour.departures}
              >
                <ArrowUpLeft size={16} />
                Departures
              </button>
            )}
            {(tour.playing || tour.paused) && (
              <button
                type="button"
                className="ws-playback"
                aria-label={tour.paused ? "Resume tour" : "Pause tour"}
                title={tour.paused ? "Resume tour" : "Pause tour"}
                onClick={tour.pause}
              >
                {tour.paused ? (
                  <Play size={14} fill="currentColor" />
                ) : (
                  <Pause size={14} fill="currentColor" />
                )}
              </button>
            )}
          </div>
        </header>
        <div className="ws-choice" inert={!atGate}>
          <div className="ws-destinations" role="group" aria-label="Choose a destination">
            {destinations.map((d) => (
              <button
                type="button"
                key={d.code}
                aria-pressed={f.code === d.code}
                onClick={() => {
                  setCity(d.code);
                  if (!reduced) tour.choose();
                }}
              >
                <img src={d.image} style={{ objectPosition: d.position }} alt="" />
                {d.city}
              </button>
            ))}
          </div>
          {(reduced || !autoPlay) && <span className="ws-scroll-hint">Scroll to fly</span>}
          <h1 className="ws-sr" aria-live="polite">
            Boarding pass from Los Angeles to {f.city}, {f.country}, seat 21A
          </h1>
        </div>
        <div className="ws-arrival" inert={!landed}>
          <div className="ws-caption">
            <span>
              <i />
              {f.country}
            </span>
            <h2>{f.city}</h2>
          </div>
          <Guide flight={f} key={f.code} conditions={conditions?.[f.code]} />
        </div>
      </div>
    </section>
  );
}

// Seconds, scroll position and arrival speed. Matching slopes keep the
// plane moving through each transition until the city fills the stage.
type Shot = readonly [seconds: number, progress: number, speed: number];
const opening: readonly Shot[] = [
  [0, 0, 0],
  [1.6, 0, 0],
  [2.85, 0.23, 0.125],
  [4.98, 0.478, 0.119],
  // Carry the motion through the clouds into the descent, easing out on arrival.
  [6.08, 0.61, 0.125],
  [7.27, 0.746, 0.092],
  [8.54, 0.865, 0.104],
  [10, 1, 0],
];
// A selection replaces the initial hold and slow fold with a one-second
// fold. Both paths join the flight at exactly the same position and speed.
const selected: readonly Shot[] = [[opening[2][0] - 1, 0, 0.04], ...opening.slice(2)];
const duration = opening[opening.length - 1][0];
const returnSeconds = 2.8;

function position(time: number, shots: readonly Shot[]) {
  for (let i = 1; i < shots.length; i++) {
    const [end, b, vb] = shots[i];
    if (time > end) continue;
    const [start, a, va] = shots[i - 1];
    const seconds = end - start;
    const t = (time - start) / seconds;
    return a + (b - a) * t * t * (3 - 2 * t) + seconds * t * (1 - t) * (va * (1 - t) - vb * t);
  }
  return 1;
}

// Match a native scroll position to the same point in the film. The forward
// curve is monotonic, so scrubbing never needs a second set of timings.
function timeAt(progress: number, shots: readonly Shot[]) {
  if (progress <= 0) return shots[0][0];
  if (progress >= 1) return duration;
  let a = shots[0][0],
    b = duration;
  for (let i = 0; i < 17; i++) {
    const middle = (a + b) / 2;
    if (position(middle, shots) < progress) a = middle;
    else b = middle;
  }
  return b;
}

type Mode = "idle" | "playing" | "paused" | "returning";
type Controls = { choose(): void; pause(): void; departures(): void };

function useTour(
  track: RefObject< HTMLElement | null>,
  stage: RefObject< HTMLDivElement | null>,
  present: RefObject<((progress: number, scrollY: number) => void) | null>,
  autoPlay: boolean,
  reduced: boolean,
  light: boolean,
) {
  const [mode, setMode] = useState< Mode>("idle");
  const controls = useRef< Controls | null>(null);
  const lastTheme = useRef< boolean | null>(null);

  useLayoutEffect(() => {
    const rail = track.current!,
      panel = stage.current!;
    const container = rail.closest< HTMLElement>("[data-ws-scroll]");
    const viewport = container ?? window;
    const header = panel.querySelector< HTMLElement>(".ws-head")!;
    const readY = () => container?.scrollTop ?? window.scrollY;
    // Start each theme on its own ticket in an embedded preview. Never
    // reposition a visitor's page when their site changes theme.
    if (container && lastTheme.current !== light) container.scrollTop = 0;
    lastTheme.current = light;
    let top = 0,
      distance = 0,
      lastY = readY();
    let state: Mode = "idle",
      elapsed = 0,
      startTime: number | undefined;
    let frame = 0,
      resume = 0;
    let shots = opening;
    const updateRing = () => {
      const start = shots[0][0];
      header.style.setProperty("--tour", String(Math.max(0, elapsed - start) / (duration - start)));
    };
    const measure = () => {
      // Changing orientation changes the length of the scroll track. Keep
      // the city in place without moving visitors who have scrolled past it.
      const atCity = distance > 0 && Math.abs(lastY - top - distance) <= 2;
      top = readY() + rail.getBoundingClientRect().top - (container?.getBoundingClientRect().top ?? 0);
      distance = Math.max(0, rail.offsetHeight - panel.offsetHeight);
      if (atCity && distance > 0 && Math.abs(readY() - top - distance) > 2) {
        viewport.scrollTo({ top: top + distance, behavior: "instant" });
        lastY = readY();
      }
    };
    const local = () => (readY() - top) / distance;
    const write = (p: number) => {
      const y = top + distance * p;
      if (Math.abs(readY() - y) >= 0.5) viewport.scrollTo({ top: y, behavior: "instant" });
      lastY = readY();
      // Render the exact camera pose in this frame. Scroll is the reversible
      // playhead, but we don't wait for a second animation loop to catch up.
      present.current?.(p, lastY);
      updateRing();
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && (state === "playing" || state === "returning")) {
        // Allow the ticket its full hold, even after a slow first paint.
        startTime = undefined;
        frame = requestAnimationFrame(move);
      }
    };
    const switchTo = (next: Mode) => {
      clearTimeout(resume);
      state = next;
      setMode(state);
      schedule();
    };
    const seek = () => {
      if (!distance || Math.abs(readY() - lastY) < 1.5) return;
      lastY = readY();
      const p = local();
      // Never reclaim the page after someone scrolls beyond this section.
      if (p < -1 / distance || p >= 1 - 0.5 / distance) {
        switchTo("idle");
        return;
      }
      if (state === "returning") switchTo("idle");
      elapsed = timeAt(p, shots);
      updateRing();
      if (state === "paused") return;
      if (state === "playing") {
        // Keep playing at the new time. A wheel tick, touch or key is a seek,
        // not a permanent stop. Ignore synthetic scroll events from write().
        startTime = undefined;
      } else if (autoPlay) {
        clearTimeout(resume);
        if (p > 0) resume = window.setTimeout(() => switchTo("playing"), 650);
      }
    };
    function move(now: number) {
      seek();
      if (state !== "playing" && state !== "returning") return;
      // Count all visible time, even when Chrome misses a frame. Pausing,
      // scrubbing or hiding the tab resets the origin on the next start.
      startTime ??= now - elapsed * 1000;
      const time = Math.max(elapsed, (now - startTime) / 1000);
      if (state === "returning") {
        elapsed = Math.min(returnSeconds, time);
        const t = elapsed / returnSeconds;
        write(1 - t * t * (3 - 2 * t));
        if (t === 1) return switchTo("idle");
      } else {
        elapsed = Math.min(duration, time);
        write(position(elapsed, shots));
        if (elapsed === duration) return switchTo("idle");
      }
      frame = requestAnimationFrame(move);
    }
    const skip = (event: KeyboardEvent) => {
      if (event.key === "Escape" && (state === "playing" || state === "paused")) {
        elapsed = duration;
        write(1);
        switchTo("idle");
      }
    };
    controls.current = {
      choose() {
        if (!autoPlay || !distance) return;
        shots = selected;
        elapsed = shots[0][0];
        write(0);
        switchTo(state === "paused" ? "paused" : "playing");
      },
      pause() {
        switchTo(state === "paused" ? "playing" : "paused");
      },
      departures() {
        elapsed = 0;
        if (reduced) {
          write(0);
          switchTo("idle");
          return;
        }
        switchTo("returning");
      },
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(rail);
    resize.observe(panel);
    window.addEventListener("resize", measure);
    viewport.addEventListener("scroll", seek, { passive: true });
    window.addEventListener("keydown", skip);
    document.addEventListener("visibilitychange", schedule);
    if (autoPlay && distance && local() >= -1 / distance && local() < 1 - 0.5 / distance) {
      elapsed = timeAt(local(), shots);
      switchTo("playing");
    } else {
      switchTo("idle");
    }
    return () => {
      controls.current = null;
      cancelAnimationFrame(frame);
      clearTimeout(resume);
      resize.disconnect();
      window.removeEventListener("resize", measure);
      viewport.removeEventListener("scroll", seek);
      window.removeEventListener("keydown", skip);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [autoPlay, reduced, light, track, stage, present]);

  return {
    playing: mode === "playing",
    paused: mode === "paused",
    returning: mode === "returning",
    choose: () => controls.current?.choose(),
    pause: () => controls.current?.pause(),
    departures: () => controls.current?.departures(),
  };
}

function smooth(from: number, to: number, p: number) {
  const u = Math.max(0, Math.min(1, (p - from) / (to - from)));
  return u * u * (3 - 2 * u);
}

// Pan ahead of the expanding frame and reach each edge at zero velocity.
// Each dimension can finish independently on portrait and landscape screens.
function frameSpan(start: number, end: number, zoom: number) {
  if (start >= end) return end;
  const t = Math.min(1, (zoom - 1) / (end / start - 1));
  return start + (end - start) * t * (2 - t);
}

function useJourney(startWithMotion = false) {
  const track = useRef< HTMLElement>(null);
  const stage = useRef< HTMLDivElement>(null);
  const present = useRef<((progress: number, scrollY: number) => void) | null>(null);
  const [phase, setPhase] = useState<"boarding" | "flying" | "arrival">("boarding");
  const [systemReduced, setSystemReduced] = useState(
    () => typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [optIn, setOptIn] = useState(startWithMotion);
  const reduced = systemReduced && !optIn;
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setSystemReduced(query.matches);
      setOptIn(false);
    };
    setSystemReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useLayoutEffect(() => {
    const rail = track.current!,
      screen = stage.current!;
    const viewport = rail.closest< HTMLElement>("[data-ws-scroll]");
    const styles = screen.style;
    const headerFlight = screen.querySelector< HTMLElement>(".ws-flight")!.style;
    const scene = screen.querySelector< HTMLElement>(".ws-scenery")!.style;
    const globeStyle = screen.querySelector< HTMLElement>(".ws-globe")!.style;
    const board = screen.querySelector< HTMLElement>(".ws-departures")!;
    const holder = screen.querySelector< HTMLElement>(".ws-holder")!;
    const banks = screen.querySelector< HTMLElement>(".ws-banks")!;
    let current = -1,
      target = 0,
      last = 0,
      raf = 0;
    const set = (name: string, n: number, scope = styles) => {
      const value = String(+n.toFixed(5));
      if (scope.getPropertyValue("--" + name) !== value) scope.setProperty("--" + name, value);
    };
    let width = 0,
      height = 0,
      aperture = 0;
    const camera = (p: number) => {
      if (!width || !height) return;
      // Start moving through the glass as the last clouds clear. Interpolate
      // magnification in log space so wide screens don't lurch at the start.
      const pull = reduced ? 0 : smooth(0.714, 0.936, p);
      const tall = aperture * 1.43;
      const zoom = (1.15 * Math.max(width / aperture, height / tall)) ** pull;
      const dive = reduced ? 0 : smooth(0.645, 0.928, p);
      const full = Math.max(width, height * 1.5);
      set("open", zoom, scene);
      set("pull", pull);
      set("dive", dive, scene);
      set("span-x", frameSpan(aperture, width, zoom) / width, scene);
      set("span-y", frameSpan(tall, height, zoom) / height, scene);
      set("photo-scale", frameSpan(aperture * 2.41, full, zoom) / full, scene);
    };
    const draw = (p: number) => {
      const s = (a: number, b: number) => smooth(a, b, p);
      const fold = s(0.006, 0.18),
        globe = s(0.088, 0.106) * (1 - s(0.48, 0.547));
      const view = s(0.438, 0.538);
      // Retire expensive artwork only after the last visible pixel fades.
      // The canvas retains its dimensions for backwards scrubbing.
      if (board.hidden !== (p >= 0.147)) board.hidden = p >= 0.147;
      if (holder.hidden !== (p >= 0.18)) holder.hidden = p >= 0.18;
      if (banks.hidden !== (p >= 0.752)) banks.hidden = p >= 0.752;
      set("progress", p);
      set("board", 1 - s(0.012, 0.147));
      set("menu", 1 - s(0.006, 0.068));
      set("ticket", 1 - s(0.125, 0.178));
      set("turn", reduced ? 0 : fold);
      set("route", globe, globeStyle);
      set("hud", s(0.17, 0.253) * (1 - s(0.422, 0.495)), headerFlight);
      set("flight", s(0.23, 0.596), headerFlight);
      set("view", view, scene);
      // The nearer cloud banks pass the opening faster than the distant haze.
      set("cross", reduced ? 0 : s(0.478, 0.702), scene);
      set("drift", reduced ? 0 : s(0.612, 0.746), scene);
      set("cloud", 1 - s(0.657, 0.752), scene);
      set("city", s(0.61, 0.714), scene);
      set("near", reduced ? 0 : 1 - s(0.646, 0.795), scene);
      camera(p);
      set("cabin", 1 - (reduced ? s(0.84, 0.92) : s(0.927, 0.955)), scene);
      set("arrive", s(0.918, 0.994));
      set("heading", s(0.903, 0.976));
      const phase = p < 0.068 ? "boarding" : p >= 0.943 ? "arrival" : "flying";
      if (screen.dataset.phase !== phase) {
        screen.dataset.phase = phase;
        setPhase(phase);
      }
      screen.dispatchEvent(new CustomEvent("wsframe", { detail: p }));
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(64, Math.max(1, now - last));
      last = now;
      current += (target - current) * (reduced ? 1 : 1 - Math.pow(0.5, dt / 52));
      if (Math.abs(target - current) < 0.00014) current = target;
      draw(current);
      if (current !== target) raf = requestAnimationFrame(frame);
    };
    let drivenY: number | null = null;
    present.current = (p, scrollY) => {
      drivenY = scrollY;
      cancelAnimationFrame(raf);
      raf = 0;
      target = p;
      if (current !== p) {
        current = p;
        draw(current);
      }
    };
    const measure = () => {
      const distance = Math.max(1, rail.offsetHeight - screen.offsetHeight);
      // Motion preferences affect the camera, never which scenes are available.
      const offset = (viewport?.getBoundingClientRect().top ?? 0) - rail.getBoundingClientRect().top;
      target = Math.max(0, Math.min(1, offset / distance));
      if (current < 0) {
        current = target;
        draw(current);
      }
      if (!raf && current !== target) {
        last = performance.now() - 16;
        raf = requestAnimationFrame(frame);
      }
    };
    const onScroll = () => {
      // A scroll event from the autoplay frame is already painted. Only
      // genuine input needs the extra smoothing and layout measurement.
      if (drivenY === (viewport?.scrollTop ?? window.scrollY)) return;
      drivenY = null;
      measure();
    };
    const resize = () => {
      width = screen.clientWidth;
      height = screen.clientHeight;
      aperture = Math.min(height * 0.51, width * 0.78);
      styles.setProperty("--aperture", aperture + "px");
      camera(current);
      measure();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(rail);
    observer.observe(screen);
    const scroller = viewport ?? window;
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    resize();
    return () => {
      present.current = null;
      observer.disconnect();
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);
  return { track, stage, present, phase, reduced, systemReduced, setOptIn };
}

// One set of cut lines controls both the printed crop and its hinge position.
function stock(width: number, height: number, folds: number[], compact: boolean) {
  const panels = folds.slice(0, -1).map((start, i) => {
    const span = folds[i + 1] - start;
    return compact ? [0, start, width, span] : [start, 0, span, height];
  });
  const cut = (start: number, end: number, count: number, stub = false) => {
    const span = (end - start) / count;
    return Array.from({ length: count }, (_, i) => ({
      left: start + span * i,
      span,
      u: (start + span * (i + 0.5)) / width,
      stub,
    }));
  };
  // The vertical desktop perforation is also a strip boundary. On phones
  // the perforation runs horizontally and the curl crosses the whole width.
  const strips = compact
    ? cut(0, width, 13)
    : [...cut(0, folds[2], 13), ...cut(folds[2], width, 4, true)];
  return { width, height, panels, strips };
}
const landscape = stock(832, 330, [0, 332, 674, 832], false);
const portrait = stock(480, 510, [0, 194, 388, 510], true);
const jet =
  "M0 -3 L12 -3 L-2 -20 L3 -20 L24 -3 L33 -3 Q44 0 33 3 L24 3 L3 20 L-2 20 L12 3 L0 3 L-7 9 L-10 9 L-6 0 L-10 -9 L-7 -9Z";

function Print({ flight: f, id }: { flight: Flight; id: string }) {
  const title = f.code === "HND" ? 106 : f.code === "JTR" ? 73 : 70;
  return (
    <svg viewBox="0 0 832 330" width="100%" height="100%" aria-hidden>
      <defs>
        <PaperDie id={id} />
        <g id={id} clipPath={"url(#" + id + "edge)"} fill="#14191d">
          <rect width="832" height="330" fill="#f6f1e6" />
          <svg x="340" y="0" width="334" height="244" viewBox="0 0 334 244">
            <TicketArt code={f.code} />
          </svg>
          <rect x="674" width="159" height="331" fill="#ff5723" />
          <path
            d="M0 244h674 M176 260v52 M334 260v52 M519 260v52"
            fill="none"
            stroke="#392915"
            opacity=".29"
          />
          <TicketHeader />
          <g className="ws-type" fontWeight="bold" fontSize="14" letterSpacing="2.4">
            <text x="753" y="29" textAnchor="middle">
              SEAT
            </text>
          </g>
          <text x="31" y="143" fontSize={title} letterSpacing={-title * 0.074} fontWeight="800">
            {f.city}
          </text>
          <g fontSize="31" letterSpacing=".15" className="ws-thermal">
            <text x="38" y="199">
              LAX
            </text>
            <text x="291" y="199" textAnchor="end">
              {f.code}
            </text>
          </g>
          <g fontSize="13.5" fill="#434445" fontWeight="650">
            <text x="38" y="220">
              Los Angeles
            </text>
            <text x="291" y="220" textAnchor="end">
              {f.airport}
            </text>
          </g>
          <path d="M110 190H147 M181 190H217" stroke="#4f5150" strokeDasharray="3 3" />
          <path d={jet} transform="translate(156 190) scale(.49)" />
          <text x="752" y="78" fontSize="60" letterSpacing="-2" className="ws-thermal" textAnchor="middle">
            21A
          </text>
          {["FLIGHT", "DATE", "BOARDING", "GATE"].map((item, i) => (
            <g key={item} transform={"translate(" + [38, 202, 359, 552][i] + " 0)"}>
              <text className="ws-type" y="274" fontSize="12.5" letterSpacing="2" fill="#565755">
                {item}
              </text>
              <text y="306" fontSize="27" className="ws-thermal" letterSpacing="-.2">
                {[f.flight, f.date, f.boarding, f.gate][i]}
              </text>
            </g>
          ))}
          <StubCode flight={f} />
          <text
            className="ws-type"
            x="703"
            y="194"
            textAnchor="middle"
            transform="rotate(-90 703 194)"
            letterSpacing="1.15"
            fontWeight="bold"
            fontSize="11.5"
          >
            {f.flight} · LAX–{f.code} · 21A
          </text>
          <text
            x="753"
            y="316"
            textAnchor="middle"
            fontWeight="bold"
            letterSpacing="1.5"
            fontSize="12"
            className="ws-type"
          >
            GROUP 3
          </text>
          <PaperSurface id={id} />
        </g>
      </defs>
    </svg>
  );
}

// Each printed strip turns around its shared edge. Integrating the normals
// keeps the paper continuous through the bend in either scroll direction.
function BoardingPass({
  flight,
  reduced,
  compact,
}: {
  flight: Flight;
  reduced: boolean;
  compact: boolean;
}) {
  const id = "ticket" + useId().replace(/[^a-z0-9]/gi, "");
  const paper = useRef< HTMLDivElement>(null);
  const { width, height, panels, strips } = compact ? portrait : landscape;
  useLayoutEffect(() => {
    const el = paper.current!;
    const stage = el.closest< HTMLElement>(".ws-stage")!;
    const slices = Array.from(el.querySelectorAll< HTMLElement>(".ws-slice"));
    let paperWidth = el.clientWidth;
    const render = () => {
      const p = parseFloat(stage.style.getPropertyValue("--progress")) || 0;
      // Release the two set creases before the travelling curl takes over.
      const t = Math.min(1, Math.max(0, (p - 0.032) / 0.164));
      const curl = !reduced && t > 0 && t < 1;
      if (el.dataset.curl !== String(curl)) el.dataset.curl = String(curl);
      if (!curl) return;
      const step = (i: number) => (paperWidth * strips[i].span) / width;
      const angles = strips.map(({ u, stub }) => {
        const wave = Math.exp(-Math.pow((u - 1.14 + t * 1.52) / 0.27, 2));
        const crease = stub ? 0.84 : 0;
        return Math.sin(t * Math.PI) * (-1.12 * wave + 0.21 + crease * (1 - t));
      });
      const dx = angles.reduce((sum, a, i) => sum + Math.cos(a) * step(i), 0);
      const dz = angles.reduce((sum, a, i) => sum + Math.sin(a) * step(i), 0);
      let x = (paperWidth - dx) * 0.5;
      let z = dz * 0.5;
      slices.forEach((slice, i) => {
        const a = angles[i];
        slice.style.transform = "translate3d(" + x + "px,0," + z + "px) rotateY(" + a + "rad)";
        const shade = (b: number) => String(Math.max(0, -(a + b) * 0.132));
        slice.style.setProperty("--shade-l", shade(angles[i - 1] ?? a));
        slice.style.setProperty("--shade-r", shade(angles[i + 1] ?? a));
        x += Math.cos(a) * step(i);
        z -= Math.sin(a) * step(i);
      });
    };
    stage.addEventListener("wsframe", render);
    const resize = new ResizeObserver(([entry]) => {
      paperWidth = entry.contentRect.width;
      if (!paperWidth) return;
      // Project a small bleed past each hinge so rounding to display pixels
      // cannot open a gap between adjacent strips. Keep the ink at true scale.
      const bleed = 1.5 * width / paperWidth;
      slices.forEach((slice, i) => {
        const { left, span } = strips[i];
        slice.querySelector("svg")!.setAttribute("viewBox", [left, 0, span + bleed, height].join(" "));
      });
      render();
    });
    resize.observe(el);
    render();
    return () => {
      stage.removeEventListener("wsframe", render);
      resize.disconnect();
    };
  }, [reduced, strips, width, height]);
  const Face = compact ? CompactPrint : Print;
  return (
    <div className="ws-paper" ref={paper} aria-hidden="true" data-compact={compact}>
      <Face flight={flight} id={id} />
      <div className="ws-print">
        {panels.map(([x, y, w, h], i) => (
          <svg
            key={i}
            className="ws-panel"
            width={(w / width) * 100 + "%"}
            height={(h / height) * 100 + "%"}
            viewBox={[x, y, w, h].join(" ")}
            preserveAspectRatio="none"
            style={{ left: (x / width) * 100 + "%", top: (y / height) * 100 + "%" }}
          >
            <use href={"#" + id} />
          </svg>
        ))}
      </div>
      <div className="ws-fold">
        {strips.map(({ left, span }, i) => (
          <div className="ws-slice" key={i} style={{ width: `calc(${(span / width) * 100}% + 1.5px)` }}>
            <svg
              width="100%"
              height="100%"
              viewBox={[left, 0, span, height].join(" ")}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient
                  id={id + "shade" + i}
                  gradientUnits="userSpaceOnUse"
                  x1={left}
                  x2={left + span}
                >
                  <stop stopColor="#331201" stopOpacity="var(--shade-l, 0)" />
                  <stop offset="1" stopColor="#331201" stopOpacity="var(--shade-r, 0)" />
                </linearGradient>
              </defs>
              <use href={"#" + id + "die"} y="1.8" fill="#ae9c83" />
              <use href={"#" + id} />
              <use href={"#" + id + "die"} fill={"url(#" + id + "shade" + i + ")"} />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

function CompactPrint({ flight: f, id }: { flight: Flight; id: string }) {
  const title = f.code === "HND" ? 72 : f.code === "JTR" ? 53 : 52;
  const details = [
    ["FLIGHT", f.flight, 27],
    ["DATE", f.date, 138],
    ["BOARDING", f.boarding, 254],
    ["GATE", f.gate, 388],
  ] as const;
  return (
    <svg viewBox="0 0 480 510" width="100%" height="100%" aria-hidden>
      <defs>
        <PaperDie id={id} compact />
        <linearGradient id={id + "bleed"}>
          <stop offset=".45" stopColor="#f6f1e6" />
          <stop offset="1" stopColor="#f6f1e6" stopOpacity="0" />
        </linearGradient>
        <g id={id} clipPath={"url(#" + id + "edge)"} fill="#14191d">
          <rect width="480" height="510" fill="#f6f1e6" />
          <svg x="222" y="0" width="258" height="194" viewBox="0 0 258 194">
            <TicketArt code={f.code} />
          </svg>
          <rect x="215" width="42" height="194" fill={"url(#" + id + "bleed)"} />
          <TicketHeader compact />
          <text x="23" y="125" fontSize={title} letterSpacing={-title * 0.074} fontWeight="800">
            {f.city}
          </text>
          <text x="28" y="169" fontSize="21" fill="#434445" fontWeight="650" letterSpacing="-.4">
            {f.country}
          </text>

          <path d="M0 194H480M27 298H453" fill="none" stroke="#191d21" opacity=".38" />
          <g className="ws-thermal" fontSize="44" letterSpacing=".1">
            <text x="26" y="247">
              LAX
            </text>
            <text x="453" y="247" textAnchor="end">
              {f.code}
            </text>
          </g>
          <g fontSize="19" fill="#434445" fontWeight="650">
            <text x="28" y="274">
              Los Angeles
            </text>
            <text x="453" y="274" textAnchor="end">
              {f.airport}
            </text>
          </g>
          <path d="M137 238h69m68 0h69" stroke="#4f5150" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d={jet} transform="translate(230 238) scale(.74)" />

          {details.map(([label, value, x]) => (
            <g key={label} transform={`translate(${x} 0)`}>
              <text className="ws-type" y="330" fontSize="16" letterSpacing="1.35" fill="#4b4c4b">
                {label}
              </text>
              <text y="364" fontSize="28" className="ws-thermal" letterSpacing="-.3">
                {value}
              </text>
            </g>
          ))}

          <rect y="388" width="480" height="122" fill="#ff5723" />
          <path d="M150 388V510" stroke="#3a200f" opacity=".48" strokeDasharray="2 3" />
          <g textAnchor="middle">
            <text className="ws-type" x="76" y="427" fontSize="17" fontWeight="bold" letterSpacing="2.7">
              SEAT
            </text>
            <text x="74" y="482" fontSize="63" letterSpacing="-2" className="ws-thermal">
              21A
            </text>
            <StubCode flight={f} compact />
            <text
              className="ws-type"
              x="316"
              y="497"
              fontSize="15"
              fontWeight="bold"
              letterSpacing="1.25"
            >
              {f.flight} · LAX–{f.code} · GROUP 3
            </text>
          </g>
          <PaperSurface id={id} compact />
        </g>
      </defs>
    </svg>
  );
}

function TicketHeader({ compact = false }: { compact?: boolean }) {
  return (
    <g transform={compact ? "translate(27 18)" : "translate(37 24)"}>
      <path
        d="M0 5h34l-5 5H5zM8 13h19l-5 5H13zM16 21h9L40 5h7L24 29z"
        fill="#e34a16"
        transform="scale(.77)"
      />
      <text x="43" y="17" fontSize={compact ? 18 : 16} fontWeight="800" letterSpacing="-.75">
        Window Seat
      </text>
      {compact ? (
        <text className="ws-type" x="3" y="37" fontSize="12" fontWeight="bold" letterSpacing="1.5">
          BOARDING PASS
        </text>
      ) : (
        <g className="ws-type" fontSize="12" letterSpacing="1.4" fontWeight="bold">
          <path d="M147 0v24" stroke="#80684c" opacity=".48" />
          <text x="165" y="9">BOARDING PASS</text>
          <text x="165" y="25" fill="#655d51" fontSize="10.5" letterSpacing="2.3">
            ECONOMY
          </text>
        </g>
      )}
    </g>
  );
}

// A die-cut silhouette including each individual slot in the tear line.
// The same geometry is used to clip every layer of ink and paper.
const desktop =
  "M8 0 Q153 6 330 1 Q514 -1 662 5 C664 20 683 20 686 5 Q768 4 825 0 Q832 0 832 7 L831 318 Q831 325 825 325 Q735 330 686 330 C684 313 663 314 662 330 Q519 325 330 328 Q151 332 43 327 Q26 326 12 321 Q5 319 4 312 Q1 299 1 286 L1 181 L0 9 Q0 1 8 0Z";
const phone =
  "M9 0 Q150 4 260 1 T472 0 Q480 0 480 8 L477 375 C460 377 460 399 477 401 L480 503 Q480 510 472 510 Q245 504 43 510 Q26 509 12 504 Q5 502 4 495 Q0 480 0 467 L0 401 C17 399 17 376 0 375 Q3 190 0 8 Q0 0 9 0Z";

function slots(compact: boolean) {
  return Array.from({ length: compact ? 42 : 26 }, (_, i) => {
    const a = 21 + i * (compact ? 10.55 : 11.4);
    return compact ? "M" + a + " 386.6h6.8l-.3 2.8h-6.8Z" : "M672.55 " + a + "h2.9l-.22 7.2h-2.6Z";
  }).join("");
}
const tears = [slots(false), slots(true)];
function PaperDie({ id, compact = false }: { id: string; compact?: boolean }) {
  return (
    <>
      <path
        id={id + "die"}
        clipRule="evenodd"
        fillRule="evenodd"
        d={(compact ? phone : desktop) + tears[+compact]}
      />
      <clipPath id={id + "edge"}>
        <use href={"#" + id + "die"} />
      </clipPath>
    </>
  );
}

// A repeating cellulose tile. Fine fibres, ink pores and a directional
// tooth stop the printed areas looking like continuous backlit colours.
function fibres(seed: number, count: number) {
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = (rnd() * 112).toFixed(1),
      y = (rnd() * 112).toFixed(1);
    const len = (0.3 + rnd() ** 3 * 4.4).toFixed(1),
      slope = (rnd() * 2 - 1).toFixed(1);
    d += "M" + x + " " + y + "l" + len + " " + slope;
  }
  return d;
}
const darkFibres = fibres(42, 220),
  lightFibres = fibres(171, 310);

// Generate one small grain tile shared by the resting print and every
// curling strip. The pattern stays registered to the ink as the paper bends.
function paperGrain() {
  let seed = 2973;
  const marks = ["", ""];
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const tone = seed >>> 30;
      if (tone < 2) marks[tone] += "M" + x + " " + y + "h1v1h-1Z";
    }
  }
  return marks;
}
const [darkGrain, lightGrain] = paperGrain();

function PaperSurface({ id, compact = false }: { id: string; compact?: boolean }) {
  const w = compact ? 480 : 832,
    h = compact ? 510 : 330;
  const outline = compact ? phone : desktop;
  const slotPath = tears[+compact];
  const paint = (s: string) => "url(#" + id + s + ")";
  return (
    <>
      <defs>
        <pattern id={id + "pulp"} patternUnits="userSpaceOnUse" width="112" height="112">
          <path
            d={darkFibres}
            stroke="#3b2518"
            strokeWidth=".43"
            strokeOpacity=".39"
            strokeLinecap="round"
          />
          <path
            d={lightFibres}
            stroke="#fffcf4"
            strokeWidth=".62"
            strokeOpacity=".58"
            strokeLinecap="round"
          />
        </pattern>
        <pattern id={id + "grain"} patternUnits="userSpaceOnUse" width="48" height="48">
          <rect width="48" height="48" fill="#bcbcbc" />
          <path d={darkGrain} fill="#666" />
          <path d={lightGrain} fill="#fafafa" />
        </pattern>
        <pattern
          id={id + "dot"}
          patternUnits="userSpaceOnUse"
          width="2.05"
          height="2.05"
          patternTransform="rotate(26)"
        >
          <circle cx="1" cy="1" r=".49" fill="#341d0d" opacity=".29" />
        </pattern>
        <pattern id={id + "lines"} width="58" height="5.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-33)">
          <path d="M0 2.7Q14.5 -1.3 29 2.7T58 2.7" fill="none" stroke="#ffdfb6" strokeWidth=".95" />
        </pattern>
        <linearGradient id={id + "daylight"} x1=".09" y1="0" x2=".58" y2="1">
          <stop stopColor="#fffdf4" stopOpacity=".18" />
          <stop offset=".34" stopColor="#ffdcb1" stopOpacity="0" />
          <stop offset=".72" stopColor="#5d3c25" stopOpacity=".045" />
          <stop offset="1" stopColor="#513820" stopOpacity=".115" />
        </linearGradient>
        <linearGradient id={id + "lift"} x1="0" x2={compact ? 0 : 1} y1="0" y2={compact ? 1 : 0}>
          <stop stopColor="#483c34" stopOpacity=".23" />
          <stop offset=".038" stopColor="#654b37" stopOpacity=".08" />
          <stop offset=".14" stopColor="white" stopOpacity="0" />
          <stop offset=".28" stopColor="#5f4631" stopOpacity=".035" />
          <stop offset={compact ? 0.37 : 0.389} stopColor="#664932" stopOpacity=".16" />
          <stop offset={compact ? 0.38 : 0.399} stopColor="#4f3624" stopOpacity=".215" />
          <stop offset={compact ? 0.383 : 0.401} stopColor="#fffdeb" stopOpacity=".48" />
          <stop offset={compact ? 0.395 : 0.409} stopColor="#fffcf6" stopOpacity=".07" />
          <stop offset=".59" stopColor="#fff" stopOpacity="0" />
          <stop offset={compact ? 0.693 : 0.738} stopColor="#493326" stopOpacity=".045" />
          <stop offset={compact ? 0.743 : 0.795} stopColor="#321a0b" stopOpacity=".18" />
          <stop offset={compact ? 0.761 : 0.81} stopColor="#210e07" stopOpacity=".43" />
          <stop offset={compact ? 0.766 : 0.814} stopColor="#fff0ce" stopOpacity=".37" />
          <stop offset={compact ? 0.803 : 0.849} stopColor="#ffbd8d" stopOpacity=".09" />
          <stop offset=".931" stopColor="#3e1204" stopOpacity=".015" />
          <stop offset=".985" stopColor="#471904" stopOpacity=".13" />
          <stop offset="1" stopColor="#fff5cc" stopOpacity=".21" />
        </linearGradient>
        <linearGradient id={id + "crease"} x1="0" y1="1" x2=".55" y2=".45">
          <stop stopColor="#482215" stopOpacity=".5" />
          <stop offset=".24" stopColor="#492910" stopOpacity=".29" />
          <stop offset=".48" stopColor="#fff8e2" stopOpacity=".46" />
          <stop offset=".65" stopColor="#fffef6" stopOpacity=".67" />
          <stop offset=".7" stopColor="#5b361e" stopOpacity=".38" />
          <stop offset=".84" stopColor="#663b19" stopOpacity=".12" />
          <stop offset="1" stopColor="#63330f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g pointerEvents="none">
        <rect
          x={compact ? 0 : 674}
          y={compact ? 388 : 0}
          width={compact ? w : 158}
          height={compact ? 122 : h}
          fill={paint("lines")}
          opacity=".16"
        />
        <rect width={w} height={h} fill={paint("dot")} opacity=".31" />
        <rect width={w} height={h} fill={paint("daylight")} />
        <rect width={w} height={h} fill={paint("lift")} />
        <rect width={w} height={h} fill={paint("pulp")} opacity=".51" />
        <rect
          width={w}
          height={h}
          fill={paint("grain")}
          style={{ mixBlendMode: "soft-light" }}
          opacity=".245"
        />
        <rect
          width={w}
          height={h}
          fill={paint("grain")}
          style={{ mixBlendMode: "multiply" }}
          opacity=".05"
        />
        <path
          d={slotPath}
          transform={compact ? "translate(0 -.9)" : "translate(-1 0)"}
          fill="#613407"
          opacity=".34"
        />
        <path
          d={slotPath}
          transform={compact ? "translate(0 1.1)" : "translate(1.1 0)"}
          fill="#fffce5"
          opacity=".7"
        />
        <path d={outline} fill="none" stroke="#583e24" strokeOpacity=".29" strokeWidth="2.3" />
        <path
          d={outline}
          fill="none"
          stroke="#fff8de"
          strokeWidth="1.6"
          transform="translate(0 .88)"
          opacity=".95"
        />
        <rect y={h - 58} width="58" height="58" fill={paint("crease")} />
      </g>
    </>
  );
}

// A decorative stacked airline-style barcode. Encodes no travel credentials.
function stackedInk(key: string) {
  let seed = [...key].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 17);
  const pick = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 24;
  let d = "";
  for (let row = 0; row < 14; row++) {
    const y = row * 4.2;
    d += "M0 " + y + "h6v4.3H0ZM8 " + y + "h2v4.3H8Z";
    let x = 12;
    while (x < 168) {
      const w = Math.min(168 - x, 1 + (pick() % 5));
      d += "M" + x + " " + y + "h" + w + "v4.3h-" + w + "Z";
      x += w + 1 + (pick() % 4);
    }
    d += "M170 " + y + "h3v4.3h-3ZM175 " + y + "h6v4.3h-6ZM183 " + y + "h2v4.3h-2Z";
  }
  return d;
}
function StubCode({ flight, compact = false }: { flight: Flight; compact?: boolean }) {
  return (
    <g
      transform={
        compact
          ? "translate(172 405) scale(1.46 1.06)"
          : "translate(797 102) rotate(90) scale(.994 1.22)"
      }
    >
      <rect width="201" height="75" x="-8" y="-8" rx=".9" fill="#fffaf0" />
      <path d={stackedInk(flight.flight + flight.code)} fill="#1b1918" />
    </g>
  );
}

const paper = "#f6f1e6";
const sun = "#ff5527";
const ink = "#102f47";
const blue = "#1d5272";
const sea = "#2c8596";
const mist = "#91bdb8";

function Fuji() {
  return (
    <>
      <circle cx="147" cy="93" r="61" fill={sun} />
      <path fill={paper} d="M22 61h76l45 2H23zm0 7h99l-15 3H22zm120 19 76-3v4z" />
      <path
        fill={mist}
        d="M240 49q8-3 18-3c6-10 18-6 24-12q11-10 38-7v11l-27 1 14 2-39 2 11 2zm17 5 63-5v5zm-83 50 107-16q11-8 39-11v31zM1 117l26-6q7-8 22-9l14-5 38-2-27 4 44 1-42 4h17z"
      />
      <path
        fill={mist}
        d="M165 102l24-29 15-2q16-10 25-8l17-3 55 2-37 4 20 1-27 4 14 1-21 5 36 10-34 9z"
      />
      <path fill={blue} d="M0 194Q122 160 208 70l6 1 6-2 6 1 6-1 6 2q33 46 92 73v69H0z" />
      <path fill={sea} d="M9 192q113-32 199-122l8 2-56 63 30-25-24 33 28-21-14 20-41 32z" />
      <path
        fill={ink}
        d="m228 71 10 1 17 24 50 38-38-22 53 30v42l-49-33-25-30 10 25-23-30-9-37-8 34-16 18 13-33z"
      />
      <path
        fill={paper}
        d="m148 121 31-25 29-26 5 1 7-2 6 1 6-1 6 2 18 23 22 20-20-12-15-13 10 16-15-14 5 11-9-9-5-14 3 16-6-5-4 12-2-19-6 16-1-7-11 20 8-26-13 15 4-9-24 22 7-12-31 23 24-23z"
      />
      <path
        fill={mist}
        d="m97 156 54-30-16 7 38-24-37 28 13-6zm71-13 31-34-15 20 6-3zm59-70 6-2 7 6-8-3-4 6zm-41 19 19-18 9-1-10 5-7 9 2-6z"
      />
      <path
        fill={sea}
        d="M0 167q21-9 39-10l44-13 25 9 29-5 34 8 29-6 20 1 16-4 15-1 24-11 45-10v96H0z"
      />
      <path
        fill={mist}
        d="M0 153h182l-35 4h68l-73 5H0zm172 20 43-4-15-2 120-7v11l-47-1-16 2zm73-47 31-4-11-2 55-3v6z"
      />
      <path fill={paper} d="M0 160h135l-22 4 75 1-90 6H0zm213 15 107-4v4zm71-43 36-6v4z" />
      <path
        fill={blue}
        d="M0 169q20 2 29 11l20-1 24 8q40 5 62-4l31-6 22 2q22 10 43 7l42-11 47-15v80H0z"
      />
      <path fill={sea} d="M84 198h236v42H84z" />
      <path fill={mist} d="m137 200 149 1-49 3h-76zm58 10 40-2 20 2zm-9 11 68-3-22 4z" />
      <path fill={paper} d="m119 203 62 1 24 2h-60zm64 9h44l-56 3zm10 13 31-1-6 2z" />
      <g fill={ink}>
        {/* The eaves overlap the tier below. The upward tips stay visible at ticket size. */}
        <path d="M81 205h34l-4-75H85zm16-75 1-57 1 57zM96 110l2-10 2 10zm-2-14h8l-4 4zm0-5h8l-4 4zm1-5h6l-3 3z" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(98 ${108 + 18 * i}) scale(${0.76 + i * 0.09} 1)`}>
            <path d="M-38 10q9 5 36-10h4q27 15 36 10l-6 7-8 1-2 3H-22l-2-3-8-1z" />
            <path d="M-23 25h46v2h-46zM-20 19h2v8h-2zm38 0h2v8h-2z" />
          </g>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            fill="#efa967"
            transform={`translate(${86 - i} ${123 + 18 * i})`}
            d="M0 0h2.5v4H0zm6 0h2.5v4H6zm6 0h2.5v4H12zm6 0h2.5v4H18z"
          />
        ))}
        <path d="M0 182q16-10 36 3 7-5 13-3 1 7 17 9l9 10q11 5 33 4l17 2q11-9 22 6 15-2 19 8l11 3q16-1 32 16H0zm320-2-11 1-7 5q-12-2-17 6l-19 3-13 8h67z" />
        <path d="M276 71q7-3 11 1 3-6 12-6-8 2-11 9zm-17-6q4-2 8 0 3-5 9-5-6 2-8 8z" />
      </g>
    </>
  );
}

function Oia() {
  return (
    <>
      <circle cx="115" cy="91" r="52" fill={sun} />
      <path fill={paper} d="M0 61h102L77 64H0zm0 5h80l-26 2H0zm138 18 117-6 27 6z" />
      <path fill={mist} d="M0 121q25-10 67-6l32-11 9 1 28-6 30 6 21-11 36-4 40 29v10H0z" />
      <path fill={sea} d="M0 123h320v117H0z" />
      <path fill={blue} d="M0 170q59-4 122-2l-54 5h63l-48 8 91-4v63H0z" />
      <path
        fill={mist}
        d="m21 133 118-7-24 6zm61 7 82-2-52 5zm-49 10 79-3-15 4zm60 10 54-5-17 5zM7 193l80-8-17 6z"
      />
      <path
        fill={paper}
        d="M74 126h84l-32 3zm24 10 35-2-8 3zm-3 7 24-1-8 2zm-16 18v-23l-11 23zm3-17v17h7zm-17 19h26l-5 4H69z"
      />
      <path fill={ink} d="M276 102q-52-4-87 20l-12 1-20 14-11 9q-32 19-46 18l-16 5 50 1 19-7 83 6z" />
      <path fill={mist} d="M320 75q-11-20-28-1l-9 29h-28v93l65-28z" />
      <path fill={paper} d="M320 70h-35v78h35zm-105 43h75v85h-97v-39h22z" />
      <path fill={mist} d="M314 70h6v68h-6zM136 119h23v59h-23z" />
      <path fill={blue} d="M274 70q1-25 26-27 24 0 24 27z" />
      <path fill={blue} d="M295 77h9v20h-9zm15 0h6v20h-6z" />
      <path fill={paper} d="M181 121q43-26 94 0v80h-94z" />
      <path fill={mist} d="M230 114q26-5 45 7v79h-43z" />
      <path fill={blue} d="M176 118q2-51 51-53 47 2 52 53z" />
      <path fill={sea} d="M176 118q2-51 51-53-29 7-33 53z" />
      <path fill={ink} d="M227 65q47 2 52 53h-26q0-42-26-53zM226 67V50h3v17zm-4-12h11v3h-11z" />
      <path
        fill={blue}
        d="M193 153v-17a5 6 0 0 1 10 0v17zm22 0v-17a5 6 0 0 1 10 0v17zm27 0v-17a5 6 0 0 1 10 0v17z"
      />
      <path
        fill={paper}
        fillRule="evenodd"
        d="M119 193v-76a17 17 0 0 1 34 0v76zm8-52h17v-23a8.5 9 0 0 0-17 0zm0 38h17v-22a8.5 9 0 0 0-17 0z"
      />
      <path
        fill={blue}
        d="M117 116q2-17 19-18 17 1 19 18h-5q-15-22-27 0zm1 27h36v3h-36zm17-43V87h2v13zm-4-9h10v2h-10z"
      />
      <path
        fill={ink}
        d="M135 109h2v12q4 0 4 9l2 4h-15l2-4q0-9 5-9zm0 40h2v12q4 0 4 9l2 4h-15l2-4q0-9 5-9z"
      />
      <path fill={paper} d="M0 214q26-11 60-8 22-24 42-9l12-16h45q31-36 61-6l28 1 30-19 42-8v91H0z" />
      <path fill={mist} d="M48 240q40-44 80-29l24-2q17-29 50-25l12 14q26-8 54-25l52-6v73z" />
      <path fill={blue} d="M170 240v-21a11 12 0 0 1 22 0v21zm-86 0v-15h25v15z" />
      <path fill={paper} d="M202 240q10-37 48-35 16-24 70-23v58z" />
    </>
  );
}

function Manhattan() {
  return (
    <>
      <circle cx="148" cy="98" r="66" fill={sun} />
      <path fill={paper} d="M0 76h113l-19 3H0zm0 6h126l-27 3H0zm153-14 104-4 38 4zm30 4h130l-25 2z" />
      <path
        fill={mist}
        d="M0 171v-50h40v-12h9v-7h6v5h5v13h16V99h4v-4h7v4h4v39h8v-30h15V97h13v20h5v-11h7v17h11V87h10v32h6v-14h17v27h30v-18h8v-11h16v-6h9v26h28V88h8v-9h12v46h26v46z"
      />
      <path
        fill={sea}
        d="M0 172v-29h52v-34l13-9v32h7v-13h15v19h18V97l6-8 5 6v13h6v24h7v-12h15v12h11v-27h16v28h37v-13h32V84h10v54h9v-26h21v21h40v41z"
      />
      <path
        fill={blue}
        d="M40 180v-41h14v-12h17v29h20v-39h6V99l3-2 4-20 4 20 3 2v18h6v37h29v-14h16v23h83v-33h20v-26h9V94h20v33h26v53z"
      />
      {/* Empire State Building */}
      <path fill={ink} d="M167 172v-42h5V95h5V75h5V64h4V51h4l1-27 2 27h3v13h4v11h5v20h5v35h5v42z" />
      <path fill={blue} d="M168 163v-33h5V96h5V75h5V64h8v99z" />
      <path fill={mist} d="M181 153V76h2v77zm5 0V71h2v82zm-11 0V98h2v55zm15-89V52h2v12z" />
      <path fill={paper} d="M178 76h8v2h-8zm5-11h5v2h-5zm-10 31h8v2h-8z" />
      <path
        fill={ink}
        d="M0 187v-24h34v-13h24v13h11v-15h9v-12h11v17h11v-7h18v15h10v-30h17v23h9v-8h12v17h41v-50h14v31h8v-15h11v23h19v-30h4v-7h11v7h4v35h10v-52h4V95h18v47h10v45z"
      />
      <g fill={paper} opacity=".78">
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            transform={`translate(0 ${5 * i})`}
            d="M131 134h2v2h-2zm5 0h2v2h-2zm5 0h2v2h-2zm71-17h6v1h-6zm53 8h3v2h-3zm6 0h2v2h-2zm25-22h1v3h-1zm5 0h1v3h-1zm-198 5h2v2h-2z"
          />
        ))}
      </g>
      <path fill={sea} d="M0 184h320v56H0z" />
      <path
        fill={blue}
        d="M0 186h320v5l-97-2 48 4-38 4-35-4-95 1 25-5-128 6zm0 54v-20l36-3 88 5-48 6 63 4h57l-35-7 159-11v26z"
      />
      <path
        fill={sun}
        d="M97 186h104l-35 4h-48zm30 10 67-2-18 5zm-20 7 56-2-17 5zm32 10 31-4 12 4zm-17 6 37-2-5 3z"
      />
      <path fill={paper} d="M58 198h95l-25 2zm85 7h96l-63 2zm-68 11h69l-17 2zm50 12h56l-37 2z" />
      <path fill={ink} d="M208 211h109l-7 9h-86zm28 0v-6h57l6 6zm15-7v-4h22l5 4zm7-5v-3h9v3z" />
      <path
        fill={paper}
        d="M241 207h6v2h-6zm9 0h6v2h-6zm9 0h6v2h-6zm9 0h6v2h-6zm9 0h6v2h-6zm9 0h6v2h-6z"
      />
    </>
  );
}

function TicketArt({ code }: { code: "HND" | "JTR" | "JFK" }) {
  const edge = useId();
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      viewBox="0 0 320 240"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={edge}>
          <stop stopColor={paper} />
          <stop offset=".45" stopColor={paper} stopOpacity=".82" />
          <stop offset="1" stopColor={paper} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill={paper} d="M0 0h320v240H0z" />
      {code === "HND" ? <Fuji /> : code === "JTR" ? <Oia /> : <Manhattan />}
      <path fill={`url(#${edge})`} d="M0 0h62v240H0z" />
    </svg>
  );
}

type Point = [number, number];
type Vec = [number, number, number];
type FlightGlobeProps = { code: "HND" | "JTR" | "JFK"; reduced: boolean; light: boolean };
const ports: Record< FlightGlobeProps["code"] | "LAX", Point> = {
  LAX: [-118.408, 33.942],
  HND: [139.78, 35.55],
  JTR: [25.48, 36.4],
  JFK: [-73.778, 40.641],
};
const rad = Math.PI / 180;
const tau = 2 * Math.PI;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function range(a: number, b: number, n: number) {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
}

// Sample the Atlas land mask once. Camera movement reprojects the same lights.
type Shapes = Extract< Parameters< typeof mesh>[1], { type: "GeometryCollection" }>;
const atlas = rawAtlas as unknown as Parameters< typeof mesh>[0] & {
  objects: { land: Shapes; countries: Shapes };
};
const land = feature(atlas, atlas.objects.land);
const grid = geoGraticule10();
const borders = mesh(atlas, atlas.objects.countries, (a, b) => a !== b);

function sphere([lon, lat]: Point): Vec {
  const k = Math.cos(lat * rad);
  return [k * Math.sin(lon * rad), Math.sin(lat * rad), k * Math.cos(lon * rad)];
}
function randomSequence() {
  let seed = 1745;
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const cityCenters: Point[] = [
  ports.LAX,
  ports.JFK,
  ports.HND,
  ports.JTR,
  [-121.9, 37.5],
  [-123, 45.5],
  [-122.3, 47.6],
  [-123, 49.3],
  [-112, 33.4],
  [-116, 32],
  [-104.9, 39.7],
  [-96.8, 32.9],
  [-80.2, 25.8],
  [-84.4, 33.8],
  [-87.6, 41.9],
  [-95.4, 29.7],
  [-79.3, 43.6],
  [-71, 42.3],
  [-75.1, 40],
  [-77, 38.9],
  [-99, 19.4],
  [-157.9, 21.3],
  [-149.9, 61.2],
  [-114.1, 51],
  [-90, 38.6],
  [-83, 42.3],
  [-73.6, 45.5],
  [-0.1, 51.5],
  [2.35, 48.9],
  [5, 52.3],
  [7, 51.1],
  [13.4, 52.5],
  [9, 45.5],
  [12.5, 41.9],
  [23.7, 38],
  [28.9, 41],
  [30, 31],
  [37.6, 55.8],
  [18, 59.3],
  [-3.7, 40.5],
  [2.2, 41.4],
  [135.5, 34.7],
  [136.9, 35.1],
  [130.4, 33.6],
  [141.4, 43],
  [127, 37.6],
  [121.4, 31.2],
  [116.4, 39.9],
  [114, 22.5],
  [121.5, 25.1],
  [121, 14.5],
  [100.5, 13.7],
  [103.8, 1.3],
  [77, 28.5],
  [72.8, 19.1],
  [55.3, 25.2],
  [151.2, -33.9],
  [145, -37.8],
  [-46.6, -23.6],
];
function sampleLights() {
  const mask = document.createElement("canvas");
  mask.width = 1440;
  mask.height = 720;
  // This canvas is read back once and never shown. Keep it on the CPU so
  // preparing the land mask can't stall the compositor painting the ticket.
  const ctx = mask.getContext("2d", { willReadFrequently: true })!;
  geoPath(
    geoEquirectangular()
      .translate([720, 360])
      .scale(1440 / tau),
    ctx,
  )(land);
  ctx.fill();
  const pixels = ctx.getImageData(0, 0, 1440, 720).data;
  const random = randomSequence();
  const sets: Vec[][] = [[], [], [], []];
  function onLand(lon: number, lat: number) {
    const index = Math.floor((90 - lat) * 4) * 1440 + Math.floor((180 + lon) * 4);
    return pixels[index * 4 + 3] > 110;
  }
  for (let row = 0; row < 192; row++) {
    const lat = 90 - ((row + 0.5) * 180) / 192;
    const n = Math.round(384 * Math.cos(lat * rad));
    for (let col = 0; col < n; col++) {
      const lon = ((col + (row % 2) * 0.5) * 360) / n - 180;
      if (onLand(lon, lat)) sets[Number(random() > 0.74)].push(sphere([lon, lat]));
    }
  }
  for (const [x, y] of cityCenters) {
    for (let j = 0; j < 100; j++) {
      const angle = random() * tau;
      const distance = random() ** 2.1 * 4;
      const lon = x + (distance * Math.sin(angle)) / Math.cos(y * rad);
      const lat = y + distance * Math.cos(angle);
      if (onLand(lon, lat)) sets[j % 5 ? 2 : 3].push(sphere([lon, lat]));
    }
  }
  return sets;
}
let lights: Vec[][] | undefined;

function renderer(ctx: CanvasRenderingContext2D, code: FlightGlobeProps["code"], reduced: boolean, light: boolean) {
  const flight = geoInterpolate(ports.LAX, ports[code]);
  const height = Math.min(0.18, geoDistance(ports.LAX, ports[code]) * 0.13);
  const samples = Array.from({ length: 121 }, (_, i) => flight(i / 120));
  const plane = new Path2D(
    "M18 0Q17 -2.3 11 -2.4L5 -2.5 -3 -15 -6 -15 -2.5 -2.2 -11 -1.7 -15 -6 -17 -6 -15.5 0 -17 6 -15 6 -11 1.7 -2.5 2.2 -6 15 -3 15 5 2.5 11 2.4Q17 2.3 18 0Z",
  );
  const random = randomSequence();
  const stars = Array.from({ length: light ? 0 : 480 }, () => [random(), random(), random()]);
  const dots = light
    ? ["#2273997a", "#075786b8", "#1675ad9e", "#004974e8"]
    : ["#9bdbff60", "#adf1ff98", "#ffb65799", "#ffe3a5ed"];
  const centers = cityCenters.map(point => ({ point, location: sphere(point) }));
  const project = geoOrthographic().clipAngle(90).precision(0.4);
  const path = geoPath(project, ctx);
  return (progress: number, w: number, h: number, ratio: number) => {
    if (progress <= 0.088 || progress >= 0.547 || w < 1 || h < 1) return;
    const approach = range(0.414, 0.555, progress);
    const t = range(0.23, 0.596, progress);
    const framing = range(0.115, 0.235, progress);
    const size = Math.min(w, h);
    const phone = w < h;
    const r =
      size *
      (reduced
        ? 0.39
        : 0.325 + 0.065 * framing + (phone ? 0.09 : 0.037) * t + 0.85 * approach * approach);
    const cx = w / 2,
      cy = h / 2;
    const [lon, lat] = flight(reduced ? 0.5 : 0.28 + 0.44 * t + 0.28 * range(0.43, 0.596, progress));
    const pitch =
      lat - (reduced ? 10 : (10 + 6 * Math.sin(Math.PI * t)) * (1 - range(0.43, 0.56, progress)));
    project.translate([cx, cy]).scale(r).rotate([-lon, -pitch]);
    const unit = Math.max(0.76, Math.min(1.34, size / 800));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // Only the paper trail is visible at first. Skip the world projection
    // until the globe starts to fade in, in either scroll direction.
    if (progress <= 0.127) {
      drawPaper();
      return;
    }
    lights ??= sampleLights();
    ctx.save();
    ctx.fillStyle = "#dcefff";
    for (const [u, v, s] of stars) {
      const x = w * u,
        y = h * v;
      if ((cx - x) ** 2 + (cy - y) ** 2 < r * r) continue;
      ctx.globalAlpha = 0.1 + 0.65 * s ** 3;
      ctx.fillRect(x, y, 0.45 + s, 0.45 + s);
    }
    ctx.globalAlpha = 1;
    function glow(x: number, y: number, extent: number, stops: [number, string][]) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, extent);
      for (const [offset, color] of stops) g.addColorStop(offset, color);
      return g;
    }
    function disc(x: number, y: number, radius: number, color: string | CanvasGradient) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (light) {
      // A cool, soft shadow beneath the sunlit globe gives the pale rim
      // separation from the daylight background during the camera push.
      disc(
        cx,
        cy + r * 0.115,
        r * 1.32,
        glow(cx, cy + r * 0.115, r * 1.32, [
          [0.62, "#184e7c50"],
          [0.74, "#24679738"],
          [0.86, "#3a7ca715"],
          [1, "#4889b500"],
        ]),
      );
    }
    disc(
      cx,
      cy,
      r * 1.41,
      glow(cx, cy, r * 1.41, light ? [
        [0.7, "#ffffffbf"],
        [0.718, "#d2fcff75"],
        [0.766, "#8ccdea30"],
        [1, "#9cd8f000"],
      ] : [
        [0.7, "#85daffcc"],
        [0.715, "#3aabff70"],
        [0.75, "#2179ff32"],
        [0.84, "#0054da10"],
        [1, "#05205500"],
      ]),
    );
    disc(
      cx,
      cy,
      r,
      glow(cx - r * 0.32, cy - r * 0.64, r * 1.7, light ? [
        [0, "#f1ffff"],
        [0.31, "#c0f1f5"],
        [0.6, "#8dd4e5"],
        [0.82, "#65b2d2"],
        [1, "#3479a7"],
      ] : [
        [0, "#174f7e"],
        [0.36, "#0c2d51"],
        [0.65, "#061935"],
        [1, "#020b1d"],
      ]),
    );
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    path(grid);
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = light ? "#23699458" : "#7cc0f144";
    ctx.stroke();
    ctx.beginPath();
    path(land);
    ctx.fillStyle = glow(cx - r * 0.32, cy - r * 0.64, r * 1.7, light ? [
      [0, "#fffefa"],
      [0.41, "#fff9e9"],
      [0.7, "#e6efeb"],
      [1, "#a0c2d2"],
    ] : [
      [0, "#417fa0"],
      [0.45, "#245779"],
      [0.86, "#123154"],
      [1, "#092541"],
    ]);
    ctx.fill();
    ctx.lineWidth = 0.95;
    ctx.strokeStyle = light ? "#1a719fee" : "#8cd6f8b5";
    ctx.stroke();
    ctx.beginPath();
    path(borders);
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = light ? "#306f9699" : "#6bbff366";
    ctx.stroke();
    const sl = Math.sin(lon * rad),
      cl = Math.cos(lon * rad);
    const sp = Math.sin(pitch * rad),
      cp = Math.cos(pitch * rad);
    const cropped = r > Math.min(cx, cy);
    lights.forEach((points, index) => {
      ctx.fillStyle = dots[index];
      const dot = Math.max(0.85, Math.min(2.8, r * 0.004)) * [1, 1, 0.82, 1.25][index] * (light ? 1.18 : 1);
      for (const [a, b, c] of points) {
        const d = a * sl + c * cl;
        const z = d * cp + b * sp;
        if (z < 0.055) continue;
        const s = dot * (0.5 + z * 0.5);
        const x = cx + r * (a * cl - c * sl) - s / 2;
        const y = cy - r * (b * cp - d * sp) - s / 2;
        if (cropped && (x + s <= 0 || x >= w || y + s <= 0 || y >= h)) continue;
        ctx.fillRect(x, y, s, s);
      }
    });
    for (const { point, location: [a, b, c] } of centers) {
      if ((a * sl + c * cl) * cp + b * sp <= 0) continue;
      const [x, y] = project(point)!;
      const m = Math.min(27, r * 0.063);
      if (x + m <= 0 || x - m >= w || y + m <= 0 || y - m >= h) continue;
      disc(
        x,
        y,
        m,
        glow(x, y, m, light ? [
          [0, "#005581a8"],
          [0.38, "#008bc830"],
          [1, "#108ccd00"],
        ] : [
          [0, "#ffe79988"],
          [0.4, "#ff9d3628"],
          [1, "#f7832400"],
        ]),
      );
    }
    disc(
      cx,
      cy,
      r,
      glow(cx, cy, r, light ? [
        [0.57, "#13568900"],
        [0.88, "#12649a1c"],
        [0.971, "#0a518547"],
        [0.994, "#aef4fbb4"],
        [1, "#ffffffef"],
      ] : [
        [0, "#009eff00"],
        [0.78, "#006fff0b"],
        [0.95, "#148cff38"],
        [0.989, "#5bd5ff88"],
        [1, "#bdedffef"],
      ]),
    );
    disc(
      cx,
      cy,
      r,
      glow(cx - r * 0.23, cy - r * 0.95, r * 0.69, light ? [
        [0, "#ffffffbb"],
        [0.28, "#ffffff38"],
        [1, "#d3f5ff00"],
      ] : [
        [0, "#fffdeb60"],
        [0.25, "#dcefff1a"],
        [1, "#88baff00"],
      ]),
    );
    ctx.restore();
    ctx.strokeStyle = light ? "#5892b48c" : "#d2f8ffb8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, tau);
    ctx.stroke();

    // Both the outline and marker share the raised great-circle backbone.
    function raised(point: Point, u: number): Point {
      const [x, y] = project(point)!;
      const lift = Math.sin(Math.PI * u);
      return [x + (x - cx) * height * lift, y + (y - cy) * height * lift - r * 0.086 * lift];
    }
    const tip = raised(flight(t), t);
    function arc(start: number, end: number) {
      const line = new Path2D();
      line.moveTo(...raised(flight(start), start));
      for (let i = Math.floor(start * 120) + 1; i < end * 120; i++)
        line.lineTo(...raised(samples[i], i / 120));
      line.lineTo(...raised(flight(end), end));
      return line;
    }
    ctx.globalAlpha = range(0.165, 0.222, progress) * (1 - range(0.55, 0.615, progress));
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // On the longest approach LAX moves beyond the western limb.
    const [a, b, c] = sphere(ports.LAX);
    const originDepth = (a * sl + c * cl) * cp + b * sp;
    const firstVisible =
      originDepth >= 0
        ? 0
        : samples.findIndex((point) => geoDistance([lon, pitch], point) <= Math.PI / 2) / 120;
    const line = arc(Math.min(t, Math.max(0, firstVisible)), t);
    const planned = arc(t, 1);
    ctx.strokeStyle = light ? "#fffbf3bc" : "#ffb75c45";
    ctx.lineWidth = (light ? 3.5 : 2) * unit;
    ctx.stroke(planned);
    ctx.setLineDash([3 * unit, 5 * unit]);
    ctx.strokeStyle = light ? "#ad3a10" : "#ffd296";
    ctx.lineWidth = (light ? 2 : 1.6) * unit;
    ctx.stroke(planned);
    ctx.setLineDash([]);
    ctx.lineWidth = (light ? 5 : 3.25) * unit;
    ctx.strokeStyle = light ? "#fffdf5" : "#ff982f";
    ctx.shadowColor = light ? "#83371477" : "#ff8900";
    ctx.shadowBlur = (light ? 5 : 11) * ratio;
    ctx.stroke(line);
    ctx.strokeStyle = light ? "#d74709" : "#ffdf97";
    ctx.lineWidth = (light ? 2.8 : 1.6) * unit;
    ctx.stroke(line);
    ctx.shadowBlur = 0;
    const destination = project(ports[code])!;
    const origin = project(ports.LAX)!;
    function pin([x, y]: Point, label: string, reverse: boolean) {
      const center = Math.min(w - 32, Math.max(32, x));
      const labelY = Math.min(h - 26, Math.max(26, y + 37 * unit));
      disc(
        x,
        y,
        22 * unit,
        glow(x, y, 22 * unit, light ? [
          [0, "#ee5d169e"],
          [1, "#ee5d1600"],
        ] : [
          [0, "#ffa634e6"],
          [1, "#ff932900"],
        ]),
      );
      disc(x, y, 6.8 * unit, light ? "#b63e12" : "#ffab44");
      disc(x, y, 5 * unit, light ? "#fffdf4" : "#15233c");
      disc(x, y, 3 * unit, light ? "#d74709" : "#fff7d3");
      const labelWidth = 54 * unit;
      ctx.beginPath();
      ctx.roundRect(center - labelWidth / 2, labelY - 13 * unit, labelWidth, 26 * unit, 5 * unit);
      ctx.fillStyle = light ? "#fffef9f7" : "#041421e8";
      ctx.fill();
      ctx.strokeStyle = light
        ? (reverse ? "#b63e12ad" : "#1353769e")
        : (reverse ? "#ffbd657f" : "#97cef358");
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold " + Math.max(12, 14 * unit) + "px ui-monospace, monospace";
      ctx.fillStyle = light
        ? (reverse ? "#96300c" : "#103e60")
        : (reverse ? "#ffd197" : "#f2f9ff");
      ctx.fillText(label, center, labelY + 1);
    }
    if (originDepth > 0.02) pin(origin, "LAX", false);
    pin(destination, code, true);
    const head = Math.min(1, t + 0.002);
    const tail = Math.max(0, t - 0.002);
    const [x1, y1] = raised(flight(head), head);
    const [x0, y0] = raised(flight(tail), tail);
    ctx.translate(...tip);
    ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
    ctx.scale(unit, unit);
    const wake = ctx.createLinearGradient(-58, 0, -10, 0);
    wake.addColorStop(0, light ? "#ffffff00" : "#fff4cc00");
    wake.addColorStop(1, light ? "#fffffffa" : "#fff1baee");
    ctx.fillStyle = wake;
    ctx.fillRect(-58, -4, 50, 1.5);
    ctx.fillRect(-58, 2.5, 50, 1.5);
    ctx.shadowColor = light ? "#622608a8" : "#061021";
    ctx.shadowBlur = 5 * ratio;
    ctx.lineWidth = light ? 3.5 : 2;
    ctx.strokeStyle = light ? "#fffef5" : "#492d18";
    ctx.stroke(plane);
    ctx.shadowBlur = 0;
    ctx.fillStyle = light ? "#bf3b08" : "#fffbee";
    ctx.fill(plane);
    ctx.restore();

    // Roll the luminous edge of the sheet onto the very same great circle
    // used by the aircraft. Keep both ends registered while the camera moves.
    if (progress < 0.258) drawPaper();
    function drawPaper() {
      ctx.save();
      if (progress > 0.127 && progress < 0.219) {
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = "rgba(255,255,255," + range(0.127, 0.219, progress) + ")";
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "source-over";
      }
      const unfold = reduced ? 1 : range(0.144, 0.225, progress);
      const visible = range(0.096, 0.15, progress) * (1 - range(0.213, 0.258, progress));
      const width = Math.min(w * 0.84, h * 1.11, 1030);
      const paperLine = new Path2D();
      const direction = code === "HND" ? -1 : 1;
      const spread = 0.1 + 0.9 * range(0.085, 0.16, progress);
      samples.forEach((point, i) => {
        const u = i / 120;
        const [px, py] = raised(point, u);
        const dx = width * (u - 0.5) * direction * spread;
        const x = (cx + dx) * (1 - unfold) + px * unfold;
        const y =
          (cy -
            h * 0.045 * (1 - spread) -
            dx * 0.048 * (1 - spread) -
            Math.sin(Math.PI * u) * h * 0.04 * spread) *
            (1 - unfold) +
          py * unfold;
        if (i === 0) paperLine.moveTo(x, y);
        else paperLine.lineTo(x, y);
      });
      ctx.globalAlpha = visible;
      ctx.lineCap = "round";
      ctx.strokeStyle = light ? "#ce4511" : "#ff8819";
      ctx.shadowColor = light ? "#cc4c187a" : "#ff7c1f";
      ctx.shadowBlur = ratio * 22;
      ctx.lineWidth = 5 * unit;
      ctx.stroke(paperLine);
      ctx.strokeStyle = "#fff6cd";
      ctx.shadowBlur = ratio * 10;
      ctx.lineWidth = 2 * unit;
      ctx.stroke(paperLine);
      ctx.restore();
    }
  };
}

function FlightGlobe({ code, reduced, light }: FlightGlobeProps) {
  const canvas = useRef< HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const stage = el.closest< HTMLElement>(".ws-stage");
    const ctx = el.getContext("2d");
    if (!ctx || !stage) return;
    const draw = renderer(ctx, code, reduced, light);
    // Sample the land mask during the ticket hold, ahead of the first
    // visible globe frame. A direct seek still initializes it synchronously.
    const idle = !lights && typeof window.requestIdleCallback === "function"
      ? window.requestIdleCallback(() => { lights ??= sampleLights(); }, { timeout: 1200 })
      : undefined;
    let p = parseFloat(stage.style.getPropertyValue("--progress")) || 0;
    let w = 0,
      h = 0,
      ratio = 1;
    function resize() {
      w = el.clientWidth;
      h = el.clientHeight;
      // Bound the cost of compositing the glow layers on large HiDPI screens.
      ratio = Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(2_400_000 / Math.max(1, w * h)));
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      draw(p, w, h, ratio);
    }
    function update(event: Event) {
      const next = (event as CustomEvent< number>).detail;
      if (p === next) return;
      p = next;
      draw(p, w, h, ratio);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    stage.addEventListener("wsframe", update);
    resize();
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      observer.disconnect();
      stage.removeEventListener("wsframe", update);
    };
  }, [code, reduced, light]);
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    />
  );
}

/** The scenery is a sibling behind the aperture, so the cabin can zoom independently. */
function Cabin() {
  return (
    <div className="ws-cabin" aria-hidden="true">
      <div className="ws-cabin-frame">
        <div className="ws-cabin-lip" />
        <div className="ws-cabin-recess" />
        <div className="ws-cabin-seal" />
        <div className="ws-cabin-shade" />
      </div>
    </div>
  );
}

// One wing cutout keeps the same seat and viewing angle on every flight.
const wingSource = "https://cdn.21st.dev/assets/mirror/e0/e0c902cdb51a8ab4b66deabfc3793118345a86182af835f61b475c4dae05e3f0.jpg";
const wingCredit =
  "Santorini from the airplane by Alexey laa, cropped and layered. " +
  "https://commons.wikimedia.org/wiki/File:Santorini_from_the_airplane.jpg · " +
  "CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/";

// Silhouettes traced on the source photographs at 900 × 600. All three
// exposures share a crop so the landmarks register exactly at touchdown.
const mattes = {
  HND: {
    aerial: "https://cdn.21st.dev/assets/mirror/81/815744946291a4fca6461dfcc29ff8f3dbff3c46498982e71ce307abab3e2b1f.jpg",
    credit:
      "Central Tokyo from the airplane by Raita Futo, cropped, color adjusted and layered. " +
      "https://commons.wikimedia.org/wiki/File:Central_Tokyo_from_the_airplane_(52132175657).jpg · " +
      "CC BY 2.0 https://creativecommons.org/licenses/by/2.0/",
    windowCrop: [0.02, 0.54],
    center: "22% 73%",
    landmark:
      "M0 310L47 314V285H65V317H118V281H150V326H184L190 301V242H194L196 159H199L201 242H205V300L209 326H239V366H265V311H301V375H314V358H405V326H438V369H475V334H505V322H520V311H552V345H598V369H627V333H667V364H685V334H775V388H806V327H841V369H889V319H900V600H0Z",
    near: "M0 470H40V489H113V471L180 459V487H202V485H240V516H298V490H340V472H376V427H417V494H469V386L510 383V476H542V454H584V483H636V413H657V473H699V448H724V397H748V456H793V391H876V515H900V600H0Z",
  },
  JTR: {
    aerial: wingSource,
    credit: wingCredit,
    windowCrop: [0.61, 0.55],
    center: "60% 71%",
    landmark:
      "M210 600L235 587V564H251L272 535L294 557L305 510V418L325 368L323 296L336 294Q339 252 373 247Q382 220 391 247Q420 250 427 294H441V374L452 403L514 407L517 318L536 315Q543 228 629 213H664Q728 217 749 268L752 227L762 226L762 176H771Q798 88 900 129V600Z",
    near: "M211 600L235 586V565L254 563Q274 516 289 559H297V516Q339 509 435 540Q525 458 580 462Q634 465 690 535L772 536Q794 419 900 431V600Z",
  },
  JFK: {
    aerial: "https://cdn.21st.dev/assets/mirror/cb/cb3a76c32db6c6c7ad511a305b64413b474e477d4d69c461cde7959a805ddd4c.jpg",
    credit:
      "New York City aerial 2025 by Antony-22, cropped, color adjusted and layered. " +
      "https://commons.wikimedia.org/wiki/File:New_York_City_aerial_2025.jpg · " +
      "CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/",
    windowCrop: [0.535, 0.1],
    center: "52% 73%",
    landmark:
      "M0 276H23V318H80V274L127 251V301H142V350H164V307H230V299H257V353H284V343H300V337H325V355H359L366 310H377L387 349H408V216H430V340H434L438 205H442V181L459 167L463 123H465L468 57L471 123H474L477 166L492 180L498 209L500 318H526V330H558V359H590V302H668V352H694V366H708V334H747L756 314L771 337H788V375H795V335L809 248L824 335V375H872V342H900V600H0Z",
    near: "M0 409H34V453H46V429H72V438H112V457H142V463H205V478H270V463H287V419H309V389H337V366H373V414H425V417H475V379H512V447H544V433H580V395H624V448H678V409H728V446H775V478H817V450H856L854 391H900V600H0Z",
  },
};

function mask(path: string, viewBox = "0 0 900 600") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="none"><path d="${path}"/></svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

const wing = mask(
  "M0 110L780 0H1318L1191 55L1083 106L1250 169Q1255 170 1253 199L1248 203Q1010 237 807 218L732 247L794 272Q805 286 794 292Q728 302 612 294L561 314Q735 368 849 432Q855 435 853 472Q852 482 842 482Q630 511 537 509Q322 502 164 483L211 506Q227 521 214 534Q96 546 0 534Z",
  "0 0 1920 1442",
);

function AircraftWing() {
  return <img className="ws-wing" src={wingSource} alt="" title={wingCredit} style={{ maskImage: wing }} />;
}

const Skyline = memo(function Skyline({ flight: f }: { flight: Flight }) {
  const layers = mattes[f.code];
  const [x, y] = f.position.split(" ").map((value) => parseFloat(value) / 100);
  return (
    <div className="ws-landing" data-airport={f.code}>
      <img className="ws-still" src={f.image} alt="" style={{ objectPosition: f.position }} />
      <div
        className="ws-photo"
        style={
          {
            "--crop-x": layers.windowCrop[0],
            "--crop-y": layers.windowCrop[1],
            "--end-x": x,
            "--end-y": y,
            "--anchor": layers.center,
          } as CSSProperties
        }
      >
        <img className="ws-skyline" src={f.image} alt="" />
        <img className="ws-mist" src={cloud} alt="" />
        <img className="ws-streets" src={f.image} alt="" style={{ maskImage: mask(layers.landmark) }} />
        <img className="ws-rooftops" src={f.image} alt="" style={{ maskImage: mask(layers.near) }} />
      </div>
      <div className="ws-aerial">
        <img src={layers.aerial} alt="" title={layers.credit} />
      </div>
    </div>
  );
});

const windowSeatStyles = `
/* Dimensions refer to the clear opening. Everything on the cabin side of
   the glass is painted under a single cutout, including the surface grain. */
.ws-cabin {
  --tall: calc(1.43 * var(--aperture));
  --u: calc(var(--aperture) / 100);
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  background:
    radial-gradient(ellipse var(--aperture) var(--tall) at 43% 75%, #bfa58325, transparent 85%),
    radial-gradient(
      ellipse calc(1.24 * var(--aperture)) var(--tall),
      #526077,
      #222c3b 53%,
      #101824 78%,
      #080d15
    ),
    #0d141e;
  mask:
    linear-gradient(black, black),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 1430'%3E%3Crect width='1000' height='1430' rx='476' ry='458'/%3E%3C/svg%3E")
      center / var(--aperture) var(--tall) no-repeat;
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}

.ws-cabin::after {
  content: "";
  position: absolute;
  inset: 0;
  background: url("data:image/svg+xml,%3Csvg viewBox='0 0 160 160' width='160' height='160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.77' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)' opacity='.8'/%3E%3C/svg%3E")
    repeat;
  opacity: 0.12;
  mix-blend-mode: overlay;
}

.ws-cabin-frame {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: var(--aperture);
  height: var(--tall);
}

/* Recessed joins in the curved fuselage panels */
.ws-cabin-frame::before {
  content: "";
  position: absolute;
  inset: -55% -55%;
  border-radius: 12% / 50%;
  box-shadow:
    inset 2px 0 2px #01040c99,
    inset -2px 0 2px #01040c99,
    1px 0 1px #b9d7ff0c,
    -1px 0 1px #b9d7ff0c;
}

.ws-cabin-lip,
.ws-cabin-recess,
.ws-cabin-seal {
  position: absolute;
  inset: calc(-1 * var(--edge));
  border-radius: calc(var(--u) * 47.6 + var(--edge)) / calc(var(--u) * 45.8 + var(--edge));
}

.ws-cabin-lip {
  --edge: calc(var(--u) * 14);
  background: conic-gradient(
    from -35deg,
    #263245,
    #405064 16%,
    #202835 34%,
    #121923 58%,
    #424957 78%,
    #263245
  );
  box-shadow:
    0 1px 1px #a5bdd263,
    0 -1px 1px #040810,
    0 0 0 2px #0d141f,
    0 3px 7px #01040a82,
    0 0 calc(var(--u) * 10) #080e1c73,
    inset 0 2px 3px #8da1b280,
    inset 0 calc(var(--u) * -1.5) calc(var(--u) * 3.5) #040912b0;
}

.ws-cabin-recess {
  --edge: calc(var(--u) * 10.4);
  background: conic-gradient(
    from -65deg,
    #293441,
    #0d1520 18%,
    #273343 34%,
    #667383 49%,
    #acaa9f 62%,
    #f6debe 70%,
    #b6b2ab 76%,
    #818993 87%,
    #293441
  );
  box-shadow:
    0 -2px 4px #101723,
    0 3px 8px #65748940,
    0 0 calc(var(--u) * 2) #11172391,
    inset 0 0 calc(var(--u) * 5) calc(var(--u) * 1.5) #111826c9,
    inset 0 calc(var(--u) * 4) calc(var(--u) * 7) #050b13b3;
}

.ws-cabin-seal {
  --edge: calc(var(--u) * 2.65);
  background: conic-gradient(
    from -40deg,
    #060b11,
    #172231 24%,
    #46515b 41%,
    #5c5f5e 57%,
    #b6a792 73%,
    #323c46 87%,
    #060b11
  );
  box-shadow:
    0 0 0 1px #070b109c,
    0 1px 3px #fff5dc75,
    0 0 calc(var(--u) * 1.1) #151c28c2,
    0 calc(var(--u) * 1.8) calc(var(--u) * 2.7) #ffe8cd64,
    inset 0 0 calc(var(--u) * 1.4) #070d15d6;
}

.ws-cabin-seal::before {
  content: "";
  position: absolute;
  inset: calc(var(--u) * 1.9);
  border-radius: calc(var(--u) * 48.35) / calc(var(--u) * 46.55);
  background: conic-gradient(from -52deg, #68788c, #9ca5ad 27%, #ebe6dd 48%, #fffef6 77%, #68788c);
  box-shadow:
    0 0 calc(var(--u) * 1.4) #f9efda9c,
    0 0 2px #fff;
}

.ws-cabin-shade {
  position: absolute;
  width: 24%;
  height: calc(var(--u) * 5.6);
  left: 38%;
  bottom: 100%;
  border-radius: 32% 32% 20% 20% / 60% 60% 30% 30%;
  background: linear-gradient(#0b1018, #2c3542 58%, #626d77 81%, #0d141e);
  box-shadow:
    0 -1px 2px #060910,
    0 1px 1px #d6e5f3a8,
    0 -3px 7px #03081065;
}

.ws-cabin-shade::before {
  content: "";
  position: absolute;
  inset: 26% 13% 35%;
  border-radius: 999px;
  background: linear-gradient(#060911, #101a26 50%, #495361);
  box-shadow:
    0 1px 1px #e8ebf34f,
    0 -1px 1px #070a12b5;
}
[data-ws-theme="light"] .ws-cabin {
  background:
    radial-gradient(ellipse var(--aperture) var(--tall) at 40% 82%, #ffe6b954, transparent),
    radial-gradient(ellipse calc(1.15 * var(--aperture)) var(--tall), #fffdf6 35%, #e6e8e7 56%, #c1ccd5 85%, #a1afbd);
}
[data-ws-theme="light"] .ws-cabin-lip {
  background: conic-gradient(from -35deg,#d9e0e4,#fff 15%,#b8c3cd 33%,#abb8c5 56%,#fff9eb 79%,#d9e0e4);
  box-shadow: 0 1px 1px white, 0 -1px 1px #2134497a, 0 4px 12px #3443534d,
    inset 0 3px 5px #fff, inset 0 calc(var(--u) * -1) calc(var(--u) * 2) #76869475;
}
[data-ws-theme="light"] .ws-cabin-recess {
  background: conic-gradient(from -65deg,#c2cdd6,#738395 21%,#bac7ce 41%,#f9f9f5 61%,#fff3de 73%,#c2cdd6);
  box-shadow: 0 -1px 2px #29394d80,0 2px 4px #fff, inset 0 calc(var(--u) * 3) calc(var(--u) * 6) #32425685;
}
[data-ws-theme="light"] .ws-cabin-shade {background:linear-gradient(#8593a2,#b2becb 57%,#fafafa 80%,#69788a)}

/* A sticky viewport on a normal document scroll track. */
.ws-rail {
  position: relative;
  height: 570svh;
  background: #090b10;
  color: #f8f7f2;
  font-family: "Manrope Variable", sans-serif;
  text-rendering: optimizeLegibility;
  line-height: normal;
  text-align: left;
  --tangerine: #ff5c29;
  --mono: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
}
.ws-rail * {
  box-sizing: border-box;
}
.ws-type {
  font-family: var(--mono);
}
.ws-thermal {
  font-family: var(--mono);
  font-weight: 700;
  fill: #212425;
  stroke: #26211d;
  stroke-width: .018em;
  opacity: .96;
}
.ws-stage {
  --mx: 0;
  --my: 0;
  --menu: 1;
  --board: 1;
  --ticket: 1;
  --route: 0;
  --view: 0;
  --heading: 0;
  --arrive: 0;
  position: sticky;
  top: 0;
  height: 100svh;
  width: 100%;
  overflow: hidden;
  isolation: isolate;
  background: radial-gradient(ellipse at 50% 40%, #0d2133, #050911 68%, #040509);
  -webkit-font-smoothing: antialiased;
  user-select: none;
}
.ws-rail button {
  font: inherit;
  color: inherit;
  cursor: pointer;
  background: none;
  padding: 0;
  border: 0;
  line-height: 1.2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  -webkit-tap-highlight-color: transparent;
}
.ws-rail button:focus-visible {
  outline: 2px solid #ff9f61;
  outline-offset: 5px;
}
.ws-rail [inert] {
  pointer-events: none;
}
.ws-sr {
  position: absolute;
  clip-path: inset(50%);
  width: 1px;
  height: 1px;
  overflow: hidden;
  white-space: nowrap;
}
.ws-head,
.ws-tools,
.ws-name,
.ws-restart {
  display: flex;
  align-items: center;
}
.ws-head {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  justify-content: space-between;
  padding: clamp(21px, 4.5svh, 52px) clamp(22px, 4vw, 84px);
  text-shadow: 0 2px 18px #0006;
}
.ws-name {
  font-weight: 750;
  letter-spacing: -0.055em;
  font-size: clamp(20px, 1.63vw, 29px);
  gap: 10px;
}
.ws-name svg {
  width: 1.64em;
  height: auto;
  color: var(--tangerine);
}
.ws-tools {
  gap: 26px;
}
.ws-head button {
  gap: 9px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-shadow: inherit;
  min-height: 38px;
}
.ws-head button:hover {
  color: #ffc2a4;
}
.ws-head .ws-playback {
  width: 38px;
  height: 38px;
  background: #12161977;
  border-radius: 50%;
  position: relative;
}
.ws-playback::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(var(--tangerine) calc(100% * var(--tour, 0)), #ffffff50 0);
  mask: radial-gradient(closest-side, transparent 88%, black 94%);
}
.ws-stage[data-paused="true"] :is(.ws-bob, .ws-banks img) {
  animation-play-state: paused;
}
@media (max-width: 760px), (max-aspect-ratio: 4/5) {
  .ws-head .ws-preference {
    font-size: 12px;
  }
}
@media (max-width: 374px) {
  .ws-head .ws-tools {
    gap: 7px;
  }
  .ws-head .ws-restart svg {
    display: none;
  }
  .ws-head .ws-restart,
  .ws-head .ws-preference {
    font-size: 11px;
  }
  .ws-head .ws-name {
    font-size: 16px;
  }
}
/* A grid of individual backlit cards with a physical seam on each flap. */
.ws-departures,
.ws-scenery,
.ws-globe,
.ws-landing,
.ws-banks,
.ws-frame,
.ws-shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
.ws-departures {
  opacity: var(--board);
  background: #0b0d11;
}
.ws-departures::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(#080a0ee8, #090b0e36 23%, #06080b22 50%, #080a0ea6 80%, #090b0efc),
    radial-gradient(ellipse at 50% 40%, #07080a24 10%, #03050885 100%);
}
.ws-flaps {
  will-change: transform;
  position: absolute;
  left: 50%;
  top: 49%;
  width: max-content;
  display: grid;
  --tile: max(2.42vw, 3.5svh);
  gap: calc(0.19 * var(--tile));
  padding: 30px;
  transform: translate(-50%, -50%) perspective(1200px) rotateX(3deg) scale(calc(1 + 0.32 * var(--turn)));
  color: #c0c6cb;
  font: 600 calc(0.955 * var(--tile)) / 1 var(--mono);
  opacity: 0.77;
  filter: blur(0.65px);
}
.ws-flaps > div,
.ws-flaps > div > div {
  display: flex;
  gap: calc(0.066 * var(--tile));
}
.ws-flaps > div {
  gap: calc(0.88 * var(--tile));
}
.ws-flaps > div > div:last-child {
  color: #eea65f;
}
.ws-flaps i {
  position: relative;
  display: grid;
  place-items: center;
  font-style: normal;
  width: var(--tile);
  height: calc(var(--tile) * 1.38);
  background: linear-gradient(#292d32, #20252c 49%, #33383e 51%, #23262b);
  border-radius: calc(var(--tile) * 0.075);
  box-shadow:
    inset 0 1px 1px #ffffff28,
    0 2px 2px #0009;
}
.ws-flaps i::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 49%;
  height: 4%;
  background: #090a0cbf;
  box-shadow: 0 1px #ffffff0f;
}
.ws-flaps .ws-boarding {
  color: #ff9553;
}
/* Curled print, physical separation from the board, then the route glint. */
.ws-holder {
  position: absolute;
  width: min(71vw, 101svh, 945px);
  aspect-ratio: 832 / 330;
  top: 45%;
  left: 50%;
  opacity: var(--ticket);
  pointer-events: none;
  transform: translate(-50%, -50%) perspective(1450px) translateY(calc(var(--turn) * 5svh))
    rotateZ(calc(-4.8deg + 4.8deg * var(--turn))) rotateX(calc(5deg + var(--turn) * 84deg))
    scale(calc(1 + 0.21 * var(--turn)));
  transform-style: preserve-3d;
}
.ws-bob,
.ws-present,
.ws-paper,
.ws-fold,
.ws-print,
.ws-slice {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}
.ws-bob {
  animation: wsFloat 6s ease-in-out infinite;
}
.ws-present {
  transform: rotateX(calc(-4deg * var(--my))) rotateY(calc(6deg * var(--mx)));
  transition: transform 0.38s cubic-bezier(0.21, 0.78, 0.31, 0.99);
  animation: wsStamp 0.52s cubic-bezier(0.2, 0.8, 0.24, 1) backwards;
}
.ws-rail .ws-board-flight {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: auto;
  border-radius: 3%;
}
@keyframes wsFloat {
  0%,
  100% {
    transform: translateY(-1%);
  }
  50% {
    transform: translateY(1.4%) rotate(0.55deg);
  }
}
@keyframes wsStamp {
  from {
    opacity: 0;
    translate: 0 6%;
    rotate: x -12deg;
  }
  to {
    opacity: 1;
    translate: 0 0;
    rotate: x 0deg;
  }
}
.ws-holder::before {
  content: "";
  position: absolute;
  inset: 2.2% 0.8%;
  border-radius: 4%;
  background: #000a;
  transform: translate3d(calc(1% - 1.6% * var(--mx)), calc(9% - 4% * var(--my)), -56px)
    rotate(calc(var(--mx) * -1deg));
  transition: transform 0.38s ease-out;
  box-shadow:
    0 20px 42px 12px #0009,
    0 36px 80px 7px #0009;
  filter: blur(14px);
  /* Fade the cast shadow before the curling paper crosses its plane. */
  opacity: clamp(0, 1 - var(--turn) * 7, 1);
}
/* The die, ink and texture are defined once for both the resting panels
   and the strips that take over when the ticket folds away. */
.ws-paper > svg {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}
.ws-print {
  --rest: clamp(0, 1 - var(--turn) * 17, 1);
}
.ws-panel {
  position: absolute;
  display: block;
  overflow: hidden;
  filter: drop-shadow(0 .85px #e9dcc5) drop-shadow(0 .85px #82715a);
}
.ws-panel:first-child {
  transform-origin: right center;
  transform: rotateY(calc(12deg * var(--rest)));
  filter: brightness(calc(1 - .052 * var(--rest))) drop-shadow(0 1.25px #c4b499);
}
.ws-panel:last-child {
  transform-origin: left center;
  transform: rotateY(calc(-26deg * var(--rest)));
}
.ws-paper[data-compact="true"] .ws-panel:first-child {
  transform-origin: center bottom;
  transform: rotateX(calc(-8deg * var(--rest)));
}
.ws-paper[data-compact="true"] .ws-panel:last-child {
  transform-origin: center top;
  transform: rotateX(calc(19deg * var(--rest)));
}
.ws-paper[data-curl="true"] .ws-print {
  opacity: 0;
}
.ws-paper:not([data-curl="true"]) .ws-fold {
  display: none;
}
.ws-slice {
  transform-origin: left center;
  will-change: transform;
}
.ws-slice svg {
  display: block;
  overflow: hidden;
}
/* Destination strip */
.ws-choice,
.ws-flight {
  position: absolute;
  left: 50%;
  white-space: nowrap;
}
.ws-choice {
  width: max-content;
  top: 79.5%;
  opacity: var(--menu);
  transform: translate(-50%, calc(-50% + (1 - var(--menu)) * 50px));
}
.ws-destinations {
  display: flex;
  gap: 5px;
  border-radius: 100px;
  padding: 6px;
  backdrop-filter: blur(18px);
  background: linear-gradient(#25282de8, #15181be8);
  border: 1px solid #ffffff24;
  box-shadow:
    inset 0 1px #ffffff0a,
    0 11px 30px #0005;
}
.ws-destinations button {
  flex: none;
  border-radius: 99px;
  font-size: 14px;
  font-weight: 600;
  gap: 10px;
  padding: 7px 19px 7px 8px;
  color: #c4c6c9;
  transition:
    color 0.2s,
    background 0.22s;
}
.ws-destinations button:hover {
  background: #ffffff11;
  color: white;
}
.ws-destinations img {
  object-fit: cover;
  width: 33px;
  height: 33px;
  border-radius: 50%;
  box-shadow: 0 0 0 1px #ffffff2e;
}
.ws-destinations [aria-pressed="true"] {
  background: #f5f2e9;
  color: #090f14;
  font-weight: 750;
  box-shadow: 0 2px 4px #0002;
}
.ws-globe {
  opacity: var(--route);
}
.ws-flight {
  top: 6%;
  display: flex;
  align-items: center;
  gap: 18px;
  transform: translateX(-50%);
  opacity: var(--hud);
  font: 600 14px var(--mono);
  letter-spacing: 0.09em;
}
.ws-flight div {
  width: min(15vw, 190px);
  height: 1px;
  background: #d6eaff4d;
  position: relative;
}
.ws-flight i {
  display: block;
  height: 1px;
  width: calc(100% * var(--flight));
  background: #ffab59;
  box-shadow: 0 0 8px #ffa947;
}
.ws-flight svg {
  position: absolute;
  top: 0;
  left: calc(100% * var(--flight));
  transform: translate(-50%, -50%) rotate(45deg);
  width: 18px;
  color: #ffbd7e;
}
.ws-stage:not([data-phase="boarding"]) .ws-bob {
  animation-play-state: paused;
}
.ws-stage:not([data-phase="flying"]) .ws-banks img {
  animation-play-state: paused;
}
.ws-scroll-hint {
  position: absolute;
  inset: calc(100% + min(2.1svh, 16px)) 0 auto;
  font-size: 13px;
  font-weight: 640;
  text-align: center;
  text-shadow: 0 1px 6px #0008;
}
.ws-scroll-hint::after { content: " ↓"; color: #ff996e; }
.ws-rail .ws-head .ws-preference {
  border-radius: 40px;
  padding: 0 14px;
  background: #111d2ce0;
  border: 1px solid #ffffff40;
  color: #fff;
}
.ws-rail .ws-head .ws-preference svg {color: #ff8554}
.ws-rail :is(.ws-head, .ws-glass h3) {line-height: normal}
.ws-rail :is(.ws-head, .ws-choice) svg {flex: none}
/* The studio toolbar sits over the left edge of the embedded demo. */
@media(max-width: 760px){
  [data-ws-scroll] .ws-head {padding-top: 38px}
}
@media(max-height: 420px){
  .ws-rail .ws-scroll-hint {display: none}
}
@media(max-width: 370px){
  .ws-rail .ws-destinations button {font-size: 11px; padding: 6px 9px 6px 4px; gap: 4px}
  .ws-rail .ws-destinations img {width: 21px; height: 21px}
  .ws-rail .ws-head .ws-preference {padding: 0 9px; gap: 5px}
}
/* Morning departures. Keep the printed artwork and flight photography in their original colours. */
.ws-rail[data-ws-theme="light"] {
  background: #e3eaf1;
  color: #172a3b;
  color-scheme: light;
}
[data-ws-theme="light"] .ws-stage {
  background: radial-gradient(ellipse at 45% 35%, #fff 2%, #eaf5fa 53%, #c5d8e7 100%);
}
[data-ws-theme="light"] .ws-departures {background: #adbbc8}
[data-ws-theme="light"] .ws-departures::after {
  background:
    linear-gradient(#f3f7faf5, #eff5fa55 25%, #d4e1ef26 52%, #e8eff5b3 82%, #f3f6f8fa),
    radial-gradient(ellipse at 46% 36%, #fffffd88, #e1eef520);
}
[data-ws-theme="light"] .ws-flaps {color:#526378; opacity:.92}
[data-ws-theme="light"] .ws-flaps i {
  background: linear-gradient(#fbfdff, #e0e6eb 49%, #fff 51%, #e1e7ec);
  box-shadow: inset 0 1px white, 0 2px 3px #50647a55;
}
[data-ws-theme="light"] .ws-flaps i::after {background: #687d9266; box-shadow: 0 1px #fff9}
[data-ws-theme="light"] .ws-flaps :is(.ws-boarding, div>div:last-child) {color:#b94716}
[data-ws-theme="light"] .ws-holder::before {
  background: #23304177;
  box-shadow: 0 20px 42px 12px #34496056, 0 36px 80px 7px #36425144;
}
[data-ws-theme="light"] .ws-head {text-shadow: 0 1px 8px #ffffff90}
[data-ws-theme="light"] .ws-stage[data-phase="arrival"] .ws-head,
[data-ws-theme="light"] .ws-caption {color:#fff; text-shadow: 0 2px 14px #091624a6}
[data-ws-theme="light"] .ws-head .ws-preference:hover {background:#102235; color:#ffdfc5}
[data-ws-theme="light"] .ws-head .ws-restart:hover {color:#ffdebf}
[data-ws-theme="light"] .ws-head .ws-playback {background:#ffffffcf; color:#173454}
[data-ws-theme="light"] .ws-playback::after {
  background: conic-gradient(var(--tangerine) calc(100% * var(--tour, 0)), #10253d4a 0);
}
[data-ws-theme="light"] .ws-destinations {
  background: linear-gradient(#ffffffed,#f1f5f9de);
  border-color:#fff;
  box-shadow: 0 10px 26px #263e5a25, inset 0 -1px #98adbf22;
}
[data-ws-theme="light"] .ws-destinations button {color:#293e54}
[data-ws-theme="light"] .ws-destinations button:hover {background:#dae4ed}
[data-ws-theme="light"] .ws-destinations button[aria-pressed="true"] {background:#172b3f;color:#fff}
[data-ws-theme="light"] .ws-scroll-hint {text-shadow:none}
[data-ws-theme="light"] .ws-scroll-hint::after {color:#b23f17}
[data-ws-theme="light"] .ws-flight div {background:#34537644}
[data-ws-theme="light"] .ws-flight i {background:#d54b13;box-shadow:none}
[data-ws-theme="light"] .ws-flight svg {color:#d34a12}

/* The camera follows the parting clouds through the window into the city. */
.ws-scenery {
  opacity: var(--view);
  background: linear-gradient(178deg, #345a88 2%, #8fc0e4 32%, #ffedcf 58%, #e2ecf9 74%, #abc9e7);
}
.ws-landing {
  opacity: var(--city);
  container-type: size;
}
.ws-still {
  display: none;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ws-photo {
  /* Interpolate the whole photographic stack between two registered crops. */
  --x: calc(var(--crop-x) + (var(--end-x) - var(--crop-x)) * var(--pull));
  --y: calc(var(--crop-y) + (var(--end-y) - var(--crop-y)) * var(--pull));
  --width: calc(100cqw * var(--span-x));
  --height: calc(100cqh * var(--span-y));
  position: absolute;
  inset: 0 auto auto 0;
  width: max(100cqw, 150cqh);
  aspect-ratio: 3/2;
  transform-origin: 0 0;
  transform: translate(
      calc(50cqw - var(--width) / 2 + (var(--width) - 100% * var(--photo-scale)) * var(--x)),
      calc(50cqh - var(--height) / 2 + (var(--height) - 100% * var(--photo-scale)) * var(--y))
    )
    scale(var(--photo-scale));
}
.ws-photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform-origin: var(--anchor);
  mask-size: 100% 100%;
  mask-repeat: no-repeat;
}
.ws-photo .ws-mist {
  height: auto;
  top: 8%;
  width: 120%;
  transform: translateX(calc(-50% + 40% * var(--drift)));
  opacity: calc(0.67 * var(--near));
}
.ws-skyline {
  transform: scale(calc(1 + 0.04 * var(--near)));
}
.ws-streets {
  transform: scale(calc(1 + 0.125 * var(--near)));
}
.ws-rooftops {
  transform: scale(calc(1 + 0.235 * var(--near)));
}
/* Keep the foreground wing fixed to the aperture, above the passing clouds. */
.ws-wing {
  position: absolute;
  left: 50%;
  top: 50%;
  width: calc(1.8 * var(--aperture));
  height: auto;
  max-width: none;
  mask-size: 100% 100%;
  transform: translate(-50%, calc(-54% - 24% * var(--pull)));
}
.ws-aerial {
  position: absolute;
  inset: 0;
  background: linear-gradient(#95c3dc, #a9cbe1 17%, #508dcc 39%, #295796 65%);
  opacity: clamp(0, (0.909 - var(--progress)) * 40, 1);
}
.ws-aerial img {
  /* Bank around a point on the ground. Framing depends on the photograph,
     while the descent and the window share one reversible camera move. */
  position: absolute;
  left: 50%;
  top: 50%;
  max-width: none;
  height: auto;
  transform-origin: 0 0;
  transform:
    rotate(calc(-6deg * var(--dive) * (1 - var(--dive))))
    scale(calc(var(--open) * (1 + 0.45 * var(--dive) * var(--dive))))
    translate(calc(-1 * var(--aim-x)), calc(-1 * var(--aim-y)));
}
.ws-landing[data-airport="JTR"] .ws-aerial img {
  --aim-x: calc(67% - 11.5% * var(--dive));
  --aim-y: calc(47.4% + 4.7% * var(--dive));
  width: calc(2.13 * var(--aperture));
  mask-image:
    linear-gradient(transparent 37.6%, black 43%),
    radial-gradient(ellipse 36% 40% at 94% 43%, black 53%, transparent 79%);
}
.ws-landing[data-airport="HND"] .ws-aerial img {
  --aim-x: calc(32% - 6% * var(--dive));
  --aim-y: calc(48% + 16% * var(--dive));
  width: calc(2.65 * var(--aperture));
  /* Leave out the original aircraft on the far side of the frame. */
  mask-image: linear-gradient(transparent 28%, black 41%);
  filter: brightness(0.84) contrast(1.38) saturate(1.09);
}
.ws-landing[data-airport="HND"] .ws-aerial {
  background: linear-gradient(#447eac, #82bade 25%, #9ebed2 48%);
}
.ws-landing[data-airport="HND"] .ws-aerial::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(#4da7f324, #116ac42b 60%, #09469945);
  mix-blend-mode: multiply;
}
.ws-landing[data-airport="JFK"] .ws-aerial img {
  --aim-x: calc(36% + 14% * var(--dive));
  --aim-y: calc(32% + 5% * var(--dive));
  width: calc(2.67 * var(--aperture));
  mask-image: linear-gradient(transparent, black 29%);
  filter: contrast(1.32) sepia(0.32) saturate(1.12);
}
.ws-landing[data-airport="JFK"] .ws-aerial {
  background: linear-gradient(#b1c7db, #ffdeb1 22%, #c69f8a 36%, #456184 60%);
}
.ws-landing[data-airport="JFK"] .ws-aerial::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(167deg, #fff1db25, #ffb96542 33%, transparent 59%);
}
/* Shift focus from the aerial to the closer landmark as the rim exits. */
.ws-landing::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--haze, linear-gradient(#fff6e6a8, #c6dff369 60%, #b6ceee26));
  backdrop-filter: blur(20px);
  opacity: clamp(0, min(var(--progress) - 0.86, 0.933 - var(--progress)) * 35, 1);
}
.ws-landing[data-airport="HND"] {
  --haze: linear-gradient(#d2f1fa75, #99c9de47 60%, #7ca5d41a);
}
.ws-landing[data-airport="JFK"] {
  --haze: linear-gradient(#ffe6c097, #ffcf9554 60%, #a297b424);
}
.ws-banks {
  opacity: var(--cloud);
  transform: scale(calc(1 + var(--drift) * 0.15));
}
.ws-banks img {
  position: absolute;
  max-width: none;
  left: 50%;
  height: auto;
  animation: wsVapor 20s ease-in-out infinite alternate;
}
.ws-banks img:nth-child(even) {
  animation-duration: 27s;
  animation-direction: alternate-reverse;
}
@keyframes wsVapor {
  from {
    translate: -1% 0;
  }
  to {
    translate: 6% -2%;
  }
}
.ws-distant {
  top: 53%;
  width: max(103vw, 115svh);
  opacity: 0.85;
  transform: translate(calc(-44% + 14% * var(--cross)), calc(-32% - 69% * var(--drift))) scaleX(-1);
}
.ws-wisp {
  top: 40%;
  width: max(85vw, 95svh);
  opacity: 0.76;
  transform: translate(calc(-68% + 11% * var(--cross) - 66% * var(--drift)), -40%);
}
.ws-left {
  top: 66%;
  width: max(108vw, 145svh);
  transform: translate(
    calc(-89% + 27% * var(--cross) - 55% * var(--drift)),
    calc(-38% + 17% * var(--drift))
  );
}
.ws-right {
  top: 66%;
  width: max(115vw, 132svh);
  transform: translate(
      calc(-48% + 19% * var(--cross) + 49% * var(--drift)),
      calc(-12% + 20% * var(--drift))
    )
    scaleX(-1);
}
.ws-frame {
  transform: scale(var(--open));
  opacity: var(--cabin);
  transform-origin: 50% 50%;
}
.ws-stage[data-phase="flying"] :is(.ws-frame, .ws-aerial img, .ws-photo) {
  will-change: transform;
}
.ws-shade {
  background:
    linear-gradient(180deg, #030a19a6, transparent 24%, transparent 45%, #040915b0),
    linear-gradient(90deg, #04122344, transparent 55%, #0b142033);
  opacity: max(var(--pull), var(--heading));
}
.ws-arrival {
  position: absolute;
  inset: 0;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding: 0 clamp(36px, 6.5vw, 144px) clamp(36px, 9svh, 96px);
  gap: 4vw;
  pointer-events: none;
}
.ws-caption {
  opacity: var(--heading);
  transform: translateY(calc(70px * (1 - var(--heading))));
  text-shadow: 0 6px 40px #16213570;
}
.ws-caption span {
  text-transform: uppercase;
  font: 13px var(--mono);
  letter-spacing: 0.24em;
  display: flex;
  align-items: center;
  gap: 15px;
  padding-left: 0.65vw;
}
.ws-caption i {
  display: inline-block;
  width: 31px;
  height: 2px;
  background: #ff713a;
}
.ws-caption h2 {
  font:
    italic clamp(100px, 13.5vw, 245px) / 0.95 "Instrument Serif",
    Georgia,
    serif;
  letter-spacing: -0.055em;
  margin: 12px 0 0;
}
.ws-glass {
  pointer-events: auto;
  flex: none;
  overflow: hidden;
  position: relative;
  opacity: var(--arrive);
  width: clamp(340px, 30.6vw, 448px);
  padding: 26px 29px 16px;
  border-radius: 30px;
  border: 1px solid #ffffff75;
  color: white;
  background: linear-gradient(135deg, #ffffff24, transparent 36%, #aabdda10 72%, #ffffff17), #121b2f65;
  backdrop-filter: blur(27px) saturate(140%);
  box-shadow:
    inset 1px 1px 1px #ffffff57,
    inset -2px -2px 3px #ffffff1c,
    inset 0 0 22px #cfe4ff10,
    0 20px 78px #05101e44;
  transform: translateY(calc((1 - var(--arrive)) * 58px));
  text-shadow: 0 1px 5px #0003;
}
.ws-glass:before {
  content: "";
  position: absolute;
  inset: 1px;
  border-radius: inherit;
  pointer-events: none;
  border-top: 1px solid #ffffff54;
  border-bottom: 1px solid #ffffff43;
}
.ws-conditions {
  display: flex;
  gap: 8%;
  padding-bottom: 22px;
  border-bottom: 1px solid #ffffff33;
}
.ws-conditions > div {
  flex: 1;
}
.ws-conditions > div + div {
  border-left: 1px solid #ffffff30;
  padding-left: 8%;
}
.ws-conditions small {
  font-size: 12px;
  font-weight: 520;
  display: block;
  color: #f4f5f8;
}
.ws-conditions b {
  display: flex;
  font-size: 20px;
  font-weight: 630;
  gap: 9px;
  align-items: center;
  letter-spacing: -0.035em;
  margin-top: 7px;
  white-space: nowrap;
}
.ws-conditions svg {
  width: 20px;
  height: 20px;
  stroke-width: 1.6;
}
.ws-glass h3 {
  font-weight: 690;
  font-size: 23px;
  letter-spacing: -0.05em;
  margin: 19px 0 6px;
}
.ws-stop + .ws-stop {
  border-top: 1px solid #ffffff29;
}
[data-ws-theme="light"] .ws-glass {
  color:#122537;
  text-shadow:none;
  background:linear-gradient(148deg,#ffffff9e,#ffffff26 45%,#eceff53b),#f4f8fcaf;
  border-color:#ffffffce;
  box-shadow:inset 0 1px 1px #fff, inset 0 -1px 1px #ffffffa1, 0 20px 62px #05101e33;
}
[data-ws-theme="light"] .ws-glass :is(.ws-conditions small, .ws-details p) {color:#35495c}
[data-ws-theme="light"] .ws-glass :is(.ws-conditions,.ws-conditions > div,.ws-stop) {border-color:#1d3d5e29}
[data-ws-theme="light"] .ws-glass :is(.ws-stop time, .ws-stop button:hover) {color:#953512}
.ws-stop button {
  justify-content: flex-start;
  width: 100%;
  gap: 16px;
  min-height: 48px;
  font-size: 14px;
  text-align: left;
}
.ws-stop button:hover {
  color: #ffdaad;
}
.ws-stop strong {
  font-weight: 640;
  letter-spacing: -0.025em;
}
.ws-stop time {
  font: 12px var(--mono);
  color: #ffebd6;
}
.ws-stop svg {
  margin-left: auto;
  flex: none;
  transition: transform 0.32s;
}
.ws-stop button[aria-expanded="true"] svg {
  transform: rotate(45deg);
}
.ws-details {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.36s ease-in-out;
}
.ws-details > div {
  overflow: hidden;
}
.ws-details p {
  margin: 0 12px 17px 52px;
  font-size: 13px;
  line-height: 1.55;
  color: #f9f9fa;
}
.ws-details[aria-hidden="false"] {
  grid-template-rows: 1fr;
}
@media (max-width: 980px) {
  .ws-holder {
    width: min(84vw, 108svh);
  }
  .ws-arrival {
    padding: 0 5vw 7svh;
    gap: 2vw;
  }
  .ws-caption h2 {
    font-size: 12.5vw;
  }
  .ws-glass {
    width: 325px;
    padding: 19px 22px 12px;
  }
  .ws-flight {
    top: 17%;
  }
}
@media (max-width: 760px), (max-aspect-ratio: 4/5) {
  .ws-head {
    padding: 19px 5vw;
  }
  .ws-name {
    gap: 6px;
    font-size: 18px;
  }
  .ws-tools {
    gap: 12px;
  }
  .ws-head .ws-restart {
    font-size: 12px;
    gap: 5px;
  }
  .ws-holder {
    width: min(91vw, 105svh);
    top: 44%;
  }
  .ws-choice {
    top: 72%;
  }
  .ws-destinations {
    gap: 1px;
    padding: 4px;
  }
  .ws-destinations button {
    font-size: clamp(11px, 3.1vw, 14px);
    padding: 6px 3vw 6px 5px;
    gap: 1.7vw;
  }
  .ws-destinations img {
    width: clamp(22px, 6.9vw, 32px);
    height: clamp(22px, 6.9vw, 32px);
  }
  .ws-flaps {
    left: 63%;
    --tile: max(6vw, 3.75svh);
  }
  .ws-flight {
    top: 18%;
  }
  .ws-arrival {
    padding: 0 5vw max(4svh, env(safe-area-inset-bottom));
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: 4svh;
  }
  .ws-caption {
    width: min(90vw, 440px);
  }
  .ws-caption h2 {
    font-size: min(24vw, 12svh);
    margin: 6px 0;
  }
  .ws-caption span {
    font-size: 11px;
  }
  .ws-glass {
    width: min(90vw, 440px);
    border-radius: 23px;
    padding: 18px 22px 9px;
  }
  .ws-conditions {
    padding-bottom: 15px;
  }
  .ws-conditions b {
    font-size: 18px;
  }
  .ws-glass h3 {
    font-size: 21px;
    margin: 14px 0 4px;
  }
  .ws-stop button {
    font-size: 14px;
    min-height: 45px;
  }
  .ws-details p {
    margin-bottom: 12px;
  }
}
@media (max-height: 610px) and (min-aspect-ratio: 6/5) {
  .ws-head {
    padding: 10px 4vw;
  }
  .ws-choice {
    top: 78%;
  }
  .ws-destinations {
    padding: 3px;
  }
  .ws-destinations img {
    width: 24px;
    height: 24px;
  }
  .ws-destinations button {
    padding: 4px 12px 4px 4px;
    gap: 6px;
    font-size: 12px;
  }
  .ws-flight {
    top: 9%;
  }
  .ws-arrival {
    padding: 0 4vw 5svh;
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-end;
  }
  .ws-caption h2 {
    font-size: min(12vw, 18svh);
  }
  .ws-glass {
    width: min(52vw, 360px);
    padding: 12px 18px 6px;
    max-height: 76svh;
    overflow: auto;
  }
  .ws-conditions {
    padding-bottom: 8px;
  }
  .ws-conditions b {
    font-size: 15px;
    margin-top: 2px;
  }
  .ws-glass h3 {
    font-size: 17px;
    margin: 5px 0 0;
  }
  .ws-stop button {
    min-height: 34px;
    font-size: 12px;
  }
  .ws-details p {
    font-size: 12px;
    line-height: 1.45;
    margin-bottom: 8px;
  }
}
@media (max-width: 600px) and (max-aspect-ratio: 4/5) {
  .ws-holder {
    width: min(84vw, 46svh);
    aspect-ratio: 480/510;
    top: 43%;
  }
  .ws-choice {
    top: 79%;
  }
}
@media (max-width: 550px) and (max-height: 690px) {
  .ws-head {
    padding: 10px 5vw;
  }
  .ws-arrival {
    gap: 2.5svh;
  }
  .ws-caption h2 {
    font-size: 10svh;
  }
  .ws-glass {
    padding: 14px 18px 7px;
  }
  .ws-conditions {
    padding-bottom: 10px;
  }
  .ws-conditions b {
    font-size: 16px;
    margin-top: 3px;
  }
  .ws-glass h3 {
    font-size: 17px;
    margin: 10px 0 0;
  }
  .ws-stop button {
    min-height: 39px;
    font-size: 13px;
  }
  .ws-details p {
    font-size: 12px;
    line-height: 1.45;
    margin-bottom: 10px;
  }
  .ws-shade {
    background: linear-gradient(#081729a6, #06163365 50%, #07091d8f);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ws-rail[data-motion="reduced"] *,
  .ws-rail[data-motion="reduced"] *:before,
  .ws-rail[data-motion="reduced"] *:after {
    animation: none !important;
    transition: none !important;
  }
  /* Keep the full scroll distance. Dissolve the cabin into the still photograph. */
  .ws-rail[data-motion="reduced"] .ws-still {
    display: block;
  }
  .ws-rail[data-motion="reduced"] :is(.ws-photo, .ws-aerial) {
    opacity: var(--cabin);
  }
  .ws-rail[data-motion="reduced"] :is(.ws-present, .ws-frame, .ws-caption, .ws-glass) {
    transform: none;
  }
}

.ws-rail .ws-photo img { max-width: none; }
`;

export default WindowSeat;


demo.tsx
"use client";

import { WindowSeat } from "@/components/ui/cinematic-travel-hero-window-seat";

const settings = {
  autoPlay: true,
};

export default function Demo(props: Partial<typeof settings>) {
  const { autoPlay } = { ...settings, ...props };
  return (
    <div
      data-ws-scroll=""
      style={{
        position: "fixed", inset: 0, width: "100%", height: "100svh",
        overflowY: "auto", overflowX: "hidden", scrollbarWidth: "none",
        overscrollBehaviorY: "contain",
      }}
    >
      <WindowSeat autoPlay={autoPlay} />
    </div>
  );
}

```

Install NPM dependencies:
```bash
d3-geo, world-atlas, lucide-react, topojson-client, @fontsource-variable/manrope, @fontsource/instrument-serif
```

Implementation Guidelines
 1. Analyze the component structure and identify all required dependencies
 2. Review the component's argumens and state
 3. Identify any required context providers or hooks and install them
 4. Questions to Ask
 - What data/props will be passed to this component?
 - Are there any specific state management requirements?
 - Are there any required assets (images, icons, etc.)?
 - What is the expected responsive behavior?
 - What is the best place to use this component in the app?

Steps to integrate
 0. Copy paste all the code above in the correct directories
 1. Install external dependencies
 2. Fill image assets with Unsplash stock images you know exist
 3. Use lucide-react icons for svgs or logos if component requires them
