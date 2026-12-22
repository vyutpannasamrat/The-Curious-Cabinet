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
henry.tsx
'use client'

/**
 * Henry: a notebook-style portfolio hero. A typed greeting docks into a ruled nav, the copy fades up line by line,
 * a highlighter draws across a word, and (on laptops) a pencil sketch of the designer follows the cursor with a
 * rubber stamp pressed beside it.
 *
 * Dependencies: react, motion
 *
 * Usage:
 *   <Henry greeting='Hi, I’m Henry.' label='Who am I' headline={<>I design and build</>} sketch={{ poster, width: 1280, height: 720 }} />
 *
 * Fonts are not bundled. Provide "Courier Prime" on the host page; the component falls back to Courier New / monospace.
 */

import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { ComponentProps, CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, RefObject, SVGProps } from 'react'
import { AnimatePresence, LayoutGroup, LazyMotion, MotionConfig, animate, domMax, m, useInView, useMotionValue } from 'motion/react'

/* ---------------------------------------------------------------------------------------------------------------
 * Public types
 * ------------------------------------------------------------------------------------------------------------- */

export interface HenryNavItem {
  /** Link label. */
  label: string
  /** Keyboard shortcut letter, shown in brackets and bound to the link. */
  key: string
  /** Link target. */
  href: string
  /** Marks the link for the current page (underline stays drawn). */
  current?: boolean
}

export interface HenryAvatar {
  /** Image URL (or data URI). `null` shows a pencil-outline placeholder. */
  src: string | null
  /** Alt text. Leave empty for decorative portraits. */
  alt?: string
}

export interface HenryExperience {
  /** Badge label, e.g. a company name. */
  label: string
  /** Role shown in the card and read to screen readers. */
  role: string
  /** Period shown in the card and read to screen readers. */
  period: string
  /** Class name for the badge fill (`bg-nb-tag-freelance`, `bg-nb-tag-startup` or `bg-nb-tag-studio`). */
  chip: string
  /** Class name for the badge dot (`bg-nb-dot-freelance`, `bg-nb-dot-startup` or `bg-nb-dot-studio`). */
  dot: string
}

export interface HenryAsset {
  /** Image URL (or data URI). */
  src: string
  /** Intrinsic width in px. */
  width: number
  /** Intrinsic height in px. */
  height: number
}

export interface HenrySketch {
  /** Optional video URL. The cursor scrubs it. Without it, `poster` is shown as a still. */
  src?: string
  /** Still image shown before the video is ready, or instead of it when `src` is omitted. */
  poster?: string
  /** Intrinsic width in px. Default 1280 (the clip is 16:9). */
  width: number
  /** Intrinsic height in px. Default 720. */
  height: number
}

export interface HenryTiming {
  /** Seconds before the first key is typed. Default 0.5. */
  typeStart?: number
  /** Seconds per character. Default 0.075. */
  typeSpeed?: number
  /** Random extra seconds per key. Default 0.06. */
  typeJitter?: number
  /** Extra pause after "," and ".", seconds. Default 0.2. */
  typePause?: number
  /** Seconds the finished greeting rests before docking. Default 0.55. */
  typeHold?: number
  /** Seconds for the move into the nav. Default 1.1. */
  dock?: number
  /** Seconds before nav links appear, counted from docking. Default 0.55. */
  nav?: number
  /** Seconds between nav links. Default 0.08. */
  navStagger?: number
  /** Seconds before the first content line, counted from docking. Default 0.95. */
  content?: number
  /** Seconds between content lines. Default 0.16. */
  stagger?: number
  /** Seconds each line takes to arrive. Default 0.9. */
  reveal?: number
  /** Px each line rises. Default 14. */
  rise?: number
  /** Pause before the highlighter starts, seconds. Default 0.2. */
  marker?: number
  /** Seconds for one highlighter pass. Default 1.1. */
  markerDraw?: number
  /** Seconds before the drawing fades in. Default 1.9. */
  sketch?: number
  /** Seconds the drawing takes to fade in. Default 1.4. */
  sketchFade?: number
  /** Seconds after the drawing before the stamp lands. Default 0. */
  stamp?: number
}

export interface HenryScrub {
  /** Share of the hero's width the whole turn spreads across (1 = edge to edge). Default 1. */
  range?: number
  /** How quickly the frame catches up with the cursor, 0–1. Default 0.14. */
  ease?: number
  /** Flips the direction. Default false. */
  invert?: boolean
  /** Where the sketch rests: 0 first frame, 1 last, 0.5 facing you. Default 0.5. */
  restAt?: number
}

export interface HenryPlacement {
  /** Where the subject sits across the hero, % of its width. Default 75. */
  x?: number
  /** Which part survives a wide crop, 0 keeps the top. Default 35. */
  y?: number
  /** Where the subject is inside the clip, % of its width. Default 72.3. */
  subjectX?: number
}

export interface HenryStamp extends HenryAsset {
  /** Where the stamp's circle is centred across the clip, %. Default 88. */
  x?: number
  /** Where the stamp's circle is centred down the clip, %. Default 85. */
  y?: number
  /** Width of the whole stamp, % of the clip's width. Default 19. */
  size?: number
  /** Degrees it lands at. Default -10. */
  rotate?: number
}

export interface HenryAvatarHover {
  /** Px each avatar moves apart from its neighbour. Default 12. */
  spread?: number
  /** Px the hovered one rises. Default 4. */
  lift?: number
  /** Scale of the hovered one. Default 1.12. */
  scale?: number
  /** Degrees it tips, alternating. Default 4. */
  tilt?: number
}

export interface HenryCursor {
  /** Screen px per cursor pixel. Default 1.5. */
  pixel?: number
  /** Growth over the buttons. Default 1.25. */
  ctaScale?: number
}

export interface HenryProps {
  /** Greeting typed on load, then docked into the nav. Empty skips the typing. */
  greeting?: string
  /** Small uppercase label above the headline. */
  label?: string
  /** Headline content; use `<br />` and `MarkerHighlight` inside it. */
  headline?: ReactNode
  /** Paragraph under the headline; use `ExperienceBadge` and `SoftBreak` inside it. */
  description?: ReactNode
  /** Primary button. Omit to hide it. */
  primaryAction?: { label: string; href: string }
  /** Secondary link with a pen underline. Omit to hide it. */
  secondaryAction?: { label: string; href: string }
  /** Availability line next to the avatars. */
  status?: string
  /** Navigation links. */
  nav?: HenryNavItem[]
  /** Round portraits beside the status. */
  avatars?: HenryAvatar[]
  /** Intrinsic size of the portrait files in px (square). Default 160. */
  avatarSize?: number
  /** Pencil sketch background (laptops and wider with a fine pointer). */
  sketch?: HenrySketch
  /** Rubber stamp image and placement, drawn on the sketch. */
  stamp?: HenryStamp
  /** Where the sketch sits in the hero. */
  placement?: HenryPlacement
  /** Cursor scrubbing of the sketch. */
  scrub?: HenryScrub
  /** Avatar hover behaviour. */
  avatarHover?: HenryAvatarHover
  /** Pixel cursor sizing. */
  cursor?: HenryCursor
  /** Entrance timings. */
  timing?: HenryTiming
  /** Strength of the paper texture, 0–1. Default 0.45. */
  grain?: number
  /** Force reduced motion on or off. Defaults to the user's `prefers-reduced-motion` setting. */
  reducedMotion?: boolean
  /** Extra classes for the root element. */
  className?: string
}

/* ---------------------------------------------------------------------------------------------------------------
 * Defaults
 * ------------------------------------------------------------------------------------------------------------- */

