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
fancy-pixel-scene.tsx
"use client"

// PixelScene — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useRef, type Ref, type RefCallback, useState, useInsertionEffect, forwardRef, useEffect, type HTMLAttributes, type ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * Non-hook form, for use inside an existing callback ref.
 *
 * Returns the cleanup a React 19 callback ref may hand back, or `undefined`.
 * React 19 runs that cleanup on detach INSTEAD of calling the ref with
 * `null`, so a composer that swallowed the return value would silently drop
 * the consumer's teardown. React 18 has no such channel and ignores whatever
 * a callback ref returns — which is why the value is passed on rather than
 * acted upon here, and why every caller must still be able to cope with a
 * plain `assignRef(ref, null)` detach.
 */
export function assignRef<T>(
	ref: Ref<T> | undefined | null,
	node: T | null
): (() => void) | undefined {
	if (typeof ref === "function") {
		const cleanup = ref(node);
		return typeof cleanup === "function" ? (cleanup as () => void) : undefined;
	}
	if (ref) (ref as { current: T | null }).current = node;
	return undefined;
}

/** Merges any number of refs into one callback ref. Skips nullish entries. */
export function useComposedRefs<T>(...refs: Array<Ref<T> | undefined | null>): RefCallback<T> {
	// The teardown owed for the CURRENT attachment: one entry per incoming
	// ref, either the cleanup that ref returned or a null-write standing in
	// for the one it did not. Held in a ref rather than a closure variable so
	// it survives the composed callback changing identity mid-life, which is
	// exactly when a detach of the old callback is followed by an attach of
	// the new one.
	const pending = useRef<Array<() => void> | null>(null);

	const detach = useCallback(() => {
		const cleanups = pending.current;
		pending.current = null;
		if (!cleanups) return;
		for (const cleanup of cleanups) cleanup();
	}, []);

	// The rest array IS the dependency list: the composed callback's identity
	// changes exactly when one of the incoming refs does, never on every render.
	// A call site always passes the same number of refs, so the list length is
	// stable — which is the one thing a dynamic dependency list must guarantee.
	// `detach` is appended and permanently identity-stable, so the length stays
	// stable too.
	return useCallback<RefCallback<T>>(
		(node) => {
			// Returns NOTHING, on purpose, on both React versions.
			//
			// React 18 treats a ref callback that returns a function as a
			// mistake and logs "Unexpected return value from a callback ref"
			// once per attach — for a package whose peer range is
			// `^18 || ^19`, that is dev-console noise on every element wired
			// through here, and a hard failure in any consumer whose CI fails
			// on console.error. React 19's cleanup channel would accept a
			// returned function and call it INSTEAD of passing `null`, but it
			// buys nothing: `detach()` at the head of this callback plus the
			// `node === null` branch below already release the previous
			// attachment on both versions, and `detach` is idempotent, so no
			// cleanup can run twice or be skipped. One code path, one
			// observable behaviour, no warning.
			detach();
			if (node === null) return;
			pending.current = refs.map((ref) => {
				const cleanup = assignRef(ref, node);
				// A ref that returned no cleanup keeps the pre-19 contract: it
				// is cleared by being called with `null`. A ref that DID return
				// one must never also be nulled — running its cleanup is the
				// whole of its teardown.
				return cleanup ?? (() => assignRef(ref, null));
			});
		},
		[...refs, detach]
	);
}

/**
 * The node, and the callback ref that publishes it. THE way a component hands an
 * element to an internals hook (convention C-1).
 *
 * Returns state, not a ref, so a hook keyed on `[node]` re-runs the moment the node
 * appears — which is the only correct behaviour for a node whose existence is
 * conditional (a presence-mounted panel, an `{#if}`-equivalent branch). The setter
 * identity is stable for the life of the component.
 */
export function useElementRef<T extends Element = HTMLElement>(): [T | null, RefCallback<T>] {
	const [node, setNode] = useState<T | null>(null);

	// Block body, never a concise arrow: React 19 reads a returned value as a
	// cleanup function (convention C-3). The `[]` deps keep the identity stable
	// for the life of the component, so React never detaches and reattaches.
	const ref = useCallback<RefCallback<T>>((next) => {
		setNode(next);
	}, []);

	return [node, ref];
}

/**
 * A read-only ref mirroring `value`, written in `useInsertionEffect` for the same
 * reason as `useEventCallback`. The React counterpart of a Svelte getter for a
 * NON-callback value: a long-lived closure (a document listener, an observer
 * callback, a stack entry) reads `ref.current` and sees the latest render's value
 * without being rebuilt.
 */
export function useLiveRef<T>(value: T): { readonly current: T } {
	const ref = useRef<T>(value);

	useInsertionEffect(() => {
		ref.current = value;
	}, [value]);

	return ref;
}

/**
 * PixelScene core — the framework-free engine, byte-identical in the Svelte,
 * React and Vue trees (see shared-cores.json).
 *
 * A picture is a grid of square cells. Every frame a scene painter fills the
 * grid through `writeCell` (the `put()` grammar below), `pixelHalos` adds the
 * dithered light cells around emitters, and `paintGrid` draws one square dot
 * per cell into a 2D canvas: sparse ink dots outside the lens, full colour
 * under it, lit cells in colour everywhere. Cells with `glow > 0` are handed
 * to the optional HDR layer through `onFrame`.
 *
 * First the pure helpers (hash, Bayer, noise, packed colours), then the grid,
 * the lens, the painter, and `createPixelScene`, the engine that owns the
 * canvas, the rAF loop, the pointer listeners and every observer. No
 * framework imports, and nothing touches `window` or `document` at module
 * scope, so the file is safe to import on the server.
 *
 * Colours are packed `0xRRGGBB` integers (`-1` = empty cell). Scenes may still
 * pass `"#hex"` literals; `parseColour` caches them. No CSS string is built
 * per cell.
 *
 * Compiles under `noUncheckedIndexedAccess`. The `!` assertions are in bounds
 * by construction (indices come from loops over the arrays' own sizes).
 */

// --- pure helpers ------------------------------------------------------------

/** 4×4 ordered-dither thresholds, centred in (0, 1). */
export const BAYER: readonly number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
	(v) => (v + 0.5) / 16
);

/** Ordered-dither threshold of a cell, one of 16 levels in (0, 1). */
export function bayer(x: number, y: number): number {
	return BAYER[(((y % 4) + 4) % 4) * 4 + (((x % 4) + 4) % 4)]!;
}

/** Deterministic hash of a cell and a seed, in [0, 1). */
export function hash(x: number, y: number, s = 0): number {
	let h = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0;
	h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function clamp(v: number, a: number, b: number): number {
	return Math.max(a, Math.min(b, v));
}

/** Smoothstep on [0, 1], clamped. */
export function smooth(t: number): number {
	t = clamp(t, 0, 1);
	return t * t * (3 - 2 * t);
}

/** 1D value noise in [0, 1). */
export function noise1(x: number, seed: number): number {
	const i = Math.floor(x);
	const f = x - i;
	const a = hash(i, 0, seed);
	const b = hash(i + 1, 0, seed);
	return a + (b - a) * smooth(f);
}

/** Two octaves of value noise: a ridge line `amp` tall over `scale` cells. */
export function ridge(x: number, seed: number, scale: number, amp: number): number {
	return noise1(x / scale, seed) * amp + noise1(x / (scale * 0.37), seed + 1) * amp * 0.35;
}

// --- packed colours ----------------------------------------------------------

/** A colour as scenes write it: a `"#hex"` / `rgb()` string or a packed int. */
export type Colour = string | number;

const PARSED = new Map<string, number>();
const RGB_RE = /^rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)/i;

