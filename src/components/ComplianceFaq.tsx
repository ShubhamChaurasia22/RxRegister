"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Minus } from "lucide-react";
import { SMOOTH_EASE } from "./MotionPrimitives";

const FAQS = [
  {
    q: "Does the UP government provide a free centralized portal for chemists?",
    a: "No. Circular FSDA/OC/2026-27/3208 does not provide a single government-hosted website builder where retail chemists or hospitals can log in and publish their store page. Each licensed premises must arrange its own public, login-free web URL and display a counter QR code.",
  },
  {
    q: "If I am a standalone retail chemist, will other shops or patients see my Marg purchase rate?",
    a: "No. In Retail Chemist mode, RxRegister UP strips PTR, PTC, MRP, and batch cost columns server-side before returning the public QR response. Only your Form 20/21 licences, pharmacist credentials, and stock availability status appear publicly.",
  },
  {
    q: "Do I have to replace Marg ERP, Busy, or Tally?",
    a: "No. Keep billing in your existing software. Upload your daily or weekly Excel/CSV export through our Excel Bridge, confirm matched columns, and publish your updated storefront timestamp.",
  },
  {
    q: "Can a WhatsApp Business catalog or Facebook page replace a dedicated website?",
    a: "No. Inspectors verify a dedicated, zero-login HTTPS webpage with structured Form 20/21 licence details, registered pharmacist details, and searchable weekly stock (plus PTR/PTC for hospital pharmacies).",
  },
  {
    q: "How does RxRegister UP handle unverified vs. verified shops?",
    a: "When you onboard, your pharmacy is labelled Self-Declared until documentation is reviewed. Duplicate UPSPC pharmacist registration numbers are flagged automatically so one registration cannot silently appear across multiple premises.",
  },
  {
    q: "What about my old office PC and mobile data connections?",
    a: "The public QR storefront is lightweight, mobile-first, and works with zero login or app download on ordinary smartphones. The owner dashboard works in any modern desktop or mobile browser.",
  },
];

export function ComplianceFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#ececec] rounded-[24px] bg-[#fafafb] border border-[#ececec] px-6">
      {FAQS.map((item, idx) => {
        const open = openIdx === idx;
        return (
          <div key={item.q} className="py-5">
            <button
              type="button"
              onClick={() => setOpenIdx(open ? null : idx)}
              aria-expanded={open}
              className="w-full flex items-center justify-between gap-4 text-left"
            >
              <span className="text-[16px] font-medium text-[#17191c] leading-[1.35]">
                {item.q}
              </span>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border border-[#ececec] text-[#17191c]">
                {open ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                  className="overflow-hidden"
                >
                  <p className="pt-3 pr-10 text-[15px] leading-[1.6] text-[#777b86]">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
