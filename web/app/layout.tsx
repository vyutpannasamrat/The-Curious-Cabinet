import type { Metadata } from "next";
import {
  Albert_Sans,
  Anton,
  Geist,
  Geist_Mono,
  Host_Grotesk,
  IM_Fell_English,
  Instrument_Serif,
  Inter_Tight,
  Syne,
} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const albertSans = Albert_Sans({
  variable: "--font-albert-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const hostGrotesk = Host_Grotesk({
  variable: "--font-host-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const imFellEnglish = IM_Fell_English({
  variable: "--font-im-fell",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Bellamkonda Vyutpanna Samrat — UI/UX Showcase",
  description: "39 interactive UI/UX components by Bellamkonda Vyutpanna Samrat",
  openGraph: {
    title: "Bellamkonda Vyutpanna Samrat — UI/UX Showcase",
    description: "39 interactive WebGL, Three.js, scroll-choreographed, and motion UI/UX components.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bellamkonda Vyutpanna Samrat — UI/UX Showcase",
    description: "39 interactive WebGL, Three.js, scroll-choreographed, and motion UI/UX components.",
  },
};

const fontVars = [
  geistSans.variable,
  geistMono.variable,
  syne.variable,
  anton.variable,
  interTight.variable,
  albertSans.variable,
  instrumentSerif.variable,
  hostGrotesk.variable,
  imFellEnglish.variable,
].join(" ");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVars} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://raw.githubusercontent.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://raw.githubusercontent.com" />
        <link rel="preconnect" href="https://kedhar-components.pages.dev" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://kedhar-components.pages.dev" />
        <link rel="preconnect" href="https://cdn.21st.dev" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.21st.dev" />
        <link rel="preconnect" href="https://framerusercontent.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://framerusercontent.com" />
        <link rel="preconnect" href="https://reacthive.dev" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://reacthive.dev" />
        <link rel="preconnect" href="https://d8j0ntlcm91z4.cloudfront.net" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://d8j0ntlcm91z4.cloudfront.net" />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
