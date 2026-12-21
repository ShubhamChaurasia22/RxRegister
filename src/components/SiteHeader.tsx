"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { signOutAction } from "@/app/auth/actions";
import { RxRegisterLogo } from "./icons/BespokePharmacyIcons";
import { SMOOTH_EASE } from "./MotionPrimitives";

const NAV_LINKS = [
  { href: "/compliance-guide", label: "Compliance guide" },
  { href: "/demo", label: "Live demo" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Support" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user: workosUser } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#ececec]/70">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6 h-16">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#17191c] whitespace-nowrap"
        >
          <RxRegisterLogo className="w-7 h-7" />
          <span className="text-[16px] font-medium tracking-[-0.01em]">
            RxRegister UP
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-[15px]">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors ${
                  active
                    ? "text-[#17191c] font-medium"
                    : "text-[#777b86] hover:text-[#17191c]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-4 shrink-0">
          {workosUser ? (
            <>
              <span className="text-[14px] text-[#777b86] truncate max-w-[180px]">
                {workosUser.firstName || workosUser.email}
              </span>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="text-[15px] text-[#17191c] hover:text-[#777b86] transition-colors"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
          <Link
            href="/login"
            className="text-[15px] text-[#17191c] hover:text-[#777b86] transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/login?mode=signup"
            className="btn-primary min-h-[38px] px-4 text-[14px] whitespace-nowrap"
          >
            Get started
          </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#ececec] text-[#17191c]"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: SMOOTH_EASE }}
            className="md:hidden overflow-hidden border-t border-[#ececec] bg-white"
          >
            <div className="px-5 py-4 space-y-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-full px-3 py-2 text-[15px] text-[#17191c] hover:bg-[#f2f2f3]"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-[#ececec] flex items-center gap-2">
                {workosUser ? (
                  <form action={signOutAction} className="flex-1">
                    <button
                      type="submit"
                      className="btn-secondary w-full min-h-[40px] text-[14px]"
                    >
                      Sign out
                    </button>
                  </form>
                ) : (
                  <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 min-h-[40px] text-[14px]"
                >
                  Sign in
                </Link>
                <Link
                  href="/login?mode=signup"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 min-h-[40px] text-[14px]"
                >
                  Get started
                </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