/** `#rgb`, `#rrggbb` or `rgb()` → `0xRRGGBB`; a packed int passes through; anything else → -1. */
export function parseColour(c: Colour): number {
	if (typeof c === "number") return c;
	const hit = PARSED.get(c);
	if (hit !== undefined) return hit;
	let v = -1;
	const s = c.trim();
	if (/^#[0-9a-f]{6}$/i.test(s)) v = parseInt(s.slice(1), 16);
	else if (/^#[0-9a-f]{3}$/i.test(s)) {
		const r = parseInt(s[1]!, 16);
		const g = parseInt(s[2]!, 16);
		const b = parseInt(s[3]!, 16);
		v = ((r * 17) << 16) | ((g * 17) << 8) | (b * 17);
	} else {
		const m = RGB_RE.exec(s);
		if (m) {
			const r = clamp(Math.round(Number(m[1])), 0, 255);
			const g = clamp(Math.round(Number(m[2])), 0, 255);
			const b = clamp(Math.round(Number(m[3])), 0, 255);
			v = (r << 16) | (g << 8) | b;
		}
	}
	if (PARSED.size < 4096) PARSED.set(c, v);
	return v;
}

/** Linear mix of two colours, channels truncated as the prototype's `rgb()` did. */
export function mixHex(a: Colour, b: Colour, t: number): number {
	const A = parseColour(a);
	const B = parseColour(b);
	const ar = (A >> 16) & 255;
	const ag = (A >> 8) & 255;
	const ab = A & 255;
	const r = clamp((ar + (((B >> 16) & 255) - ar) * t) | 0, 0, 255);
	const g = clamp((ag + (((B >> 8) & 255) - ag) * t) | 0, 0, 255);
	const bl = clamp((ab + ((B & 255) - ab) * t) | 0, 0, 255);
	return (r << 16) | (g << 8) | bl;
}

/** Gradient through `[position, colour]` stops at `t` in [0, 1]. */
export function grad(stops: readonly (readonly [number, Colour])[], t: number): number {
	t = clamp(t, 0, 1);
	for (let i = 1; i < stops.length; i++) {
		const s1 = stops[i]!;
		if (t <= s1[0]) {
			const s0 = stops[i - 1]!;
			return mixHex(s0[1], s1[1], (t - s0[0]) / (s1[0] - s0[0] || 1));
		}
	}
	const last = stops[stops.length - 1];
	return last ? parseColour(last[1]) : 0;
}

const CSS_CACHE = new Map<number, string>();

/** Packed colour → cached `#rrggbb`. */
export function cssOf(c: number): string {
	let s = CSS_CACHE.get(c);
	if (s === undefined) {
		s = "#" + (c & 0xffffff).toString(16).padStart(6, "0");
		if (CSS_CACHE.size < 4096) CSS_CACHE.set(c, s);
	}
	return s;
}

const LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i++) {
	const s = i / 255;
	LINEAR[i] = s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** sRGB channel 0–255 → linear light 0–1 (lookup table). */
export function srgbToLinear(c8: number): number {
	return LINEAR[clamp(Math.round(c8), 0, 255)]!;
}

/** Linear light → extended-sRGB encoded value; keeps going above 1 for HDR. */
export function encodeExt(v: number): number {
	return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

// --- grid --------------------------------------------------------------------

export interface PixelGrid {
	cols: number;
	rows: number;
	/** -1 = empty, else 0xRRGGBB — what the lens shows. */
	color: Int32Array;
	/** Dot alpha outside the lens (0 = no dot). */
	inkA: Float32Array;
	/** 1 = colour shown outside the lens too. */
	lit: Uint8Array;
	/** HDR multiple of SDR white, 0 = SDR only. */
	glow: Float32Array;
	/** Emitter halo radius in cells (0 = not an emitter). */
	halo: Float32Array;
	/** Halo colour override for the HDR layer, -1 = none. */
	hcol: Int32Array;
	/**
	 * Soft golden halo radius in cells, HDR only (0 = none). The one exception to
	 * the hard-square rule, kept for the lit windows of houses.
	 */
	soft: Float32Array;
	/** Flat `[x, y, colour, glow, haloCells] × n`. */
	emitters: number[];
	/**
	 * The copy corner, in cells from the top-left (0 = none): lens cells inside
	 * it are not boosted, so text over the picture keeps SDR contrast. Set by
	 * the painter each frame.
	 */
	copyW: number;
	copyH: number;
	/** Centre of the sun (or moon) in cells, -1 when the frame has none. Set by the painter. */
	sunX: number;
	sunY: number;
}

export const INK_ALPHA_NIGHT = 0.6;
export const INK_ALPHA_DAY = 0.85;
/** Glow of every cell revealed by the lens. */
export const LENS_BOOST = 1.6;
/** Glow of a cell written with `l = true`. */
export const LIT_GLOW = 1.5;
/** Highest glow a cell may carry (≈ 1000 nits over a 203-nit SDR white). */
export const GLOW_PEAK = 4.9;
export const MAX_CELLS = 72_000;
export const MAX_DPR = 2;
/** Backing-store budget per canvas, device px (2048²): past it the backing drops to DPR 1. */
export const MAX_BACKING_PX = 4_200_000;
export const MIN_CELL = 4;
export const MAX_CELL = 32;

export function createGrid(cols: number, rows: number): PixelGrid {
	const n = Math.max(0, cols * rows);
	const g: PixelGrid = {
		cols,
		rows,
		color: new Int32Array(n),
		inkA: new Float32Array(n),
		lit: new Uint8Array(n),
		glow: new Float32Array(n),
		halo: new Float32Array(n),
		hcol: new Int32Array(n),
		soft: new Float32Array(n),
		emitters: [],
		copyW: 0,
		copyH: 0,
		sunX: -1,
		sunY: -1,
	};
	clearGrid(g);
	return g;
}

export function clearGrid(g: PixelGrid): void {
	g.color.fill(-1);
	g.inkA.fill(0);
	g.lit.fill(0);
	g.glow.fill(0);
	g.halo.fill(0);
	g.hcol.fill(-1);
	g.soft.fill(0);
	g.emitters.length = 0;
	g.copyW = 0;
	g.copyH = 0;
	g.sunX = -1;
	g.sunY = -1;
}

/**
 * The prototype's `put()`. `a` is the dot alpha outside the lens. `l`: false =
 * plain cell, true = lit (colour outside the lens, glow {@link LIT_GLOW}),
 * number = lit and HDR at that multiple of SDR white (clamped to
 * {@link GLOW_PEAK}). `hl > 0` with a numeric `l` registers an emitter whose
 * dithered halo `pixelHalos` adds. Out-of-bounds cells are ignored.
 */
export function writeCell(
	g: PixelGrid,
	x: number,
	y: number,
	c: Colour,
	a = 0,
	l: boolean | number = false,
	hl = 0
): void {
	x = Math.round(x);
	y = Math.round(y);
	if (!(x >= 0 && y >= 0 && x < g.cols && y < g.rows)) return;
	const i = y * g.cols + x;
	const col = typeof c === "number" ? c : parseColour(c);
	g.color[i] = col;
	g.inkA[i] = a;
	g.lit[i] = l ? 1 : 0;
	const glow = typeof l === "number" ? Math.min(GLOW_PEAK, l) : l ? LIT_GLOW : 0;
	g.glow[i] = glow;
	g.halo[i] = hl;
	g.hcol[i] = -1;
	g.soft[i] = 0;
	if (hl > 0 && typeof l === "number" && glow > 0) g.emitters.push(x, y, col, glow, hl);
}

/**
 * Around every emitter, light neighbouring cells as hard squares, Bayer
 * dithered so density and brightness fall with distance. No blur anywhere.
 */
export function pixelHalos(g: PixelGrid): void {
	const { cols, rows, emitters, glow, halo, color, hcol } = g;
	for (let e = 0; e + 4 < emitters.length; e += 5) {
		const ex = emitters[e]!;
		const ey = emitters[e + 1]!;
		const c = emitters[e + 2]!;
		const l = emitters[e + 3]!;
		const r = emitters[e + 4]! * 2.2;
		const y0 = Math.max(0, Math.floor(ey - r));
		const y1 = Math.min(rows - 1, Math.ceil(ey + r));
		const x0 = Math.max(0, Math.floor(ex - r));
		const x1 = Math.min(cols - 1, Math.ceil(ex + r));
		for (let y = y0; y <= y1; y++) {
			for (let x = x0; x <= x1; x++) {
				const i = y * cols + x;
				if (halo[i]! > 0) continue; // emitters stay as they are
				const d = Math.hypot(x - ex, y - ey) / r;
				if (d >= 1) continue;
				const dens = Math.pow(1 - d, 1.7);
				if (bayer(x, y) >= dens) continue;
				const gl = l * (0.3 + 0.55 * dens);
				if (gl <= glow[i]!) continue;
				glow[i] = gl;
				hcol[i] = c;
				if (color[i]! < 0) color[i] = c;
			}
		}
	}
}

// --- day / night wave --------------------------------------------------------

/** Duration of a day / night wave, ms (ease in-out cubic). */
export const WAVE_MS = 1300;
/** Thickness of the dithered halo that leads the wave front, in cells. */
export const WAVE_HALO_CELLS = 9;
/** Width of the dithered HDR glow on each side of the halo band, in cells. */
export const WAVE_GLOW_CELLS = 7;
/** Halo colours from the sparse outer fringe to the dense inner rim. */
export const WAVE_PALETTE: readonly number[] = [0xf7cf4a, 0xf6a24e, 0xef7a5e, 0xea7d9c];

export function easeInOutCubic(t: number): number {
	if (!(t > 0)) return 0;
	if (t >= 1) return 1;
	return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Glow of a halo cell at depth D (1 = inner rim, 0 = outer fringe). */
export function waveGlow(D: number): number {
	return 1.5 + 3.4 * clamp(D, 0, 1);
}

/**
 * Glow of a cell in the band around the halo, `d` in [0, 1) from the halo edge
 * outward, or 0 when the Bayer threshold leaves it dark: density `(1 − d)^1.7`.
 */
export function waveBandGlow(x: number, y: number, d: number, inner: boolean): number {
	if (!(d >= 0 && d < 1)) return 0;
	const dens = Math.pow(1 - d, 1.7);
	if (bayer(x, y) >= dens) return 0;
	return inner ? 1.2 + 2.2 * dens : 1.1 + 1.6 * dens;
}

/** Radius (cells) at which a front from (ox, oy) has passed every cell, halo included. */
export function waveCover(ox: number, oy: number, cols: number, rows: number): number {
	return (
		Math.max(
			Math.hypot(ox, oy),
			Math.hypot(cols - ox, oy),
			Math.hypot(ox, rows - oy),
			Math.hypot(cols - ox, rows - oy)
		) +
		WAVE_HALO_CELLS +
		WAVE_GLOW_CELLS +
		1
	);
}

/**
 * Composites one wave frame into `cur` (the old picture): cells the front has
 * passed (`dist < R − halo`) take `next`'s content, the halo band is
 * Bayer-dithered with `D^0.7` and lit at {@link waveGlow} (SDR inside the copy
 * corner), the rest keeps the old picture. Emitters follow their side.
 * `side[i]` is set to 1 for cells on the new side, 0 elsewhere.
 */
export function composeWave(
	cur: PixelGrid,
	next: PixelGrid,
	side: Uint8Array,
	ox: number,
	oy: number,
	R: number
): void {
	const { cols, rows } = cur;
	const Rin = R - WAVE_HALO_CELLS;
	const em: number[] = [];
	for (let k = 0; k + 4 < cur.emitters.length; k += 5)
		if (Math.hypot(cur.emitters[k]! + 0.5 - ox, cur.emitters[k + 1]! + 0.5 - oy) >= Rin)
			em.push(...cur.emitters.slice(k, k + 5));
	for (let k = 0; k + 4 < next.emitters.length; k += 5)
		if (Math.hypot(next.emitters[k]! + 0.5 - ox, next.emitters[k + 1]! + 0.5 - oy) < Rin)
			em.push(...next.emitters.slice(k, k + 5));
	const copyW = next.copyW || cur.copyW || 0;
	const copyH = next.copyH || cur.copyH || 0;
	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) {
			const i = y * cols + x;
			const dist = Math.hypot(x + 0.5 - ox, y + 0.5 - oy);
			const inCopy = x < copyW && y < copyH;
			if (dist < Rin) {
				side[i] = 1;
				cur.color[i] = next.color[i]!;
				cur.inkA[i] = next.inkA[i]!;
				cur.lit[i] = next.lit[i]!;
				cur.glow[i] = next.glow[i]!;
				cur.halo[i] = next.halo[i]!;
				cur.hcol[i] = next.hcol[i]!;
				cur.soft[i] = next.soft[i]!;
				// HDR glow inside the rim: pink, dithered, fading toward the origin
				const g = inCopy ? 0 : waveBandGlow(x, y, (Rin - dist) / WAVE_GLOW_CELLS, true);
				if (g > cur.glow[i]!) {
					cur.glow[i] = g;
					cur.hcol[i] = WAVE_PALETTE[3]!;
					if (cur.color[i]! < 0) cur.color[i] = WAVE_PALETTE[3]!;
				}
				continue;
			}
			side[i] = 0;
			if (dist >= R) {
				// HDR glow past the fringe: yellow, sparser
				const g = inCopy ? 0 : waveBandGlow(x, y, (dist - R) / WAVE_GLOW_CELLS, false);
				if (g > cur.glow[i]!) {
					cur.glow[i] = g;
					cur.hcol[i] = WAVE_PALETTE[0]!;
					if (cur.color[i]! < 0) cur.color[i] = WAVE_PALETTE[0]!;
				}
				continue;
			}
			const D = (R - dist) / WAVE_HALO_CELLS;
			if (bayer(x, y) > Math.pow(D, 0.7)) continue;
			cur.color[i] = WAVE_PALETTE[clamp(Math.floor(D * 4), 0, 3)]!;
			cur.inkA[i] = 0.9;
			cur.lit[i] = 1;
			cur.glow[i] = inCopy ? 1 : waveGlow(D);
			cur.halo[i] = 0;
			cur.hcol[i] = -1;
		}
	}
	cur.emitters.length = 0;
	cur.emitters.push(...em);
}

// --- lens --------------------------------------------------------------------

export interface Lens {
	x: number;
	y: number;
	tx: number;
	ty: number;
	r: number;
	tr: number;
}

export function createLens(): Lens {
	return { x: -999, y: -999, tx: -999, ty: -999, r: 0, tr: 0 };
}

/**
 * Moves the lens toward its target, frame-rate independent (`k = 1 − 0.6^(dt/16.667)`;
 * the radius opens 1.3× and closes 0.7× as fast). `snap` jumps to the target.
 * Returns whether it is still moving.
 */
export function stepLens(l: Lens, dt: number, snap: boolean): boolean {
	if (snap) {
		l.x = l.tx;
		l.y = l.ty;
		l.r = l.tr;
		return false;
	}
	const f = Math.max(0, dt) / 16.667;
	const k = 1 - Math.pow(0.6, f);
	l.x += (l.tx - l.x) * k;
	l.y += (l.ty - l.y) * k;
	const kr = 1 - Math.pow(0.6, f * (l.tr > l.r ? 1.3 : 0.7));
	l.r += (l.tr - l.r) * kr;
	let moving = false;
	if (Math.abs(l.tx - l.x) > 0.01) moving = true;
	else l.x = l.tx;
	if (Math.abs(l.ty - l.y) > 0.01) moving = true;
	else l.y = l.ty;
	if (Math.abs(l.tr - l.r) > 0.01) moving = true;
	else l.r = l.tr;
	return moving;
}

/** Whether a cell is revealed: inside the radius, with a Bayer-dithered rim. */
export function inLens(l: Lens, x: number, y: number): boolean {
	return l.r > 0.5 && Math.hypot(x + 0.5 - l.x, y + 0.5 - l.y) < l.r - 2 + bayer(x, y) * 4;
}

// --- painter -----------------------------------------------------------------

export interface PaintParams {
	/** Grid pitch in CSS px. */
	cell: number;
	/** Dot edge in CSS px. */
	dot: number;
	dpr: number;
	/** Resting dot colour, any canvas colour string. */
	ink: string;
	night: boolean;
	/** During a wave: cells with `side[i] === 1` use `sideInk` at the ink alpha of `sideNight`. */
	side?: Uint8Array | null;
	sideNight?: boolean;
	sideInk?: string;
	/** Fills the canvas before the dots (the scene owns its background); null = transparent. */
	surface?: string | null;
	/** During a wave: whole cells on the new side are filled with it (a grid-aligned staircase). */
	sideSurface?: string | null;
	/** Backing-store size to clear, device px (defaults to `ctx.canvas`). */
	width?: number;
	height?: number;
}

/** Device-pixel origin of cell `x` (or row `y`); the HDR layer uses the same expression. */
export function cellOrigin(x: number, cell: number, dpr: number): number {
	return Math.round(x * cell * dpr);
}

/**
 * One 2D pass over the grid. Raises the glow of lens cells to at least
 * {@link LENS_BOOST} (mutates `g.glow`, as the HDR layer reads it next),
 * except inside the copy corner (`g.copyW × g.copyH`).
 */
export function paintGrid(
	ctx: CanvasRenderingContext2D,
	g: PixelGrid,
	lens: Lens,
	p: PaintParams
): void {
	const { cols, rows, color, inkA, lit, glow } = g;
	const copyW = g.copyW || 0;
	const copyH = g.copyH || 0;
	const w = p.width ?? ctx.canvas?.width ?? 0;
	const h = p.height ?? ctx.canvas?.height ?? 0;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(0, 0, w, h);
	const size = Math.max(1, Math.round(p.dot * p.dpr));
	const inkScale = p.night ? INK_ALPHA_NIGHT : INK_ALPHA_DAY;
	const side = p.side ?? null;
	const sideInk = p.sideInk ?? p.ink;
	ctx.globalAlpha = 1;
	if (p.surface) {
		ctx.fillStyle = p.surface;
		ctx.fillRect(0, 0, w, h);
	}
	if (side && p.sideSurface) {
		ctx.fillStyle = p.sideSurface;
		for (let y = 0; y < rows; y++) {
			const y0 = cellOrigin(y, p.cell, p.dpr);
			const y1 = cellOrigin(y + 1, p.cell, p.dpr);
			let x0 = -1;
			for (let x = 0; x <= cols; x++) {
				const on = x < cols && side[y * cols + x] === 1;
				if (on && x0 < 0) x0 = x;
				else if (!on && x0 >= 0) {
					const a = cellOrigin(x0, p.cell, p.dpr);
					ctx.fillRect(a, y0, cellOrigin(x, p.cell, p.dpr) - a, y1 - y0);
					x0 = -1;
				}
			}
		}
	}
	const sideScale = p.sideNight ? INK_ALPHA_NIGHT : INK_ALPHA_DAY;
	const open = lens.r > 0.5;
	// lens bounding box in cells (rim reaches r + 2)
	const lx0 = open ? Math.floor(lens.x - lens.r - 3) : 1;
	const lx1 = open ? Math.ceil(lens.x + lens.r + 3) : 0;
	const ly0 = open ? Math.floor(lens.y - lens.r - 3) : 1;
	const ly1 = open ? Math.ceil(lens.y + lens.r + 3) : 0;
	let curStyle = -2; // -2 = nothing set, -1 = ink, -3 = side ink, else the colour
	let curAlpha = -1;
	ctx.globalAlpha = 1;
	for (let y = 0; y < rows; y++) {
		const oy = cellOrigin(y, p.cell, p.dpr);
		const rowLens = y >= ly0 && y <= ly1;
		for (let x = 0; x < cols; x++) {
			const i = y * cols + x;
			const c = color[i]!;
			if (c < 0) continue;
			let style: number;
			let alpha: number;
			if (rowLens && x >= lx0 && x <= lx1 && inLens(lens, x, y)) {
				style = c;
				alpha = 1;
				if (glow[i]! < LENS_BOOST && !(x < copyW && y < copyH)) glow[i] = LENS_BOOST;
			} else if (lit[i]) {
				style = c;
				alpha = 1;
			} else {
				const a = inkA[i]!;
				if (!(a > 0)) continue;
				const onSide = !!side && side[i] === 1;
				style = onSide ? -3 : -1;
				alpha = Math.min(1, a * (onSide ? sideScale : inkScale));
			}
			if (style !== curStyle) {
				ctx.fillStyle = style === -1 ? p.ink : style === -3 ? sideInk : cssOf(style);
				curStyle = style;
			}
			if (alpha !== curAlpha) {
				ctx.globalAlpha = alpha;
				curAlpha = alpha;
			}
			ctx.fillRect(cellOrigin(x, p.cell, p.dpr), oy, size, size);
		}
	}
	ctx.globalAlpha = 1;
}

/**
 * Clamps `cell` to [4, 32] and `dot` to [1, cell], then grows the cell on big
 * boxes so the grid stays under {@link MAX_CELLS}; the dot keeps its ratio.
 */
export function effectiveCell(
	cssW: number,
	cssH: number,
	cell: number,
	dot: number
): { cell: number; dot: number } {
	let c = Number.isFinite(cell) ? clamp(cell, MIN_CELL, MAX_CELL) : 5;
	let d = Number.isFinite(dot) ? clamp(dot, 1, c) : Math.min(4, c);
	const W = Math.max(0, cssW);
	const H = Math.max(0, cssH);
	if (Math.ceil(W / c) * Math.ceil(H / c) > MAX_CELLS) {
		const base = c;
		c = Math.max(c, Math.ceil(Math.sqrt((W * H) / MAX_CELLS)));
		while (Math.ceil(W / c) * Math.ceil(H / c) > MAX_CELLS) c++;
		d = Math.max(1, Math.min(c, Math.round((d * c) / base)));
	}
	return { cell: c, dot: d };
}

/**
 * The backing-store DPR for a box: the device DPR (already capped at
 * {@link MAX_DPR}), or 1 when that would exceed {@link MAX_BACKING_PX}. The
 * canvas is then upscaled with `image-rendering: pixelated`, so the squares
 * stay hard.
 */
export function backingDpr(cssW: number, cssH: number, deviceDpr: number): number {
	const d = Number.isFinite(deviceDpr) && deviceDpr > 0 ? deviceDpr : 1;
	return d > 1 && Math.max(0, cssW) * Math.max(0, cssH) * d * d > MAX_BACKING_PX ? 1 : d;
}

// --- engine ------------------------------------------------------------------

/** Paints one frame of a scene into the grid. Must be synchronous. */
export type ScenePainter = (t: number, g: PixelGrid, night: boolean) => void;

/** What the HDR layer reads after each painted frame (device px, live views — read synchronously). */
export interface PixelSceneFrame {
	cols: number;
	rows: number;
	/** Backing-store size, device px. */
	width: number;
	height: number;
	/** `cell × dpr`; a cell's origin is `round(x · cellCss · dpr)`. */
	pitch: number;
	/** Dot edge, device px: `round(dot · dpr)`. */
	size: number;
	cellCss: number;
	dpr: number;
	/** True when the backing is below the device resolution (see {@link backingDpr}). */
	pixelated?: boolean;
	color: Int32Array;
	glow: Float32Array;
	hcol: Int32Array;
	/** Soft halo radius per cell, in cells (see {@link PixelGrid.soft}). */
	soft: Float32Array;
}

export interface PixelSceneElements {
	host: HTMLElement;
	canvas: HTMLCanvasElement;
}

export interface PixelSceneOptions {
	painter: ScenePainter;
	night?: boolean;
	cell?: number;
	dot?: number;
	lens?: boolean;
	lensRadius?: number;
	ink?: string;
	paused?: boolean;
	/** Animate a change of `night` as a wave from the sun (default true; never under reduced motion). */
	wave?: boolean;
	/** `[day, night]` background painted by the canvas; null = transparent (the host shows). */
	surfaces?: readonly [string, string] | null;
	/** `[day, night]` dot colours; null = `ink`. */
	inks?: readonly [string, string] | null;
	/** Override for tests; default = the live `prefers-reduced-motion` query. */
	reducedMotion?: boolean;
	/** HDR hook; a throwing callback is dropped and the 2D picture keeps going. */
	onFrame?: ((f: PixelSceneFrame) => void) | null;
}

export interface PixelSceneEngine {
	/** Absent or undefined keys are left untouched; `onFrame: null` clears the hook. */
	setOptions(next: Partial<PixelSceneOptions>): void;
	resize(): void;
	destroy(): void;
}

export function normalizeLensRadius(r: number | undefined): number {
	return typeof r === "number" && Number.isFinite(r) ? clamp(r, 2, 200) : 21;
}

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const INK_FALLBACK = "#808080";

/** null when there is no 2D context (server, jsdom) — the component then keeps an inert canvas. */
export function createPixelScene(
	el: PixelSceneElements,
	options: PixelSceneOptions
): PixelSceneEngine | null {
	const { host, canvas } = el;
	let ctx: CanvasRenderingContext2D | null = null;
	try {
		ctx = canvas.getContext("2d");
	} catch {
		ctx = null;
	}
	if (!ctx) return null;
	const c2d = ctx;

	let painter = options.painter;
	let night = !!options.night;
	let cellOpt = options.cell ?? 5;
	let dotOpt = options.dot ?? 4;
	let lensOn = options.lens ?? true;
	let lensRadius = normalizeLensRadius(options.lensRadius);
	let inkOpt = options.ink ?? "currentColor";
	let paused = !!options.paused;
	let waveOn = options.wave ?? true;
	let surfaces = options.surfaces ?? null;
	let inks = options.inks ?? null;
	let rmOverride: boolean | undefined = options.reducedMotion;
	let onFrame = options.onFrame ?? null;

	let mq: MediaQueryList | null = null;
	let mqReduced = false;
	if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
		try {
			mq = window.matchMedia("(prefers-reduced-motion: reduce)");
			mqReduced = mq.matches;
		} catch {
			mq = null;
		}
	}
	const reduced = () => (rmOverride !== undefined ? rmOverride : mqReduced);

	let grid = createGrid(0, 0);
	/** The new theme's picture during a wave. */
	let nextGrid = createGrid(0, 0);
	let side = new Uint8Array(0);
	const wave = { on: false, from: false, ox: 0, oy: 0, start: -1, cover: 0, oldInk: "" };
	let cssW = 0;
	let cssH = 0;
	let dpr = 1;
	/** The device DPR `dpr` was derived from; a change triggers a relayout. */
	let deviceDpr = 1;
	let cell = 5;
	let dot = 4;
	let t = 0;
	let last = 0;
	let raf = 0;
	let dirty = true;
	let lensMoving = false;
	let inView = true;
	let destroyed = false;
	let ink = INK_FALLBACK;
	let inkAt = -Infinity;
	let inkTimer: ReturnType<typeof setTimeout> | 0 = 0;
	const lens = createLens();
	const frame: PixelSceneFrame = {
		cols: 0,
		rows: 0,
		width: 0,
		height: 0,
		pitch: 0,
		size: 0,
		cellCss: 0,
		dpr: 1,
		pixelated: false,
		color: grid.color,
		glow: grid.glow,
		hcol: grid.hcol,
		soft: grid.soft,
	};

	const readDpr = () =>
		typeof window !== "undefined" && window.devicePixelRatio > 0
			? Math.min(MAX_DPR, window.devicePixelRatio)
			: 1;

	function resolveInk(now: number, force: boolean): void {
		if (inks) {
			ink = inks[night ? 1 : 0];
			return;
		}
		if (HEX_RE.test(inkOpt.trim())) {
			ink = inkOpt.trim();
			return;
		}
		if (!force && now - inkAt < 250) return;
		inkAt = now;
		try {
			if (inkOpt.trim().toLowerCase() !== "currentcolor") {
				// any other CSS colour the canvas understands goes through as is
				ink = inkOpt;
				return;
			}
			const col = typeof getComputedStyle === "function" ? getComputedStyle(host).color : "";
			ink = col || INK_FALLBACK;
		} catch {
			ink = INK_FALLBACK;
		}
	}

	/** `currentColor` is the only ink that can change under a sleeping engine. */
	const inkFollowsHost = () => inkOpt.trim().toLowerCase() === "currentcolor";

	/** Re-reads a `currentColor` ink and repaints once if it changed. */
	function refreshInk(): void {
		if (destroyed || !inkFollowsHost()) return;
		const before = ink;
		resolveInk(typeof performance !== "undefined" ? performance.now() : 0, true);
		if (ink !== before) wake();
	}

	/**
	 * While the loop sleeps in view (paused, reduced motion, lens at rest), a
	 * slow timer re-reads `currentColor`, so a theme change applied anywhere
	 * up the tree (or through a colour transition) still reaches the dots.
	 */
	function armInkPoll(): void {
		if (inkTimer || destroyed || !inkFollowsHost() || typeof setTimeout !== "function") return;
		inkTimer = setTimeout(() => {
			inkTimer = 0;
			if (destroyed || raf || !awake()) return;
			refreshInk();
			if (!raf) armInkPoll();
		}, 500);
	}
	function clearInkPoll(): void {
		if (inkTimer && typeof clearTimeout === "function") clearTimeout(inkTimer);
		inkTimer = 0;
	}

	function layout(): void {
		cssW = host.clientWidth || 0;
		cssH = host.clientHeight || 0;
		deviceDpr = readDpr();
		dpr = backingDpr(cssW, cssH, deviceDpr);
		const pixelated = dpr < deviceDpr;
		frame.pixelated = pixelated;
		const rendering = pixelated ? "pixelated" : "";
		if (canvas.style && canvas.style.imageRendering !== rendering)
			canvas.style.imageRendering = rendering;
		const eff = effectiveCell(cssW, cssH, cellOpt, dotOpt);
		cell = eff.cell;
		dot = eff.dot;
		const cols = cssW > 0 ? Math.ceil(cssW / cell) : 0;
		const rows = cssH > 0 ? Math.ceil(cssH / cell) : 0;
		if (cols !== grid.cols || rows !== grid.rows) {
			grid = createGrid(cols, rows);
			nextGrid = createGrid(cols, rows);
			side = new Uint8Array(cols * rows);
			frame.color = grid.color;
			frame.glow = grid.glow;
			frame.hcol = grid.hcol;
			frame.soft = grid.soft;
		}
		const bw = Math.round(cssW * dpr);
		const bh = Math.round(cssH * dpr);
		if (canvas.width !== bw) canvas.width = bw;
		if (canvas.height !== bh) canvas.height = bh;
		dirty = true;
	}

	const docHidden = () => typeof document !== "undefined" && document.hidden === true;
	const awake = () => inView && !docHidden() && grid.cols * grid.rows > 0 && !destroyed;
	const animating = () => !paused && !reduced();

	function schedule(): void {
		if (raf || destroyed) return;
		if (!awake() || !(animating() || lensMoving || dirty || wave.on)) {
			last = 0;
			if (awake()) armInkPoll();
			else clearInkPoll();
			return;
		}
		if (typeof requestAnimationFrame !== "function") return;
		clearInkPoll();
		raf = requestAnimationFrame(tick);
	}

	/** Starts a wave from the sun of either picture, else the lens, else the top right. */
	function startWave(from: boolean, to: boolean): void {
		clearGrid(nextGrid);
		painter(t, nextGrid, to);
		let ox = grid.sunX >= 0 ? grid.sunX : nextGrid.sunX;
		let oy = grid.sunX >= 0 ? grid.sunY : nextGrid.sunY;
		if (!(ox >= 0)) {
			const lensed = lens.r > 0.5 || lens.tr > 0;
			ox = lensed ? lens.tx : grid.cols * 0.85;
			oy = lensed ? lens.ty : grid.rows * 0.2;
		}
		wave.on = true;
		wave.oldInk = inks ? inks[from ? 1 : 0] : ink;
		wave.from = from;
		wave.ox = ox;
		wave.oy = oy;
		wave.start = -1;
		wave.cover = waveCover(ox, oy, grid.cols, grid.rows);
	}

	function render(now: number): void {
		resolveInk(now, false);
		clearGrid(grid);
		let waving = false;
		if (wave.on) {
			if (wave.start < 0) wave.start = now;
			const p = Math.min(1, Math.max(0, (now - wave.start) / WAVE_MS));
			if (p >= 1) wave.on = false;
			else {
				waving = true;
				painter(t, grid, wave.from);
				clearGrid(nextGrid);
				painter(t, nextGrid, night);
				composeWave(grid, nextGrid, side, wave.ox, wave.oy, easeInOutCubic(p) * wave.cover);
			}
		}
		if (!waving) painter(t, grid, night);
		pixelHalos(grid);
		paintGrid(c2d, grid, lens, {
			cell,
			dot,
			dpr,
			ink: waving ? wave.oldInk : ink,
			night: waving ? wave.from : night,
			side: waving ? side : null,
			sideNight: night,
			sideInk: ink,
			surface: surfaces ? surfaces[(waving ? wave.from : night) ? 1 : 0] : null,
			sideSurface: surfaces && waving ? surfaces[night ? 1 : 0] : null,
			width: canvas.width,
			height: canvas.height,
		});
		if (onFrame) {
			frame.cols = grid.cols;
			frame.rows = grid.rows;
			frame.width = canvas.width;
			frame.height = canvas.height;
			frame.pitch = cell * dpr;
			frame.size = Math.max(1, Math.round(dot * dpr));
			frame.cellCss = cell;
			frame.dpr = dpr;
			try {
				onFrame(frame);
			} catch {
				onFrame = null;
			}
		}
	}

	function tick(now: number): void {
		raf = 0;
		if (destroyed) return;
		if (!awake()) {
			last = 0;
			return;
		}
		const dt = last ? Math.min(64, Math.max(0, now - last)) : 16.667;
		last = now;
		if (readDpr() !== deviceDpr) layout();
		if (animating()) t += dt;
		lensMoving = stepLens(lens, dt, reduced());
		render(now);
		dirty = false;
		schedule();
	}

	function wake(): void {
		dirty = true;
		schedule();
	}

	// --- pointer -------------------------------------------------------------

	function aim(e: PointerEvent): void {
		if (!lensOn) return;
		const b = canvas.getBoundingClientRect();
		if (!(b.width > 0 && b.height > 0)) return;
		const sx = cssW > 0 ? cssW / b.width : 1;
		const sy = cssH > 0 ? cssH / b.height : 1;
		lens.tx = ((e.clientX - b.left) * sx) / cell;
		lens.ty = ((e.clientY - b.top) * sy) / cell;
		if (lens.r < 0.5) {
			// a closed lens opens where the pointer is instead of flying in
			lens.x = lens.tx;
			lens.y = lens.ty;
		}
		lens.tr = lensRadius;
		lensMoving = true;
		wake();
	}
	function close(): void {
		lens.tr = 0;
		lensMoving = true;
		wake();
	}
	const onMove = (e: PointerEvent) => aim(e);
	const onUp = (e: PointerEvent) => {
		if (e.pointerType === "touch") close();
	};
	const onLeave = () => close();
	host.addEventListener("pointermove", onMove);
	host.addEventListener("pointerdown", onMove);
	host.addEventListener("pointerup", onUp);
	host.addEventListener("pointerleave", onLeave);
	host.addEventListener("pointercancel", onLeave);

	// --- observers -----------------------------------------------------------

	let ro: ResizeObserver | null = null;
	if (typeof ResizeObserver !== "undefined") {
		ro = new ResizeObserver(() => {
			const w = host.clientWidth || 0;
			const h = host.clientHeight || 0;
			if (w === cssW && h === cssH && readDpr() === deviceDpr) return;
			layout();
			schedule();
		});
		ro.observe(host);
	}
	let io: IntersectionObserver | null = null;
	if (typeof IntersectionObserver !== "undefined") {
		io = new IntersectionObserver(
			(entries) => {
				const entry = entries[entries.length - 1];
				if (!entry) return;
				inView = entry.isIntersecting;
				if (inView) schedule();
				else clearInkPoll();
			},
			{ rootMargin: "128px" }
		);
		io.observe(host);
	}
	const onVisibility = () => {
		if (!docHidden()) schedule();
		else clearInkPoll();
	};
	if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);
	const onMq = (e: MediaQueryListEvent) => {
		mqReduced = e.matches;
		wake();
	};
	mq?.addEventListener?.("change", onMq);

	// A theme switch on <html> (class, style, data-theme) or in the OS repaints
	// a sleeping engine whose ink is `currentColor`.
	let themeMo: MutationObserver | null = null;
	if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") {
		try {
			themeMo = new MutationObserver(() => refreshInk());
			themeMo.observe(document.documentElement, {
				attributes: true,
				attributeFilter: ["class", "style", "data-theme"],
			});
		} catch {
			themeMo = null;
		}
	}
	let schemeMq: MediaQueryList | null = null;
	const onScheme = () => refreshInk();
	if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
		try {
			schemeMq = window.matchMedia("(prefers-color-scheme: dark)");
			schemeMq.addEventListener?.("change", onScheme);
		} catch {
			schemeMq = null;
		}
	}
	// A DPR change (zoom, another screen) fires no resize: relayout on it.
	let dprMq: MediaQueryList | null = null;
	const onDpr = () => {
		if (destroyed) return;
		layout();
		watchDpr();
		wake();
	};
	function watchDpr(): void {
		dprMq?.removeEventListener?.("change", onDpr);
		dprMq = null;
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const raw = window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;
		try {
			dprMq = window.matchMedia(`(resolution: ${raw}dppx)`);
			dprMq.addEventListener?.("change", onDpr);
		} catch {
			dprMq = null;
		}
	}
	watchDpr();

	resolveInk(0, true);
	layout();
	schedule();

	return {
		setOptions(next) {
			if (destroyed) return;
			let relayout = false;
			if (next.painter !== undefined && next.painter !== painter) painter = next.painter;
			if (next.wave !== undefined) waveOn = !!next.wave;
			if (next.night !== undefined && !!next.night !== night) {
				const to = !!next.night;
				// A change mid-wave lands the running one: the new wave starts from its target.
				wave.on = false;
				if (waveOn && !reduced() && grid.cols * grid.rows > 0) startWave(night, to);
				night = to;
				if (inks) ink = inks[to ? 1 : 0];
			}
			if (next.surfaces !== undefined) surfaces = next.surfaces;
			if (next.inks !== undefined) {
				inks = next.inks;
				resolveInk(0, true);
			}
			if (next.cell !== undefined && next.cell !== cellOpt) {
				cellOpt = next.cell;
				relayout = true;
			}
			if (next.dot !== undefined && next.dot !== dotOpt) {
				dotOpt = next.dot;
				relayout = true;
			}
			if (next.lens !== undefined) {
				lensOn = !!next.lens;
				if (!lensOn) lens.tr = 0;
			}
			if (next.lensRadius !== undefined) {
				lensRadius = normalizeLensRadius(next.lensRadius);
				if (lens.tr > 0) lens.tr = lensRadius;
			}
			if (next.ink !== undefined) {
				inkOpt = next.ink;
				resolveInk(0, true);
				if (!inkFollowsHost()) clearInkPoll();
			}
			if (next.paused !== undefined) paused = !!next.paused;
			if (next.reducedMotion !== undefined) rmOverride = next.reducedMotion;
			if ("onFrame" in next && next.onFrame !== undefined) onFrame = next.onFrame;
			if (relayout) layout();
			wake();
		},
		resize() {
			if (destroyed) return;
			layout();
			schedule();
		},
		destroy() {
			if (destroyed) return;
			destroyed = true;
			if (raf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf);
			raf = 0;
			host.removeEventListener("pointermove", onMove);
			host.removeEventListener("pointerdown", onMove);
			host.removeEventListener("pointerup", onUp);
			host.removeEventListener("pointerleave", onLeave);
			host.removeEventListener("pointercancel", onLeave);
			ro?.disconnect();
			io?.disconnect();
			if (typeof document !== "undefined")
				document.removeEventListener("visibilitychange", onVisibility);
			mq?.removeEventListener?.("change", onMq);
			themeMo?.disconnect();
			schemeMq?.removeEventListener?.("change", onScheme);
			dprMq?.removeEventListener?.("change", onDpr);
			dprMq = null;
			clearInkPoll();
			onFrame = null;
		},
	};
}

