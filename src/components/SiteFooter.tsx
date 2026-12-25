import React from "react";
import Link from "next/link";
import { ByopLogo } from "./icons/BespokePharmacyIcons";

export function SiteFooter() {
  return (
    <footer className="bg-white border-t border-[#ececec] py-14">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 space-y-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 text-[#17191c]">
              <ByopLogo className="w-7 h-7" />
              <span className="text-[16px] font-semibold">BYOP</span>
              <span className="rounded-full bg-[#fbe1d1] px-2 py-0.5 text-[10px] font-semibold text-[#5d2a1a]">
                Beta
              </span>
            </Link>
            <p className="text-[14px] leading-[1.55] text-[#777b86] max-w-[30ch]">
              Bring Your Own Pharmacy — Pan-India pharmacy website builder, Drug Licence QR display, and stock transparency platform (free basic sites during Beta; future plans may become paid).
            </p>
            <p className="text-[12px] text-[#979799]">
              PvPI Adverse Drug Helpline: <span className="font-mono-num text-[#17191c]">1800-180-3024</span>
            </p>
          </div>

          <div className="space-y-3">
            <div className="text-[13px] font-medium text-[#17191c]">Product</div>
            <ul className="space-y-2 text-[14px] text-[#777b86]">
              <li><Link href="/demo" className="hover:text-[#17191c]">Interactive demo</Link></li>
              <li><Link href="/pricing" className="hover:text-[#17191c]">Beta &amp; future pricing</Link></li>
              <li><Link href="/login?mode=signup" className="hover:text-[#17191c]">Create pharmacy website</Link></li>
              <li><Link href="/login" className="hover:text-[#17191c]">Sign in</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-[13px] font-medium text-[#17191c]">Resources</div>
            <ul className="space-y-2 text-[14px] text-[#777b86]">
              <li><Link href="/compliance-guide" className="hover:text-[#17191c]">Pan-India compliance guide</Link></li>
              <li><Link href="/compliance-guide#checklist" className="hover:text-[#17191c]">15-point inspection checklist</Link></li>
              <li><Link href="/compliance-guide#faq" className="hover:text-[#17191c]">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-[#17191c]">Support &amp; contact</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-[13px] font-medium text-[#17191c]">Company &amp; legal</div>
            <ul className="space-y-2 text-[14px] text-[#777b86]">
              <li><Link href="/about" className="hover:text-[#17191c]">About &amp; verification</Link></li>
              <li><Link href="/privacy" className="hover:text-[#17191c]">Privacy policy (DPDP 2023)</Link></li>
              <li><Link href="/terms" className="hover:text-[#17191c]">Terms of service</Link></li>
              <li><Link href="/about#grievance" className="hover:text-[#17191c]">Grievance officer</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ececec] pt-6 text-[13px] text-[#979799]">
          <span>© 2026 BYOP (Bring Your Own Pharmacy). Independent SaaS platform, not affiliated with CDSCO or any State Drug Control Authority.</span>
          <span className="font-mono-num">Pan-India · Beta v1</span>
        </div>
      </div>
    </footer>
  );
}
