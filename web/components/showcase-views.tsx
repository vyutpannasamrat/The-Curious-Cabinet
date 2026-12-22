"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import { HeroScrub } from "@/components/ui/hero-scrub";
import type { SqueezeSlide } from "@/components/ui/carousel-squeeze";
import type { ArcItem } from "@/components/ui/arc-gallery";

function ViewFallback() {
  return (
    <div
      className="flex min-h-screen w-full items-center justify-center bg-neutral-950"
      aria-busy="true"
      aria-label="Loading view"
    >
      <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs tracking-widest text-white/55 uppercase">
        <span className="size-1.5 animate-pulse rounded-full bg-white/70" />
        Loading
      </div>
    </div>
  );
}

const loadLiquidCheckout = () =>
  import("@/components/ui/liquid-glass-checkout").then((m) => m.LiquidCheckout);
const loadHelixRibbonHero = () => import("@/components/ui/helix-ribbon-hero");
const loadSqueezeCarousel = () =>
  import("@/components/ui/carousel-squeeze").then((m) => m.SqueezeCarousel);
const loadEliasDemo = () =>
  import("@/components/demos/elias-demo").then((m) => m.EliasDemo);
const loadInkwellScrollComic = () =>
  import("@/components/ui/inkwell-scroll-comic").then((m) => m.InkwellScrollComic);
const loadGlassFolder = () => import("@/components/ui/glass-folder-cards");
const loadFrostedFolderLookbook = () =>
  import("@/components/ui/frosted-folder-lookbook").then((m) => m.FrostedFolderLookbook);
const loadReadingMorphCard = () => import("@/components/ui/reading-morph-card");
const loadGlassCubeView = () =>
  import("@/components/demos/glass-cube-view").then((m) => m.GlassCubeViewInner);
const loadEdgeBlurMarqueeHero = () => import("@/components/ui/edge-blur-marquee-hero");
const loadArrivalPalaceScroll = () =>
  import("@/components/ui/arrival-palace-scroll").then((m) => m.ArrivalPalaceScroll);
const loadParticleAgentView = () =>
  import("@/components/demos/particle-agent-view").then((m) => m.ParticleAgentViewInner);
const loadStoneHouseScrollHero = () =>
  import("@/components/ui/stone-house-scroll-hero").then((m) => m.StoneHouseScrollHero);
const loadLazyFloatPool = () => import("@/components/ui/lazy-float-pool");
const loadPixelSwarmDropdown = () => import("@/components/ui/pixel-swarm-dropdown");
const loadArcGallery = () => import("@/components/ui/arc-gallery").then((m) => m.ArcGallery);
const loadEditorialColumnShowcase = () =>
  import("@/components/ui/editorial-column-showcase").then((m) => m.EditorialColumnShowcase);
const loadFluidType = () => import("@/components/ui/fluid-type").then((m) => m.FluidType);
const loadSpotlightRevealHero = () =>
  import("@/components/ui/spotlight-reveal-hero").then((m) => m.SpotlightRevealHero);
const loadCardCarousel = () =>
  import("@/components/ui/3d-card-carousel").then((m) => m.Component);
const loadAvatarStack = () =>
  import("@/components/ui/xevrion-avatar-stack").then((m) => m.default);
const loadBloomGestureGarden = () =>
  import("@/components/ui/bloom-gesture-garden").then((m) => m.BloomGestureGarden);
const loadWindowSeat = () =>
  import("@/components/ui/cinematic-travel-hero-window-seat").then((m) => m.WindowSeat);
const loadFrozenSessionDemo = () =>
  import("@/components/demos/frozen-session-demo").then((m) => m.default);
const loadLoaderSet = () =>
  import("@/components/ui/xevrion-loader-set").then((m) => m.default);
const loadOrbitHeroDemo = () =>
  import("@/components/demos/orbit-cards-hero-demo").then((m) => m.default);
const loadPadlockOtpDemo = () =>
  import("@/components/demos/padlock-otp-demo").then((m) => m.default);
const loadSmokeWindFooter = () =>
  import("@/components/ui/smoke-wind-footer").then((m) => m.default);
const loadToyboxDriveWorld = () =>
  import("@/components/ui/toybox-drive-world").then((m) => m.ToyboxDriveWorld);
const loadMascotWaveSplitDemo = () =>
  import("@/components/demos/mascot-wave-split-demo").then((m) => m.default);
const loadNimbuMirchiDemo = () =>
  import("@/components/demos/nimbu-mirchi-demo").then((m) => m.default);
const loadHenryDemo = () =>
  import("@/components/demos/henry-demo").then((m) => m.default);
const loadPixelSceneDemo = () =>
  import("@/components/demos/fancy-pixel-scene-demo").then((m) => m.default);
const loadLocalSearchTicket = () =>
  import("@/components/ui/local-search-ticket").then((m) => m.default);
const loadSpiderCrawler = () =>
  import("@/components/ui/spider-crawler").then((m) => m.SpiderCrawler);
const loadAperture = () =>
  import("@/components/ui/aperture-scroll-driven-3d-lens").then((m) => m.Aperture);
const loadReceiptPrinter = () =>
  import("@/components/ui/receipt-printer").then((m) => m.ReceiptPrinter);
const loadGlyphMoundVoiceInput = () =>
  import("@/components/ui/glyph-mound-voice-input").then((m) => m.default);

