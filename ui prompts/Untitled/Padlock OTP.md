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
padlock-otp.tsx
"use client"

import { animate, motion, useMotionValue, useReducedMotion, useTransform, type Transition } from "motion/react"
import * as React from "react"

/**
 * closing: the shackle swings in and drops. idle: locked, waiting for a code.
 * checking: waiting for the answer. set: the digits catch, one by one. Then open or wrong.
 */
type Phase = "closing" | "idle" | "checking" | "set" | "open" | "wrong"

const defaultCopy = {
  title: "Enter your code to unlock",
  description: "We sent 6 digits to your phone.",
  openTitle: "Unlocked",
  openDescription: "Welcome back.",
  expires: "Expires in",
  expired: "This code has expired",
  checking: "Checking",
  wrong: "Wrong code. Try again.",
  accepted: "Code accepted",
  resend: "Send a new code",
}

export interface PadlockOtpProps {
  /** The digits typed so far. */
  value: string
  onValueChange: (value: string) => void
  /** Return true, or a promise of true, when the code is correct. */
  onVerify: (code: string) => boolean | Promise<boolean>
  /** Called when the lock has opened. */
  onOpen?: () => void
  /** Called when the person asks for a new code. */
  onResend?: () => void
  /** Number of digits. */
  length?: number
  /** Seconds until the code expires. */
  expiresIn?: number
  /** Color of the shackle. Any CSS color. */
  metal?: string
  /** Replace any of the words on the card. */
  copy?: Partial<typeof defaultCopy>
  disabled?: boolean
  className?: string
}

/** Every shade of the metal is worked out from the one color it is given. */
const tone = (color: string, light: number, chroma = 1, hue = 0, alpha = 1) =>
  `oklch(from ${color} ${light} calc(c * ${chroma}) calc(h + ${hue}) / ${alpha})`

/** Lightness, chroma and hue across a round bar, from its edge to the shine. */
const BAR = [
  [0.46, 0.7, -6],
  [0.36, 0.75, -8],
  [0.45, 0.9, -6],
  [0.57, 0.95, -3],
  [0.67, 0.9, 0],
  [0.75, 0.8, 2],
  [0.83, 0.6, 4],
  [0.95, 0.25, 6],
]
const SHACKLE = "M19 144V88a72 72 0 0 1 144 0V222"

function Shackle({ metal, ...grip }: { metal: string } & React.SVGProps<SVGPathElement>) {
  const id = React.useId()
  return (
    <svg viewBox="0 0 182 222" fill="none" className="size-full overflow-visible">
      <defs>
        <mask id={`${id}-bar`} maskUnits="userSpaceOnUse" x="0" y="0" width="182" height="222">
          <path d={SHACKLE} stroke="white" strokeWidth="26" />
        </mask>
        {/* Light from above, and shade where the bar meets the card */}
        <linearGradient id={`${id}-light`} gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="0" y2="126">
          <stop offset="0" style={{ stopColor: tone(metal, 0.98, 0.2, 6, 0.3) }} />
          <stop offset="0.35" style={{ stopColor: tone(metal, 0.98, 0.2, 6, 0) }} />
          <stop offset="0.7" style={{ stopColor: tone(metal, 0.2, 0.4, -8, 0) }} />
          <stop offset="1" style={{ stopColor: tone(metal, 0.2, 0.4, -8, 0.6) }} />
        </linearGradient>
      </defs>
      <g mask={`url(#${id}-bar)`}>
        {BAR.map(([l, c, h], i) => {
          const u = i / (BAR.length - 1)
          return (
            <path
              key={i}
              d={SHACKLE}
              strokeWidth={27 * (1 - u) + 1.6}
              transform={`translate(${-u * 4.6} ${-u * 4})`}
              className={i > 1 ? "blur-[0.8px]" : undefined}
              style={{ stroke: tone(metal, l, c, h) }}
            />
          )
        })}
        <path d={SHACKLE} strokeWidth="27" stroke={`url(#${id}-light)`} />
      </g>
      {/* The notch that the latch holds, and the cut end of the bar */}
      <path d="M32 124h-5.5a4 4 0 0 0 0 9H32z" style={{ fill: tone(metal, 0.2, 0.4, -10) }} />
      <ellipse cx="19" cy="144" rx="13" ry="2.4" style={{ fill: tone(metal, 0.4, 0.8, -8) }} />
      {/* A wider, unseen path that is easy to grab */}
      <path d={SHACKLE} strokeWidth="44" stroke="transparent" {...grip} />
    </svg>
  )
}