/**
 * PixelScene scenes — framework-free, byte-identical in the Svelte, React and
 * Vue trees (see shared-cores.json).
 *
 * Four painters (alpine, meadow, sea, mountains) with complete day and night
 * palettes, the sprites they use and the drawing helpers. A painter fills the
 * whole grid every frame through `put(x, y, colour, inkAlpha, lit, haloCells)`:
 *
 * - `colour` is what the lens shows;
 * - `inkAlpha` is the resting dot outside the lens (0 = none);
 * - `lit`: false = plain, true = shown in colour outside the lens too (HDR
 *   {@link LIT_GLOW}), a number = lit and HDR at that multiple of SDR white;
 * - `haloCells > 0` makes the cell an emitter: `pixelHalos` lights the cells
 *   around it as Bayer-dithered hard squares.
 *
 * Layout is by fractions of COLS / ROWS so a scene fits any box. Everything is
 * a square on the grid: no blur, no gradient between cells.
 *
 * Re-entrancy: the drawing target (`G`, `COLS`, `ROWS`, `NIGHT`) is module
 * state. Painting is synchronous and two instances paint one after the other
 * inside their own animation frames, so this is safe — never add an `await`
 * inside a painter. Per-size caches are keyed on ROWS / NIGHT.
 *
 * Compiles under `noUncheckedIndexedAccess`; the `!` assertions are in bounds
 * by construction.
 */


