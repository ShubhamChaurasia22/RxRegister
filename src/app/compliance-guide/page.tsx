import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ComplianceFaq } from "@/components/ComplianceFaq";
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from "@/components/MotionPrimitives";
import { Check } from "lucide-react";

export const metadata: Metadata = {
  title: "UP FSDA Compliance Guide (Circular FSDA/OC/2026-27/3208) | RxRegister UP",
  description:
    "Plain-language guide to UP FSDA Circular FSDA/OC/2026-27/3208 covering Retail vs. Hospital pharmacy QR mandates, 15-point inspection checklist, and FAQ.",
};

const TIER1 = [
  "Public HTTPS webpage with zero login, OTP, or app-install wall.",
  "Visible billing-counter QR code standee + printed URL.",
  "Legal Firm Name matching Form 20 & Form 21 licences verbatim.",
  "Valid Form 20/21 numbers and unexpired validity dates.",
  "Licensed premises address and operating hours.",
  "Registered pharmacist name, UPSPC reg. number, and photo.",
  "Stock availability updated at least once every 7 calendar days.",
  "Immutable weekly stock update log for inspection proof.",
];

const TIER2 = [
  "Covers all 4 categories: Medicines, Medical Devices, Surgical Consumables, Nutraceuticals.",
  "Generic salt / formula composition on every listed item.",
  "Brand name, pack size, and legal manufacturer/marketer name.",
  "Net Landed PTR (Price to Retailer, Incl. GST) alongside PTC (Price to Consumer) and MRP.",
  "Transparent footnote explaining GST, cold-chain, storage, and operational overheads.",
];

const CHECKLIST = [
  "Counter QR standee and URL visibly displayed at the customer side of billing counter.",
  "Scanning QR on mobile data opens the pharmacy page with zero login or OTP.",
  "Header displays exact Legal Firm Name matching Form 20 and Form 21 licences.",
  "Form 20 and Form 21 licence numbers and expiry dates are accurate and unexpired.",
  "Licensed premises address matches the Drug Licence verbatim.",
  "Registered pharmacist name and UPSPC registration number are displayed.",
  "On-duty pharmacist profile visually matches the person supervising dispensing.",
  "Last stock updated timestamp is within the past 7 calendar days.",
  "Five random shelf medicines match availability on the public QR page.",
  "Hospital tier: medicines, medical devices, surgical consumables, and nutraceuticals covered.",
  "Hospital tier: generic salt, brand, and manufacturer appear on every item.",
  "Hospital tier: Net Landed PTR (Incl. GST) and PTC match purchase invoices and bills.",
  "Each physical branch maintains a separate URL, QR code, and licence header.",
  "Chronological purchase invoices and Schedule H1 memos are ready for inspection.",
  "52-week stock update audit log shows continuous weekly compliance.",
];

export default function ComplianceGuidePage() {
  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-16 sm:py-24 bg-white">
          <div className="mx-auto max-w-[1040px] px-5 sm:px-6 space-y-6">
            <ScrollReveal className="space-y-4">
              <p className="font-mono-num text-[13px] text-[#979799]">
                Reference · Circular FSDA/OC/2026-27/3208
              </p>
              <h1 className="font-serif-editorial text-[40px] sm:text-[60px] leading-[1.08] tracking-[-0.02em] text-[#17191c] max-w-[820px]">
                UP FSDA pharmacy QR <em className="italic">compliance guide</em>.
              </h1>
              <p className="text-[17px] leading-[1.55] text-[#777b86] max-w-[60ch]">
                What every retail medical store and hospital pharmacy in Uttar Pradesh needs on its public counter QR page, explained in plain language.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/demo" className="btn-primary min-h-[44px] px-6">
                  Try interactive demo
                </Link>
                <Link href="/login?mode=signup" className="btn-secondary min-h-[44px] px-6">
                  Create free QR
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <section className="py-16 sm:py-20 bg-[#fafafb] border-y border-[#ececec]">
          <div className="mx-auto max-w-[1040px] px-5 sm:px-6 grid gap-6 md:grid-cols-2">
            <ScrollReveal className="steep-card p-7 sm:p-8 space-y-5">
              <div className="text-[13px] text-[#979799]">Tier 1 · All UP pharmacies</div>
              <h2 className="font-serif-editorial text-[30px] text-[#17191c]">Retail chemist baseline</h2>
              <ul className="space-y-3 text-[14.5px] text-[#777b86]">
                {TIER1.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 shrink-0 mt-1 text-[#17191c]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </ScrollReveal>

            <ScrollReveal delay={0.08} className="rounded-[24px] bg-[#17191c] text-white p-7 sm:p-8 space-y-5">
              <div className="text-[13px] text-[#a3a6af]">Tier 2 · Hospital &amp; in-patient units</div>
              <h2 className="font-serif-editorial text-[30px] text-white">Additional PTR / PTC rules</h2>
              <ul className="space-y-3 text-[14.5px] text-white/85">
                {TIER2.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 shrink-0 mt-1 text-[#fbe1d1]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          </div>
        </section>

        <section id="checklist" className="py-16 sm:py-24 bg-white">
          <div className="mx-auto max-w-[1040px] px-5 sm:px-6 space-y-10">
            <ScrollReveal className="space-y-2">
              <p className="text-[14px] text-[#979799]">Self-audit</p>
              <h2 className="font-serif-editorial text-[36px] sm:text-[46px] text-[#17191c]">
                15-point Drug Inspector checklist.
              </h2>
            </ScrollReveal>

            <ScrollStagger className="grid gap-3 md:grid-cols-2" stagger={0.03}>
              {CHECKLIST.map((line, i) => (
                <ScrollStaggerItem key={line}>
                  <div className="steep-card px-5 py-4 flex items-start gap-3 text-[14px] text-[#17191c]">
                    <span className="font-mono-num text-[12px] text-[#979799] mt-0.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="leading-[1.5]">{line}</span>
                  </div>
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>
          </div>
        </section>

        <section id="faq" className="py-16 sm:py-24 bg-[#fafafb] border-t border-[#ececec]">
          <div className="mx-auto max-w-[820px] px-5 sm:px-6 space-y-10">
            <ScrollReveal className="space-y-2 text-center">
              <p className="text-[14px] text-[#979799]">FAQ</p>
              <h2 className="font-serif-editorial text-[36px] sm:text-[46px] text-[#17191c]">
                Common questions.
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.08}>
              <ComplianceFaq />
            </ScrollReveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
