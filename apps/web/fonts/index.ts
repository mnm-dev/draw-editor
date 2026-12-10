import localFont from "next/font/local";

export const fontLatin = localFont({
  src: [
    {
      path: "./geist/Geist[wght].ttf",
      style: "normal",
    },
    {
      path: "./geist/Geist-Italic[wght].ttf",
      style: "italic",
    },
  ],
  variable: "--font-latin",
  display: "swap",
  preload: false,
});

export const fontArabic = localFont({
  src: "./noto-kufi-arabic/noto-kufi-arabic-arabic-wght-normal.woff2",
  variable: "--font-arabic",
  display: "swap",
  preload: false,
});

export const fontMono = localFont({
  src: "./geist/GeistMono[wght].ttf",
  variable: "--font-mono",
  display: "swap",
  preload: false,
});
