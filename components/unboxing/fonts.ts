import localFont from "next/font/local";

// Google Fonts subsets, self-hosted for the same reason as the fonts in app/layout.tsx.
// They are declared here so only the portfolio page preloads them.
export const bagel = localFont({
  src: "./fonts/bagel-fat-one.woff2",
  variable: "--font-bagel",
  weight: "400",
  display: "swap",
});

export const shantell = localFont({
  src: "./fonts/shantell-sans.woff2",
  variable: "--font-shantell",
  weight: "400 800",
  display: "swap",
});

export const hanken = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  variable: "--font-hanken",
  weight: "400 800",
  display: "swap",
  adjustFontFallback: false,
});

// Only fetched when a visitor types Vietnamese into the contact form.
export const hankenVietnamese = localFont({
  src: "./fonts/hanken-grotesk-vietnamese.woff2",
  variable: "--font-hanken-vi",
  weight: "400 800",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB",
    },
  ],
});

export const fontVariables = [bagel, shantell, hanken, hankenVietnamese]
  .map((font) => font.variable)
  .join(" ");
