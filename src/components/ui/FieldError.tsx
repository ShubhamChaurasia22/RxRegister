"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle } from "lucide-react";

interface FieldErrorProps {
  id?: string;
  message?: string;
}

/**
 * Subtle inline field validation message aligned to Steep's Sienna Brown accent.
 */
export function FieldError({ id, message }: FieldErrorProps) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -2 }}
          transition={{ duration: 0.16 }}
          className="mt-1 flex items-center gap-1.5 text-[12px] text-[#5d2a1a]"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** Helper class for invalid input borders */
export function inputErrorClass(hasError?: boolean): string {
  return hasError
    ? "border-[#5d2a1a] bg-[#fbe1d1]/20 focus:border-[#5d2a1a]"
    : "";
}
