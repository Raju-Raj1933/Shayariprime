import type { Metadata } from "next";
import "./globals.css";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import SessionWrapper from "@/app/components/SessionWrapper";
import Script from "next/script";
import ClientToaster from "@/app/components/ClientToaster";

export const metadata: Metadata = {
  title: {
    default: "Shayariprime – Best Shayari, Kavita & Poetry in Hindi",
    template: "%s | Shayariprime",
  },
  description:
    "Shayariprime – Read the best Hindi Shayari, Sad Shayari, Romantic Shayari, and Motivational Kavita. Discover poetry that touches your heart.",
  keywords: [
    "hindi shayari",
    "sad shayari in hindi",
    "love shayari in hindi",
    "romantic shayari",
    "2 line shayari",
    "dard bhari shayari",
    "attitude shayari in hindi",
    "friendship shayari",
    "bewafa shayari",
    "motivational shayari in hindi",
    "life shayari in hindi",
    "pyar bhari shayari",
    "kavita in hindi",
    "hindi poetry",
    "shayariprime"
  ],
  authors: [{ name: "Shayariprime" }],
  creator: "Shayariprime",
  metadataBase: new URL("https://www.shayariprime.com"),
  // Note: Do NOT set alternates.canonical here — child pages define their own.
  // A hardcoded canonical in layout.tsx causes un-annotated pages to
  // incorrectly canonicalize to the homepage.
  openGraph: {
    type: "website",
    siteName: "Shayariprime",
    locale: "hi_IN",
    url: "https://www.shayariprime.com",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Shayariprime - Best Hindi Shayari & Kavita",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@shayariprime",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  other: {
    "google-adsense-account": "ca-pub-2012054958514028",
  },
};

import localFont from "next/font/local";

// ── 2 self-hosted fonts: 1 for UI, 1 for Hindi poetry (no build-time Google fetch) ──
const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  variable: "--font-inter",
  adjustFontFallback: "Arial", // prevents font-swap CLS by adjusting fallback font metrics
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const notoSerifDevanagari = localFont({
  src: "./fonts/noto-serif-devanagari-variable.woff2",
  weight: "100 900",
  style: "normal",
  // 'swap' ensures text is immediately visible using a fallback font (instant LCP)
  display: "swap",
  preload: true,
  variable: "--font-devanagari",
  adjustFontFallback: false, // Devanagari has no suitable Latin fallback to adjust
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B09",
    },
  ],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" className={`${inter.variable} ${notoSerifDevanagari.variable} ${inter.className}`}>
      <head>
        {/* Preconnect + dns-prefetch to Cloudinary so hero/card images load faster */}
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        {/* Google AdSense verification & Auto Ads */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2012054958514028"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-animated min-h-screen">
        <SessionWrapper>
          <div
            className="fixed inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at 20% 20%, rgba(124,58,237,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(236,72,153,0.06) 0%, transparent 50%)",
            }}
            aria-hidden="true"    
          />     
          <Header />   
          <main className="relative z-10 pt-16 md:pt-20 min-h-screen">
            {children}   
          </main>
          <Footer />
          <ClientToaster />
        </SessionWrapper>
        {/* GA deferred to lazyOnload — loads AFTER page idle, doesn't block LCP/FCP */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-G443K3QYZ1"
          strategy="lazyOnload"
        />
        <Script id="ga-init" strategy="lazyOnload">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-G443K3QYZ1');`}
        </Script>
      </body>
    </html>
  );
}


