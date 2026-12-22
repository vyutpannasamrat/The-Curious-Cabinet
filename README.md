# The Curious Cabinet

An interactive showcase of **39 UI/UX components** built with Next.js 16 (Turbopack), TypeScript, Tailwind CSS v4, shadcn, WebGL, Three.js, GSAP, Lenis, and Framer Motion — curated by **Bellamkonda Vyutpanna Samrat**.

## Structure

- `web/` — Production Next.js application featuring:
  - Unified single-page showcase (`/`) with lazy-loaded views (`next/dynamic`), idle + hover/focus chunk preloading, `Lenis` + `ScrollTrigger` sync, per-view `ShowcaseErrorBoundary`, View Transitions, copy-link, and fullscreen controls.
  - 39 standalone routes (one per component) and standalone Docker packaging (`Dockerfile`, `docker-compose.yml`).
- `ui prompts/` — Original prompt collection and component ordering (`SERIES OF PROMPTS.md`).

## Running Locally

```bash
cd web
npm install
npm run dev
```

For production standalone mode:

```bash
cd web
npm run build
PORT=3001 npm run start:standalone
```

Or with Docker:

```bash
cd web
docker compose up --build
```

Open `http://localhost:3001` (or `http://localhost:3000` in dev mode).

## Keyboard Shortcuts

- `G` — Toggle searchable 39-component directory
- `Alt + ← / →` — Previous / next component
- `Home` / `End` — Jump to first (`01`) / last (`39`) component
- `0`–`9` — Quick-jump to views `01`–`10`

## Included Components (01–39)

01. Hero Scrub (`Ferrari Amalfi`) · 02. Liquid Checkout · 03. Helix Ribbon · 04. Samrat Hero · 05. Squeeze Carousel · 06. Inkwell Comic · 07. Glass Folders · 08. Folder Lookbook · 09. Morph Card · 10. 3D Glass Hero · 11. Edge Blur Marquee · 12. Arrival Palace · 13. Particle Agent · 14. Stone House · 15. Lazy Float Pool · 16. Pixel Swarm · 17. Arc Gallery · 18. Editorial Showcase · 19. Fluid Type (`Vyutpanna Samrat`) · 20. Spotlight Reveal · 21. 3D Card Carousel · 22. Avatar Stack · 23. Bloom Garden · 24. Window Seat · 25. Frozen Session · 26. Loader Set · 27. Orbit Hero · 28. Padlock OTP · 29. Smoke Wind Footer (`SAMRAT`) · 30. ToyBox Drive (`SAMRAT`) · 31. Mascot Wave Split · 32. Nimbu Mirchi 3D · 33. Samrat Portfolio II · 34. Pixel Scene · 35. Local Search Ticket · 36. Spider Crawler · 37. Aperture 3D Lens · 38. Receipt Printer · 39. Glyph Voice Input
