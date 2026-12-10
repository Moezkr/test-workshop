// ✅ OPTIMIZED — Server Component layout: real metadata, self-hosted variable fonts, no blocking scripts.
import localFont from "next/font/local";
import "./globals.css";

// One variable font file per family (latin subset), preloaded, with auto-generated
// fallback metrics (size-adjust) so the font swap causes no layout shift.
const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});
const grotesk = localFont({
  src: "./fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-grotesk",
  display: "swap",
  weight: "300 700",
});
const mono = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-mono",
  display: "swap",
  weight: "100 800",
  preload: false, // only used for small labels — don't compete with the LCP image
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://lumora.example";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lumora — the AI analyst for product teams",
    template: "%s · Lumora",
  },
  description:
    "Lumora turns raw product events into answers. Ask questions in plain English, predict churn and run experiments that move revenue. Free 14-day trial.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Lumora",
    title: "Lumora — AI product analytics",
    description: "Ask your product data questions in plain English. Real-time funnels, churn radar and built-in experiments.",
    images: [{ url: "/img/hero-dashboard.webp", width: 1920, height: 1200, alt: "Lumora analytics dashboard" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = {
  themeColor: "#04040c",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
