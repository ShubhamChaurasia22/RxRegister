import React, { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col">
      <Suspense fallback={<div className="h-16 border-b border-[#ececec]" />}>
        <SiteHeader />
      </Suspense>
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
            <Link href="/login?mode=signup" className="btn-secondary min-h-[44px] px-6">
              Register your pharmacy
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