export type PixelSceneName = "alpine" | "meadow" | "sea" | "mountains";
export const PIXEL_SCENES: readonly PixelSceneName[] = ["alpine", "meadow", "sea", "mountains"];

// --- HDR levels (multiples of SDR white; the core clamps at 4.9) -------------

const G_STAR = 3.5;
const G_MOON = 3.5;
const G_SUN = 4.9;
/** Windows, lantern, pier lamp, groomer headlight, cabin windows: 4.6–4.9 with flicker. */
const G_LAMP = 4.6;
const G_LAMP_FLICKER = 0.3;
const G_SNOWCAP = 1.8;
const G_FLOWER = 1.8;
const G_SPARKLE = 2.2;
const G_DAYLAMP = 1.6;
/**
 * Soft golden halo radius (cells) around lit house windows at night, HDR only:
 * the one place a soft glow is allowed (owner ruling); everything else is squares.
 */
const SOFT_CABIN = 1.6;
const SOFT_CHALET = 1.2;

/**
 * The copy corner every scene keeps open for text (kicker, title, paragraph),
 * as fractions of the grid from the top-left. Lens cells inside it stay at
 * SDR level so the text keeps its contrast; alpine also thins its ink there.
 */
const COPY_W = 0.42;
const COPY_H = 0.52;

// --- drawing target ----------------------------------------------------------

let G: PixelGrid = createGrid(0, 0);
let COLS = 0;
let ROWS = 0;
let NIGHT = false;

const night = () => NIGHT;
const h = parseColour;

function put(x: number, y: number, c: Colour, a = 0, l: boolean | number = false, hl = 0): void {
	writeCell(G, x, y, c, a, l, hl);
}

/** Gives a lit cell the soft golden house halo (radius in cells, HDR only). */
function softGlow(x: number, y: number, r: number): void {
	x = Math.round(x);
	y = Math.round(y);
	if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
	G.soft[y * COLS + x] = r;
}

/** Whether a cell already holds a colour. */
function filled(x: number, y: number): boolean {
	x = Math.round(x);
	y = Math.round(y);
	if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false;
	return G.color[y * COLS + x]! >= 0;
}

/** Whether a cell is shown in colour outside the lens. */
function isLit(x: number, y: number): boolean {
	x = Math.round(x);
	y = Math.round(y);
	if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false;
	return G.lit[y * COLS + x]! > 0;
}

/** Calls `fn` for every cell within `r` of `(cx, cy)`. */
function disc(
	cx: number,
	cy: number,
	r: number,
	fn: (x: number, y: number, d: number) => void
): void {
	for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
		for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
			const d = Math.hypot(x - cx, y - cy);
			if (d <= r + 0.001) fn(x, y, d);
		}
}

/** A sprite cell: a colour (dot alpha = the sprite's), or `[colour, inkAlpha, lit, haloCells]`. */
type SpriteCell = Colour | readonly [Colour, number, boolean | number, number?];
type SpriteMap = Record<string, SpriteCell | undefined>;

function sprite(
	rows: readonly string[],
	map: SpriteMap,
	ox: number,
	oy: number,
	a = 0.9,
	flip = false
): void {
	for (let j = 0; j < rows.length; j++) {
		const row = rows[j]!;
		for (let i = 0; i < row.length; i++) {
			const ch = row[i]!;
			if (ch === ".") continue;
			const c = map[ch];
			if (c === undefined) continue;
			const x = ox + (flip ? row.length - 1 - i : i);
			if (typeof c === "string" || typeof c === "number") put(x, oy + j, c, a);
			else put(x, oy + j, c[0], c[1], c[2], c[3] ?? 0);
		}
	}
}

/** Lamp level with a slow per-light flicker in [G_LAMP, G_LAMP + 0.3]. */
function lamp(t: number, seed: number): number {
	return G_LAMP + G_LAMP_FLICKER * (0.5 + 0.5 * Math.sin(t * 0.006 + seed * 2.3));
}

// --- shared palettes ---------------------------------------------------------

const SUN = [h("#f7cf4a"), h("#f6a24e"), h("#ef7a5e"), h("#ea7d9c")] as const;
const SKY = {
	day: [
		[0, h("#79b6f2")],
		[0.55, h("#bcdcf7")],
		[1, h("#f6e6c9")],
	],
	night: [
		[0, h("#17143a")],
		[0.35, h("#3a2a5e")],
		[0.7, h("#8e4a6a")],
		[1, h("#e39a5a")],
	],
} as const satisfies Record<string, readonly (readonly [number, number])[]>;
const GROUND = {
	day: [
		[0, h("#8fbf6e")],
		[1, h("#4e7f45")],
	],
	night: [
		[0, h("#28384a")],
		[1, h("#111a26")],
	],
} as const;
const WATER = { day: [h("#3f86d8"), h("#9ed0f6")], night: [h("#243a73"), h("#7aa9d8")] } as const;
const CLOUD = { day: h("#ffffff"), night: h("#c98ea0") } as const;
const BIRDC = { day: h("#2b2b2b"), night: h("#b89ad8") } as const;
const STAR = h("#fff3c4");
const BLACK = 0x000000;
const WHITE = 0xffffff;

const mode = () => (NIGHT ? "night" : "day");

function skyFill(horizon: number): void {
	const stops = SKY[mode()];
	for (let y = 0; y < horizon; y++) {
		const c = grad(stops, y / horizon);
		for (let x = 0; x < COLS; x++) put(x, y, c, 0);
	}
}

function stars(t: number, horizon: number): void {
	if (!night()) return;
	for (let y = 0; y < horizon * 0.8; y++)
		for (let x = 0; x < COLS; x++)
			if (hash(x, y, 41) > 0.988 && Math.sin(t * 0.003 + hash(x, y, 42) * 30) > 0.2)
				put(x, y, STAR, 0.6, G_STAR);
}

const MOON_A = h("#f4ead0");
const MOON_B = h("#c9b89a");
function sunDisc(sx: number, sy: number, R: number, cut = 1e9): void {
	G.sunX = sx + 0.5;
	G.sunY = sy + 0.5;
	disc(sx, sy, R, (x, y) => {
		if (y >= cut) return;
		const band = clamp(Math.floor(((y - (sy - R)) / (2 * R)) * 4), 0, 3);
		if (night()) put(x, y, mixHex(MOON_A, MOON_B, band / 3), 0.5, G_MOON, 0.6);
		else put(x, y, SUN[band]!, 0.9, G_SUN, 0.8);
	});
}

function clouds(t: number, list: readonly (readonly [number, number, number])[]): void {
	const c = CLOUD[mode()];
	list.forEach(([ox, cy, w], i) => {
		const cx = ((ox * COLS + t * 0.0011 * (1 + i * 0.3)) % (COLS + 2 * w)) - w;
		for (let y = -2; y <= 2; y++)
			for (let x = -w; x <= w; x++) {
				const e = (x * x) / (w * w) + (y * y) / 4.5;
				if (e < 1 && hash(Math.round(cx) + x, cy + y, 5 + i) > e * 0.8)
					put(cx + x, cy + y, c, 0.22);
			}
	});
}

function bird(x: number, y: number, phase: number, alpha = 0.8): void {
	const c = BIRDC[mode()];
	const f = Math.sin(phase);
	const wing = f > 0.4 ? -1 : f < -0.4 ? 1 : 0;
	put(x, y, c, alpha);
	put(x - 1, y + wing, c, alpha);
	put(x + 1, y + wing, c, alpha);
	put(x - 2, y + wing * 2 || y, c, alpha * 0.8);
	put(x + 2, y + wing * 2 || y, c, alpha * 0.8);
}

function flock(t: number, n: number, baseY: number, speed = 0.009): void {
	for (let i = 0; i < n; i++) {
		const lead = ((t * speed + 40) % (COLS + 60)) - 30;
		bird(
			lead - i * 5 - (i % 2) * 2,
			baseY + Math.abs(i - (n - 1) / 2) * 1.8 + Math.sin(t * 0.0025 + i * 0.8) * 1.2,
			t * 0.011 + i * 0.9
		);
	}
}

// --- sprites -----------------------------------------------------------------

const LANTERN = h("#ffd15c");
const PERSON_MAP = (t: number): SpriteMap => ({
	k: "#2a1c1c",
	s: "#f3cba6",
	r: "#e0433f",
	b: "#2f4b94",
	n: "#6b4a2b",
	w: "#f6f6f6",
	y: [LANTERN, 0.9, lamp(t, 1), 1.6],
	d: "#a3673a",
	D: "#6f4322",
	t: "#e9a0a0",
});
const PERSON = [
	[
		".kkk.",
		".kkk.",
		".sss.",
		"..s..",
		".rrr.",
		"rrrrr",
		"r.r.y",
		".bbb.",
		".b.b.",
		".b.b.",
		".n.n.",
	],
	[
		".kkk.",
		".kkk.",
		".sss.",
		"..s..",
		".rrr.",
		"rrrrr",
		"r.r.y",
		".bbb.",
		".b.b.",
		"b...b",
		"n...n",
	],
] as const;
const DOG = [
	["......dd", "..ddddd.", ".dddddd.", "dd.d..d.", "d..d..d."],
	[".....dd.", "..ddddd.", ".dddddd.", "d..d..d.", "d..dd.d."],
] as const;
const BOAT = [
	"....w....",
	"...ww....",
	"..www....",
	".wwww....",
	"wwwww....",
	"....n....",
	"nnnnnnnnn",
	".nnnnnnn.",
];
const CABIN = ["...n...", "..nnn..", ".nnnnn.", "nnnnnnn", ".DyDDD.", ".DyDDD.", ".DDDDD."];

// --- 0. ALPINE ---------------------------------------------------------------
// A snowy ridge in the top band, wide pistes with a lift on the left, autumn
// tree belts, a chalet village bottom-right, dense forest along the bottom.
// Slow life: cirrus drift, cabins on the cable, chimney smoke, a hawk by day,
// a groomer headlight by night. No sun by day; a moon by night.

interface AlpinePalette {
	sky: readonly (readonly [number, number])[];
	cirrus: number;
	rockLit: number;
	rockShade: number;
	snow: number;
	snowShade: number;
	piste: number;
	fold: number;
	track: number;
	shrub: number;
	conifer: readonly [number, number];
	autumn: readonly [number, number, number, number];
	trunk: number;
	roof: number;
	roofShade: number;
	eave: number;
	wall: number;
	wallD: number;
	win: number;
	lamp: number;
	road: number;
	stone: number;
	pylon: number;
	cable: number;
	forest: readonly [number, number, number, number];
	glint: number;
	groomer: number;
	moon: number;
	moonRim: number;
	star: number;
	hawk: number;
	smoke: number;
	cabin: readonly [number, number];
	cabinLamp: number;
	beam: number;
	beacon: number;
	tracks: number;
}

const ALP: Record<"day" | "night", AlpinePalette> = {
	day: {
		sky: [
			[0, h("#4f93e6")],
			[0.7, h("#86b8ef")],
			[1, h("#a9cdf3")],
		],
		cirrus: h("#ffffff"),
		rockLit: h("#6b7383"),
		rockShade: h("#454a58"),
		snow: h("#f3f6fb"),
		snowShade: h("#c6d4ea"),
		piste: h("#eef3f9"),
		fold: h("#d6e2f1"),
		track: h("#bccde6"),
		shrub: h("#5b5a3e"),
		conifer: [h("#2f5a3a"), h("#1f3f2a")],
		autumn: [h("#d9712a"), h("#b5402a"), h("#e0a33a"), h("#8a9340")],
		trunk: h("#6e665e"),
		roof: h("#f6f8fc"),
		roofShade: h("#cfdbee"),
		eave: h("#2e2622"),
		wall: h("#7a4a2a"),
		wallD: h("#5a3520"),
		win: h("#2b2420"),
		lamp: h("#ffd15c"),
		road: h("#8a8d93"),
		stone: h("#a9a59c"),
		pylon: h("#3a3d44"),
		cable: h("#565a63"),
		forest: [h("#2a4a33"), h("#1f3a28"), h("#8f9a3a"), h("#c9a53a")],
		glint: h("#ffffff"),
		groomer: h("#c0392b"),
		moon: h("#fff4d2"),
		moonRim: h("#d6ccb0"),
		star: h("#fff3c4"),
		hawk: h("#3a2e28"),
		smoke: h("#a3adbd"),
		cabin: [h("#c8402e"), h("#e0a33a")],
		cabinLamp: h("#ffcf7a"),
		beam: h("#e9eeff"),
		beacon: h("#ffa040"),
		tracks: h("#14161f"),
	},
	night: {
		sky: [
			[0, h("#090b26")],
			[0.55, h("#151b4a")],
			[1, h("#2c3772")],
		],
		cirrus: h("#58629a"),
		rockLit: h("#3c4668"),
		rockShade: h("#20263f"),
		snow: h("#cad6f2"),
		snowShade: h("#7484b4"),
		piste: h("#9eacd4"),
		fold: h("#7c8bbb"),
		track: h("#66759f"),
		shrub: h("#1c2030"),
		conifer: [h("#17301f"), h("#0d1f15")],
		autumn: [h("#6e4a3a"), h("#5a3236"), h("#7a6844"), h("#4a5238")],
		trunk: h("#3a3a48"),
		roof: h("#c6d3f1"),
		roofShade: h("#8f9fcc"),
		eave: h("#120f16"),
		wall: h("#3b2a24"),
		wallD: h("#291d19"),
		win: h("#17121a"),
		lamp: h("#ffc650"),
		road: h("#3a3f52"),
		stone: h("#4b5068"),
		pylon: h("#090b14"),
		cable: h("#2a2f45"),
		forest: [h("#0f2018"), h("#0a1711"), h("#2e3a24"), h("#4a4428")],
		glint: h("#e6eeff"),
		groomer: h("#3a2a2a"),
		moon: h("#f1ecd8"),
		moonRim: h("#d6ccb0"),
		star: h("#fff3c4"),
		hawk: h("#b89ad8"),
		smoke: h("#6f78a0"),
		cabin: [h("#4a2a2a"), h("#5a4a2a")],
		cabinLamp: h("#ffcf7a"),
		beam: h("#e9eeff"),
		beacon: h("#ffa040"),
		tracks: h("#14161f"),
	},
};

const ALP_DARK = new Map<number, number>();
function darker(c: number): number {
	let v = ALP_DARK.get(c);
	if (v === undefined) {
		v = mixHex(c, BLACK, 0.28);
		ALP_DARK.set(c, v);
	}
	return v;
}
/** Terrain lines, keyed on the grid size: they depend on neither time nor theme. */
let ALP_TERRAIN: {
	key: string;
	crest: Float32Array;
	rockBase: Float32Array;
	forestTop: Float32Array;
} = {
	key: "",
	crest: new Float32Array(0),
	rockBase: new Float32Array(0),
	forestTop: new Float32Array(0),
};