const LiquidCheckout = dynamic(loadLiquidCheckout, { ssr: false, loading: () => <ViewFallback /> });
const HelixRibbonHero = dynamic(loadHelixRibbonHero, { ssr: false, loading: () => <ViewFallback /> });
const SqueezeCarousel = dynamic(loadSqueezeCarousel, { ssr: false, loading: () => <ViewFallback /> });
const EliasDemo = dynamic(loadEliasDemo, { ssr: false, loading: () => <ViewFallback /> });
const InkwellScrollComic = dynamic(loadInkwellScrollComic, { ssr: false, loading: () => <ViewFallback /> });
const GlassFolder = dynamic(loadGlassFolder, { ssr: false, loading: () => <ViewFallback /> });
const FrostedFolderLookbook = dynamic(loadFrostedFolderLookbook, { ssr: false, loading: () => <ViewFallback /> });
const ReadingMorphCard = dynamic(loadReadingMorphCard, { ssr: false, loading: () => <ViewFallback /> });
const DynamicGlassCubeView = dynamic(loadGlassCubeView, { ssr: false, loading: () => <ViewFallback /> });
const EdgeBlurMarqueeHero = dynamic(loadEdgeBlurMarqueeHero, { ssr: false, loading: () => <ViewFallback /> });
const ArrivalPalaceScroll = dynamic(loadArrivalPalaceScroll, { ssr: false, loading: () => <ViewFallback /> });
const DynamicParticleAgentView = dynamic(loadParticleAgentView, { ssr: false, loading: () => <ViewFallback /> });
const StoneHouseScrollHero = dynamic(loadStoneHouseScrollHero, { ssr: false, loading: () => <ViewFallback /> });
const LazyFloatPool = dynamic(loadLazyFloatPool, { ssr: false, loading: () => <ViewFallback /> });
const PixelSwarmDropdown = dynamic(loadPixelSwarmDropdown, { ssr: false, loading: () => <ViewFallback /> });
const ArcGallery = dynamic(loadArcGallery, { ssr: false, loading: () => <ViewFallback /> });
const EditorialColumnShowcase = dynamic(loadEditorialColumnShowcase, { ssr: false, loading: () => <ViewFallback /> });
const FluidType = dynamic(loadFluidType, { ssr: false, loading: () => <ViewFallback /> });
const SpotlightRevealHero = dynamic(loadSpotlightRevealHero, { ssr: false, loading: () => <ViewFallback /> });
const CardCarousel = dynamic(loadCardCarousel, { ssr: false, loading: () => <ViewFallback /> });
const AvatarStackDemo = dynamic(loadAvatarStack, { ssr: false, loading: () => <ViewFallback /> });
const BloomGestureGarden = dynamic(loadBloomGestureGarden, { ssr: false, loading: () => <ViewFallback /> });
const WindowSeat = dynamic(loadWindowSeat, { ssr: false, loading: () => <ViewFallback /> });
const FrozenSessionDemo = dynamic(loadFrozenSessionDemo, { ssr: false, loading: () => <ViewFallback /> });
const LoaderSetDemo = dynamic(loadLoaderSet, { ssr: false, loading: () => <ViewFallback /> });
const OrbitHeroDemo = dynamic(loadOrbitHeroDemo, { ssr: false, loading: () => <ViewFallback /> });
const PadlockOtpDemo = dynamic(loadPadlockOtpDemo, { ssr: false, loading: () => <ViewFallback /> });
const SmokeWindFooter = dynamic(loadSmokeWindFooter, { ssr: false, loading: () => <ViewFallback /> });
const ToyboxDriveWorld = dynamic(loadToyboxDriveWorld, { ssr: false, loading: () => <ViewFallback /> });
const MascotWaveSplitDemo = dynamic(loadMascotWaveSplitDemo, { ssr: false, loading: () => <ViewFallback /> });
const NimbuMirchiDemo = dynamic(loadNimbuMirchiDemo, { ssr: false, loading: () => <ViewFallback /> });
const HenryDemo = dynamic(loadHenryDemo, { ssr: false, loading: () => <ViewFallback /> });
const PixelSceneDemo = dynamic(loadPixelSceneDemo, { ssr: false, loading: () => <ViewFallback /> });
const LocalSearchTicket = dynamic(loadLocalSearchTicket, { ssr: false, loading: () => <ViewFallback /> });
const SpiderCrawler = dynamic(loadSpiderCrawler, { ssr: false, loading: () => <ViewFallback /> });
const Aperture = dynamic(loadAperture, { ssr: false, loading: () => <ViewFallback /> });
const ReceiptPrinter = dynamic(loadReceiptPrinter, { ssr: false, loading: () => <ViewFallback /> });
const GlyphMoundVoiceInput = dynamic(loadGlyphMoundVoiceInput, { ssr: false, loading: () => <ViewFallback /> });

export function HeroScrubView() {
  return (
    <HeroScrub
      frameCount={300}
      frameUrl={(i) =>
        `https://raw.githubusercontent.com/duthiljean/ferrari-hero-demo/main/${String(i + 1).padStart(4, "0")}.webp`
      }
      titleTop="Ferrari"
      titleBottom="Amalfi"
      accentHex="#3a9b8a"
    />
  );
}

export function LiquidCheckoutView() {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
        padding: "48px 16px 96px",
        boxSizing: "border-box",
        overflowX: "hidden",
        background: "#DCEBF5",
      }}
    >
      <LiquidCheckout amount={42} currency="EUR" merchant="Bellamkonda Studio" tone="light" />
      <span
        style={{
          font: "500 12px/1 ui-sans-serif, -apple-system, 'Segoe UI', system-ui, sans-serif",
          color: "rgba(11,19,43,.5)",
        }}
      >
        Bellamkonda Vyutpanna Samrat &middot; Liquid Checkout
      </span>
    </div>
  );
}

