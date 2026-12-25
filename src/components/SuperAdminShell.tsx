"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  FileCheck2,
  Globe,
  LogOut,
  MapPin,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { ByopLogo } from "./icons/BespokePharmacyIcons";

export type AdminTabId = "tenants" | "kyc" | "domains" | "inquiries" | "states" | "consents";

interface SuperAdminShellProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  counts?: {
    tenants: number;
    pendingKyc: number;
    duplicates: number;
    domains: number;
    inquiries?: number;
    consents: number;
  };
  adminEmail?: string | null;
  children: React.ReactNode;
}

export function SuperAdminShell({
  activeTab,
  onSelectTab,
  counts,
  adminEmail,
  children,
}: SuperAdminShellProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const navItems: Array<{
    id: AdminTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "tenants", label: "Pharmacies & Actions", icon: Building2, badge: counts?.tenants },
    { id: "kyc", label: "KYC & Duplicate Audit", icon: ShieldCheck, badge: counts?.pendingKyc },
    { id: "domains", label: "Custom Domain Builds", icon: Globe, badge: counts?.domains },
    { id: "inquiries", label: "Support & Issues", icon: MessageSquare, badge: counts?.inquiries },
    { id: "states", label: "State Regulatory Rules", icon: MapPin },
    { id: "consents", label: "Legal Consent Ledger", icon: FileCheck2, badge: counts?.consents },
  ];

  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex">
      {/* Super Admin Sidebar — Matches Home Page Steep Editorial Theme */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#ececec] bg-[#fafafb]">
        <div className="flex h-16 items-center justify-between px-5 border-b border-[#ececec]">
          <Link href="/" className="flex items-center gap-2.5 text-[#17191c]">
            <ByopLogo className="w-7 h-7" />
            <span className="text-[15px] font-semibold tracking-[-0.01em]">BYOP</span>
          </Link>
          <span className="rounded-full bg-[#fbe1d1] px-2.5 py-0.5 text-[10px] font-medium text-[#5d2a1a]">
            Super Admin
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Super Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 rounded-full px-3.5 py-2.5 text-[13.5px] cursor-pointer transition-colors ${
                  active
                    ? "bg-[#17191c] text-white font-medium"
                    : "text-[#777b86] hover:bg-[#f2f2f3] hover:text-[#17191c]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono-num text-[11px] ${
                      active ? "bg-white/20 text-white" : "bg-[#f2f2f3] text-[#17191c]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#ececec] space-y-2.5">
          {adminEmail && (
            <div className="rounded-2xl bg-[#f2f2f3] p-3 text-xs">
              <div className="text-[11px] text-[#777b86]">Signed in as</div>
              <div className="font-medium text-[#17191c] truncate mt-0.5">{adminEmail}</div>
            </div>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="btn-secondary w-full min-h-[38px] text-xs gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#ececec] bg-white/90 backdrop-blur-md px-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="text-[13px] text-[#777b86] hidden lg:inline">
              Platform Governance · Pan-India Pharmacies &amp; KYC
            </span>
            <span className="text-[14px] font-medium text-[#17191c] lg:hidden">
              Super Admin
            </span>
          </div>
          <div className="flex items-center gap-1.5 lg:hidden overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium whitespace-nowrap ${
                  activeTab === item.id
                    ? "bg-[#17191c] text-white"
                    : "bg-[#f2f2f3] text-[#777b86]"
                }`}
              >
                {item.label.split(" ")[0]}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1200px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
