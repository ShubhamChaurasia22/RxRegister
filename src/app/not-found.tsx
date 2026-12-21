import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-5 py-24">
        <div className="mx-auto max-w-[560px] text-center space-y-6">
          <p className="font-mono-num text-[13px] text-[#979799]">Error 404</p>
          <h1 className="font-serif-editorial text-[44px] sm:text-[60px] leading-[1.1] tracking-[-0.02em] text-[#17191c]">
            This pharmacy page <em className="italic">was not found</em>.
          </h1>
          <p className="text-[16px] leading-[1.55] text-[#777b86]">
            The QR link may have a typo or the pharmacy may not have published its counter register yet. Use the links below to continue.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/" className="btn-primary min-h-[44px] px-6">
              Go to home
            </Link>
            <Link href="/demo" className="btn-secondary min-h-[44px] px-6">
              Open live demo
            </Link>
          </div>
          <div className="pt-4 text-[13px] text-[#979799]">
            Looking for a sample QR? Try{" "}
            <Link href="/swaroop-hospital-kanpur" className="text-[#17191c] underline underline-offset-4">
              Hospital demo
            </Link>{" "}
            or{" "}
            <Link href="/aminabad-medicos-lucknow" className="text-[#17191c] underline underline-offset-4">
              Retail demo
            </Link>
            .
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
