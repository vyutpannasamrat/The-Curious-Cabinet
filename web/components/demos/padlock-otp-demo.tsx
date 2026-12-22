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
