import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost, Caveat } from "next/font/google";
import MusicButton from "@/components/music/MusicButton";
import MusicProvider from "@/components/music/MusicProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Une surprise pour toi",
  description: "Une petite surprise d'anniversaire, rien que pour toi.",
  openGraph: {
    title: "Une surprise pour toi",
    description: "Une petite surprise d'anniversaire, rien que pour toi.",
    type: "website",
    locale: "fr_FR",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFF8E8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${cormorant.variable} ${jost.variable} ${caveat.variable}`}
    >
      <body>
        <MusicProvider>
          {children}
          <MusicButton />
        </MusicProvider>
      </body>
    </html>
  );
}
