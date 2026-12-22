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
