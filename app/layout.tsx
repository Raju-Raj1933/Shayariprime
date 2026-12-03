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

import { Inter, Noto_Serif_Devanagari } from "next/font/google";

// ── 2 fonts maximum: 1 for UI, 1 for Hindi poetry ──────────────────────────
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  adjustFontFallback: true, // prevents font-swap CLS by adjusting fallback font metrics
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  // 'swap' ensures text is immediately visible using a fallback font (instant LCP)
  weight: ["400", "700"],
  subsets: ["devanagari"],
  display: "swap",
  variable: "--font-devanagari",
  adjustFontFallback: false, // Devanagari has no suitable Latin fallback to adjust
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


