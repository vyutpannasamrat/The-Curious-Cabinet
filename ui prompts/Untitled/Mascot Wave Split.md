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
mascot-wave-split.tsx
"use client"

import * as React from "react"

/** Any subset of the Lemon Pop palette. Accepts CSS colors and variables. */
export type WavePalette = {
  left?: string
  right?: string
  highlight?: string
  line?: string
  cream?: string
  hot?: string
  gold?: string
  cool?: string
  blue?: string
  blush?: string
}

type Side = "left" | "right"
export type WaveChoice = {
  label: string
  href?: string
  /** Provide both poses to replace the built-in illustration. */
  open?: React.ReactNode
  packed?: React.ReactNode
}
export type MascotWaveSplitProps = {
  left: WaveChoice
  right: WaveChoice
  heading?: React.ReactNode
  brand?: React.ReactNode
  action?: React.ReactNode
  defaultSide?: Side | null
  onChoose?: (side: Side) => void
  onPreview?: (side: Side | null) => void
  /** Use palette for the two backgrounds and the seven illustration colors. */
  palette?: WavePalette
  /** Override label and heading colors independently from the artwork. */
  leftText?: string
  rightText?: string
  /** Shorthand panel overrides, applied after palette. */
  paper?: string
  ink?: string
  /** 1 = original half-second transition. Range 0.25 to 3. */
  speed?: number
  motion?: "auto" | "full" | "reduced"
  className?: string
  style?: React.CSSProperties
}

const clamp = (x: number) => Math.max(0, Math.min(1, x))
function ease(t: number, returning: boolean) {
  if (t === 1 || t === 0) return t
  if (returning) return 1 - Math.pow(2, -10 * t) * Math.cos((20 * Math.PI * t) / 3)
  return 1 + (t - 1) ** 2 * (2.70158 * t - 1)
}

// In normalized coordinates, combine a traveling wave with a single wide bow.
function contour(l: number, r: number, phase: number) {
  const ratio = 0.5 - 0.01 * l + 0.15 * r
  const wave = 0.05 * (1 + l + r)
  const bow = ((0.2 / 0.65) * l - (0.2 / 0.35) * r) * (1 - ratio)
  const base = 1 + wave - (1 + 2 * wave) * ratio - Math.min(0, bow)
  let d = "M1000 0"
  for (let i = 0; i <= 80; i++) {
    const y = i / 80
    const x =
      base +
      bow * Math.sin(Math.PI * y) -
      wave * 0.5 * Math.sin(Math.PI * (5 * y + 0.5 - ratio) + phase)
    d += "L" + (1000 * x).toFixed(2) + " " + i * 12.5
  }
  return d + "H1000Z"
}

function useSplitMotion(
  root: React.RefObject<HTMLElement | null>,
  side: Side | null,
  speed: number,
  motion: NonNullable<MascotWaveSplitProps["motion"]>,
) {
  const target = React.useRef(side)
  const start = React.useRef<() => void>(() => {})
  React.useEffect(() => {
    target.current = side
    start.current()
  }, [side])
  React.useEffect(() => {
    const el = root.current
    if (!el) return
    const path = el.querySelector<SVGPathElement>("[data-wave]")!
    const panes = el.querySelectorAll<HTMLElement>("[data-figure]")
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    let l = 0,
      r = 0,
      fromL = 0,
      fromR = 0,
      phase = 0,
      pace = 0.3,
      elapsed = 0
    let raf = 0,
      last = 0,
      visible = true,
      changing = true
    const render = (now: number) => {
      raf = 0
      const dt = last ? Math.min(64, now - last) * speed : 0
      last = now
      const reduced = motion === "reduced" || (motion === "auto" && media.matches)
      const active = target.current
      if (changing) {
        elapsed += dt
        const t = reduced ? 1 : clamp(elapsed / (active ? 500 : 1400))
        const f = ease(t, !active)
        l = fromL + (Number(active === "left") - fromL) * f
        r = fromR + (Number(active === "right") - fromR) * f
        panes[0].style.transform = "translate3d(" + (6.3 * l - 12.6 * r) + "%,0,0)"
        panes[1].style.transform = "translate3d(" + (12.6 * l - 6.3 * r) + "%,0,0)"
        changing = t !== 1
      }
      pace += ((active ? 1.2 : 0.1) - pace) * Math.min(1, 0.003 * dt)
      if (!reduced) phase += (pace * dt) / 1000
      path.setAttribute("d", contour(l, r, phase))
      if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(render)
    }
    const restart = () => {
      cancelAnimationFrame(raf)
      fromL = l
      fromR = r
      elapsed = 0
      last = 0
      changing = true
      render(performance.now())
    }
    start.current = restart
    const visibility = () => {
      cancelAnimationFrame(raf)
      last = 0
      el.dataset.paused = String(!visible || document.hidden)
      if (visible && !document.hidden) render(performance.now())
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            visibility()
          })
    observer?.observe(el)
    document.addEventListener("visibilitychange", visibility)
    media.addEventListener("change", restart)
    restart()
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
      media.removeEventListener("change", restart)
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [root, speed, motion])
}