export function HelixRibbonView() {
  return (
    <main style={{ width: "100%" }}>
      <HelixRibbonHero
        autoPlay
        brand="Bellamkonda Vyutpanna Samrat"
        greeting="Hey, I'm"
        name="Samrat’"
        portraitAlt="Portrait of Bellamkonda Vyutpanna Samrat"
        bio="Bellamkonda Vyutpanna Samrat is a designer and front-end developer crafting interfaces, identities and motion."
        links={[
          { label: "Home", href: "#" },
          { label: "Services", href: "#" },
          { label: "About", href: "#" },
          { label: "Contact", href: "#contact" },
        ]}
        cta={{ label: "Book a call", href: "#contact" }}
      />
    </main>
  );
}

const SQUEEZE_MARK = (text: string) => (
  <span className="text-sm font-medium tracking-tight text-white">{text}</span>
);

const SQUEEZE_SLIDES: SqueezeSlide[] = [
  {
    id: "grid",
    title: "A layout engine that finally respects the fold.",
    description:
      "Grid 2.0 measures the viewport before it paints, so the first screen lands in one frame on any device.",
    action: "Read the notes",
    overlay: SQUEEZE_MARK("Grid 2.0"),
    image:
      "https://cdn.21st.dev/assets/mirror/a8/a8421ae3451a9f48be46f70047eb709e72d98bf9bde7369c197f6a254b82b562.webp",
    imageAlt: "A glass office facade at dusk, its windows in a strict grid",
  },
  {
    id: "studio",
    title: "Design tokens now sync both ways.",
    description:
      "Change a colour in the editor and the repo follows; change it in the repo and the editor catches up on the next pull.",
    action: "See how it works",
    overlay: SQUEEZE_MARK("Studio"),
    image:
      "https://cdn.21st.dev/assets/mirror/e7/e7a8c45ed78fd2bde1dc0d421a06f0b7fb1b9b4e20cd7aa4619f2529667737ea.webp",
    imageAlt: "A desk from above with paper colour chips fanned out in morning light",
  },
  {
    id: "edge",
    title: "Cold starts are down to 11 milliseconds.",
    description:
      "A rewritten scheduler keeps a warm pool near every region, so the first request costs about what the tenth does.",
    action: "Read the benchmark",
    overlay: SQUEEZE_MARK("Edge runtime"),
    image:
      "https://cdn.21st.dev/assets/mirror/89/89bc9699cff61aae0e9f6ef16587ad3d1a52f8e6870483d05696d354f1d08ffe.webp",
    imageAlt: "A motorway interchange at night, traffic drawn out into ribbons of light",
  },
  {
    id: "release",
    title: "Ninety-four changes in one release.",
    description:
      "Charts, forms, and the whole command palette were rebuilt this quarter. Here is everything that moved.",
    action: "Browse the changelog",
    overlay: SQUEEZE_MARK("Summer release"),
    image:
      "https://cdn.21st.dev/assets/mirror/a6/a6a75d4d0ff750d29a0b7031b8c900bfd02e92ef50329ecec760e988d25e0325.webp",
    imageAlt: "Layered mountain ridges fading into haze at golden hour",
  },
  {
    id: "insights",
    title: "Every query, traced end to end.",
    description:
      "Follow one request from the browser through the queue and into the database, with the slow step marked for you.",
    action: "Open a demo trace",
    overlay: SQUEEZE_MARK("Insights"),
    image:
      "https://cdn.21st.dev/assets/mirror/b7/b7c4a295d9702b01f3dd00327f50b770e93446e84b4cf9dee5840fcb216a5af0.webp",
    imageAlt: "Fibre optic strands fanning out in the dark, each tip glowing",
  },
  {
    id: "handbook",
    title: "How we run a team of forty without standups.",
    description:
      "Written decisions, one weekly review, and a shared calendar. Our handbook is open, so take what works.",
    action: "Read the handbook",
    overlay: SQUEEZE_MARK("Handbook"),
    image:
      "https://cdn.21st.dev/assets/mirror/35/35b0d4180af97a8e61675a54eaf1d6bf1420aca8f0c80c1837d5517036dc30a4.webp",
    imageAlt: "Three colleagues talking around a table by a window in a bright office",
  },
  {
    id: "craft",
    title: "The tools we make are the ones we use.",
    description:
      "Every part of the platform is built by the people who run on it, and shipped only once they trust it themselves.",
    action: "Meet the team",
    overlay: SQUEEZE_MARK("Workshop"),
    image:
      "https://cdn.21st.dev/assets/mirror/bf/bf148e218ce4fbc05d0f32648209459a9ef5a35fa86394a97c4c8176ed31231b.webp",
    imageAlt: "Hands raising wet clay on a potter's wheel in a sunlit workshop",
  },
];

export function SqueezeCarouselView() {
  return (
    <div className="bg-background flex min-h-screen w-full items-center justify-center px-6 py-10 pb-28">
      <div className="w-full max-w-6xl">
        <SqueezeCarousel
          slides={SQUEEZE_SLIDES}
          label="What we shipped"
          height={320}
          gap={16}
          slatGap={8}
          slatWidth={8}
          radius={6}
          duration={1000}
          hoverGrow
          autoplay={false}
          interval={6000}
          controls
        />
      </div>
    </div>
  );
}

export function InkwellComicView() {
  return (
    <div data-lenis-prevent className="w-full">
      <InkwellScrollComic height="100svh" />
    </div>
  );
}

