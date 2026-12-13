import type { Metadata } from "next";
import { Inter, Inter_Tight, JetBrains_Mono, Noto_Sans_Tamil } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

/** Body face — stand-in for GT Standard. */
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-sans",
});

/** Display face — stand-in for GT Planar. Weight 400 carries the headlines. */
const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500", "900"],
  variable: "--font-display",
});

/** Label face — stand-in for GT Mono. */
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-tamil",
});

export const metadata: Metadata = {
  title: `${BRAND.nameLatin} | ${BRAND.fullName}`,
  description: `${BRAND.fullName} (${BRAND.nameLatin}) — ${BRAND.tagline}. Student game development club at VIT Chennai.`,
  icons: {
    icon: BRAND.logoSrc,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body
        className={`${inter.variable} ${interTight.variable} ${jetbrains.variable} ${notoTamil.variable} ${inter.className} bg-canvas text-ink antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