const FACES = [-2, -1, 0, 1, 2]

/** One number wheel. A new digit turns into place and the next ones stay in sight. */
function Wheel({ digit }: { digit: number }) {
  const reduced = useReducedMotion() ?? false
  const faces = React.useRef<(HTMLSpanElement | null)[]>([])
  React.useLayoutEffect(() => {
    const paint = (p: number) =>
      FACES.forEach((offset, n) => {
        const el = faces.current[n]
        if (!el) return
        const k = Math.round(p) + offset
        const angle = (k - p) * 0.9
        el.textContent = String(((k % 10) + 10) % 10)
        el.style.transform = `translateY(${Math.sin(angle) * 32}px) scaleY(${Math.max(0, Math.cos(angle))})`
        el.style.opacity = String(Math.abs(angle) > 1.5 ? 0 : 1 - 0.7 * Math.min(1, Math.abs(k - p)))
      })
    paint(reduced ? digit : digit - 2)
    if (reduced) return
    const turn = animate(digit - 2, digit, { duration: 0.2, ease: [0.2, 0.7, 0.2, 1], onUpdate: paint })
    return () => turn.stop()
  }, [digit, reduced])
  return FACES.map((offset, n) => (
    <span
      key={offset}
      ref={(el) => {
        faces.current[n] = el
      }}
      className="absolute inset-0 grid place-items-center"
    />
  ))
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
const CATCH = 60
/** The further you pull, the harder it gets. */
const resist = (distance: number, limit: number) =>
  Math.sign(distance) * limit * (1 - 1 / (Math.abs(distance) / limit + 1))

/**
 * A one-time code card that is a padlock. It snaps shut when it appears and stays
 * shut until the code is right. Pull the shackle and it holds. So does a wrong code.
 */
export function PadlockOtp({
  value,
  onValueChange,
  onVerify,
  onOpen,
  onResend,
  length = 6,
  expiresIn = 300,
  metal = "var(--color-primary)",
  copy,
  disabled = false,
  className = "",
}: PadlockOtpProps) {
  const text = { ...defaultCopy, ...copy }
  const reduced = useReducedMotion() ?? false
  const id = React.useId()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [phase, setPhase] = React.useState<Phase>("closing")
  const [focused, setFocused] = React.useState(false)
  const [left, setLeft] = React.useState(expiresIn)
  const callbacks = React.useRef({ onVerify, onOpen, onValueChange })
  React.useEffect(() => {
    callbacks.current = { onVerify, onOpen, onValueChange }
  })

  React.useEffect(() => {
    const tick = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(tick)
  }, [])

  const full = value.length === length
  React.useEffect(() => {
    let live = true
    let timer: ReturnType<typeof setTimeout>
    const wait = (ms: number) =>
      new Promise<void>((done) => {
        timer = setTimeout(done, reduced ? ms / 4 : ms)
      })
    const run = async () => {
      if (!full) {
        // The first time, let the shackle swing in and drop.
        await wait(400)
        if (live) setPhase("idle")
        return
      }
      const answer = Promise.resolve()
        .then(() => callbacks.current.onVerify(value))
        .catch(() => false)
      await wait(180)
      if (!live) return
      setPhase("checking")
      const [ok] = await Promise.all([answer, wait(520)])
      if (!live) return
      if (ok) {
        setPhase("set")
        await wait(length * CATCH + 140)
        if (!live) return
        setPhase("open")
        callbacks.current.onOpen?.()
      } else {
        setPhase("wrong")
        await wait(1200)
        if (!live) return
        callbacks.current.onValueChange("")
        setPhase("idle")
        inputRef.current?.focus()
      }
    }
    void run()
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [full, value, length, reduced])

  // Pulling the shackle: it has a little play, then the whole lock comes along.
  const pullX = useMotionValue(0)
  const pullY = useMotionValue(0)
  const play = useTransform(pullY, [-8, 0], [-4, 0])
  const tilt = useTransform(pullX, (x) => x * 0.14)
  const from = React.useRef<{ x: number; y: number } | null>(null)
  const letGo = () => {
    if (!from.current) return
    from.current = null
    const back: Transition = reduced ? { duration: 0 } : { type: "spring", stiffness: 900, damping: 26 }
    animate(pullX, 0, { ...back, velocity: 0 })
    animate(pullY, 0, { ...back, velocity: 0 })
  }

  const open = phase === "open"
  const wrong = phase === "wrong"
  const caught = phase === "set" || open
  const busy = phase === "checking" || phase === "set"
  const expired = left === 0 && !full
  const still: Transition = { duration: 0 }

  return (
    <div data-phase={phase} className={`relative w-[392px] max-w-full pt-[122px] ${className}`}>
      <motion.div style={{ x: pullX, y: pullY, rotate: tilt, originY: 0 }}>
        <motion.div
          initial={false}
          animate={{
            x: wrong && !reduced ? [0, -5, 5, -4, 3, 0] : 0,
            y: phase === "idle" && !reduced ? [0, 2.5, 0] : 0,
          }}
          transition={{ x: { duration: 0.4 }, y: { duration: 0.16 } }}
          className="relative"
        >
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -top-[148px] left-1/2 -ml-[91px] h-[222px] w-[182px] drop-shadow-xl"
            style={{ originX: 0.896, originY: 0.6, transformPerspective: 700 }}
            initial={reduced ? false : { y: 0, rotateY: -38 }}
            animate={{ y: open ? 0 : wrong && !reduced ? [26, 21, 26, 21, 26] : 26, rotateY: open ? -38 : 0 }}
            transition={
              reduced
                ? still
                : open
                  ? { y: { duration: 0.12, ease: "easeOut" }, rotateY: { type: "spring", duration: 0.5, bounce: 0.1, delay: 0.1 } }
                  : phase === "closing"
                    ? { rotateY: { duration: 0.18, delay: 0.1, ease: [0.4, 0, 0.6, 1] }, y: { duration: 0.1, delay: 0.3, ease: "easeIn" } }
                    : { duration: 0.4 }
            }
          >
            <motion.div className="size-full touch-none" style={{ y: play }}>
              <Shackle
                metal={metal}
                className={open ? "" : "pointer-events-auto cursor-grab touch-none active:cursor-grabbing"}
                onMouseDown={(e) => e.preventDefault()} // keeps the focus in the code field
                onPointerDown={(e) => {
                  if (open || e.button) return
                  e.preventDefault()
                  e.currentTarget.setPointerCapture(e.pointerId)
                  pullX.stop()
                  pullY.stop()
                  from.current = { x: e.clientX, y: e.clientY }
                }}
                onPointerMove={(e) => {
                  if (!from.current) return
                  pullX.set(resist(e.clientX - from.current.x, 40))
                  pullY.set(resist(e.clientY - from.current.y, 46))
                }}
                onPointerUp={letGo}
                onPointerCancel={letGo}
              />
            </motion.div>
          </motion.div>

          <div className="relative rounded-[22px] border border-input bg-popover/80 px-7 pt-6 pb-5 text-popover-foreground shadow-2xl backdrop-blur-xl">
            {/* Collars around the two holes */}
            {["-ml-[90px]", "ml-[54px]"].map((side) => (
              <span
                key={side}
                aria-hidden="true"
                className={`absolute -top-[5px] left-1/2 h-[5px] w-9 rounded-t-[3px] ${side}`}
                style={{
                  background: `linear-gradient(90deg, ${tone(metal, 0.36, 0.75, -8)}, ${tone(metal, 0.78, 0.7, 3)} 28%, ${tone(metal, 0.52, 0.95, -4)} 70%, ${tone(metal, 0.36, 0.75, -8)})`,
                }}
              />
            ))}

            <h2 className="text-xl leading-tight font-semibold tracking-[-0.015em]">{open ? text.openTitle : text.title}</h2>
            <p id={`${id}-hint`} className="mt-1 text-[15px] text-popover-foreground/75">
              {open ? text.openDescription : text.description}
            </p>

            <div className="relative mt-5 flex gap-2 has-disabled:opacity-60">
              {Array.from({ length }, (_, i) => {
                const digit = value[i]
                const active = focused && !full && i === value.length
                return (
                  <div
                    key={i}
                    aria-hidden="true"
                    className={`relative h-[58px] min-w-0 flex-1 overflow-hidden rounded-[11px] border bg-background/70 text-[26px] font-medium tabular-nums transition-[border-color,box-shadow] duration-100 ${
                      wrong ? "border-destructive" : active ? "border-ring ring-3 ring-ring/30" : "border-input"
                    }`}
                    style={caught ? { borderColor: metal, transitionDelay: reduced ? undefined : `${i * CATCH}ms` } : undefined}
                  >
                    {digit && <Wheel key={digit} digit={Number(digit)} />}
                    <span className="absolute inset-0 bg-[linear-gradient(var(--color-background),transparent_36%,transparent_64%,var(--color-background))] opacity-80" />
                    {active && (
                      <motion.span
                        className="absolute top-1/2 left-1/2 -mt-3 h-6 w-[1.5px] bg-foreground"
                        animate={reduced ? undefined : { opacity: [1, 1, 0, 0] }}
                        transition={{ duration: 1.06, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: "linear" }}
                      />
                    )}
                  </div>
                )
              })}
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-label={text.title}
                aria-describedby={`${id}-hint`}
                aria-invalid={wrong}
                disabled={disabled || expired}
                readOnly={full}
                value={value}
                onChange={(e) => onValueChange(e.target.value.replace(/\D/g, "").slice(0, length))}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className="absolute inset-0 size-full cursor-text opacity-0 disabled:cursor-not-allowed"
              />
            </div>

            <div className="mt-4 flex h-9 items-center justify-between text-sm">
              <span className={`flex items-center gap-2 tabular-nums ${wrong ? "text-destructive" : "text-popover-foreground/75"}`}>
                {busy && (
                  <svg viewBox="0 0 16 16" className="size-4 animate-spin" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="8" cy="8" r="6.5" opacity="0.25" />
                    <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" strokeLinecap="round" />
                  </svg>
                )}
                {open && (
                  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 8.5l3.3 3.3L13 5" />
                  </svg>
                )}
                {open ? text.accepted : wrong ? text.wrong : busy ? text.checking : expired ? text.expired : `${text.expires} ${clock(left)}`}
              </span>
              {!open && (
                <button
                  type="button"
                  disabled={disabled || full}
                  onClick={() => {
                    setLeft(expiresIn)
                    onValueChange("")
                    onResend?.()
                    inputRef.current?.focus()
                  }}
                  className="-mr-3 h-9 rounded-lg px-3 font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring active:bg-accent/70 disabled:pointer-events-none disabled:opacity-45"
                >
                  {text.resend}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
      <span role="status" className="sr-only">
        {open ? text.openTitle : wrong ? text.wrong : busy ? text.checking : ""}
      </span>
    </div>
  )
}

export default PadlockOtp


demo.tsx
"use client"

import { motion, useReducedMotion } from "motion/react"
import * as React from "react"
import { PadlockOtp } from "@/components/ui/padlock-otp"

const settings = {
  metal: "#cfa14e",
  blur: 6,
}

const icons = {
  bag: "M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0",
  train: "M7 4h10v12H7zM7 11h10M9 20l1-4M15 20l-1-4",
  water: "M12 4c4 5 6 7.5 6 10.5a6 6 0 0 1-12 0C6 11.5 8 9 12 4z",
  food: "M7 4v7M5 4v5a2 2 0 0 0 4 0V4M7 11v9M17 4c-2 2-3 5-3 8h3zM17 12v8",
  book: "M5 5h6v14H5zM13 5h6v14h-6z",
  power: "M13 3L6 13h5l-1 8 7-10h-5z",
  income: "M12 5v14M6 13l6 6 6-6",
  phone: "M8 3h8v18H8zM11 18h2",
  home: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6",
  save: "M12 4v16M4 12h16",
}
/** Newest first. Day 30 is today. The chart and the balance are both added up from this list. */
const payments: { day: number; name: string; amount: number; icon: keyof typeof icons }[] = [
  { day: 30, name: "Groceries", amount: -42.6, icon: "bag" },
  { day: 30, name: "Train pass", amount: -28, icon: "train" },
  { day: 29, name: "Water bill", amount: -24.3, icon: "water" },
  { day: 27, name: "Dinner", amount: -36.5, icon: "food" },
  { day: 26, name: "Bookshop", amount: -19.9, icon: "book" },
  { day: 25, name: "Electric bill", amount: -64.15, icon: "power" },
  { day: 22, name: "Salary", amount: 2650, icon: "income" },
  { day: 21, name: "Groceries", amount: -58.2, icon: "bag" },
  { day: 19, name: "Phone plan", amount: -15, icon: "phone" },
  { day: 17, name: "Lunch", amount: -12.75, icon: "food" },
  { day: 16, name: "New laptop fund", amount: -150, icon: "save" },
  { day: 14, name: "Groceries", amount: -61.35, icon: "bag" },
  { day: 12, name: "Winter trip fund", amount: -300, icon: "save" },
  { day: 9, name: "Rent", amount: -820, icon: "home" },
  { day: 8, name: "Salary", amount: 2650, icon: "income" },
  { day: 6, name: "Groceries", amount: -49.9, icon: "bag" },
  { day: 4, name: "Bookshop", amount: -32, icon: "book" },
  { day: 2, name: "Internet", amount: -39, icon: "power" },
]
const BALANCE = 24680.42
const balances = Array.from({ length: 30 }, (_, i) =>
  payments.filter((p) => p.day > i + 1).reduce((sum, p) => sum - p.amount, BALANCE)
)
const goals = [
  { name: "Winter trip", saved: 1240, of: 2000 },
  { name: "New laptop", saved: 455, of: 1300 },
]
const ranges = { "1W": 7, "2W": 14, "1M": 30 }

const money = (n: number, digits = 2) =>
  (n < 0 ? "−" : "") +
  Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits })
const date = (day: number) =>
  new Date(2026, 10, day + 1).toLocaleDateString("en-US", { month: "short", day: "numeric" })
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

/** Move the mouse over it to read any day. */
function Chart({ days }: { days: number }) {
  const id = React.useId()
  const [hover, setHover] = React.useState<number | null>(null)
  const data = balances.slice(-days)
  const step = days > 7 ? 1000 : 100
  const low = Math.floor(Math.min(...data) / step) * step
  const high = Math.ceil(Math.max(...data) / step) * step
  const x = (i: number) => (i / (data.length - 1)) * 100
  const y = (v: number) => 100 - ((v - low) / (high - low)) * 100
  const line = data.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join("")
  const dayAt = (i: number) => date(31 - data.length + i)
  return (
    <div className="mt-6 flex gap-3 text-xs text-muted-foreground tabular-nums">
      <div className="min-w-0 flex-1">
        <div
          className="relative h-48 cursor-crosshair"
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect()
            setHover(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - box.left) / box.width) * (data.length - 1)))))
          }}
          onPointerLeave={() => setHover(null)}
        >
          {Array.from({ length: (high - low) / step + 1 }, (_, i) => (
            <div key={i} className="absolute inset-x-0 border-t border-border" style={{ top: `${y(low + i * step)}%` }} />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" role="img" aria-label="Balance by day">
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="[stop-color:var(--color-primary)]" stopOpacity="0.22" />
                <stop offset="1" className="[stop-color:var(--color-primary)]" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line}L100 100L0 100Z`} fill={`url(#${id})`} />
            <path d={line} fill="none" className="stroke-primary" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          {hover !== null && (
            <div className="pointer-events-none absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${x(hover)}%` }}>
              <span className="absolute left-1/2 size-2.5 -translate-1/2 rounded-full border-2 border-card bg-primary" style={{ top: `${y(data[hover])}%` }} />
              <span
                className={`absolute -top-2 rounded-md border border-border bg-popover px-2.5 py-1.5 whitespace-nowrap text-popover-foreground shadow-lg ${hover > data.length / 2 ? "right-2.5" : "left-2.5"}`}
              >
                <b className="block text-sm font-semibold">{money(data[hover])}</b>
                {dayAt(hover)}
              </span>
            </div>
          )}
        </div>
        <div className="mt-2.5 flex justify-between">
          {[0, 1, 2, 3].map((k) => (
            <span key={k}>{dayAt(Math.round((k / 3) * (data.length - 1)))}</span>
          ))}
        </div>
      </div>
      <div className="relative h-48 w-12">
        {Array.from({ length: (high - low) / step + 1 }, (_, i) => (
          <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(low + i * step)}%` }}>
            {money(low + i * step, 0)}
          </span>
        ))}
      </div>
    </div>
  )
}

function Payments({ count }: { count?: number }) {
  return (
    <ul className="mt-2 -mb-2 divide-y divide-border">
      {payments.slice(0, count).map((p, i) => (
        <li key={i} className="flex items-center gap-3 py-2.5 text-sm">
          <span className="grid size-9 place-items-center rounded-full bg-muted text-foreground/75">
            <Icon d={icons[p.icon]} />
          </span>
          <span className="font-medium">{p.name}</span>
          <span className="ml-auto text-muted-foreground max-sm:hidden">{p.day === 30 ? "Today" : p.day === 29 ? "Yesterday" : date(p.day)}</span>
          <span className="w-24 text-right font-medium tabular-nums max-sm:ml-auto">
            {p.amount > 0 ? "+" : ""}
            {money(p.amount)}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Dashboard({ onLock }: { onLock: () => void }) {
  const [tab, setTab] = React.useState("Account")
  const [range, setRange] = React.useState<keyof typeof ranges>("1M")
  const panel = "rounded-2xl border border-border bg-card p-5 text-card-foreground"
  return (
    <div className="min-h-full bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-15 max-w-3xl items-center gap-1 px-5 text-sm">
          <span className="mr-4 text-lg font-semibold tracking-tight max-[380px]:hidden">Marlow</span>
          {["Account", "Payments"].map((item) => (
            <button
              key={item}
              type="button"
              aria-current={item === tab ? "page" : undefined}
              onClick={() => setTab(item)}
              className={`h-9 rounded-lg px-3 transition-colors ${focus} ${item === tab ? "bg-secondary font-medium text-secondary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            onClick={onLock}
            className={`ml-auto flex h-9 items-center gap-2 rounded-lg border border-input px-3 font-medium transition-colors hover:bg-accent hover:text-accent-foreground active:bg-accent/70 ${focus}`}
          >
            <Icon d="M5 11h14v9H5zM16 11V7.5a3.5 3.5 0 0 0-7 0V9" />
            Lock
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5">
        {tab === "Payments" ? (
          <section className={panel}>
            <h1 className="text-lg font-semibold">All payments</h1>
            <Payments />
          </section>
        ) : (
          <>
            <section className={panel}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-medium">Everyday account</h1>
                  <p className="mt-2 text-[38px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{money(BALANCE)}</p>
                </div>
                <div className="flex rounded-lg bg-muted p-0.5 text-xs font-medium">
                  {(Object.keys(ranges) as (keyof typeof ranges)[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={r === range}
                      onClick={() => setRange(r)}
                      className={`h-7 rounded-md px-3 transition-colors ${focus} ${r === range ? "bg-background text-foreground shadow-sm" : "text-foreground/70 hover:text-foreground"}`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <Chart days={ranges[range]} />
            </section>

            <section className={panel}>
              <div className="flex items-center justify-between">
                <h2 className="font-medium">Recent payments</h2>
                <button type="button" onClick={() => setTab("Payments")} className={`-mr-2 h-8 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground ${focus}`}>
                  See all
                </button>
              </div>
              <Payments count={9} />
            </section>

            <section className="grid gap-x-8 gap-y-5 px-5 pt-2 sm:grid-cols-2">
              {goals.map((g) => (
                <div key={g.name} className="text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">{g.name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {money(g.saved, 0)} of {money(g.of, 0)}
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(g.saved / g.of) * 100}%` }} />
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default function Demo(props: Partial<typeof settings>) {
  const s = { ...settings, ...props }
  const [code, setCode] = React.useState("")
  const [locked, setLocked] = React.useState(true)
  const [round, setRound] = React.useState(0)
  const gate = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const reduced = useReducedMotion()
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const lock = () => {
    setCode("")
    setRound((r) => r + 1)
    setLocked(true)
    setTimeout(() => gate.current?.querySelector("input")?.focus({ preventScroll: true }))
  }

  return (
    <div className="relative h-screen min-h-[560px] w-full overflow-hidden bg-background">
      <motion.div
        inert={locked}
        className={`h-full ${locked ? "overflow-hidden" : "overflow-y-auto"}`}
        initial={false}
        animate={{ filter: locked ? `blur(${s.blur}px)` : "blur(0px)", opacity: locked ? 0.85 : 1 }}
        transition={{ duration: reduced ? 0 : 0.3, ease: "easeOut" }}
      >
        <Dashboard onLock={lock} />
      </motion.div>

      <motion.div
        ref={gate}
        inert={!locked}
        className={`absolute inset-0 flex items-center justify-center px-4 pb-24 ${locked ? "" : "pointer-events-none"}`}
        initial={false}
        animate={{ opacity: locked ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : locked ? 0.12 : 0.2, ease: "easeOut" }}
      >
        <PadlockOtp
          key={round}
          value={code}
          onValueChange={setCode}
          // Any code opens this demo, except 000000.
          onVerify={(value) => value !== "000000"}
          onOpen={() => {
            timer.current = setTimeout(() => setLocked(false), 700)
          }}
          metal={s.metal}
        />
      </motion.div>
    </div>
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