export function GlassFolderCardsView() {
  return (
    <div
      className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-16 pb-28"
      style={{ minHeight: "100svh" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-foreground opacity-[0.13]"
        style={{
          backgroundImage: "radial-gradient(currentColor 1.1px, transparent 1.4px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative grid max-w-[1180px] grid-cols-1 items-end justify-items-center gap-x-14 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
        <GlassFolder label="My Files" art="aurora" seed={3} appearDelay={0} />
        <GlassFolder
          label="Archives"
          art="none"
          action="more"
          labelPlacement="top-left"
          appearDelay={140}
          files={[
            { name: "Lookbook 2024", meta: "38 images", art: "dusk" },
            { name: "Invoices", meta: "12 PDFs" },
            { name: "Shoot — Lisbon", meta: "RAW · 2.1 GB", art: "ember" },
            { name: "Contract.pdf", meta: "PDF · 320 KB" },
          ]}
          menu={[{ label: "Rename" }, { label: "Share…" }, { label: "Move to Trash", danger: true }]}
        />
        <GlassFolder
          label="My Files"
          meta="Wed 19 Aug"
          tone="dark"
          art="ember"
          seed={11}
          action="none"
          labelPlacement="top-right"
          appearDelay={280}
          files={[
            { name: "Stills", meta: "64 images", art: "verdant" },
            { name: "Edit notes", meta: "TXT · 4 KB" },
            { name: "Grade v3", meta: "DRX · 18 MB", art: "aurora" },
          ]}
        />
      </div>
      <p className="relative mt-14 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
        Hover to lean · Click to open · + to add
      </p>
    </div>
  );
}

export function FrostedFolderLookbookView() {
  return <FrostedFolderLookbook />;
}

export function ReadingMorphCardView() {
  return (
    <div
      style={{
        height: "min(100svh, 1200px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "36px 16px 88px",
        overflow: "hidden",
      }}
    >
      <ReadingMorphCard height="min(544px, calc(100svh - 124px))" />
    </div>
  );
}

export function GlassCubeView() {
  return <DynamicGlassCubeView />;
}

export function EdgeBlurMarqueeView() {
  const IMG = "https://framerusercontent.com/images/";
  const Q = "?scale-down-to=1024";
  const pic = (id: string, alt: string) => ({ src: IMG + id + Q, alt });
  const rowImages = [
    [
      pic("9DxzRJHL98Ru0nZ8zbZeLK6dinM.png", "Mountain biker racing down a dusty forest trail"),
      pic("FIwySnT1DKCVw2kuwUIJSLSxh1k.png", "Cyclist speeding through a blurred city street"),
      pic("m1fqbKkmeMCUTqhlgIdGJPSv7w.jpg", "Loaded gravel bike at sunset"),
      pic("HeBduV017Jocnd0lYAS2ZZ3WmNo.jpg", "Man in a white coat on a grassy hill at dusk"),
      pic("yOKcEmsNNdpM3etzXHh7VgrBXM.webp", "Cream retro radio with a copper speaker grille"),
    ],
    [
      pic("f1bj2rjxtwOxXAeYc8bDBxzgLww.jpg", "Man standing in a misty meadow of tall grass"),
      pic("w58wK5SXVLPUYawIHL4sgN1PI.webp", "Rear of a vintage green sports car in soft sunlight"),
      pic("R0QYZgS0diPi4SVOeldPpstDIM.webp", "Figure dissolving into streaks of blue and orange light"),
      pic("cfnT2IkNoBM62R5XMlWoKin0A.png", "Vintage car with tail fins on an open road"),
      pic("a25vuEwK0o7UbP6ExNehX5D3o.jpg", "Black muscle car in an empty car park"),
    ],
    [
      pic("QTf1SjFuEBJuqdC9nPt7GKeOn4c.jpg", "Hooded hiker facing a foggy pine forest"),
      pic("f2Hiv3rPl9FINhAf2tO1Qlb6n4.jpg", "Black sports car driving on a highway"),
      pic("0EH6BsMJwWJo52gJrUr9CXR1eMY.jpg", "Blue, pink and red light gradient"),
      pic("zE5ZDlL9Adr7j8fxYybXVmmkSUE.jpg", "Silver sports car in a dark garage"),
      pic("HKLy8oDLBssZVPQWN6PCuugCjug.jpg", "Colourful soft abstract gradient"),
    ],
  ];

  return (
    <div className="h-svh min-h-[640px] w-full">
      <EdgeBlurMarqueeHero
        rowImages={rowImages}
        rows={3}
        speed={36}
        draggable
        hoverPause={false}
        cardWidth={360}
        cardHeight={270}
        cardGap={28}
        rowGap={28}
        radius={22}
        sharp={52}
        curve={90}
        depth={70}
        blur={18}
        stretch={140}
        smear={55}
        rainbow={75}
        wobble={20}
        backdrop
        backdropOpacity={92}
        backdropBlur={10}
        headline="Motion that melts at the edges"
        subheadline="Three endless rows of pictures, each drifting its own way. Grab any row and drag it."
        buttonText="Start building"
        background="#FFFFFF"
        headlineColor="#0E0F12"
        subheadlineColor="#4A4D55"
        buttonColor="#0E0F12"
        buttonTextColor="#FFFFFF"
      />
    </div>
  );
}

const PALACE_FONTS =
  "https://fonts.googleapis.com/css2?family=Albert+Sans:wght@300;400;500;600&family=Instrument+Serif:ital@0;1&display=swap";

export function ArrivalPalaceView() {
  return (
    <div className="w-full" style={{ fontFamily: '"Albert Sans", ui-sans-serif, system-ui, sans-serif' }}>
      <link rel="stylesheet" href={PALACE_FONTS} />
      <ArrivalPalaceScroll />
    </div>
  );
}

export function ParticleAgentView() {
  return <DynamicParticleAgentView />;
}

export function StoneHouseView() {
  return (
    <div className="w-full" style={{ fontFamily: '"Albert Sans", ui-sans-serif, system-ui, sans-serif' }}>
      <link rel="stylesheet" href={PALACE_FONTS} />
      <StoneHouseScrollHero />
    </div>
  );
}

export function LazyFloatPoolView() {
  return (
    <div className="relative w-full">
      <LazyFloatPool height="100svh" touch="draw" />
    </div>
  );
}

export function PixelSwarmView() {
  return (
    <div className="flex h-screen min-h-[520px] w-full items-center justify-center bg-black pb-16">
      <PixelSwarmDropdown
        background="#000000"
        label="Vibe"
        size={421}
        cellSize={3}
        speed={20}
        autoplay
        openSpeed={50}
        closeSpeed={50}
        options={[
          { label: "Aurora Veil", color: "#8B6FE0" },
          { label: "Ember Rite", color: "#E8622C" },
          { label: "Obsidian Omen", color: "#CFCAC4" },
          { label: "Tidecaller", color: "#2F7AD3" },
          { label: "Verdant Sigil", color: "#65C542" },
        ]}
      />
    </div>
  );
}

const ARC_WORK = [
  { name: "Afterglow", line: "Identity and site for a night of dance, built around one long exposure.", photo: "violet-blur" },
  { name: "Heat", line: "A booking site for a movement studio, with classes that fill themselves.", photo: "orange-dancers" },
  { name: "Turn", line: "Season pages for a folk dance company, from the poster to the box office.", photo: "spinning-dress" },
  { name: "Green Room", line: "A casting agency site that opens on the reel and gets out of the way.", photo: "green-dancer" },
  { name: "Tide", line: "A swimwear shop that feels like the last hour on the beach.", photo: "beach-blur" },
  { name: "Encore", line: "Listings and tickets for a dance hall, readable from the back row.", photo: "stage-dancers" },
  { name: "Night Market", line: "Maps, stalls and opening times for a city market after dark.", photo: "neon-crowd" },
  { name: "Procession", line: "A fashion lookbook told in long exposures, one frame at a time.", photo: "yellow-walk" },
];

const ARC_ITEMS: ArcItem[] = ARC_WORK.map((w) => ({
  image: `https://reacthive.dev/library/photos/${w.photo}.webp`,
  title: w.name,
  caption: w.line,
  href: "#",
}));

export function ArcGalleryView() {
  return (
    <div className="min-h-svh w-full" style={{ background: "#111111" }}>
      <main className="h-svh overflow-hidden bg-[#111111] text-[#f2f2f2]">
        <ArcGallery
          items={ARC_ITEMS}
          curve={1}
          split={1}
          parallax={1}
          accent="#f2f2f2"
          ink="rgba(242,242,242,0.66)"
          titleWeight={400}
          captionWeight={300}
          cursor={
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f2f2f2] text-[12px] font-semibold text-[#111111] shadow-[0_16px_36px_-12px_rgba(0,0,0,0.7)]">
              View
            </span>
          }
        >
          <div className="mx-auto max-w-[1448px] px-5 pt-[9svh] md:px-8">
            <h2 className="text-[clamp(2rem,4vw,2.75rem)] leading-[1.09] font-medium tracking-[-0.025em]">
              Selected Work. <span className="text-[#8e8e93] pointer-coarse:hidden">Scroll or Drag.</span>
              <span className="hidden text-[#8e8e93] pointer-coarse:inline">Swipe to Browse.</span>
            </h2>
          </div>
        </ArcGallery>
      </main>
    </div>
  );
}

export function EditorialColumnView() {
  return (
    <div className="mx-auto w-full max-w-6xl pb-24">
      <EditorialColumnShowcase
        brandName="Formera"
        taglineTop="Where Form"
        taglineBottom="Meets Quiet Craft"
        headlineTop="SCULPTING COMFORT"
        headlineBottom="WITH EVERY CURVE"
        ctaLabel="EXPLORE COLLECTION"
        scrollHintLabel="Scroll down to explore"
        showCustomCursor
        theme="auto"
        className="rounded-sm border border-zinc-200 dark:border-zinc-800"
      />
    </div>
  );
}

const FLUID_MARK_CORNERS =
  "M-1.3 -45.5H9.4V-17.2A8.5 8.5 0 0 0 17.9 -8.7H46V2H11.7A13 13 0 0 1 -1.3 -11ZM1.3 45.5H-9.4V17.2A8.5 8.5 0 0 0 -17.9 8.7H-46V-2H-11.7A13 13 0 0 1 1.3 11Z";
const FLUID_MARK_DIAGONAL = "M-34.96 -42.04L42.04 34.96L34.96 42.04L-42.04 -34.96Z";

export function FluidTypeView() {
  return (
    <main
      className="relative h-svh overflow-hidden bg-black text-white"
      style={{ fontFamily: "var(--font-syne), 'Syne', ui-sans-serif, system-ui, sans-serif" }}
    >
      <FluidType
        lines={["Vyutpanna Samrat"]}
        mark={{ paths: [FLUID_MARK_DIAGONAL], cut: FLUID_MARK_CORNERS }}
        aberration={46}
        spill={0.18}
        linger={1}
        swirl={1}
        className="font-extrabold tracking-[-0.03em]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-[13svh] text-center">
        <p className="text-[14px] tracking-[0.04em] text-white/60">Move through the letters.</p>
      </div>
    </main>
  );
}

export function SpotlightRevealView() {
  return <SpotlightRevealHero />;
}

export function CardCarouselView() {
  return (
    <div className="h-screen w-full overflow-hidden bg-black">
      <CardCarousel />
    </div>
  );
}

export function AvatarStackView() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-background px-6 pb-24 text-foreground">
      <div className="text-center">
        <p className="text-xs tracking-widest text-muted-foreground uppercase">Interactive Stack</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Hover or focus to fan</h1>
      </div>
      <AvatarStackDemo />
    </div>
  );
}

export function BloomGardenView() {
  return (
    <div className="w-full">
      <BloomGestureGarden />
    </div>
  );
}

export function WindowSeatView() {
  return (
    <div
      data-ws-scroll=""
      data-lenis-prevent
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        width: "100%",
        height: "100svh",
        overflowY: "auto",
        overflowX: "hidden",
        scrollbarWidth: "none",
        overscrollBehaviorY: "contain",
      }}
    >
      <WindowSeat autoPlay />
    </div>
  );
}

