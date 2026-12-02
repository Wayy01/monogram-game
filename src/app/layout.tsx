import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Yuji_Syuku, Zen_Kaku_Gothic_New } from "next/font/google";

import { AudioManager } from "@/components/audio-manager";

import "./globals.css";

const dela = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--font-dela", display: "swap" });
const yuji = Yuji_Syuku({ subsets: ["latin"], weight: "400", variable: "--font-yuji", display: "swap" });
const zen = Zen_Kaku_Gothic_New({ subsets: ["latin"], weight: ["400", "500", "700", "900"], variable: "--font-zen", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Glimmergrid — An Ink Nonogram Tale", template: "%s · Glimmergrid" },
  description: "Hand-inked picture logic puzzles. Solve the patterns to wake the sleeping familiars — from gentle 5×5 sketches to 30×30 expert scrolls.",
  applicationName: "Glimmergrid",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Glimmergrid" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f7f3ea",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${dela.variable} ${yuji.variable} ${zen.variable}`}>
      <body>
        {children}
        <AudioManager />
      </body>
    </html>
  );
}
