import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const viewport: Viewport = {
  themeColor: "#000000",
};

export const metadata: Metadata = {
  title: "QR | Mathyu Cardozo",
  description: "Portfolio and LinkedIn of Mathyu Cardozo.",
};

// Its own root layout, outside [locale]: no intro, no smooth scroll, no language
// redirect, so the codes are on screen as soon as the page opens.
export default function QrLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="font-sans text-fg antialiased">{children}</body>
    </html>
  );
}