export function FrozenSessionView() {
  return <FrozenSessionDemo />;
}

export function LoaderSetView() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-background px-6 pb-24 text-foreground">
      <div className="text-center">
        <p className="text-xs tracking-widest text-muted-foreground uppercase">Loader Set</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Loading states that settle</h1>
      </div>
      <LoaderSetDemo />
    </div>
  );
}

export function OrbitHeroView() {
  return <OrbitHeroDemo />;
}

export function PadlockOtpView() {
  return <PadlockOtpDemo />;
}

export function SmokeWindFooterView() {
  return (
    <div className="flex min-h-screen w-full flex-col justify-end bg-[#0f1012]">
      <SmokeWindFooter height="min(100svh, 760px)" />
    </div>
  );
}

export function ToyboxDriveView() {
  return (
    <div className="h-svh w-full overflow-hidden bg-[#e5402c]">
      <ToyboxDriveWorld height="100svh" />
    </div>
  );
}

export function MascotWaveSplitView() {
  return <MascotWaveSplitDemo />;
}

export function NimbuMirchiView() {
  return <NimbuMirchiDemo />;
}

export function HenryView() {
  return <HenryDemo />;
}

export function PixelSceneView() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background px-6 pb-24 text-foreground">
      <PixelSceneDemo />
    </div>
  );
}

