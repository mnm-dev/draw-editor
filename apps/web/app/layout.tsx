import type { ReactNode } from "react";

import { fontArabic, fontLatin, fontMono } from "@/fonts";
import { cn } from "cn";
import "./globals.css";
import { Geist } from "next/font/google";
const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        fontLatin.variable,
        fontArabic.variable,
        fontMono.variable,
        "font-sans",
        geist.variable,
      )}
      data-scroll-behavior="smooth"
    >
      <body>{children}</body>
    </html>
  );
}
