"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Calculator, Command, Search, X } from "lucide-react";
import { calculatePtrTiers, formatInr } from "@/lib/pricing";
import { CustomSelect } from "./CustomSelect";
import { SMOOTH_EASE } from "../MotionPrimitives";

interface NavDestination {
  label: string;
  hint: string;
  href: string;
  group: string;
}

const DESTINATIONS: NavDestination[] = [
  { label: "Home", hint: "Editorial overview", href: "/", group: "Explore" },
  { label: "Interactive Demo", hint: "Owner, patient & inspector views", href: "/demo", group: "Explore" },
  { label: "UP FSDA Compliance Guide", hint: "Circular rules, checklist & FAQ", href: "/compliance-guide", group: "Explore" },
  { label: "About & Verification", hint: "Self-declared vs verified & grievance", href: "/about", group: "Trust" },
  { label: "Support & Contact", hint: "Onboarding & audit questions", href: "/contact", group: "Trust" },
  { label: "Privacy Policy (DPDP 2023)", hint: "How pharmacy data is isolated", href: "/privacy", group: "Legal" },
  { label: "Terms of Service", hint: "Platform terms & obligations", href: "/terms", group: "Legal" },
  { label: "Hospital Sample QR", hint: "Swaroop Care Hospital · PTR enabled", href: "/swaroop-hospital-kanpur", group: "Samples" },
  { label: "Retail Sample QR", hint: "Aminabad Medicos · Rates masked", href: "/aminabad-medicos-lucknow", group: "Samples" },
  { label: "Create Pharmacy Account", hint: "3-step onboarding wizard", href: "/login?mode=signup", group: "Workspace" },
  { label: "Sign In", hint: "Owner dashboard access", href: "/login", group: "Workspace" },
  { label: "Dashboard Overview", hint: "Live status & shift toggle", href: "/dashboard", group: "Workspace" },
  { label: "Inventory & PTR", hint: "Manage medicines & batches", href: "/dashboard/inventory", group: "Workspace" },
  { label: "Excel / CSV Bridge", hint: "Marg, Busy, Tally mapper", href: "/dashboard/import", group: "Workspace" },
  { label: "Compliance & Audit", hint: "Checklist & CSV audit export", href: "/dashboard/compliance", group: "Workspace" },
  { label: "QR Standee PDF", hint: "Print-ready A4 / A5 standee", href: "/dashboard/standee", group: "Workspace" },
];