function alpineTerrain(C: number, R: number): typeof ALP_TERRAIN {
	const key = C + "x" + R;
	if (ALP_TERRAIN.key === key) return ALP_TERRAIN;
	const crest = new Float32Array(C);
	const rockBase = new Float32Array(C);
	const forestTop = new Float32Array(C);
	for (let x = 0; x < C; x++) {
		const u = x / C;
		const base = R * (0.52 - 0.33 * smooth((u - 0.16) / 0.5) + 0.1 * smooth((u - 0.74) / 0.26));
		const peaks =
			R * 0.07 * Math.max(0, 1 - Math.abs(u - 0.64) / 0.05) +
			R * 0.05 * Math.max(0, 1 - Math.abs(u - 0.5) / 0.04) +
			R * 0.04 * Math.max(0, 1 - Math.abs(u - 0.82) / 0.035);
		const cr =
			base -
			peaks +
			(ridge(x, 71, 8, R * 0.06) - R * 0.04) +
			(noise1(x / 1.6, 73) - 0.5) * R * 0.035;
		crest[x] = cr;
		rockBase[x] =
			Math.max(cr + 3, Math.min(R * 0.56, cr + R * (0.17 + noise1(x / 6, 78) * 0.1))) +
			(noise1(x / 7, 77) - 0.5) * R * 0.06;
		// the lower-left edge stays low so the lift slope keeps its snow
		forestTop[x] =
			R * (0.92 - 0.015 * (1 - smooth(u / 0.32)) - 0.15 * smooth((u - 0.86) / 0.14)) -
			noise1(x / 4, 51) * R * 0.04;
	}
	ALP_TERRAIN = { key, crest, rockBase, forestTop };
	return ALP_TERRAIN;
}

/** Sky row colours, keyed on theme and row count (two instances may differ). */
let ALP_SKY: { key: string; rows: Int32Array } = { key: "", rows: new Int32Array(0) };

/** 0..1..0 triangle wave. */
const tri = (v: number) => {
	const f = v - Math.floor(v);
	return 1 - Math.abs(f * 2 - 1);
};

/** Cirrus streaks: `[x origin as a fraction of the span, y as a fraction of ROWS, length]`. */
const CIRRUS = [
	[0.08, 0.1, 30],
	[0.34, 0.2, 22],
	[0.55, 0.06, 34],
	[0.78, 0.16, 26],
	[0.96, 0.27, 18],
] as const;

/** Tree belts: `[u, v, radius u, radius v, weight]`. */
const BELTS = [
	[0.2, 0.7, 0.08, 0.11, 0.95],
	[0.72, 0.62, 0.12, 0.07, 0.95],
	[0.43, 0.65, 0.04, 0.04, 0.75],
	[0.92, 0.63, 0.05, 0.05, 0.7],
	[0.56, 0.6, 0.05, 0.035, 0.65],
	[0.33, 0.78, 0.05, 0.04, 0.6],
] as const;

const VILLAGE_ROWS = [
	[0.745, 0.585, 0.85],
	[0.805, 0.57, 0.86],
	[0.865, 0.6, 0.84],
] as const;

const HAWK_SHAPE = [
	[-3, -1, 2],
	[-2, -1, 1],
	[-1, 0, 0],
	[0, 0, 0],
	[1, 0, 0],
	[2, -1, 1],
	[3, -1, 2],
] as const;

function alpine(t: number): void {
	const N = night();
	const P = ALP[N ? "night" : "day"];
	const C = COLS;
	const R = ROWS;
	// the copy corner (kicker + H1 + paragraph): ink thinned, no snow-cap HDR
	const copyW = C * COPY_W;
	const copyH = R * COPY_H;
	const inCopy = (x: number, y: number) => x < copyW && y < copyH;

	// ---- terrain lines (by fractions of the grid, cached per size) ----
	const { crest, rockBase, forestTop } = alpineTerrain(C, R);
	const rockAt = (x: number) => rockBase[clamp(Math.round(x), 0, C - 1)]!;

	// ---- sky (row colours cached per theme and size) ----
	const skyH = Math.max(1, Math.floor(R * 0.58));
	const key = (N ? "n" : "d") + R;
	if (ALP_SKY.key !== key) {
		const rows = new Int32Array(R);
		for (let y = 0; y < R; y++) rows[y] = grad(P.sky, y / skyH);
		ALP_SKY = { key, rows };
	}
	for (let y = 0; y < R; y++) {
		const c = ALP_SKY.rows[y]!;
		for (let x = 0; x < C; x++) if (y < crest[x]! + 1) put(x, y, c, 0);
	}
	if (N) {
		for (let y = 0; y < skyH; y++)
			for (let x = 0; x < C; x++) {
				if (y >= crest[x]! - 1) continue;
				if (hash(x, y, 41) < (inCopy(x, y) ? 0.995 : 0.986)) continue;
				if (Math.sin(t * 0.003 + hash(x, y, 42) * 30) > 0.15) put(x, y, P.star, 0.55, G_STAR);
			}
		// moon: hard crescent disc, HDR emitter
		const mx = Math.floor(C * 0.9);
		const my = Math.max(4, Math.floor(R * 0.13));
		const mr = 3.2;
		G.sunX = mx + 0.5;
		G.sunY = my + 0.5;
		disc(mx, my, mr, (x, y, dd) => {
			if (x - mx > mr * 0.25 && dd > mr * 0.55) return;
			put(x, y, dd > mr * 0.7 ? P.moonRim : P.moon, 0.6, G_MOON, 0.6);
		});
	}

	// ---- cirrus: thin diagonal streaks drifting right very slowly ----
	CIRRUS.forEach(([ox, oy, len], k) => {
		const span = C + 2 * len;
		const x0 = ((ox * span + t * 0.0005 * (1 + k * 0.15)) % span) - len;
		const y0 = R * oy;
		for (let i = 0; i < len; i++) {
			const x = Math.round(x0 + i);
			const y = Math.round(y0 - i * 0.22 + Math.sin(i * 0.25 + k) * 0.6);
			if (x < 0 || x >= C || y < 0 || y >= crest[x]! - 1) continue;
			const edge = Math.min(i, len - 1 - i) / (len * 0.5);
			if (hash(i, k, 520) > edge * 1.4) continue;
			put(x, y, P.cirrus, hash(x, y, 521) > 0.45 ? (N ? 0.12 : 0.2) : 0);
			if (edge > 0.5 && hash(i, k, 522) > 0.6 && x + 1 < C && y - 1 < crest[x + 1]! - 1)
				put(x + 1, y - 1, P.cirrus, 0);
		}
	});

	// ---- ridge: rock and snow in diagonal stripes and couloirs ----
	for (let x = 0; x < C; x++) {
		const top = crest[x]!;
		const bottom = rockBase[x]!;
		const band = bottom - top;
		for (let y = Math.max(0, Math.floor(top)); y < bottom && y < R; y++) {
			const fromTop = y - top;
			const depth = fromTop / band;
			const face = noise1((x - y * 0.6) / 5, 95) > 0.42;
			const stripe = noise1((x + y * 1.4) / 2.6, 91);
			const couloir = noise1(x / 1.7, 93);
			const cap = fromTop < 2 && bayer(x, y) < 0.8 - fromTop * 0.3;
			const snowy = cap || stripe > 0.64 - depth * 0.32 || couloir > 0.8;
			const c = snowy ? (face ? P.snow : P.snowShade) : face ? P.rockLit : P.rockShade;
			let a = 0;
			if (fromTop < 1) a = 0.8;
			else if (!snowy) a = bayer(x, y) < (face ? 0.2 : 0.42) ? (face ? 0.38 : 0.52) : 0;
			else if (!face) a = bayer(x, y) < 0.1 ? 0.22 : 0;
			let l: boolean | number = false;
			if (cap && !inCopy(x, y) && bayer(x, y) < 0.55 - fromTop * 0.25) l = G_SNOWCAP;
			else if (N && snowy && face && hash(x, y, 96) > 0.965) l = true;
			put(x, y, c, a, l);
		}
	}

	// ---- pistes: soft white, pale-blue folds, curving tracks, glints, shrubs ----
	for (let x = 0; x < C; x++) {
		const y0 = Math.ceil(rockBase[x]!);
		const bend = noise1(x / 14, 61) * 12;
		for (let y = y0; y < R; y++) {
			const fold = noise1((x * 0.6 + y * 2.2 + bend) / 6, 63) > 0.7;
			const c = y - y0 < 2 ? P.snowShade : fold ? P.fold : P.piste;
			let a = 0;
			if (y === y0) a = bayer(x, y) < 0.6 ? 0.4 : 0;
			else if (hash(x, y, 64) > 0.984) a = 0.16;
			put(x, y, c, a);
			if (hash(x, y, 68) > 0.994 && y > y0 + 2) put(x, y, P.shrub, 0.45);
		}
	}
	const trackY = (k: number, x: number) =>
		R * (0.63 + k * 0.075) + Math.sin(x * 0.045 + k * 2.1) * R * 0.035;
	for (let k = 0; k < 3; k++)
		for (let x = Math.floor(C * (0.3 + k * 0.05)); x < C * 0.98; x++)
			if (hash(x, k, 65) > 0.22) put(x, trackY(k, x), P.track, 0.2);
	for (let y = 0; y < R; y++)
		for (let x = 0; x < C; x++) {
			if (y <= rockBase[x]! + 1 || hash(x, y, 66) < 0.9965) continue;
			if (Math.sin(t * 0.0035 + hash(x, y, 67) * 40) > 0.9) put(x, y, P.glint, 0.2, G_SPARKLE);
		}

	// ---- lift line (left slope): the corridor through the trees follows it ----
	const L0x = C * 0.05;
	const L0y = R * 0.87;
	const L1x = C * 0.33;
	const L1y = R * 0.58;
	/** In the cut corridor: along the line, from 4 cells below the ground to 11 above it. */
	const inCorridor = (x: number, y: number) => {
		const f = (x - L0x) / (L1x - L0x);
		if (f < -0.04 || f > 1.04) return false;
		const dy = y - (L0y + (L1y - L0y) * clamp(f, 0, 1));
		return dy > -11 && dy < 4;
	};

	// ---- tree belts: conifers and autumn canopies, drawn back to front ----
	const conifer = (x: number, by: number, hgt: number, side: number) => {
		for (let k = 0; k < hgt; k++) {
			const half = Math.floor(k * 0.45);
			for (let dx = -half; dx <= half; dx++)
				put(
					x + dx,
					by - hgt + k,
					dx * side > 0 ? P.conifer[0] : P.conifer[1],
					k === 0 || Math.abs(dx) === half ? 0.8 : 0.6
				);
		}
		put(x, by, P.trunk, 0.55);
	};
	const canopy = (x: number, by: number, r: number, col: number, seed: number) => {
		const cy = by - r - 1;
		disc(x, cy, r, (px, py, dd) => {
			if (hash(px, py, seed) > (dd / r) * 0.55 + 0.05)
				put(px, py, px < x && py > cy - 0.5 ? darker(col) : col, dd > r - 1 ? 0.75 : 0.55);
		});
		put(x, by, P.trunk, 0.6);
		put(x, by - 1, P.trunk, 0.6);
	};
	for (let gy = 0; gy < R; gy += 3)
		for (let gx = 0; gx < C; gx += 3) {
			const x = gx + Math.floor(hash(gx, gy, 101) * 3);
			const y = gy + Math.floor(hash(gx, gy, 102) * 3);
			if (y < rockAt(Math.min(C - 1, x)) + 4 || y > R * 0.86) continue;
			if (inCorridor(x, y)) continue;
			const u = x / C;
			const v = y / R;
			let p = 0.015;
			for (const [bu, bv, ru, rv, w] of BELTS) {
				const e = ((u - bu) / ru) ** 2 + ((v - bv) / rv) ** 2;
				if (e < 1) p = Math.max(p, w * 0.8 * (1 - e * 0.8));
			}
			if (hash(x, y, 103) > p) continue;
			const kind = hash(x, y, 104);
			if (kind < 0.45) conifer(x, y, 4 + Math.floor(hash(x, y, 105) * 4), 1);
			else if (kind < 0.94)
				canopy(x, y, 1.5 + hash(x, y, 106) * 1.5, P.autumn[Math.floor(hash(x, y, 107) * 4)]!, 108);
			else
				for (let k = 0; k < 4; k++) {
					put(x, y - k, P.trunk, 0.5);
					if (k === 2) {
						put(x - 1, y - 3, P.trunk, 0.4);
						put(x + 1, y - 3, P.trunk, 0.4);
					}
				}
		}

	// ---- lift: pylons 1 cell wide, two sagging cables, cabins up and down ----
	const tops: [number, number][] = [];
	for (let k = 0; k <= 5; k++) {
		const s = k / 5;
		const px = Math.round(L0x + (L1x - L0x) * s);
		const gy = Math.round(L0y + (L1y - L0y) * s);
		const hgt = 6 + Math.floor(hash(k, 0, 111) * 4);
		for (let j = 0; j < hgt; j++) put(px, gy - j, P.pylon, 0.75);
		put(px - 1, gy - hgt, P.pylon, 0.75);
		put(px + 1, gy - hgt, P.pylon, 0.75);
		tops.push([px, gy - hgt]);
	}
	const first = tops[0]!;
	const lastTop = tops[tops.length - 1]!;
	const cableAt = (x: number): number | null => {
		for (let k = 0; k < tops.length - 1; k++) {
			const [ax, ay] = tops[k]!;
			const [bx, by] = tops[k + 1]!;
			if (x >= ax && x <= bx) {
				const f = (x - ax) / (bx - ax || 1);
				return ay + (by - ay) * f + Math.sin(Math.PI * f) * 1.2;
			}
		}
		return null;
	};
	for (let x = first[0]; x <= lastTop[0]; x++) {
		const cy = cableAt(x);
		if (cy === null) continue;
		put(x - 1, cy, P.cable, 0.35);
		put(x + 1, cy, P.cable, 0.35);
	}
	// cabins: about 110 s per trip, five per cable, a warm window at night
	for (let k = 0; k < 5; k++)
		for (const dir of [1, -1]) {
			const ph = (t / 110000 + k / 5 + (dir < 0 ? 0.1 : 0)) % 1;
			const s = dir > 0 ? ph : 1 - ph;
			if (s < 0.03 || s > 0.97) continue;
			const off = dir > 0 ? 1 : -1;
			const cxm = Math.round(first[0] + (lastTop[0] - first[0]) * s);
			const cy = cableAt(cxm);
			if (cy === null) continue;
			const x = cxm + off;
			const y = Math.round(cy);
			const col = P.cabin[k % 2]!;
			put(x, y + 1, P.cable, 0.5);
			put(x, y + 2, col, 0.85);
			put(x + 1, y + 2, col, 0.85);
			put(x, y + 3, col, 0.85);
			put(x + 1, y + 3, col, 0.85);
			if (N)
				put(x + (dir > 0 ? 1 : 0), y + 2, P.cabinLamp, 0.9, lamp(t, k * 2 + (dir > 0 ? 0 : 1)));
		}

	// ---- village: snowy gable roofs, timber walls, windows (warm ones are HDR emitters) ----
	const winLit = N ? 0.4 : 0.12;
	const smokers: [number, number][] = [];
	const chalet = (x: number, by: number, w: number, storeys: number, seed: number, row: number) => {
		const rh = (w + 1) >> 1;
		const wallH = storeys * 2;
		const roofY = by - wallH - rh;
		for (let r = 0; r < rh; r++) {
			const a = rh - 1 - r;
			for (let dx = a; dx <= w - 1 - a; dx++) {
				const edge = dx === a || dx === w - 1 - a;
				put(
					x + dx,
					roofY + r,
					dx < w / 2 - 0.5 ? P.roofShade : P.roof,
					edge ? 0.8 : 0,
					edge && N && bayer(x + dx, roofY + r) < 0.5
				);
			}
		}
		for (let dx = -1; dx <= w; dx++) put(x + dx, by - wallH, P.eave, 0.85);
		for (let j = 1; j < wallH; j++)
			for (let dx = 0; dx < w; dx++) {
				const wx = x + dx;
				const wy = by - wallH + j;
				const isWin = dx % 2 === 1 && dx < w - 1 && j % 2 === 1;
				if (isWin) {
					const hw = hash(wx, wy, seed);
					// a few windows switch on and off slowly, the rest are steady
					const breathe = hash(wx, wy, seed + 2) > 0.9 ? Math.sin(t * 0.00031 + hw * 50) > 0 : true;
					if (breathe && hw < winLit) {
						if (N) {
							put(wx, wy, P.lamp, 0.9, lamp(t, wx + wy * 7), 0.9);
							softGlow(wx, wy, SOFT_CHALET);
						} else put(wx, wy, P.lamp, 0.9, G_DAYLAMP);
					} else put(wx, wy, P.win, 0.6);
				} else if (storeys > 1 && j % 2 === 0)
					put(wx, wy, P.eave, 0.7); // balcony line
				else put(wx, wy, dx % 2 ? P.wallD : P.wall, bayer(wx, wy) < 0.3 ? 0.5 : 0);
			}
		for (let dx = 0; dx < w; dx++) put(x + dx, by, P.wallD, 0.6);
		if (row >= 0 && w >= 5 && smokers.length < 6 && hash(x, row, 904) > 0.62)
			smokers.push([x + w - 3, roofY + Math.max(0, rh - 3) - 1]);
	};
	chalet(Math.floor(C * 0.5), Math.floor(R * 0.8), 15, 3, 120, -1); // the big timber residence
	VILLAGE_ROWS.forEach(([v, u0, u1], row) => {
		for (let x = Math.floor(C * u0) + row * 3; x < C * u1; ) {
			const w = [5, 7, 7, 9][Math.floor(hash(x, row, 121) * 4)]!;
			if (hash(x, row, 122) > 0.12)
				chalet(x, Math.floor(R * v) + Math.floor(hash(x, row, 123) * 2), w, 1, 124 + row, row);
			x += w + 2 + Math.floor(hash(x, row, 125) * 3);
		}
	});
	// chimney smoke: puffs rise and lean with the wind, thinning out as they go
	smokers.forEach(([sx, sy], k) => {
		put(sx, sy, P.eave, 0.9);
		put(sx, sy - 1, P.eave, 0.9);
		for (let i = 0; i < 6; i++) {
			const life = (t * 0.00025 + i / 6 + k * 0.29) % 1;
			put(
				sx + life * 5 + Math.sin(life * 6 + i + k) * 0.8,
				sy - 2 - life * 9,
				P.smoke,
				(N ? 0.3 : 0.42) * (1 - life)
			);
		}
	});
	// road curving in from the bottom-left with a low wall
	for (let i = 0; i <= 100; i++) {
		const s = i / 100;
		const x = C * 0.4 + C * 0.12 * s * s + C * 0.02 * s;
		const y = R - R * 0.12 * s - R * 0.02;
		put(x, y, P.road, 0.3);
		put(x + 1, y, P.road, 0.3);
		if (i % 2 === 0) put(x - 1, y, P.stone, 0.5);
	}

	// ---- forest along the bottom: dense conifers with yellowing larches ----
	for (let x = 0; x < C; x++) {
		const top = Math.round(forestTop[x]!);
		for (let y = top; y < R; y++) {
			if (inCorridor(x, y)) continue;
			const hv = hash(x, y, 131);
			const c =
				hv < 0.18 ? P.forest[2] : hv < 0.27 ? P.forest[3] : y - top > 2 ? P.forest[1] : P.forest[0];
			put(x, y, c, y === top ? 0.8 : bayer(x, y) < 0.3 ? 0.45 : 0);
		}
	}
	for (let x = 1; x < C; x += 3 + Math.floor(hash(x, 0, 132) * 2)) {
		const hgt = 3 + Math.floor(hash(x, 1, 133) * 5);
		const by = Math.round(forestTop[x]!);
		if (inCorridor(x, by) || inCorridor(x, by - hgt)) continue;
		const larch = hash(x, 2, 134) < 0.25;
		for (let k = 0; k < hgt; k++) {
			const half = Math.floor(k * 0.4);
			for (let dx = -half; dx <= half; dx++)
				put(
					x + dx,
					by - hgt + k,
					larch ? P.forest[2] : dx > 0 ? P.forest[0] : P.forest[1],
					k === 0 || Math.abs(dx) === half ? 0.8 : 0.6
				);
		}
	}

	// ---- life ----
	if (!N) {
		// a hawk circling slowly over the ridge, gliding, flapping in short bursts
		const a = t * 0.00022;
		const hx = C * 0.62 + Math.cos(a) * 22;
		const hy = R * 0.24 + Math.sin(a) * 4;
		const flap = t % 9000 < 1400 ? Math.sin(t * 0.012) : 0;
		const wy = flap > 0.3 ? -1 : flap < -0.3 ? 1 : 0;
		for (const [dx, dy, wk] of HAWK_SHAPE) put(hx + dx, hy + dy + wy * wk, P.hawk, 0.8);
		put(hx - Math.sign(-Math.sin(a)), hy + 1, P.hawk, 0.6);
	} else {
		// a groomer working a traverse: headlight and a dithered beam (HDR cells), a blinking beacon
		const ph = tri(t * 0.00002);
		const dir = (t * 0.00002) % 1 < 0.5 ? 1 : -1;
		const gx = Math.round(C * 0.45 + ph * C * 0.17);
		const gy = Math.round(Math.max(rockAt(gx) + 3, R * 0.55) + Math.sin(gx * 0.08));
		for (let d = 3; d < 34; d++) {
			const x = gx - dir * d;
			if (hash(x, gy, 950) > 0.15) put(x, gy + 1, (x + gy) % 2 ? P.fold : P.track, 0);
		}
		for (let i = -2; i <= 1; i++) {
			put(gx + i * dir, gy, P.groomer, 0.9);
			put(gx + i * dir, gy + 1, P.tracks, 0.9);
		}
		put(gx - dir, gy - 1, P.groomer, 0.9);
		put(gx - 2 * dir, gy - 1, P.groomer, 0.9);
		if (t % 1600 < 500) put(gx - dir, gy - 2, P.beacon, 0.9, G_STAR, 0.6);
		put(gx + 2 * dir, gy, h("#fff4cf"), 0.9, lamp(t, 9), 1.6);
		for (let d = 2; d < 13; d++) {
			const w = Math.floor(d * 0.35);
			const fall = 1 - d / 13;
			for (let j = -w; j <= w + 1; j++) {
				const x = gx + (2 + d) * dir;
				const y = gy + j;
				if (bayer(x, y) < fall * 0.7) put(x, y, P.beam, 0, 1.6 + 1.0 * fall);
			}
		}
	}

	// ---- the copy corner stays readable: every ink dot behind the text is thinned ----
	const ink = G.inkA;
	for (let y = 0; y < R && y < copyH; y++)
		for (let x = 0; x < C && x < copyW; x++) {
			const i = y * C + x;
			ink[i] = ink[i]! * 0.45;
		}
}