export function LocalSearchTicketView() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#FFF9E8] pb-24 dark:bg-[#0B0B0A]">
      <LocalSearchTicket />
    </div>
  );
}

export function SpiderCrawlerView() {
  return (
    <div className="h-svh w-full overflow-hidden bg-[#07080d]">
      <SpiderCrawler autopilot />
    </div>
  );
}

export function ApertureLensView() {
  return (
    <div
      data-ap-scroll=""
      data-lenis-prevent
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        width: "100%",
        height: "100svh",
        overflowY: "auto",
        overflowX: "hidden",
        scrollbarWidth: "none",
        overscrollBehaviorY: "contain",
      }}
    >
      <Aperture accentColor="#ff632c" showSpecifications />
    </div>
  );
}

export function ReceiptPrinterView() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-neutral-100 px-4 py-10 pb-28 dark:bg-neutral-950">
      <ReceiptPrinter />
    </div>
  );
}

export function GlyphVoiceInputView() {
  return <GlyphMoundVoiceInput variant="glyph" height="100svh" />;
}

export type ShowcaseViewId =
  | "hero-scrub"
  | "checkout"
  | "helix"
  | "elias"
  | "squeeze"
  | "inkwell"
  | "folders"
  | "lookbook"
  | "morph-card"
  | "glass-cube"
  | "edge-blur"
  | "arrival-palace"
  | "particle-agent"
  | "stone-house"
  | "lazy-pool"
  | "pixel-swarm"
  | "arc-gallery"
  | "editorial"
  | "fluid-type"
  | "spotlight"
  | "card-carousel"
  | "avatar-stack"
  | "bloom-garden"
  | "window-seat"
  | "frozen-session"
  | "loader-set"
  | "orbit-hero"
  | "padlock-otp"
  | "smoke-footer"
  | "toybox-drive"
  | "mascot-wave-split"
  | "nimbu-mirchi"
  | "henry"
  | "pixel-scene"
  | "local-search-ticket"
  | "spider-crawler"
  | "aperture-lens"
  | "receipt-printer"
  | "glyph-voice-input";

export interface ShowcaseViewItem {
  id: ShowcaseViewId;
  number: string;
  label: string;
  description: string;
  route: string;
  Component: ComponentType;
}