const DEFAULT_TIMING = {
  typeStart: 0.5,
  typeSpeed: 0.075,
  typeJitter: 0.06,
  typePause: 0.2,
  typeHold: 0.55,
  dock: 1.1,
  nav: 0.55,
  navStagger: 0.08,
  content: 0.95,
  stagger: 0.16,
  reveal: 0.9,
  rise: 14,
  marker: 0.2,
  markerDraw: 1.1,
  sketch: 1.9,
  sketchFade: 1.4,
  stamp: 0
}

const DEFAULT_SCRUB = { range: 1, ease: 0.14, invert: false, restAt: 0.5 }
const DEFAULT_PLACEMENT = { x: 75, y: 35, subjectX: 72.3 }
const DEFAULT_STAMP = { x: 88, y: 85, size: 19, rotate: -10 }
const DEFAULT_AVATAR_HOVER = { spread: 12, lift: 4, scale: 1.12, tilt: 4 }
const DEFAULT_CURSOR = { pixel: 1.5, ctaScale: 1.25 }
const DEFAULT_SKETCH_SIZE = { width: 1280, height: 720 }

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const

const SKETCH_QUERY = '(min-width: 1024px) and (min-aspect-ratio: 4/3) and (hover: hover) and (pointer: fine)'
const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const CLICKABLE = 'a[href], button, [role="button"], summary, label'

// One 1×1 square per pixel for the old-computer cursors
const ARROW = {
  hotspot: [0, 0],
  rows: [
    'X...........',
    'XX..........',
    'XOX.........',
    'XOOX........',
    'XOOOX.......',
    'XOOOOX......',
    'XOOOOOX.....',
    'XOOOOOOX....',
    'XOOOOOOOX...',
    'XOOOOOOOOX..',
    'XOOOOOOOOOX.',
    'XOOOOOOXXXXX',
    'XOOOXOOX....',
    'XOOXXOOX....',
    'XOX..XOOX...',
    'XX...XOOX...',
    'X.....XOOX..',
    '......XOOX..',
    '.......XX...'
  ]
}

const HAND = {
  hotspot: [5, 0],
  rows: [
    '.....XX.........',
    '....XOOX........',
    '....XOOX........',
    '....XOOX........',
    '....XOOX........',
    '....XOOXXX......',
    '....XOOXOOXXX...',
    '....XOOXOOXOOXX.',
    '.XX.XOOXOOXOOXOX',
    'XOOXXOOOOOOOOOOX',
    'XOOOOOOOOOOOOOOX',
    '.XOOOOOOOOOOOOOX',
    '..XOOOOOOOOOOOOX',
    '..XOOOOOOOOOOOX.',
    '...XOOOOOOOOOOX.',
    '...XOOOOOOOOOX..',
    '....XOOOOOOOOX..',
    '....XXXXXXXXXX..'
  ]
}

const draw = ({ rows, hotspot }: { rows: string[]; hotspot: number[] }) => {
  const pixels = (mark: string) =>
    rows.flatMap((row, y) => [...row].map((cell, x) => (cell === mark ? `M${x} ${y}h1v1h-1z` : ''))).join('')

  return {
    width: rows[0]?.length ?? 0,
    height: rows.length,
    hx: hotspot[0] ?? 0,
    hy: hotspot[1] ?? 0,
    ink: pixels('X'),
    fill: pixels('O')
  }
}

const CURSOR_SPRITES = { arrow: draw(ARROW), hand: draw(HAND) }

const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

// One frame of the clip. A smaller difference resolves to the frame already on screen, so it isn't worth a seek.
const FRAME = 1 / 30

/* ---------------------------------------------------------------------------------------------------------------
 * Scoped styles
 * ------------------------------------------------------------------------------------------------------------- */

