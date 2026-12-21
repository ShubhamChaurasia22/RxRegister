"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";

interface ShimmerButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  variant?: "saffron" | "emerald" | "ghost";
  className?: string;
}

const MotionLink = motion.create(Link);

/**
 * Steep pill button — filled Ink Black lozenge or crisp ghost pill.
 */
export function ShimmerButton({
  children,
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "saffron",
  className = "",
}: ShimmerButtonProps) {
  const paletteClass =
    variant === "ghost"
      ? "bg-transparent text-[#17191c] border-[#17191c] hover:bg-[#f2f2f3]"
      : "bg-[#17191c] text-white border-[#17191c] hover:bg-[#2b2e34]";

  const sharedClass = `group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border font-normal text-[15px] px-5 min-h-[44px] transition-colors disabled:opacity-50 ${paletteClass} ${className}`;

  if (href) {
    return (
      <MotionLink
        href={href}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        className={sharedClass}
      >
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </MotionLink>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={sharedClass}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