/** A two-way destination picker. Touch previews a side on the first tap. */
export function MascotWaveSplit({
  left,
  right,
  heading,
  brand,
  action,
  defaultSide = null,
  onChoose,
  onPreview,
  palette = {},
  leftText,
  rightText,
  paper = palette.left ?? "var(--color-wave-left, #ffefa4)",
  ink = palette.right ?? "var(--color-wave-right, #3346cf)",
  speed = 1,
  motion = "auto",
  className = "",
  style,
}: MascotWaveSplitProps) {
  const root = React.useRef<HTMLElement>(null)
  const [side, setSide] = React.useState<Side | null>(defaultSide)
  const current = React.useRef(side)
  const [previous, setPrevious] = React.useState<Side | null>(null)
  const [touch, setTouch] = React.useState(false)
  const touchStart = React.useRef<Side | null>(null)
  const rate = Number.isFinite(speed) ? Math.max(0.25, Math.min(3, speed)) : 1
  useSplitMotion(root, side, rate, motion)
  const activate = (s: Side | null) => {
    if (current.current === s) return
    setPrevious(current.current)
    current.current = s
    setSide(s)
    onPreview?.(s)
  }
  const waveId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const clipId = "split-clip-" + waveId
  const lineId = "split-line-" + waveId
  const frameStyle = {
    "--art-line": palette.line ?? "var(--color-wave-line, #181738)",
    "--art-cream": palette.cream ?? "var(--color-wave-cream, #fff9e8)",
    "--art-hot": palette.hot ?? "var(--color-wave-hot, #ff5639)",
    "--art-gold": palette.gold ?? "var(--color-wave-gold, #ffbb21)",
    "--art-cool": palette.cool ?? "var(--color-wave-cool, #45dac0)",
    "--art-blue": palette.blue ?? "var(--color-wave-blue, #6176ff)",
    "--art-blush": palette.blush ?? "var(--color-wave-blush, #ffab99)",
    "--split-title":
      leftText ?? readable(paper, palette.line ?? "var(--color-wave-line, #181738)"),
    "--split-alt": rightText ?? readable(ink, paper),
    ...style,
    "--mw-paper": paper,
    "--mw-ink": ink,
    "--mw-time": 1 / rate,
  } as React.CSSProperties
  return (
    <section
      ref={root}
      className={"mw-split " + className}
      style={frameStyle}
      data-motion={motion}
      aria-label="Choose a destination"
      onKeyDown={(e) => {
        if (e.key === "Escape") activate(null)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) activate(null)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch" && !root.current?.querySelector(":focus-visible"))
          activate(null)
      }}
    >
      <style>{splitStyles}</style>
      <svg
        className="mw-panel"
        aria-hidden="true"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <use href={"#" + lineId} transform="scale(0.001)" />
          </clipPath>
        </defs>
        <path id={lineId} data-wave="" d={contour(0, 0, 0)} />
      </svg>
      {brand && <div className="mw-brand">{brand}</div>}
      {action && <div className="mw-action">{action}</div>}
      {heading && (
        <>
          <div className="mw-heading">{heading}</div>
          <div
            aria-hidden="true"
            className="mw-clipped"
            style={{ clipPath: "url(#" + clipId + ")" }}
          >
            <div className="mw-heading">{heading}</div>
          </div>
        </>
      )}
      {(["left", "right"] as const).map((key, i) => {
        const item = i ? right : left
        const selected = key === side
        const events = {
          onPointerEnter: (e: React.PointerEvent) => {
            if (e.pointerType !== "touch") {
              setTouch(false)
              activate(key)
            }
          },
          onPointerMove: (e: React.PointerEvent) => {
            if (e.pointerType === "mouse" && current.current !== key) activate(key)
          },
          onPointerDown: (e: React.PointerEvent) => {
            touchStart.current = null
            if (e.pointerType === "touch") {
              setTouch(true)
              if (current.current !== key) {
                touchStart.current = key
                activate(key)
              }
            }
          },
          onFocus: (e: React.FocusEvent<HTMLElement>) => {
            if (e.currentTarget.matches(":focus-visible")) activate(key)
          },
          onClick: (e: React.MouseEvent) => {
            if (e.detail && touchStart.current === key) {
              e.preventDefault()
              touchStart.current = null
              return
            }
            activate(key)
            onChoose?.(key)
          },
        }
        return (
          <React.Fragment key={key}>
            <div
              className="mw-position"
              data-figure={key}
              data-exit={previous === key}
              data-open={selected}
              aria-hidden="true"
            >
              <div className="mw-art">
                {item.open != null || item.packed != null ? (
                  <>
                    <div data-pose="open">{item.open ?? item.packed}</div>
                    <div data-pose="packed">{item.packed ?? item.open}</div>
                  </>
                ) : i ? (
                  <Musician />
                ) : (
                  <Illustrator />
                )}
              </div>
              <div className="mw-window">
                <div className="mw-word">
                  {item.label}
                  {touch && <small>Tap to choose</small>}
                </div>
              </div>
            </div>
            {item.href ? (
              <a
                className="mw-target"
                data-side={key}
                href={item.href}
                aria-label={item.label}
                {...events}
              />
            ) : (
              <button
                type="button"
                className="mw-target"
                data-side={key}
                aria-label={item.label}
                {...events}
              />
            )}
          </React.Fragment>
        )
      })}
    </section>
  )
}
export default MascotWaveSplit

