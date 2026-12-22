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
    const id = requestAnimationFrame(() => setEmbedded(window.parent !== window))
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
      cancelAnimationFrame(id)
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