export const SHOWCASE_VIEWS: ShowcaseViewItem[] = [
  {
    id: "hero-scrub",
    number: "01",
    label: "Hero Scrub",
    description: "300-frame Ferrari Amalfi canvas scrubbed by GSAP ScrollTrigger.",
    route: "/",
    Component: HeroScrubView,
  },
  {
    id: "checkout",
    number: "02",
    label: "Liquid Checkout",
    description: "3D WebGL water-slab card with sloshing physics, CVC flip & wallet stack.",
    route: "/checkout",
    Component: LiquidCheckoutView,
  },
  {
    id: "helix",
    number: "03",
    label: "Helix Ribbon",
    description: "Scroll-pinned 3D helix of project cards transitioning into a 6-card grid.",
    route: "/helix",
    Component: HelixRibbonView,
  },
  {
    id: "elias",
    number: "04",
    label: "Samrat Hero",
    description: "Ink-splash intro, interactive 3D hardcover books, self-writing letter & spotlight cursor.",
    route: "/elias",
    Component: EliasDemo,
  },
  {
    id: "squeeze",
    number: "05",
    label: "Squeeze Carousel",
    description: "Expandable multi-panel slat carousel with hover grow & keyboard navigation.",
    route: "/squeeze",
    Component: SqueezeCarouselView,
  },
  {
    id: "inkwell",
    number: "06",
    label: "Inkwell Comic",
    description: "Scroll-driven hand-inked comic with camera pans, insets & typewriter captions.",
    route: "/inkwell",
    Component: InkwellComicView,
  },
  {
    id: "folders",
    number: "07",
    label: "Glass Folders",
    description: "3D frosted-glass folder cards with live artwork, file fan-out & actions.",
    route: "/folders",
    Component: GlassFolderCardsView,
  },
  {
    id: "lookbook",
    number: "08",
    label: "Folder Lookbook",
    description: "Translucent document folder with binder clip unclipping & spread sheets.",
    route: "/lookbook",
    Component: FrostedFolderLookbookView,
  },
  {
    id: "morph-card",
    number: "09",
    label: "Morph Card",
    description: "Dark-to-light morphing book card with interactive scene carousel.",
    route: "/morph-card",
    Component: ReadingMorphCardView,
  },
  {
    id: "glass-cube",
    number: "10",
    label: "3D Glass Hero",
    description: "WebGL 2 ray-traced 2×2×2 frosted glass cube with live color palettes.",
    route: "/glass-cube",
    Component: GlassCubeView,
  },
  {
    id: "edge-blur",
    number: "11",
    label: "Edge Blur Marquee",
    description: "Three draggable, curved-depth marquee rows with chromatic edge blur.",
    route: "/edge-blur",
    Component: EdgeBlurMarqueeView,
  },
  {
    id: "arrival-palace",
    number: "12",
    label: "Arrival Palace",
    description: "Scroll-choreographed architectural palace hero with Framer Motion.",
    route: "/arrival-palace",
    Component: ArrivalPalaceView,
  },
  {
    id: "particle-agent",
    number: "13",
    label: "Particle Agent",
    description: "Interactive AI particle orb with switchable idle, listening & thinking states.",
    route: "/particle-agent",
    Component: ParticleAgentView,
  },
  {
    id: "stone-house",
    number: "14",
    label: "Stone House",
    description: "Scroll-driven architectural showcase with warm editorial typography.",
    route: "/stone-house",
    Component: StoneHouseView,
  },
  {
    id: "lazy-pool",
    number: "15",
    label: "Lazy Float Pool",
    description: "Interactive WebGL/canvas pool water simulation with floating objects.",
    route: "/lazy-pool",
    Component: LazyFloatPoolView,
  },
  {
    id: "pixel-swarm",
    number: "16",
    label: "Pixel Swarm",
    description: "Pixel-grid swarm morphing dropdown with vibrant color themes.",
    route: "/pixel-swarm",
    Component: PixelSwarmView,
  },
  {
    id: "arc-gallery",
    number: "17",
    label: "Arc Gallery",
    description: "Curved arc gallery with parallax, wheel/drag browsing & custom cursor.",
    route: "/arc-gallery",
    Component: ArcGalleryView,
  },
  {
    id: "editorial",
    number: "18",
    label: "Editorial Showcase",
    description: "Multi-column editorial showcase with custom cursor and scroll hints.",
    route: "/editorial",
    Component: EditorialColumnView,
  },
  {
    id: "fluid-type",
    number: "19",
    label: "Fluid Type",
    description: "Interactive fluid distortion & chromatic aberration over display typography.",
    route: "/fluid-type",
    Component: FluidTypeView,
  },
  {
    id: "spotlight",
    number: "20",
    label: "Spotlight Reveal",
    description: "Dynamic cursor spotlight reveal hero with layered editorial visuals.",
    route: "/spotlight",
    Component: SpotlightRevealView,
  },
  {
    id: "card-carousel",
    number: "21",
    label: "3D Card Carousel",
    description: "Interactive 3D video bank-card carousel with perspective rotation & drag.",
    route: "/card-carousel",
    Component: CardCarouselView,
  },
  {
    id: "avatar-stack",
    number: "22",
    label: "Avatar Stack",
    description: "Spring-fanned avatar stack with roving tabindex keyboard navigation.",
    route: "/avatar-stack",
    Component: AvatarStackView,
  },
  {
    id: "bloom-garden",
    number: "23",
    label: "Bloom Garden",
    description: "Flower-grown wordmark with pointer painting, bouquets & optional hand tracking.",
    route: "/bloom-garden",
    Component: BloomGardenView,
  },
  {
    id: "window-seat",
    number: "24",
    label: "Window Seat",
    description: "Cinematic airplane-window travel hero with live d3-geo globe & route playback.",
    route: "/window-seat",
    Component: WindowSeatView,
  },
  {
    id: "frozen-session",
    number: "25",
    label: "Frozen Session",
    description: "Real-time freezing glass session-timeout modal with thawing countdown.",
    route: "/frozen-session",
    Component: FrozenSessionView,
  },
  {
    id: "loader-set",
    number: "26",
    label: "Loader Set",
    description: "Spinner, pulse dots, indeterminate bar & skeleton tiles that settle on click.",
    route: "/loader-set",
    Component: LoaderSetView,
  },
  {
    id: "orbit-hero",
    number: "27",
    label: "Orbit Hero",
    description: "Self-contained orbiting card ring hero with embedded variable fonts.",
    route: "/orbit-hero",
    Component: OrbitHeroView,
  },
  {
    id: "padlock-otp",
    number: "28",
    label: "Padlock OTP",
    description: "Metallic padlock 6-digit OTP gate unlocking an interactive banking dashboard.",
    route: "/padlock-otp",
    Component: PadlockOtpView,
  },
  {
    id: "smoke-footer",
    number: "29",
    label: "Smoke Wind Footer",
    description: "WebGL fluid-smoke footer spelling SAMRAT with pointer wind turbulence.",
    route: "/smoke-footer",
    Component: SmokeWindFooterView,
  },
  {
    id: "toybox-drive",
    number: "30",
    label: "ToyBox Drive",
    description: "Low-poly Three.js physics playground driving into chunky 3D SAMRAT blocks.",
    route: "/toybox-drive",
    Component: ToyboxDriveView,
  },
  {
    id: "mascot-wave-split",
    number: "31",
    label: "Mascot Wave Split",
    description: "Playful illustrated split-screen picker with animated mascot & wave wipe.",
    route: "/mascot-wave-split",
    Component: MascotWaveSplitView,
  },
  {
    id: "nimbu-mirchi",
    number: "32",
    label: "Nimbu Mirchi 3D",
    description: "Interactive Three.js 3D lemon-and-chili charm swinging with breeze physics.",
    route: "/nimbu-mirchi",
    Component: NimbuMirchiView,
  },
  {
    id: "henry",
    number: "33",
    label: "Samrat Portfolio II",
    description: "Sketch-video portfolio hero with marker highlights, badges & custom stamp.",
    route: "/henry",
    Component: HenryView,
  },
  {
    id: "pixel-scene",
    number: "34",
    label: "Pixel Scene",
    description: "Dithered Bayer-matrix alpine pixel canvas with cursor lens & day/night toggle.",
    route: "/pixel-scene",
    Component: PixelSceneView,
  },
  {
    id: "local-search-ticket",
    number: "35",
    label: "Local Search Ticket",
    description: "Animated thermal-ticket map printer showing local search routes & pin drop.",
    route: "/local-search-ticket",
    Component: LocalSearchTicketView,
  },
  {
    id: "spider-crawler",
    number: "36",
    label: "Spider Crawler",
    description: "Procedural Three.js mechanical spider with inverse-kinematics leg gait.",
    route: "/spider-crawler",
    Component: SpiderCrawlerView,
  },
  {
    id: "aperture-lens",
    number: "37",
    label: "Aperture 3D Lens",
    description: "Scroll-driven Three.js camera lens teardown with GSAP choreography & specs.",
    route: "/aperture-lens",
    Component: ApertureLensView,
  },
  {
    id: "receipt-printer",
    number: "38",
    label: "Receipt Printer",
    description: "Interactive thermal receipt printer with selectable tips, printing & tear-off.",
    route: "/receipt-printer",
    Component: ReceiptPrinterView,
  },
  {
    id: "glyph-voice-input",
    number: "39",
    label: "Glyph Voice Input",
    description: "Shimmering monospace glyph-mound voice dictation animation & transcript.",
    route: "/glyph-voice-input",
    Component: GlyphVoiceInputView,
  },
];

