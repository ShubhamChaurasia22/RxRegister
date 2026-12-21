import type { Metadata } from "next";
import { LandingShowcase } from "@/components/LandingShowcase";

export const metadata: Metadata = {
  title: "RxRegister UP | Drug License, Pharmacist & Rate Transparency QR Platform",
  description:
    "Sync Marg ERP, Busy, or Tally exports into a live, inspection-ready pharmacy QR register for Uttar Pradesh hospitals and retail chemists. Protect retail margins and automate Form 20/21 display.",
  openGraph: {
    title: "RxRegister UP | Counter QR & Pharmacy Compliance Platform",
    description:
      "Instant Form 20/21 drug license, registered pharmacist, and live stock verification for UP hospitals and retail chemists.",
    type: "website",
  },
};

export default function HomePage() {
  return <LandingShowcase />;
}