// --- 1. MEADOW ---------------------------------------------------------------
// A person with a lantern and a dog by a pond, a tree, a flock, fireflies.

const MEADOW = {
	day: { hill1: h("#8cc27a"), hill2: h("#78b568"), grass: h("#7fc45a"), lanternGlow: h("#f3d9a0") },
	night: {
		hill1: h("#2f3f63"),
		hill2: h("#273553"),
		grass: h("#4f7a63"),
		lanternGlow: h("#8a6a3a"),
	},
} as const;
const TRUNK_A = h("#5a3a22");
const TRUNK_B = h("#6b4a2b");
const FIREFLY = h("#e7f28a");

function meadow(t: number): void {
	const horizon = Math.floor(ROWS * 0.7);
	const m = mode();
	const M = MEADOW[m];
	skyFill(horizon);
	stars(t, horizon);
	sunDisc(COLS - 30, 13, 8);
	clouds(t, [
		[0.15, 7, 10],
		[0.55, 11, 7],
		[0.82, 5, 12],
	]);
	// soft hills behind
	for (let x = 0; x < COLS; x++) {
		const h1 = ridge(x + 30, 9, 40, 10) + 2;
		const h2 = ridge(x, 19, 24, 7);
		const t1 = Math.floor(horizon - h1);
		const t2 = Math.floor(horizon - h2);
		for (let y = t1; y < horizon; y++) put(x, y, M.hill1, y === t1 ? 0.25 : 0);
		for (let y = t2; y < horizon; y++) put(x, y, M.hill2, y === t2 ? 0.3 : 0);
	}
	// ground
	for (let y = horizon; y < ROWS; y++) {
		const c = grad(GROUND[m], (y - horizon) / (ROWS - horizon));
		for (let x = 0; x < COLS; x++)
			put(
				x,
				y,
				c,
				y === horizon ? 0.75 : y > horizon + 1 && y % 2 === 0 && hash(x, y, 9) > 0.965 ? 0.3 : 0
			);
	}
	// pond
	const px = Math.floor(COLS * 0.3);
	const py = horizon + 5;
	const pw = 22;
	const ph = 4;
	const W = WATER[m];
	for (let y = -ph; y <= ph; y++)
		for (let x = -pw; x <= pw; x++) {
			const e = (x * x) / (pw * pw) + (y * y) / (ph * ph);
			if (e < 1) {
				const flow = Math.floor(t * 0.004 + y * 3);
				const rip = (((x + flow) % 7) + 7) % 7 < 2 && hash(x, y, 4) > 0.3;
				put(
					px + x,
					py + y,
					rip ? W[1] : W[0],
					rip ? 0.3 : 0,
					rip && m === "night" ? G_SPARKLE : false
				);
			}
		}
	// grass tufts + flowers
	for (let x = 0; x < COLS; x += 2) {
		const hh = 1 + Math.floor(hash(x, 1, 21) * 3);
		const sway = Math.sin(t * 0.002 + x * 0.18) * 0.9 + Math.sin(t * 0.0033 + x * 0.05) * 0.5;
		if (Math.abs(x - px) < pw + 2) continue;
		for (let k = 1; k <= hh; k++)
			put(x + Math.round(sway * (k / hh) * 1.6), horizon - k, M.grass, 0.55);
		if (hash(x, 2, 22) > 0.88)
			put(
				x + Math.round(sway * 1.6),
				horizon - hh - 1,
				SUN[Math.floor(hash(x, 3, 23) * 4)]!,
				0.9,
				G_FLOWER
			);
	}
	// tree with an autumn canopy
	const tx = Math.floor(COLS * 0.62);
	const top = horizon - 28;
	for (let y = top + 9; y < horizon; y++) {
		put(tx, y, TRUNK_A, 0.9);
		put(tx + 1, y, TRUNK_B, 0.9);
	}
	for (const [x0, y0, x1, y1] of [
		[tx - 2, top + 13, tx - 4, top + 11],
		[tx + 3, top + 12, tx + 5, top + 10],
	] as const) {
		put(x0, y0, TRUNK_A, 0.8);
		put(x1, y1, TRUNK_A, 0.8);
	}
	const sw = Math.sin(t * 0.0017) * 1.1;
	(
		[
			[tx + 0.5, top + 7, 9.5],
			[tx - 7, top + 11, 6],
			[tx + 9, top + 10, 6],
			[tx + 2, top + 1.5, 5],
		] as const
	).forEach(([cx, cy, r], i) =>
		disc(cx + sw * (1 - i * 0.15), cy, r, (x, y, dd) => {
			const n = hash(x, y, 30 + i);
			const edge = dd / r;
			if (n > edge * 0.5) {
				const band = clamp(Math.floor(((y - top) / 24) * 4), 0, 3);
				const flick = Math.sin(t * 0.004 + x * 0.6 + y * 0.4) > 0.7 && edge > 0.7;
				put(x + (flick ? 1 : 0), y, SUN[band]!, 0.8 - edge * 0.3);
			}
		})
	);
	for (let i = 0; i < 6; i++) {
		const life = (t * 0.00035 + i * 0.17) % 1;
		put(
			tx + 2 + Math.sin(life * 9 + i) * 7 + life * 16,
			top + 6 + life * (horizon - top - 4),
			SUN[1 + (i % 3)]!,
			0.9,
			true
		);
	}
	// person + dog near the pond
	const fr = Math.floor(t / 420) % 2;
	const bob = Math.floor(t / 840) % 2;
	const map = PERSON_MAP(t);
	sprite(PERSON[fr]!, map, px + pw + 6, horizon - 11, 0.9);
	sprite(DOG[bob]!, map, px + pw + 13, horizon - 5, 0.85);
	// lantern glow on the ground around it
	disc(px + pw + 10.5, horizon - 5, 4.5, (x, y, dd) => {
		if (hash(x, y, 50) > dd / 4.5 && filled(x, y) && !isLit(x, y)) put(x, y, M.lanternGlow, 0);
	});
	flock(t, 6, 6);
	// fireflies at night
	if (m === "night")
		for (let i = 0; i < 14; i++) {
			const fx = hash(i, 1, 60) * COLS + Math.sin(t * 0.0007 + i) * 6;
			const fy = horizon - 2 - hash(i, 2, 60) * 14 + Math.sin(t * 0.0011 + i * 2) * 2;
			const pulse = Math.sin(t * 0.004 + i * 1.7);
			if (pulse > 0.3)
				put(fx, fy, FIREFLY, 0.9, 3.0 + ((pulse - 0.3) / 0.7) * 1.9, 0.8 + pulse * 0.6);
		}
}

// --- 2. SEA ------------------------------------------------------------------
// A setting sun with rays, waves, a sailboat, a pier lamp, gulls.

const SEA = {
	day: {
		ray: SUN[1],
		reflect: SUN,
		deep: h("#2c6bc0"),
		boat: h("#fafafa"),
		pierLamp: h("#f0b840"),
	},
	night: {
		ray: h("#d9c89a"),
		reflect: SUN,
		deep: h("#101a33"),
		boat: h("#d8d2c8"),
		pierLamp: h("#ffd15c"),
	},
} as const;
const PIER = h("#5a3a22");
const POLE = h("#4a4a4a");
const MOON_GLINT = h("#e8d9ae");
const LAMP_GLOW = h("#9a7a3a");

function sea(t: number): void {
	const horizon = Math.floor(ROWS * 0.6);
	const m = mode();
	const S = SEA[m];
	const W = WATER[m];
	skyFill(horizon);
	stars(t, horizon);
	const sx = COLS - 44;
	const sy = horizon - 1;
	const R = 15;
	// rays
	for (let r = R + 3; r < R + 22; r++) {
		const n = Math.floor((2 * Math.PI * r) / 2.2);
		for (let i = 0; i < n; i++) {
			const a = (i / n) * Math.PI * 2;
			const x = sx + Math.cos(a) * r;
			const y = sy + Math.sin(a) * r * 0.92;
			if (y > horizon - 1) continue;
			const spoke = 0.5 + 0.5 * Math.cos(a * 24 + t * 0.0009 + r * 0.2);
			const fall = 1 - (r - R - 3) / 19;
			const breath = 0.7 + 0.3 * Math.sin(t * 0.0016 - r * 0.35);
			if (spoke * fall * breath > 0.42 + bayer(Math.round(x), Math.round(y)) * 0.45)
				put(x, y, S.ray, 0.35 * fall + 0.1, m === "day" ? 1.6 + 1.0 * fall * breath : false);
		}
	}
	sunDisc(sx, sy, R, horizon);
	clouds(t, [
		[0.1, 8, 12],
		[0.4, 5, 8],
	]);
	// sea
	for (let y = horizon; y < ROWS; y++) {
		const depth = (y - horizon) / (ROWS - horizon);
		const speed = 0.0018 + depth * 0.003;
		const phase = Math.floor(t * speed + y * 2.3);
		const period = 9 + Math.floor(depth * 5);
		const base = mixHex(W[0], S.deep, depth);
		const band = clamp(Math.floor((1 - depth) * 4), 0, 3);
		const halfW = R * (0.95 - depth * 0.55) + 2 * Math.sin(t * 0.002 + y);
		for (let x = 0; x < COLS; x++) {
			const on = (x + phase) % period < 3 && y % 2 === 0;
			const underSun = Math.abs(x - sx) < halfW;
			if (underSun && on)
				put(
					x,
					y,
					m === "night" ? MOON_GLINT : S.reflect[band]!,
					0.55 - depth * 0.3,
					m === "night" ? 2.2 : 3.0 - depth * 0.8
				);
			else if (on && hash(x, y, 3) > 0.45) put(x, y, W[1], 0.22 + depth * 0.1);
			else put(x, y, base, y === horizon ? 0.6 : 0);
		}
	}
	// sparkles
	for (let y = horizon + 1; y < ROWS; y++)
		for (let x = 0; x < COLS; x++)
			if (hash(x, y, 11) > 0.996 && Math.sin(t * 0.006 + hash(x, y, 12) * 20) > 0.85)
				put(x, y, WHITE, 0.9, G_SPARKLE);
	// sailboat drifting and bobbing
	const bx = Math.floor(COLS * 0.35 + Math.sin(t * 0.00025) * 6);
	const by = horizon + 6 + Math.round(Math.sin(t * 0.0021) * 1);
	sprite(BOAT, { w: S.boat, n: TRUNK_B }, bx, by - 7, 0.9);
	// pier with a lamp on the left
	const pierY = horizon + 2;
	for (let x = 0; x < 22; x++) put(x, pierY, PIER, 0.85);
	for (let x = 2; x < 22; x += 5) {
		put(x, pierY + 1, PIER, 0.7);
		put(x, pierY + 2, PIER, 0.6);
	}
	for (let y = pierY - 7; y < pierY; y++) put(20, y, POLE, 0.8);
	put(
		20,
		pierY - 8,
		S.pierLamp,
		0.9,
		m === "night" ? lamp(t, 3) : G_DAYLAMP,
		m === "night" ? 2 : 0.6
	);
	if (m === "night")
		disc(20, pierY - 8, 3, (x, y, dd) => {
			if (dd > 0.5 && hash(x, y, 70) > dd / 3) put(x, y, LAMP_GLOW, 0);
		});
	for (let i = 0; i < 3; i++)
		bird(
			((t * 0.004 * (0.6 + i * 0.2) + i * 61) % (COLS + 20)) - 10,
			8 + i * 5 + Math.sin(t * 0.002 + i) * 1.5,
			t * 0.012 + i,
			0.5
		);
}

