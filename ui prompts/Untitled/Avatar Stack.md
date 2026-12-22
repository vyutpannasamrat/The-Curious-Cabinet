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
xevrion-avatar-stack.tsx
"use client";

import { useRef, useState } from "react";
import { motion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

// Inlined from xevrion/ui-lab src/lib/use-reduced-motion.ts

// Motion's useReducedMotion reads the media query on the very first client
// render, but the server can't know it, so every component that renders
// differently under reduced motion broke hydration for those users. This
// reports false during hydration, matching the server HTML, then the real
// preference straight after, and follows it if it changes.
const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export type Person = { name: string; avatar?: string };

const SIZE = 44;
// Stacked, each avatar hides a third of the one before it.
const CLOSED_STEP = 30;
// Fanned, a 6px gap: close enough to still read as one group.
const OPEN_STEP = 50;
// A touch of bounce so the fan feels like it springs open, not slides.
const FAN = { visualDuration: 0.3, bounce: 0.15 };

// Opaque tints, since overlapping translucent ones would show each other
// through. Written out in full so Tailwind can see every class.
const TINTS = [
  "bg-[color-mix(in_oklab,var(--color-foreground)_8%,var(--color-background))]",
  "bg-[color-mix(in_oklab,var(--color-foreground)_14%,var(--color-background))]",
  "bg-[color-mix(in_oklab,var(--color-foreground)_20%,var(--color-background))]",
  "bg-[color-mix(in_oklab,var(--color-foreground)_11%,var(--color-background))]",
  "bg-[color-mix(in_oklab,var(--color-foreground)_17%,var(--color-background))]",
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function listNames(names: string[]) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export function AvatarStack({
  people,
  max = 5,
  label = "Members",
  className,
}: {
  people: Person[];
  max?: number;
  label?: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const shown = people.slice(0, max);
  const hidden = people.slice(max);
  const count = shown.length + (hidden.length > 0 ? 1 : 0);
  const mid = (count - 1) / 2;

  const step = useSpring(CLOSED_STEP, FAN);
  // Refs, not state: fanning is driven by one motion value, so hover and
  // focus never re-render the stack.
  const hovered = useRef(false);
  const focused = useRef(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  // Roving tabindex: the whole stack is one tab stop, arrows move within it.
  const [active, setActive] = useState(0);

  const update = () => {
    const target = hovered.current || focused.current ? OPEN_STEP : CLOSED_STEP;
    if (reduceMotion) step.jump(target);
    else step.set(target);
  };

  const move = (index: number) => {
    setActive(index);
    buttons.current[index]?.focus();
  };

  const items = [
    ...shown.map((person, i) => ({
      key: person.name,
      text: initials(person.name),
      avatar: person.avatar,
      name: person.name,
      tooltip: person.name,
      tint: TINTS[i % TINTS.length],
    })),
    ...(hidden.length > 0
      ? [
          {
            key: "overflow",
            text: `+${hidden.length}`,
            avatar: undefined,
            name: `${hidden.length} more: ${listNames(hidden.map((p) => p.name))}`,
            tooltip: listNames(hidden.map((p) => p.name)),
            tint: "bg-muted text-muted-foreground",
          },
        ]
      : []),
  ];

  return (
    <div
      role="toolbar"
      aria-label={label}
      // Sized for the fanned stack up front, and every avatar is placed from
      // the center, so fanning grows both ways and nothing around it moves.
      style={{ width: (count - 1) * OPEN_STEP + SIZE, height: SIZE }}
      className={cn("relative", className)}
      onPointerEnter={(e) => {
        if (e.pointerType === "touch") return;
        hovered.current = true;
        update();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "touch") return;
        hovered.current = false;
        update();
      }}
      onFocus={(e) => {
        // A mouse click also focuses; only keyboard focus should hold it open.
        if (!e.target.matches(":focus-visible")) return;
        focused.current = true;
        update();
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        focused.current = false;
        update();
      }}
      onKeyDown={(e) => {
        const last = count - 1;
        const next =
          e.key === "ArrowRight"
            ? Math.min(active + 1, last)
            : e.key === "ArrowLeft"
              ? Math.max(active - 1, 0)
              : e.key === "Home"
                ? 0
                : e.key === "End"
                  ? last
                  : null;
        if (next === null) return;
        e.preventDefault();
        move(next);
      }}
    >
      {items.map((item, i) => (
        <Slot key={item.key} step={step} offset={i - mid}>
          <button
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            tabIndex={i === active ? 0 : -1}
            aria-label={item.name}
            onFocus={() => setActive(i)}
            className={cn(
              "group relative flex size-full touch-manipulation items-center justify-center rounded-full text-sm font-medium text-foreground ring-2 ring-background outline-hidden select-none",
              "transition-[translate,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-105 motion-safe:focus-visible:-translate-y-0.5 motion-safe:focus-visible:scale-105",
              "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground active:scale-[0.96]",
              // Line-drawn faces are black ink, so they sit on a light circle in
              // both themes, like a printed photo; initials keep the theme tints.
              item.avatar ? "bg-[oklch(0.97_0_0)]" : item.tint,
            )}
          >
            {item.avatar ? (
              <img
                src={item.avatar}
                alt=""
                width={SIZE}
                height={SIZE}
                draggable={false}
                className="size-full rounded-full"
              />
            ) : (
              <span aria-hidden>{item.text}</span>
            )}
            {/* Enters in 150ms, leaves in 100ms: the exit never holds the eye. */}
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 origin-bottom rounded-full bg-foreground px-2.5 py-1 text-xs font-medium whitespace-nowrap text-background",
                "invisible translate-y-0.5 scale-[0.97] opacity-0 transition-[opacity,scale,translate,visibility] duration-100 ease-[cubic-bezier(0.23,1,0.32,1)]",
                "group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-hover:duration-150",
                "group-focus-visible:visible group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 group-focus-visible:duration-150",
                "motion-reduce:translate-y-0 motion-reduce:scale-100",
              )}
            >
              {item.tooltip}
            </span>
          </button>
        </Slot>
      ))}
    </div>
  );
}

function Slot({
  step,
  offset,
  children,
}: {
  step: MotionValue<number>;
  offset: number;
  children: React.ReactNode;
}) {
  const x = useTransform(step, (s) => offset * s);
  return (
    <motion.div
      style={{ x, width: SIZE, marginLeft: -SIZE / 2 }}
      // Lifts whichever avatar is in use above its neighbours and their
      // tooltips.
      className="absolute top-0 left-1/2 h-full hover:z-10 focus-within:z-10"
    >
      {children}
    </motion.div>
  );
}

// Faces are "Notionists" by Zoish, CC0 1.0, stored in public/avatars.
const TEAM: Person[] = [
  { name: "Amara Okafor", avatar: "https://cdn.21st.dev/assets/mirror/21/21f93f62c6259f38aab8cbbb4dde803609ce3a2df8a02cfe0d216733dad96d5d.svg" },
  { name: "Jonas Weber", avatar: "https://cdn.21st.dev/assets/mirror/19/19fce02fd6ca886285bf65279744a28fb2543b4a5880e02e46f36249963c50f5.svg" },
  { name: "Mei Tanaka", avatar: "https://cdn.21st.dev/assets/mirror/70/7069471a59efca1b26d064d29e3363142371929316899634b8d012c15f452bb8.svg" },
  { name: "Rafael Costa", avatar: "https://cdn.21st.dev/assets/mirror/fa/fa51dc56dde808f8bba421d42f171ae232f607adb627b05dcbae51770f630e2f.svg" },
  { name: "Sara Lindqvist", avatar: "https://cdn.21st.dev/assets/mirror/21/21c25a74f36e07c56b4d68647342d3ab5a80db7e08b1265ea455a2319c05b8b5.svg" },
  { name: "Dev Patel" },
  { name: "Ines Moreau" },
  { name: "Tom Hughes" },
];

export default function AvatarStackDemo() {
  return <AvatarStack people={TEAM} label="Project members" />;
}


demo.tsx
import AvatarStackDemo from "@/components/ui/xevrion-avatar-stack";

export default function Demo() {
  return <AvatarStackDemo />;
}

```

Install NPM dependencies:
```bash
motion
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