const HENRY_CSS = `
.nb-root {
  --color-nb-paper: #f1ebe1;
  --color-nb-ink: #1f1b16;
  --color-nb-muted: #4b433a;
  --color-nb-label: #a27b54;
  --color-nb-rule: #cbc1b2;
  --color-nb-highlight: #ffae21;
  --color-nb-card: #faf6ee;
  --color-nb-live: #5a9a4e;
  --color-nb-tag-freelance: #efdfbf;
  --color-nb-dot-freelance: #c99a45;
  --color-nb-tag-startup: #f0cfc6;
  --color-nb-dot-startup: #cf5f4c;
  --color-nb-tag-studio: #d6dcdf;
  --color-nb-dot-studio: #6f7d86;
  --font-nb-mono: 'Courier Prime', 'Courier New', ui-monospace, monospace;
  --nb-gutter: 20px;
}

/* The brand's colour and font utilities, defined here so the class names the markup uses resolve on any host */
.nb-root.font-nb-mono, .nb-root .font-nb-mono { font-family: var(--font-nb-mono); }
.nb-root.text-nb-ink, .nb-root .text-nb-ink { color: var(--color-nb-ink); }
.nb-root .text-nb-muted { color: var(--color-nb-muted); }
.nb-root .text-nb-label { color: var(--color-nb-label); }
.nb-root .bg-nb-rule { background-color: var(--color-nb-rule); }
.nb-root .bg-nb-tag-freelance { background-color: var(--color-nb-tag-freelance); }
.nb-root .bg-nb-dot-freelance { background-color: var(--color-nb-dot-freelance); }
.nb-root .bg-nb-tag-startup { background-color: var(--color-nb-tag-startup); }
.nb-root .bg-nb-dot-startup { background-color: var(--color-nb-dot-startup); }
.nb-root .bg-nb-tag-studio { background-color: var(--color-nb-tag-studio); }
.nb-root .bg-nb-dot-studio { background-color: var(--color-nb-dot-studio); }

@media (min-width: 640px) {
  .nb-root {
    --nb-gutter: 40px;
  }
}

@media (min-width: 1024px) {
  .nb-root {
    --nb-gutter: clamp(48px, 5.9vw, 112px);
  }
}

.nb-gutter {
  padding-inline: var(--nb-gutter);
}

.nb-paper {
  background-color: var(--color-nb-paper);
}

.nb-paper::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  opacity: var(--nb-grain);
  pointer-events: none;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.36 0 0 0 0 0.29 0 0 0 0 0.2 0 0 0 0.16 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E"),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='520' height='520'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.012 0.05' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.42 0 0 0 0 0.3 0 0 0 0.09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E");
  background-size:
    240px 240px,
    520px 520px;
}

[data-pixel-cursor],
[data-pixel-cursor] * {
  cursor: none;
}

.nb-nav {
  padding-top: clamp(20px, 3.6dvh, 40px);
  font-size: clamp(0.875rem, 0.8rem + 0.2vw, 1.0625rem);
}

.nb-nav-row {
  min-height: 2.75em;
}

.nb-nav-link {
  position: relative;
  display: inline-block;
  padding-block: 0.75em;
}

.nb-nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.45em;
  height: 1.5px;
  background: currentColor;
  scale: 0 1;
  transform-origin: left;
  transition: scale 350ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nb-nav-link:hover::after,
.nb-nav-link[aria-current='page']::after {
  scale: 1 1;
}

.nb-nav-link:focus-visible {
  outline: 1.5px solid currentColor;
  outline-offset: 2px;
}

.nb-key {
  margin-left: 0.4em;
  font-size: 0.78em;
  color: var(--color-nb-muted);
}

.nb-rule {
  height: 1px;
  margin-top: clamp(8px, 1.4dvh, 16px);
  background: var(--color-nb-rule);
  transform-origin: left;
}

.nb-greeting {
  white-space: nowrap;
}

.nb-greeting-intro {
  position: absolute;
  z-index: 20;
  bottom: 100%;
  left: 0;
  margin-bottom: clamp(12px, 3dvh, 32px);
  font-size: clamp(1.5rem, 1rem + 1.6vw, 2.4rem);
}

.nb-caret {
  display: inline-block;
  vertical-align: -0.15em;
  margin-left: 0.08em;
  width: 0.5em;
  height: 1em;
  background: currentColor;
  animation: nb-blink 1s steps(1) infinite;
}

@keyframes nb-blink {
  50% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nb-caret {
    animation: none;
  }
}

.nb-body {
  padding-block: clamp(32px, 6dvh, 72px);
}

.nb-label {
  display: flex;
  align-items: center;
  gap: 1em;
  font-size: clamp(0.8rem, 0.75rem + 0.2vw, 0.95rem);
  letter-spacing: 0.08em;
}

.nb-title {
  margin-top: clamp(18px, 3.4dvh, 18px);
  font-size: clamp(1.9rem, 0.6rem + 3.4vw, 4.2rem);
  line-height: 1.12;
  letter-spacing: -0.02em;
}

.nb-lede {
  max-width: 46rem;
  margin-top: clamp(18px, 4dvh, 18px);
  font-size: clamp(0.875rem, 0.78rem + 0.3vw, 1.05rem);
  line-height: 2.15;
}

.nb-actions {
  margin-top: clamp(18px, 4.6dvh, 18px);
}

.nb-status {
  margin-top: clamp(36px, 8dvh, 96px);
  font-size: 0.9em;
}

.nb-marker {
  position: absolute;
  z-index: -1;
  left: -0.12em;
  right: -0.1em;
  top: 0.21em;
  bottom: 0.25em;
  color: var(--color-nb-highlight);
  opacity: 0.55;
}

.nb-enter {
  opacity: 0;
}

[data-docked] .nb-enter {
  animation: nb-rise-in var(--nb-reveal) var(--nb-ease) calc(var(--nb-content) + var(--nb-i) * var(--nb-stagger)) both;
}

.nb-marker {
  clip-path: polygon(0% 0%, 0% 0%, -10% 100%, 0% 100%);
}

[data-docked] .nb-marker {
  animation: nb-marker-draw var(--nb-marker-draw) cubic-bezier(0.4, 0, 0.3, 1)
    calc(var(--nb-content) + var(--nb-stagger) + var(--nb-reveal) + var(--nb-marker-pause)) both;
}

@keyframes nb-rise-in {
  from {
    opacity: 0;
    translate: 0 var(--nb-rise);
  }

  to {
    opacity: 1;
    translate: none;
  }
}

@keyframes nb-marker-draw {
  from {
    clip-path: polygon(0% 0%, 0% 0%, -10% 100%, 0% 100%);
  }

  to {
    clip-path: polygon(0% 0%, 110% 0%, 100% 100%, 0% 100%);
  }
}

@keyframes nb-fade-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-docked] .nb-enter {
    animation-name: nb-fade-in;
  }
}

.nb-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.55em;
  padding: 0.1em 0.7em;
  border-radius: 2px;
  line-height: 1.7;
  color: var(--color-nb-ink);
  transition:
    translate 200ms ease-out,
    box-shadow 200ms ease-out;
}

.nb-tag:hover,
.nb-tag:focus-visible {
  translate: 0 -1px;
  box-shadow: 0 2px 0 rgb(31 27 22 / 0.12);
}

.nb-tag:focus-visible {
  outline: 1.5px solid var(--color-nb-ink);
  outline-offset: 2px;
}

.nb-tag-dot {
  width: 0.45em;
  height: 0.45em;
  flex: none;
  border-radius: 999px;
}

.nb-pop {
  position: absolute;
  z-index: 30;
  left: 50%;
  bottom: calc(100% + 12px);
  translate: -50% 0;
  margin-left: var(--nb-pop-shift, 0px);
  display: block;
  width: max-content;
  max-width: 17rem;
  padding: 12px 16px 13px;
  border: 1px solid rgb(31 27 22 / 0.14);
  border-radius: 3px;
  background: var(--color-nb-card);
  box-shadow: 0 12px 28px -16px rgb(60 40 20 / 0.4);
  font-size: 12.5px;
  line-height: 1.5;
  text-align: left;
  white-space: normal;
  pointer-events: none;
}

.nb-pop-head {
  display: flex;
  align-items: center;
  gap: 0.6em;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-nb-label);
}

.nb-pop-line {
  position: relative;
  display: block;
  margin-top: 9px;
  padding-left: 18px;
}

.nb-pop-line::before {
  content: '';
  position: absolute;
  left: 3px;
  top: 0.75em;
  bottom: 0.75em;
  width: 1px;
  background: var(--color-nb-rule);
}

.nb-pop-role,
.nb-pop-period {
  position: relative;
  display: block;
}

.nb-pop-role {
  font-weight: 700;
  color: var(--color-nb-ink);
}

.nb-pop-period {
  margin-top: 4px;
  color: var(--color-nb-muted);
}

.nb-pop-role::before,
.nb-pop-period::before {
  content: '';
  position: absolute;
  left: -18px;
  top: 0.5em;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  border: 1px solid var(--color-nb-ink);
  background: var(--color-nb-card);
}

.nb-pop-role::before {
  background: var(--color-nb-ink);
}

.nb-pop-caret {
  position: absolute;
  top: 100%;
  left: calc(50% - var(--nb-pop-shift, 0px));
  width: 10px;
  height: 10px;
  border-right: 1px solid rgb(31 27 22 / 0.14);
  border-bottom: 1px solid rgb(31 27 22 / 0.14);
  background: var(--color-nb-card);
  translate: -50% -50%;
  rotate: 45deg;
}

.nb-button {
  display: inline-flex;
  align-items: center;
  gap: 0.8em;
  padding: 0.95em 2.1em;
  border-radius: 2px;
  background: var(--color-nb-ink);
  color: var(--color-nb-paper);
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 1px 0 rgb(0 0 0 / 0.25);
  transition: background-color 200ms ease-out;
}

.nb-button:hover {
  background: #2e2821;
}

.nb-button-arrow {
  transition: translate 250ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nb-button:hover .nb-button-arrow {
  translate: 2px -2px;
}

.nb-link {
  position: relative;
  display: inline-block;
  padding-block: 0.75em;
  font-weight: 700;
}

.nb-button:focus-visible,
.nb-link:focus-visible {
  outline: 1.5px solid var(--color-nb-ink);
  outline-offset: 3px;
}

.nb-underline {
  position: absolute;
  left: -2%;
  bottom: 0.25em;
  width: 104%;
  height: 0.55em;
  overflow: visible;
}

.nb-underline path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 450ms cubic-bezier(0.65, 0, 0.35, 1);
}

.nb-link:hover .nb-underline path,
.nb-link:focus-visible .nb-underline path {
  stroke-dashoffset: 0;
}

.nb-link:hover .nb-underline path + path,
.nb-link:focus-visible .nb-underline path + path {
  transition-delay: 110ms;
}

@media (prefers-reduced-motion: reduce) {
  .nb-underline path {
    transition: none;
  }
}

.nb-live {
  position: relative;
  width: 8px;
  height: 8px;
  flex: none;
  border-radius: 999px;
  background: var(--color-nb-live);
  color: var(--color-nb-live);
}

.nb-live::before,
.nb-live::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: currentColor;
  opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .nb-live {
    animation: nb-thump 1.6s ease-in-out infinite;
  }

  .nb-live::before,
  .nb-live::after {
    animation: nb-ring 1.6s cubic-bezier(0, 0, 0.2, 1) infinite;
  }

  .nb-live::after {
    animation-delay: 0.28s;
  }
}

@keyframes nb-thump {
  0%,
  45%,
  100% {
    scale: 1;
  }

  10% {
    scale: 1.25;
  }

  20% {
    scale: 1;
  }

  30% {
    scale: 1.15;
  }
}

@keyframes nb-ring {
  0% {
    opacity: 0.45;
    scale: 1;
  }

  60%,
  100% {
    opacity: 0;
    scale: 3;
  }
}

.nb-avatar {
  position: relative;
  display: block;
  width: clamp(40px, 3.2vw, 52px);
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 999px;
  border: 2px solid var(--color-nb-paper);
  background: #e3d9ca;
  color: var(--color-nb-muted);
  box-shadow: 0 0 0 1px rgb(31 27 22 / 0.28);
  transition: box-shadow 250ms ease-out;
}

.nb-avatar + .nb-avatar {
  margin-left: -8px;
}

.nb-avatar:hover {
  box-shadow:
    0 0 0 1px rgb(31 27 22 / 0.35),
    0 8px 16px -8px rgb(60 40 20 / 0.45);
}

.nb-sketch-frame {
  position: absolute;
  inset: 0;
  container-type: size;
  pointer-events: none;
}

.nb-sketch {
  --nb-clip-w: max(100cqw, 100cqh * 16 / 9);
  --nb-clip-h: calc(var(--nb-clip-w) * 9 / 16);
  --nb-clip-left: clamp(
    100cqw - var(--nb-clip-w),
    var(--nb-sketch-x) * 1cqw - var(--nb-subject-x) * var(--nb-clip-w) / 100,
    0px
  );

  position: absolute;
  width: var(--nb-clip-w);
  height: var(--nb-clip-h);
  left: var(--nb-clip-left);
  top: calc((100cqh - var(--nb-clip-h)) * var(--nb-sketch-y) / 100);
}

.nb-sketch video,
.nb-sketch > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
}

.nb-stamp {
  --nb-stamp-w: calc(var(--nb-clip-w) * var(--nb-stamp-size) / 100);
  --nb-stamp-cx: min(
    var(--nb-clip-w) * var(--nb-stamp-x) / 100,
    100cqw - var(--nb-clip-left) - var(--nb-stamp-w) * 0.29 - 16px
  );

  position: absolute;
  width: var(--nb-stamp-w);
  aspect-ratio: 3 / 2;
  left: calc(var(--nb-stamp-cx) - var(--nb-stamp-w) * 0.36);
  top: calc(var(--nb-stamp-y) * 1% - var(--nb-stamp-size) * 1.1852 * 0.48%);
  transform-origin: 36% 48%;
  mix-blend-mode: multiply;
}

.nb-cursor {
  position: fixed;
  z-index: 60;
  left: 0;
  top: 0;
  pointer-events: none;
}

.nb-cursor-art {
  display: block;
  overflow: visible;
}
`

