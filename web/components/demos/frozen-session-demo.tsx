"use client"

import * as React from "react"
import FrozenSession from "@/components/ui/frozen-session"

const settings = {
  /** Seconds on the countdown. */
  seconds: 30,
  /** Seconds without activity before the warning comes back. */
  idleAfter: 6,
  /** Color of the ice. */
  ice: "#eaf4ff",
}

/* ---------------- The app behind the warning ---------------- */

const icons = {
  back: "M15 5l-7 7 7 7",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  share: "M12 15V4M8 8l4-4 4 4M5 12v7h14v-7",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z",
  sea: "M3 15c2 0 2-1.5 4.5-1.5S9.5 15 12 15s2-1.5 4.5-1.5S19 15 21 15M3 19c2 0 2-1.5 4.5-1.5S9.5 19 12 19s2-1.5 4.5-1.5S19 19 21 19M8 10a4 4 0 0 1 8 0",
  cup: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3",
  pool: "M3 18c2 0 2-1.5 4.5-1.5S9.5 18 12 18s2-1.5 4.5-1.5S19 18 21 18M8 15V5a2 2 0 0 1 4 0M14 15V5a2 2 0 0 1 4 0M8 9h6M8 12.5h6",
  boat: "M3 16h18l-2.5 4h-13zM12 3v12M12 4l6 9h-6",
  minus: "M6 12h12",
  plus: "M12 6v12M6 12h12",
  check: "M5 12.5l4.2 4.2L19 7",
}