// --- 3. MOUNTAINS ------------------------------------------------------------
// Coloured ridges by depth, a river, a cabin with smoke, pines, a hawk.

const RIDGE_C = {
	day: [h("#b7a9d6"), h("#7f87b8"), h("#3f5f6e")],
	night: [h("#4b3b6e"), h("#2e2c58"), h("#1a2238")],
} as const;
const RIDGES = [
	{ seed: 101, scale: 30, amp: 20, lift: 0.2, alpha: 0.28, speed: 0.25, snow: 5, fade: 5 },
	{ seed: 202, scale: 22, amp: 16, lift: 0.1, alpha: 0.5, speed: 0.55, snow: 3, fade: 5 },
	{ seed: 303, scale: 15, amp: 11, lift: 0.0, alpha: 0.85, speed: 1, snow: 0, fade: 6 },
] as const;
const MTN = {
	day: { snow: h("#f4f6fa"), pine: h("#1f5a3c"), smoke: h("#d8d8d8"), floor: h("#2b3d45") },
	night: { snow: h("#dfe8ff"), pine: h("#0f2a24"), smoke: h("#6f6f7a"), floor: h("#0d131c") },
} as const;
const CABIN_WALL = h("#5a3a22");
const CABIN_DOOR = h("#3b2a1a");

function mountains(t: number): void {
	const base = Math.floor(ROWS * 0.92);
	const m = mode();
	const isNight = m === "night";
	const K = MTN[m];
	const W = WATER[m];
	const pan = t * 0.0009;
	skyFill(base);
	stars(t, base * 0.7);
	sunDisc(Math.floor(COLS * 0.8), Math.floor(ROWS * 0.3), 11);
	const RC = RIDGE_C[m];
	const tops = RIDGES.map(() => new Float32Array(COLS));
	RIDGES.forEach((r, i) => {
		const lit = RC[i]!;
		const shaded = mixHex(RC[i]!, BLACK, 0.25 * 0.6);
		const row = tops[i]!;
		for (let x = 0; x < COLS; x++) {
			const xs = x + pan * r.speed * 40;
			const hgt = ridge(xs, r.seed, r.scale, r.amp);
			const top = base - Math.floor(ROWS * r.lift) - hgt;
			row[x] = top;
			const shade = Math.sin((xs / r.scale) * 2.5) > 0 ? 1 : 0.75;
			for (let y = Math.floor(top); y <= base; y++) {
				const fromTop = y - top;
				const snowy =
					r.snow > 0 &&
					fromTop < r.snow &&
					hash(Math.round(xs), y, r.seed) > (fromTop / r.snow) * 0.9;
				const dens = fromTop < 1 ? 1 : Math.max(0.05, 0.6 - fromTop / r.fade);
				const c = snowy ? K.snow : shade === 1 ? lit : shaded;
				put(
					x,
					y,
					c,
					snowy || bayer(x, y) < dens ? (snowy ? 0.95 : r.alpha * shade) : 0,
					snowy && fromTop < 2 && bayer(x, y) < 0.55 - fromTop * 0.25 ? G_SNOWCAP : false
				);
			}
		}
	});
	const front = tops[2]!;
	// pines on the front ridge
	for (let x = 6; x < COLS; x += 9) {
		const top = front[x]!;
		if (!top) continue;
		const hh = 4 + Math.floor(hash(x, 5, 88) * 3);
		for (let k = 0; k < hh; k++)
			for (let dx = -Math.floor(k / 2); dx <= Math.floor(k / 2); dx++)
				put(x + dx, top - hh + k + 1, K.pine, 0.85);
	}
	// river
	for (let y = base - 10; y < ROWS; y++) {
		const depth = (y - (base - 10)) / (ROWS - base + 10);
		const rx = COLS * 0.6 + Math.sin(y * 0.35 + 1) * 5 + depth * 8;
		const w = 1 + depth * 7;
		const flow = Math.floor(t * 0.006 + y * 0.9);
		for (let x = Math.floor(rx - w); x <= Math.ceil(rx + w); x++) {
			if (x >= 0 && x < COLS && y < front[x]! + 2 && y < base - 2) continue;
			const on = (((x - flow) % 5) + 5) % 5 < 2;
			put(x, y, on ? W[1] : W[0], on ? 0.9 : 0.45, on && isNight ? G_SPARKLE : false);
		}
	}
	// cabin with a lit window and smoke
	const cx = Math.floor(COLS * 0.3);
	const cy = Math.floor(front[clamp(cx, 0, COLS - 1)] ?? base) - 6;
	sprite(
		CABIN,
		{
			n: CABIN_WALL,
			D: CABIN_DOOR,
			y: [LANTERN, 0.9, isNight ? lamp(t, 5) : G_DAYLAMP, 0],
		},
		cx,
		cy,
		0.9
	);
	// the golden house glow: a soft halo around the lit window (HDR only)
	if (isNight) {
		softGlow(cx + 2, cy + 4, SOFT_CABIN);
		softGlow(cx + 2, cy + 5, SOFT_CABIN);
	}
	for (let i = 0; i < 5; i++) {
		const life = (t * 0.0005 + i * 0.2) % 1;
		put(cx + 5 + Math.sin(life * 7 + i) * 1.5, cy - 1 - life * 9, K.smoke, 0.4 * (1 - life));
	}
	for (let x = 0; x < COLS; x++) put(x, base + 1, K.floor, 0.6);
	const a = t * 0.0006;
	bird(COLS * 0.5 + Math.cos(a) * 24, ROWS * 0.28 + Math.sin(a) * 6, t * 0.008, 0.7);
}

// --- registry ----------------------------------------------------------------

const SCENES: Record<PixelSceneName, (t: number) => void> = { alpine, meadow, sea, mountains };
const PAINTERS = new Map<PixelSceneName, ScenePainter>();

/** The painter for a scene; an unknown name falls back to alpine. */
export function getScenePainter(name: PixelSceneName): ScenePainter {
	const key: PixelSceneName = Object.prototype.hasOwnProperty.call(SCENES, name) ? name : "alpine";
	let p = PAINTERS.get(key);
	if (!p) {
		const fn = SCENES[key];
		p = (t, g, isNight) => {
			G = g;
			COLS = g.cols;
			ROWS = g.rows;
			NIGHT = isNight;
			g.copyW = COLS * COPY_W;
			g.copyH = ROWS * COPY_H;
			if (COLS > 0 && ROWS > 0) fn(t);
		};
		PAINTERS.set(key, p);
	}
	return p;
}

/// <reference types="@webgpu/types" />
/**
 * PixelScene HDR layer — framework-free, byte-identical in the Svelte, React
 * and Vue trees (see shared-cores.json).
 *
 * The picture is painted in a 2D canvas, which stops at SDR white. This module
 * lays a WebGPU canvas over it (`rgba16float`, `colorSpace: "srgb"`,
 * `toneMapping: { mode: "extended" }`) and redraws every cell whose glow is
 * above zero as a hard square at `glow ×` its colour, alpha 1: one instanced
 * quad per cell, no blur, no falloff term in the shader. Halos are made of
 * cells by `pixelHalos` in the core.
 *
 * Encoding: the canvas reads its values as extended (gamma-encoded) sRGB, so
 * each channel is sent as `encodeExt(srgbToLinear(c) × glow)`, computed on
 * the CPU. A glow of exactly 1 reproduces the 2D dot.
 *
 * One GPUDevice per page, reference-counted across instances; each instance
 * owns its context, uniform, instance buffer and bind group. Nothing touches
 * `window` or `navigator` at import.
 */


/** SDR white ≈ 203 nits; 1000 nits / 203 ≈ 4.9. Every glow is clamped to it. */
export const PIXEL_SCENE_HDR_PEAK = 4.9;

/**
 * A lost device usually comes back (GPU process restarted, driver reset, tab
 * woken from a discarded state). The components start the layer again after
 * `PIXEL_SCENE_HDR_RESTART_MS × attempt`, up to `PIXEL_SCENE_HDR_RESTARTS`
 * times per mount, before dropping the HDR canvas for good.
 */
export const PIXEL_SCENE_HDR_RESTARTS = 3;
export const PIXEL_SCENE_HDR_RESTART_MS = 600;

/** Floats per instance: `x0, y0, soft radius px, 0, r, g, b, 1`. */
const FPI = 8;
const START_CAPACITY = 4096;
const FORMAT = "rgba16float" as GPUTextureFormat;

const WGSL = /* wgsl */ `
struct Frame { size: vec2f, dot: f32, pad: f32 };
@group(0) @binding(0) var<uniform> frame: Frame;
struct In { @location(0) cell: vec4f, @location(1) colour: vec4f };
struct Out { @builtin(position) pos: vec4f, @location(0) colour: vec4f };
struct Out2 { @builtin(position) pos: vec4f, @location(0) colour: vec4f, @location(1) p: vec2f, @location(2) cell: vec4f };
@vertex fn vs(@builtin(vertex_index) vi: u32, inst: In) -> Out2 {
	let corners = array<vec2f, 6>(vec2f(0, 0), vec2f(1, 0), vec2f(0, 1), vec2f(0, 1), vec2f(1, 0), vec2f(1, 1));
	// a soft cell (cell.z > 0, px) widens its quad to carry its halo
	let reach = select(0.0, inst.cell.z * 4.0 + 1.0, inst.cell.z > 0.0);
	let p = inst.cell.xy - vec2f(reach) + corners[vi] * (frame.dot + 2.0 * reach);
	var o: Out2;
	o.pos = vec4f(p.x / frame.size.x * 2.0 - 1.0, 1.0 - p.y / frame.size.y * 2.0, 0.0, 1.0);
	o.colour = inst.colour;
	o.p = p;
	o.cell = inst.cell;
	return o;
}
// a hard square at the pre-encoded colour; soft cells (house windows) also get
// the first prototype's golden halo, exp(-d / radius) around the square
@fragment fn fs(o: Out2) -> @location(0) vec4f {
	let half = vec2f(frame.dot * 0.5);
	let q = abs(o.p - (o.cell.xy + half)) - half;
	let d = length(max(q, vec2f(0.0)));
	let core = select(0.0, 1.0, d <= 0.001);
	let h = select(0.0, exp(-d / max(o.cell.z, 0.001)) * 0.55, o.cell.z > 0.0);
	let v = core + h * (1.0 - core);
	return vec4f(o.colour.rgb * v, max(core, clamp(h * 0.25, 0.0, 1.0)));
}
`;

/**
 * Sync and SSR-safe: WebGPU is exposed and the display reports
 * `(dynamic-range: high)`. Decides whether the HDR canvas is rendered at all.
 */
export function pixelSceneHdrAvailable(): boolean {
	try {
		if (typeof navigator === "undefined" || typeof window === "undefined") return false;
		if (!(navigator as Navigator & { gpu?: GPU }).gpu) return false;
		return (
			typeof window.matchMedia === "function" && window.matchMedia("(dynamic-range: high)").matches
		);
	} catch {
		return false;
	}
}

/**
 * Two HDR looks, kept side by side to compare:
 * - `calibrated`: `colorSpace: "srgb"`, each channel sent as
 *   `encodeExt(linear(c) × glow)`, so a glow of 1 is the 2D dot exactly and
 *   a glow of 4.9 is 4.9 × SDR white;
 * - `vivid`: the prototype's transfer, `colorSpace: "display-p3"`, each channel
 *   sent as `linear(c) × g` with `g = 1 + (glow − 1) × VIVID_SCALE`. The canvas
 *   reads that as encoded, so lights land far hotter (lamps reach the panel
 *   peak) and colours more saturated; the scale brings the calibrated levels
 *   back to the prototype's.
 */
export type PixelSceneHdrLook = "calibrated" | "vivid";
export const PIXEL_SCENE_HDR_LOOKS: readonly PixelSceneHdrLook[] = ["calibrated", "vivid"];
/** Maps the calibrated glow levels onto the prototype's (star 3.5 → 2.1, sun 4.9 → 2.8). */
export const VIVID_SCALE = 0.45;

/** One channel (0–255) at `glow ×` SDR, encoded for the canvas of `look`. */
export function encodeGlowChannel(
	c8: number,
	glow: number,
	look: PixelSceneHdrLook = "calibrated"
): number {
	const g = Math.min(PIXEL_SCENE_HDR_PEAK, Math.max(0, glow));
	if (look === "vivid") return srgbToLinear(c8) * (g > 0 ? 1 + (g - 1) * VIVID_SCALE : 0);
	return encodeExt(srgbToLinear(c8) * g);
}

export interface PixelSceneHdr {
	/** Draws the HDR squares for one painted frame. */
	render(frame: PixelSceneFrame): void;
	destroy(): void;
	/** Resolves when the shared device is lost; the 2D picture carries on. */
	readonly lost: Promise<void>;
	/** Instances drawn by the last `render` (diagnostics, tests). */
	readonly count: number;
}

// --- one device per page -----------------------------------------------------

interface SharedDevice {
	device: Promise<GPUDevice | null>;
	refs: number;
	onLost: Set<() => void>;
}

let shared: SharedDevice | null = null;
const PIPELINES = new WeakMap<GPUDevice, GPURenderPipeline>();

function acquire(gpu: GPU): SharedDevice {
	if (!shared) {
		const s: SharedDevice = { device: Promise.resolve(null), refs: 0, onLost: new Set() };
		s.device = (async () => {
			const adapter = await gpu.requestAdapter();
			if (!adapter) return null;
			const device = await adapter.requestDevice();
			void device.lost.then(() => {
				if (shared === s) shared = null;
				for (const fn of [...s.onLost]) fn();
				s.onLost.clear();
			});
			return device;
		})().catch(() => null);
		shared = s;
	}
	shared.refs++;
	return shared;
}

function release(s: SharedDevice): void {
	s.refs--;
	if (s.refs > 0) return;
	if (shared === s) shared = null;
	s.onLost.clear();
	void s.device.then((d) => d?.destroy());
}

function pipelineFor(device: GPUDevice): GPURenderPipeline {
	let p = PIPELINES.get(device);
	if (p) return p;
	const module = device.createShaderModule({ code: WGSL });
	p = device.createRenderPipeline({
		layout: "auto",
		vertex: {
			module,
			entryPoint: "vs",
			buffers: [
				{
					arrayStride: FPI * 4,
					stepMode: "instance",
					attributes: [
						{ shaderLocation: 0, offset: 0, format: "float32x4" },
						{ shaderLocation: 1, offset: 16, format: "float32x4" },
					],
				},
			],
		},
		fragment: {
			module,
			entryPoint: "fs",
			targets: [
				{
					format: FORMAT,
					blend: {
						color: { srcFactor: "one", dstFactor: "one", operation: "max" },
						alpha: { srcFactor: "one", dstFactor: "one", operation: "max" },
					},
				},
			],
		},
		primitive: { topology: "triangle-list" },
	});
	PIPELINES.set(device, p);
	return p;
}

