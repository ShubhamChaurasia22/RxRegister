import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from "@/components/MotionPrimitives";
import { IconFormSeal, IconPharmacistShield, IconDpdpVault } from "@/components/icons/BespokePharmacyIcons";

export const metadata: Metadata = {
  title: "About & Verification | RxRegister UP",
  description:
    "How RxRegister UP helps Uttar Pradesh pharmacies stay inspection-ready and how licence verification works.",
};

const VERIFICATION_STEPS = [
  {
    step: "01",
    title: "Self-declared draft",
    body: "When a pharmacy submits Form 20/21 numbers and pharmacist UPSPC details, the listing is marked Self-Declared until reviewed. We never stamp unverified shops as Verified.",
    icon: IconFormSeal,
  },
  {
    step: "02",
    title: "Duplicate UPSPC check",
    body: "Submitted pharmacist registration numbers are checked against existing records to flag accidental or unauthorized reuse across multiple premises.",
    icon: IconPharmacistShield,
  },
  {
    step: "03",
    title: "Manual KYC approval",
    body: "Our review console cross-checks uploaded licence details against official documentation before enabling the Verified status on the public counter QR page.",
    icon: IconDpdpVault,
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-16 sm:py-24 bg-white">
          <div className="mx-auto max-w-[960px] px-5 sm:px-6 space-y-6">
            <ScrollReveal className="space-y-4">
              <p className="text-[14px] text-[#979799]">About RxRegister UP</p>
              <h1 className="font-serif-editorial text-[40px] sm:text-[60px] leading-[1.08] tracking-[-0.02em] text-[#17191c]">
                Simple compliance software for{" "}
                <em className="italic">real Indian counters</em>.
              </h1>
              <p className="text-[17px] leading-[1.55] text-[#777b86] max-w-[60ch]">
                Following UP FSDA Circular FSDA/OC/2026-27/3208, every licensed medical store and hospital pharmacy in Uttar Pradesh needs a public, login-free webpage and counter QR standee. Because there is no centralized free government website builder, RxRegister UP gives pharmacies a clean, reliable way to comply without replacing Marg, Busy, or Tally.
              </p>
            </ScrollReveal>
          </div>
        </section>

        <section className="py-16 sm:py-20 bg-[#fafafb] border-y border-[#ececec]">
          <div className="mx-auto max-w-[960px] px-5 sm:px-6 space-y-10">
            <ScrollReveal className="space-y-2">
              <p className="text-[14px] text-[#979799]">Trust &amp; authenticity</p>
              <h2 className="font-serif-editorial text-[34px] sm:text-[44px] leading-[1.18] text-[#17191c]">
                How verification works.
              </h2>
              <p className="text-[15px] text-[#777b86] max-w-[58ch]">
                No fake badges, no instant unverifiable stamps. Here is how we verify pharmacy submissions honestly.
              </p>
            </ScrollReveal>

            <ScrollStagger className="grid gap-6 md:grid-cols-3">
              {VERIFICATION_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <ScrollStaggerItem key={item.step}>
                    <div className="steep-card h-full p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono-num text-[13px] text-[#979799]">{item.step}</span>
                        <Icon className="w-5 h-5 text-[#17191c]" />
                      </div>
                      <h3 className="text-[18px] font-medium text-[#17191c]">{item.title}</h3>
                      <p className="text-[14px] leading-[1.55] text-[#777b86]">{item.body}</p>
                    </div>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStagger>
          </div>
        </section>

        <section id="grievance" className="py-16 sm:py-24 bg-white">
          <div className="mx-auto max-w-[960px] px-5 sm:px-6 grid gap-6 md:grid-cols-2">
            <ScrollReveal className="steep-card p-7 space-y-3">
              <p className="text-[13px] text-[#979799]">Pilot status</p>
              <h2 className="font-serif-editorial text-[28px] text-[#17191c]">Early-access launch</h2>
              <p className="text-[14.5px] leading-[1.6] text-[#777b86]">
                RxRegister UP is currently onboarding early-partner retail chemists and hospital pharmacies across Uttar Pradesh. We do not display fabricated customer counts or fake testimonials.
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.08} className="steep-card-peach p-7 space-y-3">
              <p className="text-[13px] text-[#5d2a1a]/80">DPDP Act 2023</p>
              <h2 className="font-serif-editorial text-[28px] text-[#5d2a1a]">Grievance Officer</h2>
              <p className="text-[14.5px] leading-[1.6] text-[#5d2a1a]/90">
                For privacy requests, takedowns, or licence correction disputes, reach out via our Support page. Update this block with your registered legal entity name, postal address, and official grievance email before production launch.
              </p>
              <Link href="/contact" className="inline-flex text-[14px] font-medium text-[#5d2a1a] underline underline-offset-4">
                Open support &amp; grievance form →
              </Link>
            </ScrollReveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