const splitStyles = `
.mw-split{
 --paper:var(--mw-paper,var(--color-background,Canvas));
 --ink:var(--mw-ink,var(--color-foreground,CanvasText));
 display:block;isolation:isolate;position:relative;overflow:hidden;container:mw / size;
 width:100%;height:100svh;min-height:270px;background:var(--paper);color:var(--ink);
 touch-action:manipulation
}
.mw-split *{box-sizing:border-box}
.mw-split .mw-panel,.mw-split .mw-position{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mw-split .mw-panel{fill:var(--ink)}
.mw-split .mw-brand,.mw-split .mw-action{position:absolute;z-index:3;display:flex;align-items:center;top:clamp(24px,4.2cqh,34px);transform:translateY(-50%)}
.mw-split .mw-brand{left:8%;font-size:clamp(12px,4.05cqw,18px)}
.mw-split .mw-action{right:calc(8% - 7px);color:var(--paper)}
.mw-split .mw-heading{position:absolute;top:18%;left:8%;overflow-wrap:anywhere;max-width:40%;font-size:min(5cqw,8.1cqh);font-weight:700;letter-spacing:-.048em;line-height:.89;pointer-events:none;text-wrap:balance;white-space:pre-line}
.mw-split .mw-target{position:absolute;appearance:none;inset:0 50% 0 0;width:50%;height:100%;cursor:pointer;border:0;background:transparent;margin:0;padding:0;border-radius:0;z-index:1;color:var(--ink);-webkit-tap-highlight-color:transparent}
.mw-split .mw-target[data-side=right]{left:50%;right:0;color:var(--paper)}
.mw-split .mw-target:focus-visible{outline:3px dashed currentColor;outline-offset:-6px}
.mw-split [data-figure=left]{--x:29.5%}
.mw-split [data-figure=right]{--x:72%;color:var(--paper)}
.mw-split .mw-art{position:absolute;left:var(--x);bottom:19.5%;height:min(46.5cqh,31cqw,380px);aspect-ratio:34/38;transform:translateX(-50%)}
.mw-split .mw-art>svg,.mw-split .mw-art>div{width:100%;height:100%;overflow:visible}
.mw-split .mw-art>div{position:absolute;inset:0}
.mw-split [data-pose]{transform-origin:50% 99%}
.mw-split [data-open=false] [data-pose=open],.mw-split [data-open=true] [data-pose=packed]{display:none}
.mw-split .mw-window{position:absolute;left:var(--x);top:87.8%;width:46%;height:21cqh;transform:translate(-50%,-50%);display:grid;place-items:center;overflow:hidden}
.mw-split .mw-word{font-weight:400;font-size:min(2.813cqw,4.55cqh);letter-spacing:-.034em;text-align:center;max-width:100%;line-height:1.05;overflow-wrap:anywhere}
.mw-split .mw-word small{display:block;margin-top:5px;font-size:clamp(11px,1.3cqw,15px);letter-spacing:0}
.mw-split [data-open=false] .mw-word{opacity:0;transform:translateY(-18cqh)}
.mw-split [data-open=true] .mw-word{animation:mw-in calc(500ms * var(--mw-time)) both}
.mw-split [data-exit=true] .mw-word{animation:mw-out calc(500ms * var(--mw-time)) both}
.mw-split [data-pose=open]{animation:mw-pop calc(285ms * var(--mw-time)) linear both}
.mw-split [data-pose=packed]{animation:mw-fold calc(460ms * var(--mw-time)) linear both,mw-rock calc(2s * var(--mw-time)) ease-in-out calc(460ms * var(--mw-time)) infinite alternate}
.mw-split [data-pose=open] [data-part=head]{transform-origin:50% 52%;animation:mw-bob calc(840ms * var(--mw-time)) ease-in-out infinite}
.mw-split [data-part=arms]{transform-origin:130px 235px;animation:mw-jam calc(840ms * var(--mw-time)) ease-in-out infinite}
.mw-split [data-figure=right] [data-part=arms]{transform-origin:212px 229px}
.mw-split [data-part=tail],.mw-split [data-part=ears],.mw-split [data-part=prop]{transform-box:fill-box;transform-origin:center bottom;animation:mw-jam calc(1.2s * var(--mw-time)) ease-in-out -.2s infinite}
.mw-split [data-figure=right] [data-part=prop]{animation:mw-notes calc(1.6s * var(--mw-time)) ease-in-out infinite}
@keyframes mw-in{from{transform:translateY(18cqh);opacity:0;animation-timing-function:cubic-bezier(.333,1.567,.667,1)}to{transform:none;opacity:1}}
@keyframes mw-out{from{transform:none;opacity:1;animation-timing-function:cubic-bezier(.333,0,.667,-.567)}to{transform:translateY(-18cqh);opacity:0}}
@keyframes mw-pop{0%{transform:scale(.52)}28%{transform:scale(.8)}42%{transform:scale(.94)}58%{transform:scale(1.08)}68%{transform:scale(1.07)}86%{transform:scale(1.015)}100%{transform:scale(1)}}
@keyframes mw-fold{0%{transform:scale(1.2)}22%{transform:scale(1)}34%{transform:scale(.9)}54%{transform:scale(.98)}70%{transform:scale(1.05)}100%{transform:scale(1)}}
@keyframes mw-rock{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes mw-jam{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}
@keyframes mw-bob{0%,100%{transform:translateY(2%) rotate(-3deg)}50%{transform:translateY(-2%) rotate(3deg)}}
@keyframes mw-notes{50%{transform:translateY(-12px) rotate(6deg)}}
@container mw (aspect-ratio < 1/1){
 .mw-split .mw-art{bottom:28%;height:min(43cqw,39cqh)}
 .mw-split .mw-heading{top:14%;font-size:min(6.4cqw,7cqh);max-width:42%}
 .mw-split .mw-window{top:79%;height:17cqh;width:48%}
 .mw-split .mw-word{font-size:min(4.7cqw,4.6cqh)}
 .mw-split [data-open=false] .mw-art{scale:.81;transform-origin:left bottom}
}

@container mw (height < 410px){.mw-split .mw-heading{top:21%;font-size:min(4.6cqw,7.1cqh)}}
.mw-split[data-motion=reduced] .mw-position *{animation:none}
.mw-split[data-paused=true] .mw-position *{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){.mw-split[data-motion=auto] .mw-position *{animation:none}}

.mw-split .mw-heading,.mw-split .mw-brand,.mw-split [data-figure=left],.mw-split .mw-target[data-side=left]{color:var(--split-title)}
.mw-split .mw-clipped{position:absolute;inset:0;pointer-events:none}
.mw-split .mw-clipped .mw-heading,.mw-split .mw-action,.mw-split [data-figure=right],.mw-split .mw-target[data-side=right]{color:var(--split-alt)}
`
function contrast(a: string, b: string) {
  function l(hex: string) {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const x = l(a),
    y = l(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

function readable(bg: string, preferred: string) {
  if (!/^#[0-9a-f]{6}$/i.test(bg) || !/^#[0-9a-f]{6}$/i.test(preferred)) return preferred
  return contrast(bg, preferred) >= 4.5
    ? preferred
    : contrast(bg, "#ffffff") > contrast(bg, "#000000")
      ? "#ffffff"
      : "#000000"
}

function Illustrator() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 340 380"
      preserveAspectRatio="xMidYMax meet"
      fill="var(--mascot-fill,var(--art-cream,white))"
      stroke="var(--mascot-line,var(--art-line,black))"
      strokeWidth="4.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <g data-pose="open">
        <g data-part="tail">
          <path d="M96 240C91 211 65 205 55 222C31 218 26 245 39 254C37 273 62 282 77 266Q95 264 96 240Z" />
          <g stroke="none">
            <path
              d="M42 253Q59 263 76 246L80 260Q55 281 42 253Z"
              fill="var(--art-blush,white)"
            />
          </g>
          <path d="M51 240Q54 229 66 234" fill="none" />
        </g>
        <g data-part="legs">
          <path d="M114 264Q102 304 85 344L119 353Q152 328 157 296Q181 303 186 341L220 347Q242 308 203 267Z" />
          <path
            d="M90 321L131 331L120 353L79 344ZM181 322L226 328L221 347L184 344Z"
            fill="var(--art-gold,white)"
          />
          <path
            d="M96 337C86 334 79 340 76 351L71 369H161C163 349 141 341 120 349Q117 338 96 337ZM191 337Q182 335 180 349L177 369H267C268 348 244 338 221 347Q217 336 191 337Z"
            fill="var(--art-hot,black)"
          />
          <path
            d="M126 349L122 355M137 348L133 354M227 348L223 354M238 347L234 353"
            stroke="var(--mascot-fill,var(--art-cream,white))"
            strokeWidth="3.5"
          />
          <path d="M72 364H160Q165 364 165 369V374H68L69 367ZM180 364H266Q271 364 271 370V374H175L176 367Z" />
        </g>
        <g data-part="body">
          <path
            d="M145 174C107 171 83 210 84 250C84 271 101 289 140 285C176 282 204 263 202 235Q201 196 178 175Z"
            fill="var(--mascot-fill,var(--art-cream,white))"
          />
          <path
            d="M111 196Q161 220 188 204M98 212Q152 240 192 225M92 232Q136 260 193 244"
            strokeWidth="8"
            fill="none"
            stroke="var(--art-cool,black)"
          />
          <path
            d="M85 239Q128 271 202 238L212 277Q150 319 91 286Z"
            fill="var(--art-blue,black)"
          />
          <path
            d="M114 176C87 147 62 179 43 163Q54 203 112 184Q84 188 81 209Q106 211 129 177Z"
            fill="var(--art-hot,white)"
          />
          <path
            d="M116 164Q147 187 177 172L184 189Q151 204 113 179Z"
            fill="var(--art-hot,black)"
          />
        </g>
        <g data-part="head">
          <g data-part="ears">
            <path d="M99 111C76 89 4 66 29 33C51 5 104 68 125 101ZM126 84C105 64 70 14 99 6C128 -2 146 51 149 83Z" />
            <path
              d="M45 47Q72 59 98 93M105 26Q119 41 130 70"
              strokeWidth="9"
              fill="none"
              stroke="var(--art-blush,black)"
            />
          </g>
          <path d="M190 90C211 97 216 124 215 136C254 147 219 182 186 183Q169 193 145 183C118 181 99 165 101 141C94 113 112 88 132 84Z" />
          <g stroke="none">
            <ellipse
              cx="139"
              cy="146"
              rx="13"
              ry="8"
              fill="var(--art-blush,white)"
              transform="rotate(-14 139 146)"
            />
          </g>
          <path
            d="M113 117C93 123 69 115 69 98C68 76 95 62 131 57C136 43 148 42 155 44L156 51Q144 50 142 57C199 54 220 81 194 94Z"
            fill="var(--art-hot,black)"
          />
          <g stroke="none">
            <path
              d="M76 106Q88 115 108 109Q148 91 196 87Q180 89 143 89Q122 88 76 106Z"
              fill="var(--mascot-line,var(--art-line,black))"
              opacity=".17"
            />
          </g>
          <path
            d="M83 97Q88 78 118 73"
            fill="none"
            strokeWidth="4"
            stroke="var(--art-gold,white)"
          />
          <path
            d="M103 112Q139 98 192 88L195 96Q154 100 108 121Z"
            fill="var(--art-gold,white)"
          />
          <path d="M154 121Q158 112 166 114M190 109Q197 103 203 111" fill="none" />
          <g fill="var(--mascot-line,var(--art-line,black))" stroke="none">
            <path d="M179 130L172 135L180 136C181 154 164 154 163 136C162 117 174 116 179 130Z" />
            <path d="M208 124L202 128L209 130C209 146 196 145 194 129C192 113 205 111 208 124Z" />
          </g>
          <path
            d="M158 153Q175 162 205 147Q196 181 176 173Q166 169 158 153Z"
            fill="var(--mascot-line,var(--art-line,black))"
          />
          <path
            d="M165 156L170 165Q182 166 192 161L193 152Q177 159 165 156Z"
            strokeWidth="2.8"
          />
          <path
            d="M178 156L181 164M152 157Q151 149 160 147M124 146L90 139M126 154L94 160"
            fill="none"
            strokeWidth="3.5"
          />
          <path
            d="M207 139C202 132 226 123 226 133Q225 140 216 144Q211 145 207 139Z"
            fill="var(--mascot-line,var(--art-line,black))"
          />
        </g>
        <g data-part="arms">
          <path
            d="M199 211Q229 228 235 190L263 185Q270 241 210 249Z"
            fill="var(--art-cool,black)"
          />
          <g transform="translate(180 246) rotate(-30)">
            <path
              d="M-132 -24H115L170 0L115 24H-132Q-145 24 -145 11V-11Q-145 -24 -132 -24Z"
              fill="var(--art-gold,white)"
            />
            <g stroke="none">
              <path
                d="M-117 -22H-132Q-143 -22 -143 -11V11Q-143 22 -132 22H-117Z"
                fill="var(--art-blush,white)"
              />
              <path d="M-94 8H111Q103 18 113 22H-94Z" fill="var(--art-hot,white)" />
              <path
                d="M114 -22Q102 -17 111 -8Q101 0 111 8Q103 18 114 22L164 0Z"
                fill="var(--mascot-fill,var(--art-cream,white))"
              />
              <path d="M-117 -22H-106V22H-117Z" fill="var(--art-cool,white)" />
              <path
                d="M-83 -16H-40"
                fill="none"
                stroke="var(--mascot-fill,var(--art-cream,white))"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
            <path
              d="M114 -24Q102 -17 111 -8Q101 0 111 8Q103 18 114 24M111 -8H-103M111 8H-103"
              fill="none"
            />
            <path
              d="M144 -11Q136 -2 144 11L170 0ZM-106 -24H-94V24H-106Z"
              fill="var(--mascot-line,var(--art-line,black))"
            />
            <path d="M-117 -24V24M-129 -16V16" />
            <g transform="translate(10 0)">
              <path d="M32 -24C33 -44 49 -48 52 -33Q63 -48 73 -33Q83 -40 90 -26L88 -12Q82 0 71 -10Q62 1 51 -11C41 -5 29 -13 32 -24Z" />
              <path d="M51 -11L52 -27M71 -10L73 -25" />
            </g>
          </g>
          <path
            d="M122 202C94 198 72 222 83 250C94 279 128 279 156 260L143 232Q121 244 119 237Q114 231 126 225"
            fill="var(--art-cool,black)"
          />
          <g stroke="none">
            <path
              d="M87 245Q98 263 119 258L127 270Q93 270 87 245Z"
              fill="var(--mascot-line,var(--art-line,black))"
              opacity=".2"
            />
          </g>
          <path
            d="M125 236C113 239 122 280 142 276L157 270L141 230Z"
            fill="var(--art-gold,white)"
          />
          <path d="M139 241C133 224 134 212 143 209Q153 206 156 227L174 216C183 211 194 223 184 231C199 227 203 241 193 247C207 245 207 262 195 266C187 271 169 275 157 270Q144 263 139 241Z" />
          <g stroke="none">
            <path d="M148 257Q162 269 190 262Q170 280 148 257Z" fill="var(--art-blush,white)" />
          </g>
          <path
            d="M184 231L174 237M193 247L181 252M154 244L161 253"
            fill="none"
            strokeWidth="3.5"
          />
          <path
            d="M296 114Q296 131 283 132Q295 132 296 150Q298 133 309 132Q297 130 296 114ZM315 126L322 115M323 139L333 135"
            fill="var(--art-gold,white)"
          />
        </g>
      </g>
      <g data-pose="packed">
        <g data-part="prop">
          <path d="M172 292L104 142L123 134L196 284Z" fill="var(--art-gold,white)" />
          <path d="M104 142L105 119L123 134Z" />
          <path d="M105 130V119L114 126Z" fill="var(--mascot-line,var(--art-line,black))" />
          <path d="M178 281L213 159L233 165L208 290Z" fill="var(--art-hot,white)" />
          <path
            d="M213 159C201 134 229 125 231 106C242 134 256 155 233 165Z"
            fill="var(--art-blue,black)"
          />
          <g stroke="none">
            <path
              d="M219 147L227 133"
              fill="none"
              stroke="var(--mascot-fill,var(--art-cream,white))"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
          <path d="M210 169L230 175" />
          <path
            d="M159 281L145 86Q145 81 151 81L167 80Q173 80 173 85L188 281Z"
            fill="var(--art-cool,white)"
          />
          <path
            d="M147 105L174 103M147 116L175 114M149 131L157 130M151 147L166 146M152 163L159 162M153 179L167 178M154 195L161 194M155 211L169 210"
            fill="none"
            strokeWidth="4"
          />
        </g>
        <g data-part="body">
          <path
            d="M107 262H233L225 361Q224 374 210 374H130Q116 374 115 361Z"
            fill="var(--art-gold,white)"
          />
          <g stroke="none">
            <path d="M206 271H230L222 361Q221 371 210 371H200Z" fill="var(--art-hot,white)" />
          </g>
          <path d="M109 299H231L228 347H112Z" fill="var(--mascot-line,var(--art-line,black))" />
          <path
            d="M169 303C165 312 156 318 156 327A13 13 0 0 0 182 327Q181 317 169 303Z"
            fill="var(--art-cool,white)"
          />
          <rect x="100" y="250" width="141" height="19" rx="6" fill="var(--art-cool,white)" />
          <g stroke="none">
            <path
              d="M111 257H132"
              fill="none"
              stroke="var(--mascot-fill,var(--art-cream,white))"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
          <path
            d="M109 270V291Q107 306 117 306Q127 306 126 293V285Q126 277 133 278Q141 282 146 276L151 269ZM203 269Q209 286 217 282V309Q217 320 225 319Q232 318 232 309V269Z"
            fill="var(--art-cool,white)"
          />
        </g>
        <g data-part="head">
          <path
            d="M121 233C95 218 137 176 197 178Q200 167 215 167L218 173Q209 173 208 179C247 182 272 217 237 231Q207 234 175 223Z"
            fill="var(--art-hot,black)"
          />
          <path
            d="M127 223Q164 208 232 222L229 233Q165 220 130 235Z"
            fill="var(--art-gold,white)"
          />
          <path d="M142 204Q153 192 178 191" fill="none" stroke="var(--art-gold,white)" />
        </g>
      </g>
    </svg>
  )
}

function Musician() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 340 380"
      preserveAspectRatio="xMidYMax meet"
      fill="var(--mascot-fill,var(--art-cream,white))"
      stroke="var(--mascot-line,var(--art-line,black))"
      strokeWidth="4.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <g data-pose="open">
        <g data-part="tail">
          <path
            d="M236 265C310 281 340 224 317 183C301 154 271 170 285 193C302 225 275 245 238 231Z"
            fill="var(--mascot-fill,var(--art-cream,white))"
          />
          <g stroke="none">
            <path
              d="M286 194C275 173 301 161 315 183Q306 190 286 194Z"
              fill="var(--art-gold,white)"
            />
          </g>
          <path
            d="M289 202Q306 199 320 188L316 181Q306 191 285 194ZM290 221Q305 228 325 219L321 232Q300 239 283 231ZM263 235Q271 248 264 265H251Q258 252 250 234Z"
            fill="var(--mascot-line,var(--art-line,black))"
          />
        </g>
        <g data-part="legs">
          <path
            d="M218 258Q254 291 250 348L216 350Q195 314 178 309L151 349L111 343Q108 288 147 259Z"
            fill="var(--art-blue,white)"
          />
          <path
            d="M117 310L164 325L148 351L107 341ZM203 323L251 312L253 344L212 349Z"
            fill="var(--art-gold,white)"
          />
          <path d="M113 320L158 333M208 332L251 322" fill="none" />
          <path
            d="M96 341C71 336 49 347 48 367H146Q154 361 149 334Q142 330 132 338Q114 342 96 330Q88 325 85 331Z"
            fill="var(--art-cool,white)"
          />
          <g stroke="none">
            <path
              d="M51 361Q53 346 78 343Q85 349 87 361Z"
              fill="var(--mascot-fill,var(--art-cream,white))"
            />
          </g>
          <path
            d="M79 341Q90 350 89 364M101 339L93 349M112 342L106 352M138 345L136 355"
            fill="none"
          />
          <path
            d="M208 341C182 333 163 345 162 366H268Q269 352 253 330Q247 327 238 336Q228 342 207 330Q198 325 195 331Z"
            fill="var(--art-cool,white)"
          />
          <g stroke="none">
            <path
              d="M165 361Q168 345 189 342Q197 348 199 361Z"
              fill="var(--mascot-fill,var(--art-cream,white))"
            />
          </g>
          <path
            d="M190 339Q203 348 201 363M212 340L205 349M224 342L219 351M247 345L245 355"
            fill="none"
          />
          <rect x="44" y="363" width="107" height="11" rx="4" />
          <rect x="158" y="363" width="114" height="11" rx="4" />
        </g>
        <g data-part="body">
          <path
            d="M150 157C123 166 122 216 120 246Q114 275 109 290L171 309L179 295L189 311L253 293Q241 267 242 223Q244 167 209 153Z"
            fill="var(--mascot-line,var(--art-line,black))"
          />
          <path d="M150 166L171 208L214 159L194 151Z" fill="var(--art-hot,white)" />
          <path
            d="M121 185Q102 209 89 208L82 201L76 233Q111 259 139 207Z"
            fill="var(--mascot-line,var(--art-line,black))"
          />
          <path
            d="M112 198L122 206M105 206L115 213"
            strokeWidth="4"
            stroke="var(--art-cool,white)"
          />
          <path
            fill="var(--art-gold,white)"
            d="M201 167L185 210L202 199L197 221L226 188L209 193L219 167Z"
          />
        </g>
        <g data-part="head">
          <rect x="94" y="86" width="45" height="57" rx="20" fill="var(--art-hot,white)" />
          <path
            d="M98 96C107 -22 264 -27 266 106L245 102C239 -3 122 7 115 112Z"
            fill="var(--art-hot,white)"
          />
          <path d="M117 87L105 31Q104 19 115 24L154 46Q179 39 205 47L239 20Q250 12 248 28L241 91Q257 141 213 162Q181 180 139 168Q105 158 108 128Q104 109 117 87Z" />
          <g stroke="none">
            <ellipse
              cx="202"
              cy="117"
              rx="13"
              ry="8"
              fill="var(--art-blush,white)"
              transform="rotate(7 202 117)"
            />
          </g>
          <path
            d="M119 41L141 54L124 69ZM216 54L236 36L233 72Z"
            fill="var(--art-blush,black)"
          />
          <path
            d="M145 49L159 67L159 46L171 64L180 44Q162 42 145 49Z"
            fill="var(--art-gold,black)"
          />
          <path d="M116 90Q121 82 133 86M153 81Q168 74 178 83" fill="none" />
          <path
            d="M118 101L125 105L118 108C118 122 132 119 132 104C132 89 121 88 118 101ZM158 101L166 105L158 109C159 127 177 121 175 104C173 87 161 85 158 101Z"
            fill="var(--mascot-line,var(--art-line,black))"
            stroke="none"
          />
          <path
            d="M133 118Q133 114 146 115Q153 115 142 124Q139 126 133 118Z"
            fill="var(--mascot-line,var(--art-line,black))"
          />
          <path
            d="M140 125C137 136 128 137 120 135M140 125Q146 144 185 121Q180 141 156 153Q137 161 128 135"
            fill="var(--mascot-line,var(--art-line,black))"
          />
          <path
            d="M138 151Q141 142 163 143L174 133Q153 168 138 151Z"
            strokeWidth="2.5"
            fill="var(--art-blush,white)"
          />
          <path d="M155 132L163 141L168 129Z" strokeWidth="2.5" />
          <path
            d="M182 116Q191 117 192 126M194 131L223 126M195 140L221 146M117 126L86 116M117 134L87 139"
            fill="none"
            strokeWidth="3.5"
          />
          <g transform="rotate(-8 245 119)">
            <rect x="223" y="86" width="49" height="70" rx="22" fill="var(--art-cool,white)" />
            <rect x="233" y="87" width="44" height="67" rx="20" fill="var(--art-hot,white)" />
            <g stroke="none">
              <path
                d="M241 102Q244 94 257 94"
                fill="none"
                stroke="var(--mascot-fill,var(--art-cream,white))"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
            <path
              d="M253 103L241 127L253 124L249 139L266 113L253 118L259 102Z"
              strokeWidth="3"
              fill="var(--art-gold,black)"
            />
          </g>
        </g>
        <g data-part="arms">
          <g transform="translate(169 239) rotate(30)">
            <path
              d="M-27 -32L-1 -29L59 -61L67 -43L144 -65L87 -5L128 26L-35 54L-13 21L-28 20Z"
              fill="var(--art-gold,white)"
            />
            <g stroke="none">
              <path
                d="M-16 47L115 22L107 17Z"
                fill="var(--mascot-fill,var(--art-cream,white))"
              />
            </g>
            <path
              d="M-4 -18L52 -50L56 -30L108 -46L65 3L92 19L-7 37L11 9Z"
              fill="var(--art-hot,black)"
            />
            <path
              d="M-113 -12L7 -17V15L-113 12Z"
              fill="var(--mascot-fill,var(--art-cream,white))"
            />
            <path d="M-93 -12V12M-74 -13V13M-56 -13V14M-39 -14V14M-23 -14V15M-10 -15V15" />
            <path
              d="M-180 -19Q-183 -32 -172 -31L-108 -17V17L-128 12L-136 18L-167 14Q-180 14 -180 5Z"
              fill="var(--art-gold,white)"
            />
            <path
              d="M-162 -28V-35M-144 -25V-32M-126 -20V-27M-165 12V20M-147 15V22M-128 13V20"
              stroke="var(--mascot-line,var(--art-line,black))"
              strokeWidth="9"
            />
            <path
              d="M-162 -28V-35M-144 -25V-32M-126 -20V-27M-165 12V20M-147 15V22M-128 13V20"
              strokeWidth="4.5"
              stroke="var(--art-hot,white)"
            />
            <path
              d="M-165 -11L-125 -7M-165 0L-125 3M-108 -5H59M-108 5H59"
              strokeWidth="2.5"
              fill="none"
            />
            <rect x="1" y="-22" width="13" height="44" rx="3" fill="var(--art-line,white)" />
            <rect x="45" y="-19" width="12" height="38" rx="3" fill="var(--art-line,white)" />
            <path d="M-99 23Q-113 5 -102 -8C-98 -14 -92 -13 -88 -9Q-86 -22 -73 -14Q-63 -24 -57 -14C-47 -15 -45 -6 -47 4C-48 32 -60 44 -79 39Z" />
            <path
              d="M-88 -9L-89 5M-73 -14L-74 2M-57 -14L-59 -3"
              fill="none"
              strokeWidth="3.5"
            />
          </g>
          <path
            d="M226 178C272 164 296 228 258 260Q235 280 202 267L210 234Q242 234 225 211"
            fill="var(--art-cool,white)"
          />
          <g stroke="none">
            <path
              d="M225 262Q258 259 268 230Q265 257 225 267Z"
              fill="var(--mascot-line,var(--art-line,black))"
              opacity=".22"
            />
          </g>
          <path
            d="M249 177L238 212Q251 213 265 232L276 201Q268 184 249 177Z"
            fill="var(--mascot-line,var(--art-line,black))"
          />
          <path
            d="M222 233C231 234 222 278 209 276L196 272L205 229Z"
            fill="var(--art-gold,white)"
          />
          <path d="M187 273L165 280L166 259Z" fill="var(--art-blush,black)" />
          <path d="M212 236C207 217 189 206 177 212C173 214 172 219 177 226C158 222 151 233 159 242C148 246 151 258 163 259C155 272 178 275 193 271Q208 268 212 236Z" />
          <path
            d="M159 242L170 243M163 259L173 258M177 226L187 230M192 243L198 239"
            fill="none"
            strokeWidth="3.5"
          />
          <path
            d="M32 89L19 76M48 83L43 62M64 86L70 74"
            strokeWidth="6"
            stroke="var(--art-gold,white)"
          />
        </g>
      </g>
      <g data-pose="packed">
        <g data-part="prop">
          <path d="M126 138V86L190 70V123H180V96L137 107V138Z" fill="var(--art-gold,white)" />

          <ellipse
            cx="119"
            cy="143"
            rx="18"
            ry="14"
            transform="rotate(-22 119 143)"
            fill="var(--art-gold,white)"
          />
          <ellipse
            cx="172"
            cy="128"
            rx="18"
            ry="14"
            transform="rotate(-22 172 128)"
            fill="var(--art-gold,white)"
          />
          <path
            d="M223 163V116Q249 129 241 146L232 136V161Q231 177 215 178C194 178 202 152 223 163Z"
            fill="var(--art-blush,white)"
          />
        </g>
        <g data-part="head">
          <g transform="rotate(13 170 232)">
            <path
              d="M119 254C72 170 247 130 229 251L212 249C231 162 99 182 135 245Z"
              fill="var(--art-hot,white)"
            />
            <g stroke="none">
              <path
                d="M125 205Q139 182 162 184"
                fill="none"
                stroke="var(--mascot-fill,var(--art-cream,white))"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
            <path
              d="M133 240C127 219 94 226 101 253Q110 285 147 264L138 240Z"
              fill="var(--art-hot,white)"
            />
            <path
              d="M209 234Q236 216 242 241Q243 272 219 273L196 267Z"
              fill="var(--art-hot,white)"
            />
            <rect
              x="126"
              y="218"
              width="24"
              height="62"
              rx="10"
              transform="rotate(-24 138 249)"
              fill="var(--art-cool,white)"
            />
            <rect
              x="191"
              y="216"
              width="24"
              height="62"
              rx="10"
              transform="rotate(24 203 247)"
              fill="var(--art-cool,white)"
            />
          </g>
        </g>
        <g data-part="body">
          <rect x="94" y="276" width="152" height="98" rx="10" fill="var(--art-hot,white)" />
          <rect
            x="105"
            y="287"
            width="130"
            height="21"
            rx="4"
            fill="var(--mascot-line,var(--art-line,black))"
          />
          <path
            d="M117 297H121M133 297H137M149 297H153M214 297H225"
            strokeWidth="6"
            stroke="var(--art-gold,white)"
          />
          <rect
            x="105"
            y="318"
            width="130"
            height="45"
            rx="4"
            fill="var(--mascot-line,var(--art-line,black))"
          />
          <path
            d="M118 329V352M135 329V352M152 329V352M169 329V352M186 329V352M203 329V352M220 329V352"
            strokeWidth="6"
            stroke="var(--art-cool,white)"
          />
          <path d="M182 310L146 347H165L154 368L198 331H177Z" fill="var(--art-gold,white)" />
        </g>
      </g>
    </svg>
  )
}


