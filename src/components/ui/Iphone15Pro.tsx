"use client";

import React from "react";

interface Iphone15ProProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Photorealistic iPhone 15 Pro hardware frame
 * Metallic titanium bezel, side hardware buttons, Dynamic Island,
 * inner screen glass reflection, and multi-layered ambient shadow.
 */
export function Iphone15Pro({ children, className = "" }: Iphone15ProProps) {
  return (
    <div className={`relative select-none ${className}`}>
      {/* Left side hardware buttons (Action + Volume) */}
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[78px] h-5 w-[3px] rounded-l-sm bg-gradient-to-b from-[#64748b] via-[#334155] to-[#1e293b]"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[112px] h-9 w-[3px] rounded-l-sm bg-gradient-to-b from-[#64748b] via-[#334155] to-[#1e293b]"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[156px] h-9 w-[3px] rounded-l-sm bg-gradient-to-b from-[#64748b] via-[#334155] to-[#1e293b]"
      />
      {/* Right side power button */}
      <span
        aria-hidden="true"
        className="absolute -right-[3px] top-[124px] h-14 w-[3px] rounded-r-sm bg-gradient-to-b from-[#64748b] via-[#334155] to-[#1e293b]"
      />

      {/* Titanium Outer Chassis */}
      <div
        className="rounded-[44px] p-[5px] bg-[linear-gradient(145deg,#475569_0%,#1e293b_28%,#0f172a_62%,#334155_100%)]"
        style={{
          boxShadow:
            "0 30px 60px -15px rgba(15, 23, 42, 0.36), 0 12px 24px -10px rgba(6, 78, 59, 0.18), inset 0 0 0 1px rgba(255,255,255,0.22)",
        }}
      >
        {/* Inner Black Bezel */}
        <div className="relative rounded-[39px] bg-[#0B0F12] p-[6px] overflow-hidden">
          {/* Active Screen Surface */}
          <div className="relative rounded-[33px] bg-[#FAFAF9] overflow-hidden">
            {/* Status Bar + Dynamic Island */}
            <div className="relative flex items-center justify-between px-5 pt-2.5 pb-1.5 bg-[#17191c] text-white text-[10px] font-semibold">
              <span className="font-mono-num">9:41</span>
              <span
                aria-hidden="true"
                className="h-[18px] w-[72px] rounded-full bg-black shadow-inner flex items-center justify-end pr-2"
              >
                <span className="h-2 w-2 rounded-full bg-[#1e293b] ring-1 ring-[#334155]" />
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-[#fbe1d1]" />
                <span className="font-mono-num">5G</span>
              </span>
            </div>

            {children}

            {/* Home Indicator Bar */}
            <div className="flex justify-center pb-2 pt-1.5 bg-[#FAFAF9]">
              <span
                aria-hidden="true"
                className="h-1 w-24 rounded-full bg-slate-900/20"
              />
            </div>

            {/* Subtle top-left glass reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0)_32%)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
