"use client";

import React from "react";

interface BorderBeamProps {
  className?: string;
  colorFrom?: string;
  colorTo?: string;
}

/**
 * Quiet editorial highlight border (Steep avoids loud animated beams).
 */
export function BorderBeam({
  className = "",
  colorFrom = "#5d2a1a",
  colorTo = "#fbe1d1",
}: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden opacity-40 ${className}`}
      style={{
        padding: "1px",
        WebkitMask:
          "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${colorFrom} 0%, transparent 45%, ${colorTo} 100%)`,
        }}
      />
    </div>
  );
}