/* ---------------------------------------------------------------------------------------------------------------
 * Shared state
 * ------------------------------------------------------------------------------------------------------------- */

type Resolved = {
  timing: typeof DEFAULT_TIMING
  scrub: typeof DEFAULT_SCRUB
  placement: typeof DEFAULT_PLACEMENT
  stamp: typeof DEFAULT_STAMP
  avatarHover: typeof DEFAULT_AVATAR_HOVER
  cursor: typeof DEFAULT_CURSOR
}

type HenryContextType = {
  cfg: Resolved
  greeting: string
  nav: HenryNavItem[]
  avatars: HenryAvatar[]
  avatarSize: number
  sketch: HenrySketch | undefined
  stampAsset: HenryAsset | undefined
  reduce: boolean
}

const HenryContext = createContext< HenryContextType | null >(null)

const useHenry = () => {
  const context = useContext(HenryContext)

  if (!context) throw new Error('useHenry must be used inside Henry')

  return context
}

// False on the server and the first client render, then the real answer, so the markup hydrates without a mismatch
const useMediaQuery = (query: string) => {
  return useSyncExternalStore(
    onChange => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

// A callback that always calls the latest function without re-running the effects that use it
const useLatest = < T extends (...args: never[]) => unknown >(fn: T) => {
  const ref = useRef(fn)

  useEffect(() => {
    ref.current = fn
  })

  return ref
}

/* ---------------------------------------------------------------------------------------------------------------
 * Inline art
 * ------------------------------------------------------------------------------------------------------------- */

const PenUnderline = (props: SVGProps< SVGSVGElement >) => {
  return (
    <svg viewBox='0 0 120 10' preserveAspectRatio='none' aria-hidden {...props}>
      <path
        d='M2 5.5 C 30 3.2, 70 3.4, 118 4.6'
        pathLength={1}
        fill='none'
        stroke='currentColor'
        strokeWidth='1.4'
        strokeLinecap='round'
      />
      <path
        d='M8 8.2 C 40 6.8, 80 7, 112 7.6'
        pathLength={1}
        fill='none'
        stroke='currentColor'
        strokeWidth='1'
        strokeLinecap='round'
        opacity='0.7'
      />
    </svg>
  )
}

const AvatarPlaceholder = (props: SVGProps< SVGSVGElement >) => {
  return (
    <svg viewBox='0 0 40 40' aria-hidden {...props}>
      <circle cx='20' cy='16' r='6.5' fill='none' stroke='currentColor' strokeWidth='1.2' />
      <path d='M8.5 35 C 10 27, 30 27, 31.5 35' fill='none' stroke='currentColor' strokeWidth='1.2' />
    </svg>
  )
}

const MarkerStroke = (props: SVGProps< SVGSVGElement >) => {
  const filterId = `nb-ink${useId().replace(/[^\w-]/g, '')}`

  return (
    <svg viewBox='0 0 300 60' preserveAspectRatio='none' aria-hidden {...props}>
      <defs>
        <filter id={filterId} x='-3%' y='-15%' width='106%' height='130%' colorInterpolationFilters='sRGB'>
          <feTurbulence type='fractalNoise' baseFrequency='0.004 0.35' numOctaves={2} seed={4} result='streaks' />
          <feColorMatrix
            in='streaks'
            type='matrix'
            values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.4'
            result='grain'
          />
          <feComposite in='SourceGraphic' in2='grain' operator='in' result='inked' />
          <feTurbulence type='fractalNoise' baseFrequency='0.04 0.08' numOctaves={2} seed={9} result='wobble' />
          <feDisplacementMap in='inked' in2='wobble' scale={4} xChannelSelector='R' yChannelSelector='G' />
        </filter>
      </defs>
      <path
        d='M14 5 C 90 3, 200 2, 297 4 L 289 56 C 190 58, 90 58, 3 56 Z'
        fill='currentColor'
        filter={`url(#${filterId})`}
      />
    </svg>
  )
}

type PixelCursorProps = ComponentProps< typeof m.svg > & {
  sprite: keyof typeof CURSOR_SPRITES
  pixel: number
}

const PixelCursorArt = ({ sprite, pixel, ...props }: PixelCursorProps) => {
  const art = CURSOR_SPRITES[sprite]

  return (
    <m.svg
      viewBox={`0 0 ${art.width} ${art.height}`}
      width={art.width * pixel}
      height={art.height * pixel}
      shapeRendering='crispEdges'
      aria-hidden
      {...props}
    >
      <path d={art.ink} fill='currentColor' />
      <path d={art.fill} fill='white' />
    </m.svg>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Exported helpers for the headline and description
 * ------------------------------------------------------------------------------------------------------------- */

/** A highlighter pen dragged across the word, drawn once the heading has landed. */
export const MarkerHighlight = ({ children }: { children: ReactNode }) => {
  return (
    <span className='relative isolate inline-block'>
      <span aria-hidden className='nb-marker'>
        <MarkerStroke className='block size-full overflow-visible' />
      </span>

      {children}
    </span>
  )
}

/** A line break that only applies on extra-large screens. */
export const SoftBreak = () => <br className='hidden xl:inline' />

/** Holds its children together so a trailing comma never starts a line. */
export const NoWrap = ({ children }: { children: ReactNode }) => <span className='whitespace-nowrap'>{children}</span>

// Px kept clear of the screen edge
const EDGE = 12

const ExperiencePopup = ({ item }: { item: HenryExperience }) => {
  const cardRef = useRef< HTMLSpanElement >(null)

  // Centred over the badge, unless that would run off the screen: then it is nudged in and its point shifted back
  useLayoutEffect(() => {
    const card = cardRef.current

    if (!card) return

    const box = card.getBoundingClientRect()
    const shift = Math.max(0, EDGE - box.left) - Math.max(0, box.right - (window.innerWidth - EDGE))

    card.style.setProperty('--nb-pop-shift', `${shift}px`)
  }, [])

  return (
    <m.span
      ref={cardRef}
      aria-hidden
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4, transition: { duration: 0.18 } }}
      transition={{ duration: 0.32, ease: EASE_OUT }}
      className='nb-pop font-nb-mono'
    >
      <span className='nb-pop-head'>
        <span className={cn('nb-tag-dot', item.dot)} />
        {item.label}
      </span>
      <span className='nb-pop-line'>
        <span className='nb-pop-role'>{item.role}</span>
        <span className='nb-pop-period'>{item.period}</span>
      </span>
      <span className='nb-pop-caret' />
    </m.span>
  )
}

/** A small document label inside the description. Hover or focus shows its card; a tap does on touch. */
export const ExperienceBadge = ({ item }: { item: HenryExperience }) => {
  const [open, setOpen] = useState(false)

  const wrapRef = useRef< HTMLSpanElement >(null)
  const pointerType = useRef('mouse')

  const descriptionId = useId()

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleButtonPointerDown = (event: ReactPointerEvent< HTMLButtonElement >) => {
    pointerType.current = event.pointerType
  }

  const handlePointerEnter = (event: ReactPointerEvent< HTMLButtonElement >) => {
    if (event.pointerType === 'mouse') setOpen(true)
  }

  const handlePointerLeave = (event: ReactPointerEvent< HTMLButtonElement >) => {
    if (event.pointerType === 'mouse') setOpen(false)
  }

  const handleClick = () => {
    if (pointerType.current !== 'mouse') setOpen(true)
  }

  return (
    <span ref={wrapRef} className='relative inline-block'>
      <button
        type='button'
        aria-describedby={descriptionId}
        onPointerDown={handleButtonPointerDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={handleClick}
        className={cn('nb-tag', item.chip)}
      >
        <span aria-hidden className={cn('nb-tag-dot', item.dot)} />
        {item.label}
      </button>

      {/* What the card says, for screen readers; always present, unlike the card. */}
      <span id={descriptionId} className='sr-only'>
        {item.role}, {item.period}
      </span>

      <AnimatePresence>{open && <ExperiencePopup item={item} />}</AnimatePresence>
    </span>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Parts of the hero
 * ------------------------------------------------------------------------------------------------------------- */

const AvatarStack = () => {
  const { avatars, avatarSize, cfg } = useHenry()
  const AVATAR_HOVER = cfg.avatarHover
  const middle = (avatars.length - 1) / 2

  const [spread, setSpread] = useState(false)
  const [active, setActive] = useState< number | null >(null)

  return (
    <span
      onPointerEnter={() => setSpread(true)}
      onPointerLeave={() => {
        setSpread(false)
        setActive(null)
      }}
      className='flex items-center'
    >
      {avatars.map((avatar, index) => {
        const lifted = active === index

        return (
          <m.span
            key={index}
            onPointerEnter={() => setActive(index)}
            onPointerLeave={() => setActive(current => (current === index ? null : current))}
            animate={{
              x: spread ? (index - middle) * AVATAR_HOVER.spread : 0,
              y: lifted ? -AVATAR_HOVER.lift : 0,
              scale: lifted ? AVATAR_HOVER.scale : 1,
              rotate: lifted ? (index % 2 ? AVATAR_HOVER.tilt : -AVATAR_HOVER.tilt) : 0
            }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            style={{ zIndex: lifted ? 10 : undefined }}
            className='nb-avatar'
          >
            {avatar.src ? (
              <img
                src={avatar.src}
                alt={avatar.alt ?? ''}
                width={avatarSize}
                height={avatarSize}
                loading='lazy'
                decoding='async'
                className='absolute inset-0 size-full object-cover'
              />
            ) : (
              <AvatarPlaceholder className='size-full' />
            )}
          </m.span>
        )
      })}
    </span>
  )
}

const TypedGreeting = ({ onDone }: { onDone: () => void }) => {
  const { greeting, cfg } = useHenry()
  const TIMING = cfg.timing
  const [count, setCount] = useState(0)
  const finish = useLatest(onDone)

  useEffect(() => {
    const text = greeting
    let timer = 0

    const type = (next: number) => {
      setCount(next)

      if (next === text.length) {
        timer = window.setTimeout(() => finish.current(), TIMING.typeHold * 1000)

        return
      }

      // Irregular gaps, and a breath after punctuation, read as a hand typing
      const pause = /[,.]/.test(text[next - 1] ?? '') ? TIMING.typePause : 0
      const delay = TIMING.typeSpeed + Math.random() * TIMING.typeJitter + pause

      timer = window.setTimeout(() => type(next + 1), delay * 1000)
    }

    timer = window.setTimeout(() => type(1), TIMING.typeStart * 1000)

    return () => clearTimeout(timer)
  }, [greeting, TIMING, finish])

  return (
    <m.span layoutId='nb-greeting' aria-hidden className='nb-greeting nb-greeting-intro'>
      <span className='invisible'>{greeting}</span>
      <span className='absolute inset-0'>
        {greeting.slice(0, count)}
        <span className='nb-caret' />
      </span>
    </m.span>
  )
}

const Navbar = ({ docked }: { docked: boolean }) => {
  const { greeting, nav, cfg } = useHenry()
  const TIMING = cfg.timing
  const listRef = useRef< HTMLUListElement >(null)

  // The letters in brackets are real shortcuts
  useEffect(() => {
    if (!docked) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
      if ((event.target as Element | null)?.closest('input, textarea, select, [contenteditable="true"]')) return

      listRef.current?.querySelector< HTMLAnchorElement >(`[data-key="${event.key.toLowerCase()}"]`)?.click()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [docked])

  return (
    <header className='nb-nav nb-gutter relative z-20'>
      <div className='nb-nav-row flex items-center justify-between gap-6'>
        <span>
          {docked && greeting && (
            <m.span
              layoutId='nb-greeting'
              transition={{ layout: { duration: TIMING.dock, ease: EASE_IN_OUT } }}
              className='nb-greeting inline-block'
            >
              {greeting}
            </m.span>
          )}
        </span>

        <m.nav
          aria-label='Primary'
          initial='hidden'
          animate={docked ? 'shown' : 'hidden'}
          variants={{ shown: { transition: { delayChildren: TIMING.nav, staggerChildren: TIMING.navStagger } } }}
        >
          <ul ref={listRef} className='flex items-center gap-5 sm:gap-10'>
            {nav.map(link => (
              <m.li
                key={link.key}
                variants={{
                  hidden: { opacity: 0, y: -6 },
                  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } }
                }}
              >
                <a
                  href={link.href}
                  data-key={link.key}
                  aria-keyshortcuts={link.key}
                  aria-current={link.current ? 'page' : undefined}
                  className='nb-nav-link'
                >
                  {link.label}
                  <span aria-hidden className='nb-key hidden sm:inline'>
                    [{link.key.toUpperCase()}]
                  </span>
                </a>
              </m.li>
            ))}
          </ul>
        </m.nav>
      </div>

      <m.div
        aria-hidden
        initial={{ scaleX: 0 }}
        animate={docked ? { scaleX: 1 } : undefined}
        transition={{ delay: TIMING.nav, duration: 1.2, ease: EASE_OUT }}
        className='nb-rule'
      />
    </header>
  )
}

type HeroContentProps = {
  greetingNode: ReactNode
  label: string
  headline: ReactNode
  description: ReactNode
  status: string
  primaryAction?: { label: string; href: string }
  secondaryAction?: { label: string; href: string }
}

// Each line's place in the entrance order. The entrance itself is CSS, so lines are hidden from the first paint
const order = (index: number) => ({ '--nb-i': index }) as CSSProperties

const HeroContent = ({ greetingNode, label, headline, description, status, primaryAction, secondaryAction }: HeroContentProps) => {
  return (
    <div className='nb-body nb-gutter relative z-10 flex flex-1 items-center'>
      <div className='relative w-full lg:w-[58%] xl:w-[54%]'>
        {greetingNode}

        {label && (
          <p className='nb-label nb-enter text-nb-label uppercase' style={order(0)}>
            {label}
          </p>
        )}

        {headline && (
          <h1 className='nb-title nb-enter text-nb-ink font-bold' style={order(1)}>
            {headline}
          </h1>
        )}

        {description && (
          <p className='nb-lede nb-enter text-nb-muted' style={order(2)}>
            {description}
          </p>
        )}

        {(primaryAction || secondaryAction) && (
          <div className='nb-actions nb-enter flex flex-wrap items-center gap-x-10 gap-y-4' style={order(3)}>
            {primaryAction && (
              <a href={primaryAction.href} data-cursor='cta' className='nb-button'>
                {primaryAction.label}
                <span aria-hidden className='nb-button-arrow'>
                  ↗
                </span>
              </a>
            )}
            {secondaryAction && (
              <a href={secondaryAction.href} data-cursor='cta' className='nb-link text-nb-ink'>
                {secondaryAction.label}
                <PenUnderline className='nb-underline' />
              </a>
            )}
          </div>
        )}

        <div className='nb-status nb-enter flex items-center gap-5' style={order(4)}>
          <AvatarStack />
          <span aria-hidden className='bg-nb-rule h-7 w-px' />
          <p className='text-nb-muted flex items-center gap-3'>
            <span aria-hidden className='nb-live' />
            {status}
          </p>
        </div>
      </div>
    </div>
  )
}

const PixelCursor = ({ areaRef }: { areaRef: RefObject< HTMLElement | null > }) => {
  const { cfg } = useHenry()
  const CURSOR = cfg.cursor

  const [inside, setInside] = useState(false)
  const [overLink, setOverLink] = useState(false)
  const [overCta, setOverCta] = useState(false)
  const [pressed, setPressed] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)

  const spriteName = overLink ? 'hand' : 'arrow'
  const sprite = CURSOR_SPRITES[spriteName]
  const scale = pressed ? 0.9 : overCta ? CURSOR.ctaScale : 1

  // The margins pull the sprite back so its hotspot, not its corner, is on the pointer, and it scales around it
  const hotspotStyle = {
    marginLeft: -sprite.hx * CURSOR.pixel,
    marginTop: -sprite.hy * CURSOR.pixel,
    transformOrigin: `${sprite.hx * CURSOR.pixel}px ${sprite.hy * CURSOR.pixel}px`
  }

  useEffect(() => {
    const area = areaRef.current

    if (!area) return

    const handlePointerMove = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)

      const target = event.target as Element | null

      setOverLink(Boolean(target?.closest(CLICKABLE)))
      setOverCta(Boolean(target?.closest('[data-cursor="cta"]')))
      setInside(true)
    }

    const handlePointerLeave = () => setInside(false)
    const handlePointerDown = () => setPressed(true)
    const handlePointerUp = () => setPressed(false)

    area.addEventListener('pointermove', handlePointerMove)
    area.addEventListener('pointerleave', handlePointerLeave)
    area.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      area.removeEventListener('pointermove', handlePointerMove)
      area.removeEventListener('pointerleave', handlePointerLeave)
      area.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [areaRef, x, y])

  return (
    <m.div aria-hidden style={{ x, y }} className='nb-cursor'>
      <PixelCursorArt
        sprite={spriteName}
        pixel={CURSOR.pixel}
        animate={{ scale, opacity: inside ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 520, damping: 32, opacity: { duration: 0.12 } }}
        style={hotspotStyle}
        className='nb-cursor-art text-nb-ink'
      />
    </m.div>
  )
}

const StampBadge = ({ show, settled }: { show: boolean; settled: boolean }) => {
  const { stampAsset, cfg } = useHenry()
  const STAMP = cfg.stamp
  const TIMING = cfg.timing

  if (!stampAsset) return null

  return (
    <m.div
      initial={settled ? false : { opacity: 0, scale: 0.8, rotate: STAMP.rotate - 8 }}
      animate={show ? { opacity: 1, scale: settled ? 1 : [0.8, 1.04, 1], rotate: STAMP.rotate } : undefined}
      transition={{
        delay: TIMING.stamp,
        duration: 0.55,
        ease: 'easeOut',
        opacity: { delay: TIMING.stamp, duration: 0.2 }
      }}
      className='nb-stamp'
    >
      <img
        src={stampAsset.src}
        alt=''
        width={stampAsset.width}
        height={stampAsset.height}
        loading='lazy'
        decoding='async'
        className='absolute inset-0 size-full object-contain'
      />
    </m.div>
  )
}

type SketchProps = {
  sectionRef: RefObject< HTMLElement | null >
  started: boolean
  introDone: boolean
  onIntroDone: () => void
}

const SketchVideo = ({ sectionRef, started, introDone, onIntroDone }: SketchProps) => {
  const { sketch, cfg, reduce } = useHenry()
  const TIMING = cfg.timing
  const SCRUB = cfg.scrub

  // Read once at mount: `introDone` flips as the entrance ends, and reading it live would cut the stamp's press short
  const [cameBack] = useState(introDone)
  const [stamped, setStamped] = useState(cameBack)

  const videoRef = useRef< HTMLVideoElement >(null)
  const introPlayed = useRef(cameBack)

  // Scrub state lives outside React: it changes every frame and nothing renders from it
  const scrub = useRef({ target: 0, smooth: 0, seeking: false, guard: 0, frame: 0 })

  const finePointer = useMediaQuery(FINE_POINTER)
  const onScreen = useInView(sectionRef, { amount: 0.15 })

  const opacity = useMotionValue(cameBack ? 1 : 0)

  const hasVideo = Boolean(sketch?.src)
  const onIntroDoneRef = useLatest(onIntroDone)

  const playIntro = useLatest(() => {
    if (introPlayed.current) return
    introPlayed.current = true

    animate(opacity, 1, { delay: TIMING.sketch, duration: TIMING.sketchFade, ease: EASE_OUT }).then(() => {
      setStamped(true)
      onIntroDoneRef.current()
    })
  })

  // Waits for the greeting to reach the nav and for a decoded frame (a still has nothing to wait for)
  useEffect(() => {
    const video = videoRef.current

    if (!started) return

    if (!video) {
      playIntro.current()

      return
    }

    if (video.readyState >= 2) {
      playIntro.current()

      return
    }

    const run = () => playIntro.current()
    const events = ['loadeddata', 'canplay', 'seeked'] as const

    events.forEach(name => video.addEventListener(name, run, { once: true }))

    return () => events.forEach(name => video.removeEventListener(name, run))
  }, [started, playIntro])

  // Parks the playhead on the rest frame once there's a duration
  useEffect(() => {
    const video = videoRef.current

    if (!video) return

    const park = () => {
      const time = SCRUB.restAt * video.duration

      Object.assign(scrub.current, { target: time, smooth: time })
      video.currentTime = time
    }

    if (video.readyState >= 1) park()
    else video.addEventListener('loadedmetadata', park, { once: true })

    return () => video.removeEventListener('loadedmetadata', park)
  }, [SCRUB.restAt])

  // Cursor → playhead, mapped from the cursor's absolute position so it can't drift
  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current

    if (!section || !video || reduce || !finePointer || !onScreen) return

    const s = scrub.current

    const release = () => {
      s.seeking = false
      clearTimeout(s.guard)
    }

    // One seek at a time, each waiting for the last to land
    const tick = () => {
      s.smooth += (s.target - s.smooth) * SCRUB.ease

      if (!s.seeking && Math.abs(video.currentTime - s.smooth) > FRAME) {
        s.seeking = true

        // A stalled seek never fires `seeked`; without this the scrub would die
        s.guard = window.setTimeout(release, 400)
        video.currentTime = s.smooth
      }

      s.frame = s.seeking || Math.abs(s.target - s.smooth) > FRAME / 4 ? requestAnimationFrame(tick) : 0
    }

    const aim = (amount: number) => {
      if (!video.duration) return

      // Stops half a frame short of the end: seeking to exactly `duration` can blank the picture
      s.target = clamp(amount, 0, 1) * (video.duration - FRAME / 2)
      if (!s.frame) s.frame = requestAnimationFrame(tick)
    }

    const handlePointerMove = (event: PointerEvent) => {
      const box = section.getBoundingClientRect()
      const amount = clamp(((event.clientX - box.left) / box.width - 0.5) / SCRUB.range + 0.5, 0, 1)

      aim(SCRUB.invert ? 1 - amount : amount)
    }

    const handlePointerRest = () => aim(SCRUB.restAt)

    // pointerleave doesn't bubble, so on `window` it never fires: the root element it is
    const root = document.documentElement

    video.addEventListener('seeked', release)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    root.addEventListener('pointerleave', handlePointerRest)
    window.addEventListener('blur', handlePointerRest)

    return () => {
      video.removeEventListener('seeked', release)
      window.removeEventListener('pointermove', handlePointerMove)
      root.removeEventListener('pointerleave', handlePointerRest)
      window.removeEventListener('blur', handlePointerRest)
      cancelAnimationFrame(s.frame)
      s.frame = 0
      release()
    }
  }, [sectionRef, reduce, finePointer, onScreen, SCRUB.ease, SCRUB.range, SCRUB.invert, SCRUB.restAt])

  const width = sketch?.width ?? DEFAULT_SKETCH_SIZE.width
  const height = sketch?.height ?? DEFAULT_SKETCH_SIZE.height

  return (
    <div aria-hidden className='nb-sketch-frame'>
      <div className='nb-sketch'>
        {hasVideo ? (
          <m.video
            ref={videoRef}
            src={sketch?.src}
            poster={sketch?.poster}
            width={width}
            height={height}
            muted
            playsInline
            preload='auto'
            disablePictureInPicture
            style={{ opacity }}
          />
        ) : (
          sketch?.poster && <m.img src={sketch.poster} alt='' width={width} height={height} decoding='async' style={{ opacity }} />
        )}
        <StampBadge show={stamped} settled={cameBack} />
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Hero
 * ------------------------------------------------------------------------------------------------------------- */

export function Henry({
  greeting = '',
  label = '',
  headline,
  description,
  primaryAction,
  secondaryAction,
  status = '',
  nav = [],
  avatars = [],
  avatarSize = 160,
  sketch,
  stamp,
  placement,
  scrub,
  avatarHover,
  cursor,
  timing,
  grain = 0.45,
  reducedMotion,
  className
}: HenryProps) {
  const [typed, setTyped] = useState(false)

  // Kept here rather than in the video: below laptop size the video unmounts, and coming back must not replay it
  const [sketchIntroDone, setSketchIntroDone] = useState(false)

  const sectionRef = useRef< HTMLElement >(null)

  const showSketch = useMediaQuery(SKETCH_QUERY)
  const finePointer = useMediaQuery(FINE_POINTER)

  // Read through useMediaQuery, not useReducedMotion: the server can't know the preference, so the first client
  // render must match it before switching, otherwise hydration fails
  const systemReduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  const reduce = reducedMotion ?? systemReduce

  const cfg = useMemo< Resolved >(
    () => ({
      timing: { ...DEFAULT_TIMING, ...timing },
      scrub: { ...DEFAULT_SCRUB, ...scrub },
      placement: { ...DEFAULT_PLACEMENT, ...placement },
      stamp: { ...DEFAULT_STAMP, x: stamp?.x ?? DEFAULT_STAMP.x, y: stamp?.y ?? DEFAULT_STAMP.y, size: stamp?.size ?? DEFAULT_STAMP.size, rotate: stamp?.rotate ?? DEFAULT_STAMP.rotate },
      avatarHover: { ...DEFAULT_AVATAR_HOVER, ...avatarHover },
      cursor: { ...DEFAULT_CURSOR, ...cursor }
    }),
    [timing, scrub, placement, stamp, avatarHover, cursor]
  )

  const context = useMemo(
    () => ({
      cfg,
      greeting,
      nav,
      avatars,
      avatarSize,
      sketch,
      stampAsset: stamp ? { src: stamp.src, width: stamp.width, height: stamp.height } : undefined,
      reduce
    }),
    [cfg, greeting, nav, avatars, avatarSize, sketch, stamp, reduce]
  )

  // With reduced motion, or no greeting, there is no typing: the greeting starts in the nav
  const docked = typed || reduce || !greeting

  // The dials the stylesheet reads, handed over once here so it never repeats a number
  const dialVars = {
    '--nb-grain': grain,
    '--nb-sketch-x': cfg.placement.x,
    '--nb-sketch-y': cfg.placement.y,
    '--nb-subject-x': cfg.placement.subjectX,
    '--nb-stamp-x': cfg.stamp.x,
    '--nb-stamp-y': cfg.stamp.y,
    '--nb-stamp-size': cfg.stamp.size,
    '--nb-ease': `cubic-bezier(${EASE_OUT.join(', ')})`,
    '--nb-rise': `${cfg.timing.rise}px`,
    '--nb-content': `${cfg.timing.content}s`,
    '--nb-stagger': `${cfg.timing.stagger}s`,
    '--nb-reveal': `${cfg.timing.reveal}s`,
    '--nb-marker-pause': `${cfg.timing.marker}s`,
    '--nb-marker-draw': `${cfg.timing.markerDraw}s`
  } as CSSProperties

  return (
    <HenryContext.Provider value={context}>
      <div
        data-slot='henry'
        className={cn('nb-root font-nb-mono text-nb-ink w-full antialiased', className)}
      >
        <style>{HENRY_CSS}</style>
        <main>
          <MotionConfig reducedMotion={reducedMotion === undefined ? 'user' : reducedMotion ? 'always' : 'never'}>
            <LazyMotion features={domMax}>
              <section
                id='me'
                ref={sectionRef}
                aria-label='Introduction'
                style={dialVars}
                data-docked={docked ? '' : undefined}
                data-pixel-cursor={finePointer ? '' : undefined}
                className='nb-paper relative isolate flex min-h-dvh w-full flex-col overflow-clip lg:h-dvh lg:min-h-160'
              >
                {showSketch && (
                  <SketchVideo
                    sectionRef={sectionRef}
                    started={docked}
                    introDone={sketchIntroDone}
                    onIntroDone={() => setSketchIntroDone(true)}
                  />
                )}

                {/* One group, so the typed greeting inside the content can glide into the nav's copy */}
                <LayoutGroup>
                  <Navbar docked={docked} />
                  <HeroContent
                    greetingNode={!docked && <TypedGreeting onDone={() => setTyped(true)} />}
                    label={label}
                    headline={headline}
                    description={description}
                    status={status}
                    primaryAction={primaryAction}
                    secondaryAction={secondaryAction}
                  />
                </LayoutGroup>

                {finePointer && <PixelCursor areaRef={sectionRef} />}
              </section>
            </LazyMotion>
          </MotionConfig>
        </main>
      </div>
    </HenryContext.Provider>
  )
}

export default Henry


demo.tsx
/**
 * Henry demo. Requires: react, motion.
 * The sketch video is re-encoded (960 px VP9) and embedded as a data URI, because 21st demos cannot load external files
 * and each submitted file is capped at 200 KB. The stamp and portraits are resampled WebP, Courier Prime a subsetted WOFF2.
 */
import { useState } from 'react'
import Henry, { ExperienceBadge, MarkerHighlight, NoWrap, SoftBreak } from '@/components/ui/henry'
import type { HenryExperience } from '@/components/ui/henry'

const FONT_CSS = `@font-face{font-family:'Courier Prime';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');}
@font-face{font-family:'Courier Prime';font-style:normal;font-weight:700;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');}`

const SKETCH_VIDEO = 'data:video/webm;base64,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'
const STAMP = 'data:image/webp;base64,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'

const FREELANCE: HenryExperience = {
  label: 'Freelance',
  role: 'Independent Design Projects',
  period: '2023 – Present',
  chip: 'bg-nb-tag-freelance',
  dot: 'bg-nb-dot-freelance'
}

const STARTUPX: HenryExperience = {
  label: 'StartupX',
  role: 'Product Designer',
  period: '2022 – 2023',
  chip: 'bg-nb-tag-startup',
  dot: 'bg-nb-dot-startup'
}

const PIXELLAB: HenryExperience = {
  label: 'PixelLab',
  role: 'Digital Experience Design',
  period: 'Current',
  chip: 'bg-nb-tag-studio',
  dot: 'bg-nb-dot-studio'
}

export default function Demo() {
  // The cover capture photographs the settled state, so the entrance is skipped there
  const [capture] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('capture'))

  return (
    <>
      <style>{FONT_CSS}</style>
      <Henry
        greeting='Hi, I’m Henry.'
        label='Who am I'
        status='Available for new projects'
        reducedMotion={capture ? true : undefined}
        timing={capture ? { content: 0, stagger: 0, reveal: 0.01, marker: 0, markerDraw: 0.01, sketch: 0, sketchFade: 0.01 } : undefined}
        nav={[
          { label: 'Me', key: 'm', href: '#me', current: true },
          { label: 'Work', key: 'w', href: '#work' },
          { label: 'Play', key: 'p', href: '#play' }
        ]}
        headline={
          <>
            I design and build <br />
            web <MarkerHighlight>experiences</MarkerHighlight>
          </>
        }
        description={
          <>
            I’m Henry, a web designer &amp; developer based in India.
            <SoftBreak /> Over 3+ years I’ve worked at{' '}
            <NoWrap>
              <ExperienceBadge item={FREELANCE} />,
            </NoWrap>{' '}
            <NoWrap>
              <ExperienceBadge item={STARTUPX} />,
            </NoWrap>{' '}
            and
            <SoftBreak /> currently craft digital experiences at{' '}
            <NoWrap>
              <ExperienceBadge item={PIXELLAB} />.
            </NoWrap>
          </>
        }
        primaryAction={{ label: 'View My Work', href: '#work' }}
        secondaryAction={{ label: 'More About Me', href: '#about' }}
        avatars={[
          { src: 'data:image/webp;base64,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', alt: '' },
          { src: 'data:image/webp;base64,UklGRs4FAABXRUJQVlA4IMIFAABwIQCdASqAAIAAPp1EnEmlo6KhKxdLmLATiWkA0971PlZDftJ2bt2cwbUOTsPgmlIxa6bCdS9dRpXIIuKfcpL7ayX68f+cAKD2jBv9qKfv87XVAUdxfy9TFu1jycqEN3eMK/6II14X+FTgNkCBt6g2yiiJGilj5WC3qSBDW5MSamyRHaIo2PpRLZXey8dNohTW7EJ1H/CC2QpT+OlRVHdXDhM41YIHv+Le61crOdlUbJlT9XZZo+JMtenskQITg02liTg8m262lCImZ5wr+BogW5yJ/NXa5o99dJKPt84dUed36+vwcdwNSE0lmc/F/h0v8QbBKPmcDXZ5mAtqa5KreiP71dUpuPMKHIR4T6IIh5epYDwA/vlDGrxcet2tacKs8wf+7x9iDevDD8vp/2FmS7Kmm/Hs/RftnrTG0GCmE4zq3ZbwuYnaSEn0Wr0qO/dUVR21yh5H6Hhf703EdUQoZV31PDLgP+BRHYoD6kXWmXzsPiHaAnwwT9WhokiERcImrkjNV+IYQ7YXVFny03EaQkxyGTmPd/L/OySaJuoLn5rstgvar4S05uTlcvEhRZbXQMY8SIpYV7aYixyL8YvtmIjc38/kv+LioNMp1h6tgs+bSbYJMIXwuy2Pi8wgPqgRvJRUgnsxyxZKxZZlND27JrovMaJf4HF3++M9UuZWqdixubcTvv0lwqv7+w0Kxmc9aKOz1EZnYT9m51zymxzZiFKGHctiU7YtgMlhxgrf97ieQhpKTzvC0WU08pZZTJTQ992m38Kgy1sshQZw6O+Qw9K3FtBF3/4Qg2Ra96o1lPwSHfts6b6/W0Itwef2fOarO7aNc5kPSakfd+iJTW16ilgE0VI9RUgjo5GiYQghb9+U6BNK5zI/b9u3SULNy+wej+oQLtsor75fZ0ZoSi7jE/LFWtlGrAQhI/au/b7UEe9++wWNt0v+pY0G+iyDjqCV7Aoi+fN7PSIZwm30jsguVdfXQJ/km1HWXyM87U1aVnnq7PzdMJllv+mxZ/H5Qrsm2JNPc+J3K9ExgTNO1NVpBP2sgGwcWSIBmvsBuanqRW3b58MBrn/sgTo7QkwGDqeJkByaixvguG+5k8gLG/2ak0s2IBj7Q/3dFomp25QCongjL5ttvYITsczUwVeoHCA59BqILXRzwrxJioA0YjBXVfDWg0QFqVLarqOL+VjbYU0Kt3fCmllXMZ2M+8d3+G74jLVq2orInnOCv9EDPXpTLHg0vqzWo97nqfEaeU6hwbdBB0Nv6rWM7eByUlbs7LLVYxDyAUQHkkGTu59XBGXEJOMnXRfmNsk7A4q/kLqpkTFdYANzUY9P1LFKNzzrdVqPurm935xdGYThp4DnanFf9n9X6vLBRLgANjMZy9Heflhvsx700o0eIsECIZpsmK/S5qekgcWyId7li6WEvxjmFB80zDo+J/ZKTPr0I27rSZtyETVzrmlwfH01j578RWu3aeEEnyVaHt7LxvJMeue96+0qoQcLoBgeo4mwwUXTrS3pkJyQYGeOPiuYgNsXAL2Ai/yP2W1j1L+3rl2KdWPIIDIePD2vU6vNLYV2vzPru4GljPK2GNtTR++vxexa6oZhD7MqDmkXc8eH2PQLFpqh3P9TuGXsm4cjLUD9vXIsrgspLc7OLgUt2cX6BYfvgARbfV2i46WumK77SUIr4R/utT6eYeKEgmc9/HuksjCLlsmkIbyG45mWuOmicZ53p2CakRVL+gP4HKbI9zsdhWVbRVgnlm/CgA5wordNBAjflaiLsnu3KfRohhoqaTk7tnBO05rgiCHAjal9VEzKCwHA9P4459TCYLFDq27w3gNUv1DfjrLyDvuTLj0hOr/X8eTFelMubh/Mq0gRUlUXexHFNMLDIMxwt4K5sZjwcZQaWGChINXaTdxqmwJzPJOCqW30NHHWEGRDsIGR2CiPSY8FC+9FH95ASleUFlY4mYqTLAAA', alt: '' },
          { src: 'data:image/webp;base64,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', alt: '' }
        ]}
        sketch={{ src: SKETCH_VIDEO, width: 1280, height: 720 }}
        stamp={{ src: STAMP, width: 768, height: 512 }}
      />
    </>
  )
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