/** Next power of two ≥ n, at least the start capacity. */
export function hdrCapacityFor(n: number): number {
	let c = START_CAPACITY;
	while (c < n) c *= 2;
	return c;
}

/**
 * Starts the layer on `canvas`. Resolves null when WebGPU, the adapter, the
 * context or extended tone mapping is missing; never throws.
 */
export async function startPixelSceneHdr(
	canvas: HTMLCanvasElement,
	look: PixelSceneHdrLook = "calibrated"
): Promise<PixelSceneHdr | null> {
	if (!pixelSceneHdrAvailable()) return null;
	const gpu = (navigator as Navigator & { gpu?: GPU }).gpu;
	if (!gpu) return null;
	const s = acquire(gpu);
	let held = true;
	const drop = () => {
		if (held) {
			held = false;
			release(s);
		}
	};
	try {
		const device = await s.device;
		if (!device) {
			drop();
			return null;
		}
		const context = canvas.getContext("webgpu") as GPUCanvasContext | null;
		if (!context) {
			drop();
			return null;
		}
		context.configure({
			device,
			format: FORMAT,
			alphaMode: "premultiplied",
			colorSpace: look === "vivid" ? "display-p3" : "srgb",
			toneMapping: { mode: "extended" },
		} as GPUCanvasConfiguration);
		let extended = false;
		try {
			const applied = context.getConfiguration?.() as
				| (GPUCanvasConfiguration & { toneMapping?: { mode?: string } })
				| null;
			extended = applied?.toneMapping?.mode === "extended";
		} catch {
			extended = false;
		}
		if (!extended) {
			try {
				context.unconfigure();
			} catch {
				// nothing to undo
			}
			drop();
			return null;
		}

		const pipeline = pipelineFor(device);
		const uniform = device.createBuffer({
			size: 16,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
		});
		const uniformData = new Float32Array(4);
		const bindGroup = device.createBindGroup({
			layout: pipeline.getBindGroupLayout(0),
			entries: [{ binding: 0, resource: { buffer: uniform } }],
		});
		let capacity = START_CAPACITY;
		let data = new Float32Array(capacity * FPI);
		let instances = device.createBuffer({
			size: data.byteLength,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
		});
		let destroyed = false;
		let count = 0;

		let resolveLost: () => void = () => {};
		const lost = new Promise<void>((r) => {
			resolveLost = r;
		});
		const onLost = () => {
			destroyed = true;
			resolveLost();
		};
		s.onLost.add(onLost);

		const layer: PixelSceneHdr = {
			get lost() {
				return lost;
			},
			get count() {
				return count;
			},
			render(frame) {
				if (destroyed || frame.width <= 0 || frame.height <= 0) return;
				if (canvas.width !== frame.width) canvas.width = frame.width;
				if (canvas.height !== frame.height) canvas.height = frame.height;
				const rendering = frame.pixelated ? "pixelated" : "";
				if (canvas.style && canvas.style.imageRendering !== rendering)
					canvas.style.imageRendering = rendering;
				const { cols, rows, color, glow, hcol, cellCss, dpr } = frame;
				const soft = frame.soft;
				const n = cols * rows;
				let k = 0;
				for (let y = 0; y < rows; y++) {
					const oy = Math.round(y * cellCss * dpr);
					for (let x = 0; x < cols; x++) {
						const i = y * cols + x;
						if (i >= n) break;
						const g = glow[i]!;
						if (!(g > 0)) continue;
						const h = hcol[i]!;
						const c = h >= 0 ? h : color[i]!;
						if (c < 0) continue;
						if (k >= capacity) {
							capacity = hdrCapacityFor(k + 1);
							const next = new Float32Array(capacity * FPI);
							next.set(data);
							data = next;
							instances.destroy();
							instances = device.createBuffer({
								size: data.byteLength,
								usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
							});
						}
						const o = k * FPI;
						data[o] = Math.round(x * cellCss * dpr);
						data[o + 1] = oy;
						data[o + 2] = soft ? soft[i]! * cellCss * dpr : 0;
						data[o + 3] = 0;
						data[o + 4] = encodeGlowChannel((c >> 16) & 255, g, look);
						data[o + 5] = encodeGlowChannel((c >> 8) & 255, g, look);
						data[o + 6] = encodeGlowChannel(c & 255, g, look);
						data[o + 7] = 1;
						k++;
					}
				}
				count = k;
				uniformData[0] = frame.width;
				uniformData[1] = frame.height;
				uniformData[2] = frame.size;
				uniformData[3] = 0;
				try {
					device.queue.writeBuffer(uniform, 0, uniformData);
					if (k) device.queue.writeBuffer(instances, 0, data, 0, k * FPI);
					const encoder = device.createCommandEncoder();
					const pass = encoder.beginRenderPass({
						colorAttachments: [
							{
								view: context.getCurrentTexture().createView(),
								clearValue: { r: 0, g: 0, b: 0, a: 0 },
								loadOp: "clear",
								storeOp: "store",
							},
						],
					});
					if (k) {
						pass.setPipeline(pipeline);
						pass.setBindGroup(0, bindGroup);
						pass.setVertexBuffer(0, instances);
						pass.draw(6, k);
					}
					pass.end();
					device.queue.submit([encoder.finish()]);
				} catch {
					// a lost or reconfigured context: the next frame tries again
				}
			},
			destroy() {
				if (destroyed && !held) return;
				destroyed = true;
				s.onLost.delete(onLost);
				try {
					context.unconfigure();
				} catch {
					// already gone
				}
				try {
					uniform.destroy();
					instances.destroy();
				} catch {
					// device already lost
				}
				drop();
			},
		};
		return layer;
	} catch {
		drop();
		return null;
	}
}

export type { PixelSceneName };

/**
 * PixelScene — an animated pixel-art landscape on a dot grid.
 *
 * At rest only sparse ink dots and the lit cells show; a round lens that
 * follows the pointer reveals the picture in full colour, with a dithered
 * rim. Day and night are two complete palettes. On HDR displays the lit
 * cells (sun, moon, windows, stars, fireflies, the lens field) are redrawn
 * as hard squares brighter than SDR white in a WebGPU layer.
 *
 * The engine, the scenes and the HDR layer live in three framework-free
 * cores; this file owns the markup and pushes props into the engine.
 */
export interface PixelSceneProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	/** Which landscape to paint */
	scene?: PixelSceneName;
	/** Night palette (stars, moon, lit windows) instead of day. Never changed by the component. */
	night?: boolean;
	/** Grid pitch in CSS px (clamped 4–32; grows on very large boxes) */
	cell?: number;
	/** Square dot edge in CSS px, at most `cell` */
	dot?: number;
	/** Show full colour under a round lens that follows the pointer */
	lens?: boolean;
	/** Lens radius in cells */
	lensRadius?: number;
	/** On HDR displays, draw lit cells brighter than SDR white in a WebGPU layer */
	hdr?: boolean;
	/** HDR rendering: `calibrated` (glow 1 = the SDR dot, sRGB) or `vivid` (the prototype's hotter, display-p3 look) */
	hdrLook?: PixelSceneHdrLook;
	/** Colour of the resting dots; any CSS colour, `currentColor` resolved on the host */
	ink?: string;
	/** Freeze the scene's animations (the lens still follows the pointer) */
	paused?: boolean;
	/** Animate a change of `night` as a dithered wave from the sun (never under reduced motion) */
	wave?: boolean;
	/** `[day, night]` background painted by the scene itself; the wave carries it. Default: transparent */
	surfaces?: readonly [day: string, night: string];
	/** `[day, night]` dot colours, swapped by the wave; overrides `ink` */
	inks?: readonly [day: string, night: string];
	/** Additional classes on the host — give it a height */
	className?: string;
	/** Copy rendered above the picture */
	children?: ReactNode;
}

/** The options the engine is created with, read once at creation time. */
interface CreateProps {
	scene: PixelSceneName;
	night: boolean;
	cell: number;
	dot: number;
	lens: boolean;
	lensRadius: number;
	ink: string;
	paused: boolean;
	wave: boolean;
	surfaces: readonly [string, string] | null;
	inks: readonly [string, string] | null;
}

export const PixelScene = forwardRef<HTMLDivElement, PixelSceneProps>(function PixelScene(
	{
		scene = "alpine",
		night = false,
		cell = 5,
		dot = 4,
		lens = true,
		lensRadius = 21,
		hdr = true,
		hdrLook = "calibrated",
		ink = "currentColor",
		paused = false,
		wave = true,
		surfaces,
		inks,
		className,
		children,
		...restProps
	},
	forwardedRef
) {
	// The nodes, not refs: the mount effect is keyed on them, so it runs the
	// moment both exist rather than racing the first commit.
	const [host, hostRef] = useElementRef<HTMLDivElement>();
	const [canvas, canvasRef] = useElementRef<HTMLCanvasElement>();
	const [hdrCanvas, hdrCanvasRef] = useElementRef<HTMLCanvasElement>();
	const composedHostRef = useComposedRefs<HTMLDivElement>(forwardedRef, hostRef);

	/** Plain ref on purpose: nothing rendered depends on the engine. */
	const engineRef = useRef<PixelSceneEngine | null>(null);
	const [engineReady, setEngineReady] = useState(false);
	/** False on the server and the first client render: the HDR canvas appears only after mount. */
	const [hdrCapable, setHdrCapable] = useState(false);
	const [hdrOn, setHdrOn] = useState(false);
	/** Bumped to start the HDR layer again after a device loss; the effect below depends on it. */
	const [hdrRun, setHdrRun] = useState(0);
	const hdrRestarts = useRef(0);

	// The Svelte source creates the engine in `onMount` from `untrack`ed props:
	// the creation reads the current values without becoming a dependency.
	const createProps = useLiveRef<CreateProps>({
		scene,
		night,
		cell,
		dot,
		lens,
		lensRadius,
		ink,
		paused,
		wave,
		surfaces: surfaces ?? null,
		inks: inks ?? null,
	});

	useEffect(() => {
		if (!host || !canvas) return;
		const p = createProps.current;
		const engine = createPixelScene(
			{ host, canvas },
			{
				painter: getScenePainter(p.scene),
				night: p.night,
				cell: p.cell,
				dot: p.dot,
				lens: p.lens,
				lensRadius: p.lensRadius,
				ink: p.ink,
				paused: p.paused,
				wave: p.wave,
				surfaces: p.surfaces,
				inks: p.inks,
			}
		);
		engineRef.current = engine;
		setEngineReady(engine !== null);
		return () => {
			engine?.destroy();
			engineRef.current = null;
			setEngineReady(false);
		};
	}, [host, canvas, createProps]);

	// --- live props: each effect pushes its own keys; the engine ignores absent ones

	useEffect(() => {
		engineRef.current?.setOptions({ painter: getScenePainter(scene), night });
	}, [scene, night, engineReady]);

	useEffect(() => {
		engineRef.current?.setOptions({ cell, dot });
	}, [cell, dot, engineReady]);

	// Tuples by value: a new array with the same colours is no change. The key is
	// JSON so a colour holding a newline or a quote cannot split or collide; the
	// engine gets the original tuples from the live ref, never a re-split string.
	const surfacesKey = surfaces ? JSON.stringify(surfaces) : "";
	const inksKey = inks ? JSON.stringify(inks) : "";
	useEffect(() => {
		engineRef.current?.setOptions({
			lens,
			lensRadius,
			ink,
			paused,
			wave,
			surfaces: createProps.current.surfaces,
			inks: createProps.current.inks,
		});
	}, [lens, lensRadius, ink, paused, wave, surfacesKey, inksKey, engineReady, createProps]);

	// HDR: decided after mount only, so SSR and hydration render the 2D canvas alone.
	useEffect(() => {
		setHdrCapable(hdr && pixelSceneHdrAvailable());
	}, [hdr]);

	useEffect(() => {
		const engine = engineRef.current;
		if (!hdrCanvas || !engineReady || !hdrCapable || !engine) return;
		let cancelled = false;
		let stop: (() => void) | null = null;
		let retry: ReturnType<typeof setTimeout> | null = null;
		// A lost device usually comes back (GPU process restarted, driver reset):
		// start again after a growing pause, a few times, before giving the layer up.
		const restart = () => {
			if (hdrRestarts.current >= PIXEL_SCENE_HDR_RESTARTS) {
				setHdrCapable(false);
				return;
			}
			hdrRestarts.current++;
			retry = setTimeout(() => {
				retry = null;
				setHdrRun((n) => n + 1);
			}, PIXEL_SCENE_HDR_RESTART_MS * hdrRestarts.current);
		};
		void startPixelSceneHdr(hdrCanvas, hdrLook).then((layer) => {
			if (cancelled || engineRef.current !== engine) {
				layer?.destroy();
				return;
			}
			if (!layer) {
				// Nothing to start on the first try (no adapter, tone mapping refused): give
				// up at once. During a restart the GPU may still be on its way back.
				if (hdrRestarts.current === 0) setHdrCapable(false);
				else restart();
				return;
			}
			engine.setOptions({ onFrame: (frame) => layer.render(frame) });
			setHdrOn(true);
			stop = () => {
				engine.setOptions({ onFrame: null });
				layer.destroy();
				setHdrOn(false);
			};
			void layer.lost.then(() => {
				if (cancelled) return;
				stop?.();
				stop = null;
				restart();
			});
		});
		return () => {
			cancelled = true;
			stop?.();
			stop = null;
			if (retry !== null) clearTimeout(retry);
		};
		// hdrRun is read by no line above: it re-runs the effect after a device loss.
	}, [hdrCanvas, engineReady, hdrCapable, hdrRun, hdrLook]);

	return (
		<div
			ref={composedHostRef}
			className={cn("pixel-scene relative overflow-hidden", className)}
			data-scene={scene}
			data-night={night ? "" : undefined}
			data-hdr={hdrOn ? "" : undefined}
			{...restProps}
		>
			<canvas
				ref={canvasRef}
				className="pointer-events-none absolute inset-0 block h-full w-full"
				aria-hidden="true"
			/>
			{hdrCapable ? (
				// Lit cells above SDR white, over the 2D picture, on HDR displays only.
				<canvas
					ref={hdrCanvasRef}
					className="pixel-scene__hdr pointer-events-none absolute inset-0 block h-full w-full"
					aria-hidden="true"
				/>
			) : null}
			{children != null ? (
				<div className="pixel-scene__content relative z-[1] h-full w-full">{children}</div>
			) : null}
		</div>
	);
});

export default PixelScene


demo.tsx
import { useState } from "react";
import { PixelScene } from "@/components/ui/fancy-pixel-scene";

export default function PixelSceneDemo() {
	// The component never changes `night`: the page owns it. A click anywhere on the
	// picture flips it, and the button gives keyboard users the same switch.
	const [night, setNight] = useState(false);

	return (
		<PixelScene
			scene="alpine"
			night={night}
			onClick={() => setNight((n) => !n)}
			className="border-foreground/10 text-foreground h-[340px] w-[48rem] max-w-full cursor-pointer rounded-2xl border"
		>
			<div className="pointer-events-none absolute top-5 left-5 max-w-[460px] pr-5 sm:top-9 sm:left-9">
				<p className="text-muted-foreground font-mono text-[11px] tracking-[0.2em] uppercase">
					Season notes · {night ? "After dark" : "Morning"}
				</p>
				<h3 className="mt-2 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
					First snow on the ridge
				</h3>
				<p className="text-muted-foreground mt-3 hidden max-w-sm text-sm leading-relaxed sm:block">
					Move across the picture to see it through the lens. Click anywhere to let the night fall.
				</p>
				<button
					type="button"
					aria-pressed={night}
					className="border-foreground/20 bg-background/70 hover:bg-background focus-visible:ring-ring pointer-events-auto mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
					onClick={(event) => {
						event.stopPropagation();
						setNight((n) => !n);
					}}
				>
					<span className={`size-2 rounded-full ${night ? "bg-[#ffd15c]" : "bg-foreground/30"}`} aria-hidden="true"></span>
					Night
				</button>
			</div>
		</PixelScene>
	);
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
