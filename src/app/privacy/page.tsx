import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollReveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Privacy Policy (DPDP Act 2023) | RxRegister UP",
  description:
    "How RxRegister UP collects, isolates, protects, and deletes pharmacy licence and inventory data under India's DPDP Act, 2023.",
};

const COMMITMENTS = [
  {
    label: "Zero data resale",
    text: "We never sell, rent, or broker pharmacy purchase rates, distributor invoices, or mobile numbers to advertisers, wholesalers, or competitors.",
  },
  {
    label: "Tenant isolation",
    text: "Every pharmacy sits behind PostgreSQL Row-Level Security (FORCE RLS). No other shop can query your private inventory or margin data.",
  },
  {
    label: "Retail PTR masking",
    text: "In Retail Chemist mode, PTR, PTC, MRP, and batch cost columns are stripped server-side before any public QR response is sent.",
  },
];

const SECTIONS = [
  {
    title: "1. What Data We Collect",
    body: "When you create an account or complete onboarding, we collect your name, work email, Indian mobile number (+91), legal pharmacy/hospital name, UP district, business type, Form 20/21 licence details, registered pharmacist credentials (name, qualification, UPSPC registration number), and the inventory spreadsheets or items you choose to upload.",
  },
  {
    title: "2. What Is Public vs. Strictly Private",
    body: "Public QR pages display only the disclosures required by Circular FSDA/OC/2026-27/3208: firm name, Form 20/21 licence numbers and validity, premises address, on-duty pharmacist name and registration, stock status, and (for Hospital mode only) Net Landed PTR and PTC. Owner login credentials, mobile numbers, distributor invoices, and Retail Chemist purchase prices stay strictly private.",
  },
  {
    title: "3. In-Browser Spreadsheet Parsing",
    body: "When you test the interactive demo or preview Excel/CSV imports, files are parsed directly inside your browser memory so headers can be auto-mapped and expired batches flagged before publishing to your isolated tenant database.",
  },
  {
    title: "4. Security, Private KYC Storage & CERT-In Readiness",
    body: "Traffic is encrypted over HTTPS with strict HTTP security headers (HSTS, X-Frame-Options: DENY, X-Content-Type-Options: nosniff). Sensitive Drug Licence scans (Form 20/21/20B) are stored in a private, non-public storage bucket accessed only via short-lived signed URLs. Cron automation endpoints fail closed without a Bearer secret, login redirects reject external open redirects, CSV audit exports neutralize formula injection, and security incidents are handled in accordance with CERT-In reporting timelines.",
  },
  {
    title: "5. Data Fiduciary vs. Data Processor (DPDP Act, 2023)",
    body: "For patient/visitor inquiries and shop records, the registered pharmacy acts as the Data Fiduciary and RxRegister acts as the Data Processor under India's Digital Personal Data Protection (DPDP) Act, 2023. As a Data Principal, you have the right to access and export your stored records in JSON format (/api/account/export), correct inaccurate licence or pharmacist information, withdraw consent, and request account and data deletion via our Grievance Officer.",
  },
  {
    title: "6. Cookies, Analytics & Device Fingerprinting",
    body: "We use strictly HttpOnly server-side session cookies solely to keep pharmacy owners signed into the dashboard. We do NOT use Google Analytics, Meta Pixel, or third-party ad-tracking pixels. For aggregate visitor counts and anti-abuse rate limiting, BYOP uses 100% first-party analytics powered by open-source FingerprintJS (hashed SHA-256 visitor IDs) and optional cookieless Umami analytics.",
  },
  {
    title: "7. Grievance Officer (IT Act 2000 & DPDP Act 2023)",
    body: "In accordance with Rule 5(9) of the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 and the Digital Personal Data Protection Act, 2023, you may contact our Grievance Officer for data correction, consent withdrawal, or account erasure via our Contact page or by emailing grievance@rxregister.in (acknowledged within 24 hours, resolved within 15 days).",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col">
      <SiteHeader />
      <main className="flex-1 py-16 sm:py-24">
        <div className="mx-auto max-w-[820px] px-5 sm:px-6 space-y-12">
          <ScrollReveal className="space-y-4 border-b border-[#ececec] pb-8">
            <p className="text-[14px] text-[#979799]">DPDP Act 2023 · Last updated December 19, 2026</p>
            <h1 className="font-serif-editorial text-[40px] sm:text-[56px] leading-[1.1] tracking-[-0.02em] text-[#17191c]">
              Privacy <em className="italic">policy</em>.
            </h1>
            <p className="text-[16px] leading-[1.55] text-[#777b86]">
              Clear commitments on how your Drug Licence, pharmacist credentials, and Marg/Busy purchase rates are protected.
            </p>
          </ScrollReveal>

          <ScrollReveal className="steep-card-peach p-7 sm:p-9 grid gap-6 sm:grid-cols-3">
            {COMMITMENTS.map((c) => (
              <div key={c.label} className="space-y-1.5">
                <div className="text-[14px] font-medium text-[#5d2a1a]">{c.label}</div>
                <p className="text-[13.5px] leading-[1.5] text-[#5d2a1a]/85">{c.text}</p>
              </div>
            ))}
          </ScrollReveal>

          <div className="space-y-8">
            {SECTIONS.map((s) => (
              <ScrollReveal key={s.title} className="space-y-2.5">
                <h2 className="font-serif-editorial text-[26px] leading-[1.25] text-[#17191c]">
                  {s.title}
                </h2>
                <p className="text-[15px] leading-[1.65] text-[#777b86]">{s.body}</p>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal className="steep-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[15px] font-medium text-[#17191c]">Data requests &amp; Grievance Officer</div>
              <div className="text-[14px] text-[#777b86]">
                Write to us for correction, export, or permanent deletion requests.
              </div>
            </div>
            <div className="flex gap-2.5">
              <Link href="/about#grievance" className="btn-secondary min-h-[40px] text-[14px]">
                Grievance details
              </Link>
              <Link href="/contact" className="btn-primary min-h-[40px] text-[14px]">
                Submit request
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
