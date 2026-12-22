"use client";

import { useState } from "react";
import { GLASS_CUBE_PALETTES, GlassCube, type GlassCubePalette } from "@/components/ui/glass-cube";

const CUBE_PICKS: { id: GlassCubePalette; name: string }[] = [
  { id: "fire", name: "Fire" },
  { id: "blue", name: "Blue" },
  { id: "violet", name: "Violet" },
  { id: "sunset", name: "Sunset" },
  { id: "ocean", name: "Ocean" },
  { id: "lavender", name: "Lavender" },
  { id: "aurora", name: "Aurora" },
  { id: "ice", name: "Ice" },
];

const CUBE_PICK_CSS = `
.gc-pick{position:absolute;bottom:76px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:6px 14px 6px 6px;border-radius:999px;background:rgb(255 255 255/.86);border:1px solid rgb(255 255 255/.9);box-shadow:0 10px 30px rgb(30 28 48/.16);color:#23262f;font:500 13px/1 ui-sans-serif,system-ui,sans-serif;white-space:nowrap}
.gc-dot{width:24px;height:24px;padding:0;border:0;border-radius:50%;cursor:pointer;box-shadow:inset 0 0 0 1px rgb(0 0 0/.08);transition:transform .15s}
.gc-dot:hover{transform:scale(1.12)}
.gc-dot:focus-visible{outline:2px solid #23262f;outline-offset:2px}
.gc-dot[aria-pressed=true]{box-shadow:0 0 0 2px #fff,0 0 0 4px #23262f}
.gc-name{min-width:58px;padding-left:4px}
@media (max-width:360px){.gc-pick{gap:5px;padding:5px}.gc-dot{width:22px;height:22px}.gc-name{display:none}}
@media (prefers-reduced-motion:reduce){.gc-dot{transition:none}}
`;

export function GlassCubeViewInner() {
  const [picked, setPicked] = useState<GlassCubePalette | null>(null);
  const set = picked ? GLASS_CUBE_PALETTES[picked] : null;
  const light: [string, string, string, string] = set
    ? [...set.light]
    : ["#e6264d", "#ff4d33", "#ff8c26", "#ffcc4d"];
  const glass = set ? set.glass : "#ffe6db";
  const active = CUBE_PICKS.find(({ id }) => {
    const p = GLASS_CUBE_PALETTES[id];
    return p.glass === glass.toLowerCase() && p.light.every((c, i) => c === light[i].toLowerCase());
  });

  return (
    <div className="relative h-svh w-full">
      <style>{CUBE_PICK_CSS}</style>
      <GlassCube lightColors={light} glassColor={glass} clarity={0.52} glow={1.9} shadow={1} autoplay />
      <div className="gc-pick" role="group" aria-label="Cube colors" data-palette-picker>
        {CUBE_PICKS.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            className="gc-dot"
            title={name}
            aria-label={name}
            aria-pressed={active?.id === id}
            onClick={() => setPicked(id)}
            style={{ background: `linear-gradient(0deg, ${GLASS_CUBE_PALETTES[id].light.join(", ")})` }}
          />
        ))}
        <span className="gc-name" aria-live="polite">
          {active ? active.name : "Custom"}
        </span>
      </div>
    </div>
  );
}
