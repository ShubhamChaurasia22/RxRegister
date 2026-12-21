import type { Metadata, Viewport } from "next";
import { AuthKitProvider } from "@workos-inc/authkit-nextjs/components";
import { MotionProvider, ScrollProgressBar } from "@/components/MotionPrimitives";
import { QuickCommandDock } from "@/components/ui/QuickCommandDock";
import "./globals.css";

export const metadata: Metadata = {
  title: "RxRegister UP | Drug License, Pharmacist & Rate Transparency Platform",
  description:
    "Inspection-ready pharmacy QR register, Marg/Busy/Tally Excel sync, and hospital Net Landed PTR/PTC disclosure for Uttar Pradesh pharmacies.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Source+Serif+4:ital,wght@0,400;1,400&display=swap";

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
      </head>
      <body className="antialiased">
        <AuthKitProvider>
          <MotionProvider>
            <ScrollProgressBar />
            {children}
            <QuickCommandDock />
          </MotionProvider>
        </AuthKitProvider>
      </body>
    </html>
  );
}