demo.tsx
"use client"
import * as React from "react"
import { MascotWaveSplit } from "@/components/ui/mascot-wave-split"

const settings = {
  title: "Pick Your",
  subtitle: "Craft",
  leftLabel: "Illustration",
  rightLabel: "Music",
  paper: "#ffefa4",
  ink: "#3346cf",
  leftText: "#181738",
  rightText: "#ffefa4",
  outline: "#181738",
  fur: "#fff9e8",
  clothing: "#ff5639",
  detailsColor: "#ffbb21",
  trim: "#45dac0",
  shadows: "#6176ff",
  blush: "#ffab99",
  speed: 1,
}

export default function Demo(props: Partial<typeof settings>) {
  const s = { ...settings, ...props }
  const { motion, control, embedded } = usePreviewMotion()
  const [pick, setPick] = React.useState<"left" | "right" | null>(null)
  return (
    <MascotWaveSplit
      className={embedded ? "font-sans mw-embedded" : "font-sans"}
      left={{ label: s.leftLabel }}
      right={{ label: s.rightLabel }}
      onChoose={(value) => setPick((p) => (value === p ? null : value))}
      onPreview={(v) => {
        if (v !== pick) setPick(null)
      }}
      heading={
        pick ? (
          <span aria-live="polite">
            {pick === "left" ? s.leftLabel : s.rightLabel}
            <br />
            Selected
          </span>
        ) : (
          <>
            {s.title}
            <br />
            {s.subtitle}
          </>
        )
      }
      defaultSide="left"
      paper={s.paper}
      ink={s.ink}
      leftText={s.leftText}
      rightText={s.rightText}
      palette={{
        line: s.outline,
        cream: s.fur,
        hot: s.clothing,
        gold: s.detailsColor,
        cool: s.trim,
        blue: s.shadows,
        blush: s.blush,
      }}
      speed={s.speed}
      action={
        <>
          <style>{`
     @container mw (width < 1600px) {
       .mw-embedded.mw-split .mw-heading{top:max(94px,17%)}
     }
     @container mw (height < 540px) {
       .mw-embedded.mw-split .mw-heading{top:max(58px,17%)}
     }`}</style>
          {control}
        </>
      }
      motion={motion}
      style={{ "--control-icon": s.ink } as React.CSSProperties}
    />
  )
}