const VIEW_CHUNK_LOADERS: Partial<Record<ShowcaseViewId, () => Promise<unknown>>> = {
  checkout: loadLiquidCheckout,
  helix: loadHelixRibbonHero,
  elias: loadEliasDemo,
  squeeze: loadSqueezeCarousel,
  inkwell: loadInkwellScrollComic,
  folders: loadGlassFolder,
  lookbook: loadFrostedFolderLookbook,
  "morph-card": loadReadingMorphCard,
  "glass-cube": loadGlassCubeView,
  "edge-blur": loadEdgeBlurMarqueeHero,
  "arrival-palace": loadArrivalPalaceScroll,
  "particle-agent": loadParticleAgentView,
  "stone-house": loadStoneHouseScrollHero,
  "lazy-pool": loadLazyFloatPool,
  "pixel-swarm": loadPixelSwarmDropdown,
  "arc-gallery": loadArcGallery,
  editorial: loadEditorialColumnShowcase,
  "fluid-type": loadFluidType,
  spotlight: loadSpotlightRevealHero,
  "card-carousel": loadCardCarousel,
  "avatar-stack": loadAvatarStack,
  "bloom-garden": loadBloomGestureGarden,
  "window-seat": loadWindowSeat,
  "frozen-session": loadFrozenSessionDemo,
  "loader-set": loadLoaderSet,
  "orbit-hero": loadOrbitHeroDemo,
  "padlock-otp": loadPadlockOtpDemo,
  "smoke-footer": loadSmokeWindFooter,
  "toybox-drive": loadToyboxDriveWorld,
  "mascot-wave-split": loadMascotWaveSplitDemo,
  "nimbu-mirchi": loadNimbuMirchiDemo,
  henry: loadHenryDemo,
  "pixel-scene": loadPixelSceneDemo,
  "local-search-ticket": loadLocalSearchTicket,
  "spider-crawler": loadSpiderCrawler,
  "aperture-lens": loadAperture,
  "receipt-printer": loadReceiptPrinter,
  "glyph-voice-input": loadGlyphMoundVoiceInput,
};

const preloadedChunks = new Set<ShowcaseViewId>();

export function preloadShowcaseView(id: ShowcaseViewId) {
  if (preloadedChunks.has(id)) return;
  const load = VIEW_CHUNK_LOADERS[id];
  if (!load) return;
  preloadedChunks.add(id);
  void load();
}