function Icon({ d, className = "size-5" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em] ${className}`}>
      <svg viewBox="0 0 28 28" className="size-7" aria-hidden="true">
        <circle cx="14" cy="14" r="13" fill="#ff7a3d" />
        <path d="M7 16a7 7 0 0 1 14 0z" fill="#ffe1a0" />
        <path d="M5 19.5c2 0 2.4-1.3 4.5-1.3s2.5 1.3 4.5 1.3 2.4-1.3 4.5-1.3 2.5 1.3 4.5 1.3" fill="none" stroke="#2b0f1e" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      Halcyon
    </span>
  )
}

const focus = "outline-none focus-visible:ring-2 focus-visible:ring-[#ffb347] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2b0f1e]"
const glass = `grid size-10 place-items-center rounded-full bg-[#2b0f1e]/35 text-white transition-colors hover:bg-[#2b0f1e]/55 ${focus}`

const included = [
  { icon: icons.sea, label: "Sea-view terrace" },
  { icon: icons.cup, label: "Breakfast on the roof" },
  { icon: icons.pool, label: "Pool and loungers" },
  { icon: icons.boat, label: "Boat to Capri" },
]

// Free photos: Pexels (hero) and Unsplash (nearby). Swap them for your own.
const hero = "https://cdn.21st.dev/assets/mirror/70/70e4f25c5e55db87ffad89312941d0d0106bd06d97ef71eef1fe5d2564a8f473.jpg"
const sunset = "https://cdn.21st.dev/assets/mirror/1e/1e33bca6e0fd07b25d915dbcc21640f7f4cc6ffa3d65181944adfb03c77d6ca6.jpg"
const night = "https://cdn.21st.dev/assets/mirror/09/09b0391ce24297a7b8100084ea6a4caf81dcfcac17d0ea20b8d953c5df7cea9b.jpg"
const day = "https://cdn.21st.dev/assets/mirror/50/50406cfe86859301651f1a1d82ea535039ac2270aa712ba5ba115ce516543f18.jpg"
const nearby = [
  { name: "Villa Mare", place: "Praiano", price: 186, src: sunset },
  { name: "Casa Notte", place: "Amalfi", price: 214, src: night },
  { name: "Il Faro", place: "Ravello", price: 172, src: day },
]

function App() {
  const [saved, setSaved] = React.useState(false)
  const [guests, setGuests] = React.useState(2)
  const [reserved, setReserved] = React.useState(false)
  const nights = 6
  const total = 1240 + (guests - 2) * 90

  return (
    <div className="min-h-full bg-[#2b0f1e] text-[#fff1e6] selection:bg-[#ff7a3d] selection:text-[#2b0f1e]">
      <header className="mx-auto hidden h-16 max-w-[1240px] items-center gap-8 px-10 lg:flex">
        <Logo />
        <nav className="flex gap-6 text-sm text-[#fff1e6]/70">
          <a href="#stays" className={`text-[#fff1e6] ${focus}`} aria-current="page">
            Stays
          </a>
          <a href="#stays" className={`hover:text-[#fff1e6] ${focus}`}>
            Experiences
          </a>
          <a href="#stays" className={`hover:text-[#fff1e6] ${focus}`}>
            Trips
          </a>
        </nav>
        <span className="ml-auto grid size-9 place-items-center rounded-full bg-[#ff7a3d] text-sm font-semibold text-[#2b0f1e]">VS</span>
      </header>

      <div id="stays" className="mx-auto max-w-[1240px] pb-10 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:pt-2">
        <section aria-label="Photos of Casa Limoni" className="relative h-[58vh] min-h-[400px] overflow-hidden lg:h-[min(640px,calc(100vh-110px))] lg:rounded-[28px]">
          <img src={hero} alt="Positano at sunset, houses on the cliff above the beach" className="absolute inset-0 size-full object-cover object-[50%_42%]" draggable={false} />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-b from-transparent to-[#2b0f1e] lg:h-1/4 lg:to-[#2b0f1e]/50" />
          <div className="absolute inset-x-0 top-0 flex items-center gap-2 p-4 lg:hidden">
            <button type="button" aria-label="Back" className={glass}>
              <Icon d={icons.back} />
            </button>
            <button type="button" aria-label="Share" className={`ml-auto ${glass}`}>
              <Icon d={icons.share} className="size-[18px]" />
            </button>
            <button type="button" aria-label="Save" aria-pressed={saved} onClick={() => setSaved((v) => !v)} className={glass}>
              <Icon d={icons.heart} className={`size-[18px] ${saved ? "fill-[#ff5c8a] text-[#ff5c8a]" : ""}`} />
            </button>
          </div>
          <span className="absolute right-4 bottom-4 hidden rounded-full bg-[#2b0f1e]/55 px-3 py-1 text-xs text-white lg:block">1 of 24</span>
        </section>

        <div className="relative -mt-20 px-5 lg:mt-0 lg:px-0 lg:pt-6">
          <p className="flex items-center gap-1.5 text-sm font-medium text-[#ffc65c]">
            <Icon d={icons.star} className="size-4 fill-current" />
            4.96 · Guest favourite
          </p>
          <h1 className="mt-1.5 text-[34px] leading-[1.05] font-semibold tracking-[-0.03em] lg:text-[44px]">Casa Limoni</h1>
          <p className="mt-1.5 text-[15px] text-[#fff1e6]/72">Sea-view suite in Positano, on the Amalfi Coast</p>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button type="button" className={`rounded-2xl bg-[#401a2e] p-3.5 text-left transition-colors hover:bg-[#4b2036] ${focus}`}>
              <span className="block text-xs text-[#fff1e6]/65">Dates</span>
              <span className="mt-0.5 block font-medium tabular-nums">Jul 18 – 24</span>
            </button>
            <div className="flex items-center rounded-2xl bg-[#401a2e] p-3.5 pr-2">
              <span className="min-w-0">
                <span className="block text-xs text-[#fff1e6]/65">Guests</span>
                <span className="mt-0.5 block font-medium tabular-nums">{guests}</span>
              </span>
              <button type="button" aria-label="Fewer guests" disabled={guests <= 1} onClick={() => setGuests((g) => g - 1)} className={`ml-auto grid size-9 place-items-center rounded-full text-[#fff1e6] hover:bg-white/8 disabled:opacity-35 ${focus}`}>
                <Icon d={icons.minus} className="size-4" />
              </button>
              <button type="button" aria-label="More guests" disabled={guests >= 4} onClick={() => setGuests((g) => g + 1)} className={`grid size-9 place-items-center rounded-full text-[#fff1e6] hover:bg-white/8 disabled:opacity-35 ${focus}`}>
                <Icon d={icons.plus} className="size-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-4 rounded-2xl bg-[#401a2e] p-3.5 pl-4">
            <span className="min-w-0">
              <span className="block text-[22px] leading-tight font-semibold tabular-nums">€{total.toLocaleString("en-US")}</span>
              <span className="block text-xs text-[#fff1e6]/65">{nights} nights, taxes included</span>
            </span>
            <button
              type="button"
              onClick={() => setReserved(true)}
              className={`ml-auto flex h-12 items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#ffb347,#ff7a3d_45%,#ff4f6d)] px-7 font-semibold text-[#2b0f1e] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_6px_-2px_rgb(20_5_12/0.6)] transition-transform active:scale-[0.97] ${focus}`}
            >
              {reserved && <Icon d={icons.check} className="size-4" />}
              {reserved ? "Reserved" : "Reserve"}
            </button>
          </div>

          <h2 className="mt-8 text-lg font-semibold tracking-[-0.01em]">What&apos;s included</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
            {included.map((i) => (
              <li key={i.label} className="flex items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ff7a3d]/16 text-[#ffb347]">
                  <Icon d={i.icon} className="size-[18px]" />
                </span>
                {i.label}
              </li>
            ))}
          </ul>

          <h2 className="mt-8 text-lg font-semibold tracking-[-0.01em]">More stays nearby</h2>
          <div className="-mx-5 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:px-0">
            {nearby.map((n) => (
              <a key={n.name} href="#stays" className={`w-[46%] shrink-0 snap-start lg:w-auto ${focus} rounded-2xl`}>
                <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl">
                  <img src={n.src} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
                </span>
                <span className="mt-2 block text-sm font-medium">{n.name}</span>
                <span className="block text-xs text-[#fff1e6]/65 tabular-nums">
                  {n.place} · €{n.price} a night
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Demo(props: Partial<typeof settings>) {
  const s = { ...settings, ...props }
  const [locked, setLocked] = React.useState(true)
  // The app is dark; ?theme=light shows the dialog with light theme colors.
  const [light] = React.useState(() => typeof location !== "undefined" && new URLSearchParams(location.search).get("theme") === "light")
  return (
    <div className={`${light ? "" : "dark "}relative h-screen min-h-[560px] w-full overflow-hidden bg-[#2b0f1e]`}>
      <div inert={locked} className="h-full overflow-y-auto">
        <App />
      </div>
      <FrozenSession
        defaultOpen
        seconds={s.seconds}
        idleAfter={s.idleAfter}
        ice={s.ice}
        appName="Halcyon"
        userName="Bellamkonda Vyutpanna Samrat"
        userDetail="hello@vyutpannasamrat.dev"
        onOpenChange={setLocked}
      />
    </div>
  )
}