function usePreviewMotion() {
  const [full, setFull] = React.useState(false)
  const [embedded, setEmbedded] = React.useState(false)
  const [ready, setReady] = React.useState(false)
  const key = "wave-demos:motion"
  React.useEffect(() => {
    setEmbedded(window.parent !== window)
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    function sync() {
      let value = null
      try {
        value = localStorage.getItem(key)
      } catch {}
      setFull(value ? value === "play" : !mq.matches)
      setReady(true)
    }
    sync()
    mq.addEventListener("change", sync)
    window.addEventListener("storage", sync)
    return () => {
      mq.removeEventListener("change", sync)
      window.removeEventListener("storage", sync)
    }
  }, [])
  const text = full ? "Pause animation" : "Play full animation"
  return {
    embedded,
    motion: (ready ? (full ? "full" : "reduced") : "auto") as "auto" | "full" | "reduced",
    control: (
      <button
        type="button"
        title={text}
        aria-label={text}
        onClick={() => {
          try {
            localStorage.setItem(key, full ? "pause" : "play")
          } catch {}
          setFull(!full)
        }}
        style={{
          background: "transparent",
          width: 44,
          height: 44,
          padding: 7,
          border: 0,
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
          color: "inherit",
          borderRadius: "50%",
        }}
      >
        <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
          <circle cx="15" cy="15" r="15" fill="currentColor" />
          <path
            fill="var(--control-icon,CanvasText)"
            d={full ? "M11 9h2v12h-2zM17 9h2v12h-2z" : "M11 8.5 22 15 11 21.5Z"}
          />
        </svg>
      </button>
    ),
  }
}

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
