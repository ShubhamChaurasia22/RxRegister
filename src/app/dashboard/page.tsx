"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { useTenantContext } from "@/lib/use-tenant-context";
import {
  buildCanonicalQrUrl,
  formatDateShort,
  formatIstDateTime,
  getDaysSince,
} from "@/lib/pricing";
import { FORM_TYPE_LABELS } from "@/lib/i18n";
import {
  IconAlert,
  IconBoxes,
  IconClock,
  IconRegister,
  IconStampCheck,
  IconUpload,
} from "@/components/icons";

interface LicenceRow {
  id: string;
  form_type: string;
  licence_number: string;
  expiry_date: string;
  verification_status: string;
}

interface PharmacistRow {
  id: string;
  full_name: string;
  qualification: string;
  upspc_reg_no: string;
  upspc_valid_upto: string;
  photo_url?: string | null;
  is_on_duty: boolean;
  is_primary: boolean;
}

export default function DashboardOverviewPage() {
  const ctx = useTenantContext();
  const [batchCount, setBatchCount] = useState(0);
  const [expiredCount, setExpiredCount] = useState(0);
  const [licences, setLicences] = useState<LicenceRow[]>([]);
  const [pharmacists, setPharmacists] = useState<PharmacistRow[]>([]);
  const [shiftBusyId, setShiftBusyId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [typeBusy, setTypeBusy] = useState(false);
  const [analytics, setAnalytics] = useState<{
    totalViews: number;
    uniqueVisitors: number;
    qrScans: number;
    whatsappClicks: number;
    topPaths: Array<{ path: string; count: number }>;
  }>({ totalViews: 0, uniqueVisitors: 0, qrScans: 0, whatsappClicks: 0, topPaths: [] });

  const loadDetails = async (_tenantId: string) => {
    const [res, aRes] = await Promise.all([
      fetch("/api/dashboard/overview", { cache: "no-store" }),
      fetch("/api/analytics/stats", { cache: "no-store" }),
    ]);
    if (res.ok) {
      const data = (await res.json()) as {
        batchCount?: number;
        expiredCount?: number;
        licences?: LicenceRow[];
        pharmacists?: PharmacistRow[];
      };
      setBatchCount(data.batchCount ?? 0);
      setExpiredCount(data.expiredCount ?? 0);
      setLicences(data.licences ?? []);
      setPharmacists(data.pharmacists ?? []);
    }
    if (aRes.ok) {
      const aData = (await aRes.json()) as typeof analytics;
      setAnalytics(aData);
    }
  };

  useEffect(() => {
    if (ctx.tenant?.id) loadDetails(ctx.tenant.id);
  }, [ctx.tenant?.id]);

  const handleShiftSwap = async (pharmacistId: string, action: "check_in" | "check_out") => {
    setShiftBusyId(pharmacistId);
    setActionMsg(null);
    try {
      const res = await fetch("/api/dashboard/overview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_shift", pharmacistId, shiftAction: action }),
      });
      if (!res.ok) throw new Error("Could not update shift.");
      if (ctx.tenant) await loadDetails(ctx.tenant.id);
      setActionMsg("On-duty pharmacist updated. Public QR page refreshes automatically.");
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : "Could not update shift.");
    } finally {
      setShiftBusyId(null);
    }
  };

  const handleOverviewPhotoUpload = async (pharmacistId: string, file: File | undefined) => {
    if (!file) return;
    setActionMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("pharmacistId", pharmacistId);
    const res = await fetch("/api/compliance/photo", { method: "POST", body: fd });
    const json = (await res.json().catch(() => ({}))) as { photoUrl?: string; error?: string };
    if (res.ok && json.photoUrl) {
      setPharmacists((prev) =>
        prev.map((p) => (p.id === pharmacistId ? { ...p, photo_url: json.photoUrl! } : p))
      );
      setActionMsg("Pharmacist photo uploaded and synced to your live website.");
    } else {
      setActionMsg(json.error || "Could not upload pharmacist photo.");
    }
  };

  const handleSwitchPharmacyType = async (nextType: "retail" | "hospital") => {
    if (!ctx.tenant || ctx.tenant.pharmacy_type === nextType) return;
    setTypeBusy(true);
    setActionMsg(null);
    try {
      const res = await fetch("/api/dashboard/overview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "switch_pharmacy_type", pharmacyType: nextType }),
      });
      if (!res.ok) throw new Error("Could not switch pharmacy mode.");
      await ctx.refresh();
      setActionMsg(
        nextType === "hospital"
          ? "Switched to Hospital mode. Public QR displays Net Landed PTR (Incl. GST) and PTC."
          : "Switched to Retail mode. All purchase prices are stripped from the public QR page."
      );
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : "Could not switch pharmacy mode.");
    } finally {
      setTypeBusy(false);
    }
  };

  if (ctx.loading) {
    return (
      <DashboardShell isSuperAdmin={ctx.isSuperAdmin}>
        <div className="py-12 text-sm text-slate-500">Loading pharmacy control room...</div>
      </DashboardShell>
    );
  }

  if (ctx.error) {
    return (
      <DashboardShell isSuperAdmin={ctx.isSuperAdmin}>
        <div className="steep-card-peach max-w-xl p-6 space-y-3">
          <div className="font-medium text-sm text-[#5d2a1a]">{ctx.error}</div>
          <Link href="/login" className="btn-primary text-xs min-h-[38px]">
            Go to sign in
          </Link>
        </div>
      </DashboardShell>
    );
  }

  if (!ctx.tenant) {
    const firstName = ctx.userDisplayName?.split(" ")[0] || "there";
    const setupSteps = [
      {
        num: "01",
        title: "Account verified",
        desc: `Signed in as ${ctx.userEmail || ctx.userDisplayName || "your account"}.`,
        href: null as string | null,
        done: true,
        cta: "Completed",
      },
      {
        num: "02",
        title: "Add Form 20 & 21 licences",
        desc: "Enter drug licence numbers, expiry dates, and premises address.",
        href: "/onboarding",
        done: false,
        cta: "Open setup wizard",
      },
      {
        num: "03",
        title: "Upload Marg / Busy Excel",
        desc: "Auto-map headers and quarantine expired batches before publishing.",
        href: "/dashboard/import",
        done: false,
        cta: "Open Excel bridge",
      },
      {
        num: "04",
        title: "Print counter QR standee",
        desc: "Download A4 or A5 vector PDF with English + Hindi scan guide.",
        href: "/dashboard/standee",
        done: false,
        cta: "Preview standee",
      },
    ];

    return (
      <DashboardShell isSuperAdmin={ctx.isSuperAdmin}>
        <div className="space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-mono-num text-[12px] text-[#979799]">
                Pharmacy Control Room · Ref FSDA/OC/2026-27/3208
              </p>
              <h1 className="font-serif-editorial text-[34px] sm:text-[44px] leading-[1.1] tracking-[-0.015em] text-[#17191c]">
                Welcome, <em className="italic">{firstName}</em>.
              </h1>
              <p className="text-[15px] text-[#777b86] max-w-[60ch]">
                Your account is active. Complete the setup steps below to publish your live counter QR page and weekly stock audit log.
              </p>
            </div>
            <span className="pill-badge pill-warn py-1.5 px-3">
              Setup in progress · Self-Declared
            </span>
          </div>

          {/* KPI Overview Cards */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="steep-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#777b86]">Active batches</span>
                <IconBoxes className="w-4 h-4 text-[#17191c]" />
              </div>
              <div className="font-mono-num text-3xl text-[#17191c]">0</div>
              <div className="text-[12px] text-[#979799]">Ready for Excel import</div>
            </div>

            <div className="steep-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#777b86]">Expired quarantined</span>
                <IconAlert className="w-4 h-4 text-[#17191c]" />
              </div>
              <div className="font-mono-num text-3xl text-[#17191c]">0</div>
              <div className="text-[12px] text-[#979799]">Auto-checked on sync</div>
            </div>

            <div className="steep-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#777b86]">Compliance cadence</span>
                <IconClock className="w-4 h-4 text-[#17191c]" />
              </div>
              <div className="font-mono-num text-xl text-[#17191c]">7 days</div>
              <div className="text-[12px] text-[#979799]">Weekly update rule</div>
            </div>

            <div className="steep-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#777b86]">Auth provider</span>
                <IconStampCheck className="w-4 h-4 text-[#17191c]" />
              </div>
              <div className="text-xl text-[#17191c] capitalize">
                Encrypted Session
              </div>
              <div className="text-[12px] text-[#979799] truncate">
                {ctx.userEmail ?? "Signed in"}
              </div>
            </div>
          </section>

          {/* 4-Step Setup Checklist */}
          <section className="space-y-4">
            <h2 className="font-serif-editorial text-[28px] text-[#17191c]">
              Launch checklist
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {setupSteps.map((s) => (
                <div
                  key={s.num}
                  className={
                    s.done
                      ? "rounded-[24px] bg-[#17191c] text-white p-6 flex flex-col justify-between gap-4"
                      : "steep-artifact p-6 flex flex-col justify-between gap-4"
                  }
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`font-mono-num text-xs ${s.done ? "text-[#a3a6af]" : "text-[#979799]"}`}>
                        Step {s.num}
                      </span>
                      {s.done && (
                        <span className="rounded-full bg-[#fbe1d1] px-2.5 py-0.5 text-[11px] font-medium text-[#5d2a1a]">
                          Done
                        </span>
                      )}
                    </div>
                    <h3 className={`text-[18px] font-medium ${s.done ? "text-white" : "text-[#17191c]"}`}>
                      {s.title}
                    </h3>
                    <p className={`text-[14px] leading-[1.5] ${s.done ? "text-white/75" : "text-[#777b86]"}`}>
                      {s.desc}
                    </p>
                  </div>
                  {s.href && (
                    <Link href={s.href} className="steep-link text-[14.5px] py-0">
                      {s.cta} →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Quick Actions & Sample Links */}
          <section className="steep-card-peach p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-[56ch]">
              <div className="text-[15px] font-medium text-[#5d2a1a]">
                Start pharmacy onboarding or preview sample QR pages
              </div>
              <p className="text-[13.5px] text-[#5d2a1a]/85">
                Complete onboarding to bind your Form 20/21 licences and publish your permanent QR URL.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/onboarding" className="btn-primary min-h-[42px] px-5 text-[14px]">
                Start onboarding
              </Link>
              <Link href="/demo" className="btn-secondary border-[#5d2a1a] text-[#5d2a1a] hover:bg-[#5d2a1a]/10 min-h-[42px] px-5 text-[14px]">
                Watch 30s demo
              </Link>
            </div>
          </section>
        </div>
      </DashboardShell>
    );
  }

  const daysOld = getDaysSince(ctx.tenant.last_stock_updated_at);
  const daysLeft = Math.max(0, Math.ceil(7 - daysOld));

  return (
    <DashboardShell
      tenantName={ctx.tenant.display_name_en}
      tenantSlug={ctx.tenant.slug}
      pharmacyType={ctx.tenant.pharmacy_type}
      isSuperAdmin={ctx.isSuperAdmin}
    >
      <div className="space-y-6">
        {/* Title & Compliance Status Pill */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#17191c]">
              {ctx.tenant.display_name_en}
            </h1>
            <p className="font-mono-num text-xs font-medium text-[#17191c] mt-1 break-all">
              {buildCanonicalQrUrl(ctx.tenant.slug)}
            </p>
          </div>
          {daysOld >= 7 ? (
            <span className="pill-badge pill-rose py-1.5 px-3">
              <IconAlert className="w-3.5 h-3.5" />
              Overdue: update stock now
            </span>
          ) : daysOld >= 5 ? (
            <span className="pill-badge pill-warn py-1.5 px-3">
              <IconAlert className="w-3.5 h-3.5" />
              {daysLeft} day(s) left before Day 7
            </span>
          ) : (
            <span className="pill-badge pill-ok py-1.5 px-3">
              <IconStampCheck className="w-3.5 h-3.5" />
              Compliant · {daysLeft} day(s) left
            </span>
          )}
        </div>

        {actionMsg && (
          <div role="status" className="rounded-xl border border-[#ececec] bg-[#f2f2f3] px-4 py-3 text-sm font-medium text-[#17191c]">
            {actionMsg}
          </div>
        )}

        {/* KPI Metric Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="saas-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Active batches</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f2f2f3] text-[#17191c] ring-1 ring-inset ring-[#ececec]">
                <IconBoxes className="w-4 h-4" />
              </span>
            </div>
            <div className="font-mono-num text-3xl font-bold text-[#17191c]">{batchCount}</div>
          </div>

          <div className="saas-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Expired quarantined</span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset ${expiredCount > 0 ? "bg-[#fbe1d1] text-[#5d2a1a] ring-[#e8bfa4]" : "bg-[#f2f2f3] text-[#777b86] ring-[#ececec]"}`}>
                <IconAlert className="w-4 h-4" />
              </span>
            </div>
            <div className={`font-mono-num text-3xl font-bold ${expiredCount > 0 ? "text-[#5d2a1a]" : "text-[#17191c]"}`}>
              {expiredCount}
            </div>
          </div>

          <div className="saas-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Last stock update</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f2f2f3] text-[#17191c] ring-1 ring-inset ring-[#ececec]">
                <IconClock className="w-4 h-4" />
              </span>
            </div>
            <div className="font-mono-num text-sm font-bold text-[#17191c] leading-snug">
              {formatIstDateTime(ctx.tenant.last_stock_updated_at)}
            </div>
          </div>

          <div className="saas-card p-5 space-y-3">
            <div className="text-xs font-semibold text-slate-500">Disclosure mode</div>
            <div className="grid grid-cols-2 rounded-full bg-slate-100 p-1 shadow-inner">
              <button
                type="button"
                disabled={typeBusy}
                onClick={() => handleSwitchPharmacyType("retail")}
                className={`rounded-full py-1.5 text-xs font-semibold transition-all ${
                  ctx.tenant.pharmacy_type === "retail"
                    ? "bg-[#17191c] text-white shadow-sm"
                    : "text-[#777b86] hover:text-[#17191c]"
                }`}
              >
                Retail
              </button>
              <button
                type="button"
                disabled={typeBusy}
                onClick={() => handleSwitchPharmacyType("hospital")}
                className={`rounded-full py-1.5 text-xs font-semibold transition-all ${
                  ctx.tenant.pharmacy_type === "hospital"
                    ? "bg-[#17191c] text-white shadow-sm"
                    : "text-[#777b86] hover:text-[#17191c]"
                }`}
              >
                Hospital
              </button>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="flex flex-wrap gap-3">
          <Link href="/dashboard/import" className="btn-primary">
            <IconUpload className="w-4 h-4" />
            Upload Excel / CSV stock
          </Link>
          <Link href="/dashboard/inventory" className="btn-secondary">
            Manage batches &amp; PTR
          </Link>
          <Link href="/dashboard/standee" className="btn-secondary text-[#17191c] border-[#ececec] hover:bg-[#f2f2f3]">
            3D Standee &amp; PDF
          </Link>
        </section>

        {/* Pharmacist Shift Switcher & Licences */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="saas-card overflow-hidden">
            <div className="border-b border-slate-200 bg-[#f2f2f3]/70 px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#17191c]">Pharmacist shift handover</h2>
              <span className="pill-badge pill-ok">Live QR sync</span>
            </div>
            <div className="divide-y divide-slate-100">
              {pharmacists.length === 0 ? (
                <div className="p-5 text-sm text-slate-500">No pharmacists added yet.</div>
              ) : (
                pharmacists.map((ph) => (
                  <div key={ph.id} className="p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-12 w-12 shrink-0 rounded-full overflow-hidden bg-[#fbe1d1] text-[#5d2a1a] flex items-center justify-center text-xs font-semibold border border-slate-200">
                        {ph.photo_url ? (
                          <img src={ph.photo_url} alt={ph.full_name} className="h-full w-full object-cover" />
                        ) : (
                          ph.full_name.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-[#17191c]">{ph.full_name}</span>
                          {ph.is_on_duty && (
                            <span className="pill-badge pill-ok">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#5d2a1a]" />
                              On duty
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {ph.qualification} · <span className="font-mono-num">{ph.upspc_reg_no}</span> · valid {formatDateShort(ph.upspc_valid_upto)}
                        </div>
                        <label
                          htmlFor={`ov-photo-${ph.id}`}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5d2a1a] hover:underline cursor-pointer"
                        >
                          {ph.photo_url ? "Change photo" : "Upload photo"}
                          <input
                            id={`ov-photo-${ph.id}`}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => handleOverviewPhotoUpload(ph.id, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>
                    {/* Interactive Toggle Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ph.is_on_duty}
                      aria-label={`Toggle duty status for ${ph.full_name}`}
                      disabled={shiftBusyId === ph.id}
                      onClick={() =>
                        handleShiftSwap(ph.id, ph.is_on_duty ? "check_out" : "check_in")
                      }
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                        ph.is_on_duty ? "bg-[#5d2a1a]" : "bg-slate-200"
                      } disabled:opacity-50`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                          ph.is_on_duty ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="saas-card overflow-hidden">
            <div className="border-b border-slate-200 bg-[#f2f2f3]/70 px-5 py-3.5 flex items-center gap-2">
              <IconRegister className="w-4 h-4 text-[#17191c]" />
              <h2 className="text-sm font-bold text-[#17191c]">Registered drug licences</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {licences.length === 0 ? (
                <div className="p-5 text-sm text-slate-500">No licences recorded.</div>
              ) : (
                licences.map((lic) => (
                  <div key={lic.id} className="p-5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#17191c]">
                        {FORM_TYPE_LABELS[lic.form_type] ?? lic.form_type}{" "}
                        <span className="font-mono-num text-[#17191c] ml-1">{lic.licence_number}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Valid till {formatDateShort(lic.expiry_date)}
                      </div>
                    </div>
                    <span
                      className={`pill-badge ${
                        lic.verification_status === "verified"
                          ? "pill-ok"
                          : lic.verification_status === "rejected" || lic.verification_status === "expired"
                          ? "pill-rose"
                          : "pill-warn"
                      }`}
                    >
                      {lic.verification_status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* First-Party FingerprintJS Analytics */}
        <section className="saas-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#17191c]">Live Storefront Analytics (First-Party + FingerprintJS)</h2>
              <p className="text-xs text-slate-500">Privacy-safe, zero Google Analytics, zero third-party ad trackers.</p>
            </div>
            <span className="pill-badge pill-ok">Cookieless</span>
          </div>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            <div className="rounded-xl bg-[#fafafb] border border-[#ececec] p-3.5">
              <div className="text-[11px] text-slate-500">Page Views</div>
              <div className="text-xl font-bold font-mono-num text-[#17191c] mt-0.5">{analytics.totalViews}</div>
            </div>
            <div className="rounded-xl bg-[#fafafb] border border-[#ececec] p-3.5">
              <div className="text-[11px] text-slate-500">Unique Devices</div>
              <div className="text-xl font-bold font-mono-num text-[#17191c] mt-0.5">{analytics.uniqueVisitors}</div>
            </div>
            <div className="rounded-xl bg-[#fafafb] border border-[#ececec] p-3.5">
              <div className="text-[11px] text-slate-500">QR Scans</div>
              <div className="text-xl font-bold font-mono-num text-[#17191c] mt-0.5">{analytics.qrScans}</div>
            </div>
            <div className="rounded-xl bg-[#fafafb] border border-[#ececec] p-3.5">
              <div className="text-[11px] text-slate-500">WhatsApp / Calls</div>
              <div className="text-xl font-bold font-mono-num text-[#17191c] mt-0.5">{analytics.whatsappClicks}</div>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