export function QuickCommandDock() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"jump" | "calc">("jump");
  const [query, setQuery] = useState("");

  // Mini Net Landed PTR calculator state
  const [invoicePtr, setInvoicePtr] = useState("100");
  const [gstPct, setGstPct] = useState(12);
  const [tdPct, setTdPct] = useState("0");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DESTINATIONS;
    return DESTINATIONS.filter(
      (d) =>
        d.label.toLowerCase().includes(q) ||
        d.hint.toLowerCase().includes(q) ||
        d.group.toLowerCase().includes(q)
    );
  }, [query]);

  const ptrResult = useMemo(() => {
    const ptr = Math.max(0, Number.parseFloat(invoicePtr) || 0);
    const td = Math.min(99, Math.max(0, Number.parseFloat(tdPct) || 0));
    return calculatePtrTiers({
      invoicePtr: ptr,
      gstSlab: gstPct,
      tradeDiscountPct: td,
      schemePaidQty: 1,
      schemeFreeQty: 0,
    });
  }, [invoicePtr, gstPct, tdPct]);

  const goTo = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      {/* Subtle Floating Trigger Pill — bottom-right, unobtrusive, all pages */}
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        aria-label="Open quick navigation and PTR calculator"
        className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#17191c] px-4 py-2.5 text-[13px] text-white shadow-[0_12px_32px_-8px_rgba(23,25,28,0.42)] hover:bg-[#2b2e34] transition-colors"
      >
        <Command className="w-3.5 h-3.5 text-[#fbe1d1]" />
        <span className="hidden sm:inline">Quick tools</span>
        <kbd className="hidden sm:inline rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-mono-num text-white/85">
          ⌘K
        </kbd>
      </motion.button>

      {/* Interactive Modal Palette */}
      <AnimatePresence>
        {open && (
          <div
            className="no-print fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
            role="dialog"
            aria-modal="true"
            aria-label="Quick navigation and PTR calculator"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-[#17191c]/35 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="relative z-10 w-full max-w-[560px] rounded-[20px] bg-white shadow-[0_0_0_1px_rgba(4,23,43,0.06),0_24px_50px_-12px_rgba(0,0,0,0.22)] overflow-hidden"
            >
              {/* Header Tabs */}
              <div className="flex items-center justify-between gap-3 border-b border-[#ececec] px-4 py-3">
                <div className="inline-flex rounded-full bg-[#f2f2f3] p-1">
                  {(
                    [
                      { id: "jump", label: "Jump to page", icon: Search },
                      { id: "calc", label: "PTR calculator", icon: Calculator },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTab(item.id)}
                        className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] transition-colors ${
                          active ? "text-[#17191c] font-medium" : "text-[#777b86] hover:text-[#17191c]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="command-dock-tab"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                          />
                        )}
                        <Icon className="w-3.5 h-3.5" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close quick tools"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#777b86] hover:bg-[#f2f2f3] hover:text-[#17191c]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {tab === "jump" ? (
                  <motion.div
                    key="jump"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: SMOOTH_EASE }}
                    className="p-3 space-y-2"
                  >
                    <div className="flex items-center gap-2.5 rounded-[14px] border border-[#ececec] bg-[#fafafb] px-3.5 py-2.5">
                      <Search className="w-4 h-4 text-[#a3a6af] shrink-0" />
                      <input
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search pages, demo, or tools…"
                        className="w-full bg-transparent text-[14px] text-[#17191c] placeholder:text-[#a3a6af] focus:outline-none"
                      />
                    </div>

                    <div className="max-h-[320px] overflow-y-auto divide-y divide-[#f2f2f3]">
                      {filtered.length === 0 ? (
                        <div className="py-8 text-center text-[13px] text-[#777b86]">
                          No matching destination.
                        </div>
                      ) : (
                        filtered.map((d) => {
                          const isCurrent = pathname === d.href;
                          return (
                            <button
                              key={d.href}
                              type="button"
                              onClick={() => goTo(d.href)}
                              className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left rounded-[12px] hover:bg-[#fafafb] transition-colors group"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-[14px] font-medium text-[#17191c]">
                                  <span className="truncate">{d.label}</span>
                                  {isCurrent && (
                                    <span className="rounded-full bg-[#fbe1d1] px-2 py-0.5 text-[10px] font-medium text-[#5d2a1a]">
                                      Here
                                    </span>
                                  )}
                                </div>
                                <div className="text-[12px] text-[#777b86] truncate">{d.hint}</div>
                              </div>
                              <ArrowRight className="w-4 h-4 text-[#a3a6af] shrink-0 group-hover:text-[#17191c] group-hover:translate-x-0.5 transition-all" />
                            </button>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="calc"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: SMOOTH_EASE }}
                    className="p-5 space-y-5"
                  >
                    <p className="text-[13px] text-[#777b86]">
                      Preview the exact Net Landed PTR math used on Hospital Transparency Tables.
                    </p>

                    <div className="grid grid-cols-3 gap-3">
                      <label className="space-y-1.5 text-[12px] text-[#777b86]">
                        <span>Invoice PTR (₹)</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={invoicePtr}
                          onChange={(e) => setInvoicePtr(e.target.value)}
                          className="saas-input font-mono-num"
                        />
                      </label>

                      <div className="space-y-1.5 text-[12px] text-[#777b86]">
                        <label htmlFor="dock-gst-slab" className="block">GST slab</label>
                        <CustomSelect
                          id="dock-gst-slab"
                          value={String(gstPct)}
                          onChange={(val) => setGstPct(Number(val))}
                          options={[
                            { value: "0", label: "0%" },
                            { value: "5", label: "5%" },
                            { value: "12", label: "12%" },
                            { value: "18", label: "18%" },
                          ]}
                        />
                      </div>

                      <label className="space-y-1.5 text-[12px] text-[#777b86]">
                        <span>Discount (%)</span>
                        <input
                          type="number"
                          min="0"
                          max="99"
                          step="0.5"
                          value={tdPct}
                          onChange={(e) => setTdPct(e.target.value)}
                          className="saas-input font-mono-num"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-[#f2f2f3] p-4">
                      <div>
                        <div className="text-[12px] text-[#777b86]">GST-inclusive PTR</div>
                        <div className="mt-1 text-[20px] font-medium font-mono-num text-[#17191c]">
                          {formatInr(ptrResult.gstInclusivePtr)}
                        </div>
                      </div>
                      <div className="rounded-[12px] bg-[#fbe1d1] px-3 py-2">
                        <div className="text-[12px] text-[#5d2a1a]">Net landed PTR</div>
                        <div className="mt-0.5 text-[20px] font-medium font-mono-num text-[#5d2a1a]">
                          {formatInr(ptrResult.netEffectivePtr)}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
