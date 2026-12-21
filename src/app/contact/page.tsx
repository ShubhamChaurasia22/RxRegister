import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactForm } from "@/components/ContactForm";
import { ScrollReveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Support & Contact | RxRegister UP",
  description:
    "Reach RxRegister UP for pharmacy onboarding help, hospital PTR setup, Drug Inspector queries, or DPDP grievance requests.",
};

export default function ContactPage() {
  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col">
      <SiteHeader />
      <main className="flex-1 py-16 sm:py-24">
        <div className="mx-auto max-w-[1040px] px-5 sm:px-6 grid gap-12 lg:grid-cols-[0.85fr_1.15fr] items-start">
          <ScrollReveal className="space-y-6">
            <p className="text-[14px] text-[#979799]">Support</p>
            <h1 className="font-serif-editorial text-[40px] sm:text-[54px] leading-[1.1] tracking-[-0.02em] text-[#17191c]">
              Talk to a <em className="italic">real person</em>.
            </h1>
            <p className="text-[16px] leading-[1.55] text-[#777b86]">
              Whether you are preparing for a hospital pharmacy audit, mapping a dirty Marg ERP export, or filing a DPDP Act data request, send us a note.
            </p>
            <div className="steep-card p-6 space-y-2.5 text-[14px] text-[#777b86]">
              <div className="text-[#17191c] font-medium">Before you write</div>
              <p>
                Most questions about Circular FSDA/OC/2026-27/3208, free government portals, and retail margin privacy are answered in our{" "}
                <Link href="/compliance-guide#faq" className="text-[#17191c] underline underline-offset-4">
                  compliance FAQ
                </Link>
                .
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.08}>
            <ContactForm />
          </ScrollReveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
