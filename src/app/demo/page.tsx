import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DemoSlideshow } from "@/components/DemoSlideshow";

export const metadata: Metadata = {
  title: "Product Walkthrough Demo | RxRegister UP",
  description:
    "Auto-playing, click-to-zoom walkthrough of RxRegister UP showing Circular FSDA/OC/2026-27/3208 compliance, Marg/Busy Excel mapping, Retail margin masking, and Hospital PTR/PTC.",
};

export default function DemoPage() {
  return (
    <div className="min-h-dvh bg-[#fafafb] text-[#17191c] flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-[680px]">
              <p className="font-mono-num text-[12.5px] text-[#979799]">
                Auto-play walkthrough · Muted by default · Ref FSDA/OC/2026-27/3208
              </p>
              <h1 className="font-serif-editorial text-[36px] sm:text-[52px] leading-[1.1] tracking-[-0.02em] text-[#17191c]">
                Watch how it works in <em className="italic">30 seconds</em>.
              </h1>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/compliance-guide" className="btn-secondary min-h-[40px] px-4 text-[13.5px]">
                Compliance guide
              </Link>
              <Link href="/login?mode=signup" className="btn-primary min-h-[40px] px-5 text-[13.5px]">
                Create free QR
              </Link>
            </div>
          </div>

          <DemoSlideshow />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
