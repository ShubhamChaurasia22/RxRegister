import type { Metadata, Viewport } from "next";
import { MotionProvider, ScrollProgressBar } from "@/components/MotionPrimitives";
import { QuickCommandDock } from "@/components/ui/QuickCommandDock";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import "./globals.css";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://byop-beige.vercel.app").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BYOP (Bring Your Own Pharmacy) | Pan-India Pharmacy Website & Compliance Platform",
    template: "%s | BYOP — Bring Your Own Pharmacy",
  },
  description:
    "Build your own compliant Pan-India pharmacy website in English, Hindi, and state languages. Publish Form 20/21 Drug Licences, multi-shift registered pharmacists, QR standees, and Marg/Busy/Tally stock (Free during Beta).",
  keywords: [
    "BYOP",
    "Bring Your Own Pharmacy",
    "pharmacy website builder India",
    "medical store website India",
    "Form 20 Form 21 QR display",
    "registered pharmacist QR register",
    "hospital pharmacy PTR PTC",
    "Marg ERP Busy Tally stock sync",
    "Pan-India pharmacy compliance",
  ],
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "BYOP — Bring Your Own Pharmacy",
    title: "BYOP (Bring Your Own Pharmacy) | Pan-India Pharmacy Website Builder",
    description:
      "Create a multi-page, multi-language pharmacy website with Drug Licence verification, multi-shift pharmacist roster, and live stock sync. Free basic sites during Beta.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BYOP — Bring Your Own Pharmacy (Pan-India Beta)",
    description:
      "Build a compliant pharmacy storefront with Drug Licence disclosure, pharmacist photos, and live stock in minutes.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Source+Serif+4:ital,wght@0,400;1,400&display=swap";

const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "BYOP (Bring Your Own Pharmacy)",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      description:
        "Pan-India pharmacy website builder and regulatory transparency SaaS for retail chemists and hospital pharmacies (Public Beta).",
      areaServed: "IN",
    },
    {
      "@type": "SoftwareApplication",
      name: "BYOP Website Builder & Compliance Studio",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        description: "Free basic pharmacy website during Public Beta (future plans may become paid).",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
        />
        {process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
          <script
            defer
            src={process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL || "https://cloud.umami.is/script.js"}
            data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
          />
        )}
      </head>
      <body className="antialiased">
        <MotionProvider>
          <ScrollProgressBar />
          <AnalyticsTracker />
          {children}
          <QuickCommandDock />
        </MotionProvider>
      </body>
    </html>
  );
}
