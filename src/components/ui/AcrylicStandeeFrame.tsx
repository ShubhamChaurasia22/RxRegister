"use client";

import React from "react";

interface AcrylicStandeeFrameProps {
  title: string;
  subtitle?: string;
  licenceCode: string;
  badgeText?: string;
  qrDataUrl?: string;
  caption?: string;
  className?: string;
}

/**
 * Tilted tabletop acrylic QR standee styled in the Steep monochrome palette
 * with corner scan brackets, hairline edge bevel, and weighted base.
 */
export function AcrylicStandeeFrame({
  title,
  subtitle,
  licenceCode,
  badgeText = "VERIFIED PHARMACY QR",
  qrDataUrl,
  caption = "Scan with Phone Camera",
  className = "",
}: AcrylicStandeeFrameProps) {
  return (
    <div className={`acrylic-stage shrink-0 ${className}`}>
      <div className="w-[184px] sm:w-[196px]">
        <div className="acrylic-standee relative rounded-[20px] border border-[#ececec] p-4 text-center space-y-3 overflow-hidden">
          <div className="acrylic-gloss absolute inset-0 rounded-[20px]" />

          <div className="relative z-10 rounded-full bg-[#17191c] text-white py-1 px-2.5 text-[9px] font-medium tracking-wider uppercase">
            {badgeText}
          </div>

          <div className="relative z-10">
            <div className="text-[12.5px] font-medium text-[#17191c] leading-tight">
              {title}
            </div>
            {subtitle && (
              <div className="text-[10px] text-[#777b86] mt-0.5 truncate">
                {subtitle}
              </div>
            )}
          </div>

          {/* QR Frame with Corner Scan Brackets */}
          <div className="relative z-10 inline-flex items-center justify-center p-2.5 bg-white rounded-[12px] border border-[#ececec]">
            <span aria-hidden="true" className="absolute -top-0.5 -left-0.5 h-3 w-3 border-t-2 border-l-2 border-[#17191c] rounded-tl-[4px]" />
            <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 h-3 w-3 border-t-2 border-r-2 border-[#17191c] rounded-tr-[4px]" />
            <span aria-hidden="true" className="absolute -bottom-0.5 -left-0.5 h-3 w-3 border-b-2 border-l-2 border-[#17191c] rounded-bl-[4px]" />
            <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 h-3 w-3 border-b-2 border-r-2 border-[#17191c] rounded-br-[4px]" />
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR standee code for ${title}`}
                width={96}
                height={96}
                className="h-[94px] w-[94px]"
              />
            ) : (
              <div className="h-[94px] w-[94px] bg-[#f2f2f3] rounded-[6px]" />
            )}
          </div>

          <div className="relative z-10 font-mono-num text-[10px] font-medium text-[#17191c] bg-[#f2f2f3] rounded-full px-2.5 py-1 truncate">
            {licenceCode}
          </div>

          <div className="relative z-10 text-[9.5px] text-[#777b86]">
            {caption}
          </div>
        </div>
        <div
          className="acrylic-base mx-auto h-4 w-[88%] rounded-full"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
