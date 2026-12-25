"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  IconBoxes,
  IconCross,
  IconExternal,
  IconGrid,
  IconPrint,
  IconRegister,
  IconStampCheck,
  IconUpload,
} from "./icons";

interface DashboardShellProps {
  tenantName?: string;
  tenantSlug?: string;
  pharmacyType?: "retail" | "hospital";
  isSuperAdmin?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: IconGrid },
  { href: "/dashboard/builder", label: "Website Builder", icon: IconRegister },
  { href: "/dashboard/inventory", label: "Inventory & PTR", icon: IconBoxes },
  { href: "/dashboard/import", label: "Excel / CSV Bridge", icon: IconUpload },
  { href: "/dashboard/compliance", label: "Compliance & Audit", icon: IconStampCheck },
  { href: "/dashboard/standee", label: "QR Standee PDF", icon: IconPrint },
  { href: "/dashboard/domain", label: "Custom Domain", icon: IconExternal },
];

export function DashboardShell({
  tenantName,
  tenantSlug,
  pharmacyType,
  isSuperAdmin = false,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Dashboard sections" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`relative flex items-center gap-2.5 rounded-full px-3.5 py-2.5 text-[14px] transition-colors ${
              active
                ? "text-[#17191c] font-medium"
                : "text-[#777b86] hover:bg-[#f2f2f3] hover:text-[#17191c]"
            }`}
          >
            {active && (
              <motion.span
                layoutId="sidebar-active-bg"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-[#17191c]"
              />
            )}
            <Icon className={`relative z-10 w-4 h-4 shrink-0 ${active ? "text-white" : ""}`} />
            <span className={`relative z-10 ${active ? "text-white font-medium" : ""}`}>{item.label}</span>
          </Link>
        );
      })}
      {isSuperAdmin && (
        <div className="pt-3 mt-3 border-t border-[#ececec]">
          <Link
            href="/admin"
            onClick={onNavigate}
            className={`flex items-center gap-2.5 rounded-full px-3.5 py-2.5 text-[13.5px] transition-colors ${
              pathname.startsWith("/admin")
                ? "bg-[#17191c] text-white font-medium"
                : "text-[#777b86] hover:bg-[#f2f2f3] hover:text-[#17191c]"
            }`}
          >
            <IconRegister className="w-4 h-4 shrink-0" />
            <span>Super Admin</span>
          </Link>
        </div>
      )}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-[#ffffff] text-[#17191c] flex">
      {/* Desktop Sidebar (Matches Home Page Steep Editorial Theme) */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#ececec] bg-[#fafafb]">
        <div className="flex h-16 items-center justify-between gap-2.5 px-5 border-b border-[#ececec]">
          <Link href="/" className="flex items-center gap-2.5 font-semibold text-[#17191c] min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#17191c] text-white">
              <IconCross className="w-4 h-4" />
            </span>
            <span className="truncate text-[15px] tracking-tight">BYOP</span>
            <span className="rounded-full bg-[#fbe1d1] px-2 py-0.5 text-[10px] font-semibold text-[#5d2a1a]">
              Beta
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavLinks()}</div>

        <div className="p-4 border-t border-[#ececec] space-y-2.5">
          {tenantName ? (
            <div className="rounded-2xl bg-[#f2f2f3] p-3">
              <div className="text-xs font-medium text-[#17191c] truncate">{tenantName}</div>
              {pharmacyType && (
                <div className="mt-1.5">
                  <span className={`pill-badge ${pharmacyType === "hospital" ? "pill-warn" : "pill-ok"}`}>
                    {pharmacyType === "hospital" ? "Hospital mode" : "Retail mode"}
                  </span>
                </div>
              )}
            </div>
          ) : null}
          <button
            type="button"
            onClick={handleSignOut}
            className="btn-secondary w-full min-h-[38px] text-xs"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-white border-r border-slate-200 shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200">
                <span className="font-display font-bold text-sm text-slate-900">UP Pharmacy Register</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="h-9 w-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3">{renderNavLinks(() => setMobileOpen(false))}</div>
              <div className="p-4 border-t border-slate-200">
                <button type="button" onClick={handleSignOut} className="btn-secondary w-full min-h-[40px] text-xs">
                  Sign out
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="no-print sticky top-0 z-20 h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500">Dashboard</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {pathname.startsWith("/admin") ? "KYC Console" : activeItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {tenantSlug && (
              <Link
                href={`/${tenantSlug}`}
                target="_blank"
                className="btn-secondary min-h-[36px] px-4 text-xs"
              >
                <span className="hidden sm:inline">Public QR page</span>
                <span className="sm:hidden">QR</span>
                <IconExternal className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
