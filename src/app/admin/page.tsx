"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert, ShieldCheck, Building2, AlertTriangle, RefreshCw } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useTenantContext } from "@/lib/use-tenant-context";
import { formatDateShort, formatIstDateTime } from "@/lib/pricing";

interface AdminTenant {
  id: string;
  display_name_en: string;
  slug: string;
  pharmacy_type: string;
  district_code: string;
  last_stock_updated_at: string;
  is_public_active: boolean;
}

interface PendingLicence {
  id: string;
  tenant_id: string;
  form_type: string;
  licence_number: string;
  licence_holder_name: string;
  expiry_date: string;
  verification_status: string;
}

interface DuplicateConflict {
  upspc: string;
  count: number;
  names: string[];
}

export default function SuperAdminPage() {
  const ctx = useTenantContext();
  const [dbReady, setDbReady] = useState(true);
  const [note, setNote] = useState<string | null>(null);
  const [tenants, setTenants] = useState<AdminTenant[]>([]);
  const [licences, setLicences] = useState<PendingLicence[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateConflict[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const loadConsole = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setNote(j.error || "Could not load Super Admin data.");
        return;
      }
      const data = (await res.json()) as {
        dbReady: boolean;
        note?: string;
        tenants: AdminTenant[];
        licences: PendingLicence[];
        duplicates: DuplicateConflict[];
      };
      setDbReady(Boolean(data.dbReady));
      setNote(data.note ?? null);
      setTenants(data.tenants ?? []);
      setLicences(data.licences ?? []);
      setDuplicates(data.duplicates ?? []);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (ctx.isSuperAdmin) loadConsole();
  }, [ctx.isSuperAdmin, loadConsole]);

  const handleDecision = async (id: string, status: "verified" | "rejected") => {
    setMsg(null);
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Could not update licence status.");
      return;
    }
    setMsg(`Licence marked as ${status}.`);
    await loadConsole();
  };

  if (ctx.loading) {
    return (
      <DashboardShell isSuperAdmin={false}>
        <div className="py-12 text-sm text-[#777b86]">Checking admin permissions…</div>
      </DashboardShell>
    );
  }

  if (!ctx.isSuperAdmin) {
    return (
      <DashboardShell
        tenantName={ctx.tenant?.display_name_en}
        tenantSlug={ctx.tenant?.slug}
        isSuperAdmin={false}
      >
        <div className="steep-card-peach max-w-xl p-7 space-y-4">
          <div className="flex items-center gap-2.5 text-[#5d2a1a]">
            <ShieldAlert className="w-5 h-5" />
            <h1 className="font-serif-editorial text-[28px]">Super Admin access required</h1>
          </div>
          <p className="text-[14px] leading-[1.6] text-[#5d2a1a]/90">
            This portal is restricted strictly to platform administrators. Regular pharmacy owners only see their own premises inside <code className="font-mono-num">/dashboard</code>.
          </p>
          <p className="text-[13px] text-[#5d2a1a]/85">
            To enable Super Admin access for your account, add your signed-in email to{" "}
            <code className="font-mono-num font-medium">SUPER_ADMIN_EMAILS</code> in{" "}
            <code className="font-mono-num">.env</code> (and Vercel Environment Variables), then restart the server.
          </p>
          <Link href="/dashboard" className="btn-primary min-h-[40px] text-[13.5px]">
            Return to pharmacy dashboard
          </Link>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell isSuperAdmin={true}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono-num text-[12px] text-[#979799]">
              Platform Operations · Restricted to SUPER_ADMIN_EMAILS / DB super_admin
            </p>
            <h1 className="font-serif-editorial text-[34px] sm:text-[42px] leading-[1.1] text-[#17191c]">
              Super Admin Console
            </h1>
            <p className="text-[14.5px] text-[#777b86] mt-1">
              Review all UP pharmacies, approve or reject Form 20/21 licences, and monitor cross-tenant duplicate UPSPC numbers.
            </p>
          </div>
          <button
            type="button"
            disabled={loadingData}
            onClick={loadConsole}
            className="btn-secondary min-h-[40px] px-4 text-[13px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {note && (
          <div className="rounded-[14px] bg-[#fbe1d1] px-4 py-3 text-[13.5px] text-[#5d2a1a]">
            {note}
          </div>
        )}
        {msg && (
          <div role="status" className="rounded-[14px] bg-[#f2f2f3] px-4 py-3 text-[13.5px] text-[#17191c]">
            {msg}
          </div>
        )}

        {/* KPI Summary */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="steep-card p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#777b86]">
              <span>Registered pharmacies</span>
              <Building2 className="w-4 h-4 text-[#17191c]" />
            </div>
            <div className="font-mono-num text-3xl text-[#17191c]">{tenants.length}</div>
          </div>
          <div className="steep-card p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#777b86]">
              <span>Pending / tracked licences</span>
              <ShieldCheck className="w-4 h-4 text-[#17191c]" />
            </div>
            <div className="font-mono-num text-3xl text-[#17191c]">{licences.length}</div>
          </div>
          <div className="steep-card p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#777b86]">
              <span>Duplicate UPSPC conflicts</span>
              <AlertTriangle className="w-4 h-4 text-[#5d2a1a]" />
            </div>
            <div className={`font-mono-num text-3xl ${duplicates.length > 0 ? "text-[#5d2a1a]" : "text-[#17191c]"}`}>
              {duplicates.length}
            </div>
          </div>
        </section>

        {/* Cross-Tenant Duplicate UPSPC Detector */}
        <section className="steep-artifact overflow-hidden">
          <div className="border-b border-[#ececec] bg-[#fafafb] px-6 py-3.5 flex items-center justify-between">
            <h2 className="text-[15px] font-medium text-[#17191c]">Cross-tenant duplicate UPSPC detector</h2>
            <span className={`pill-badge ${duplicates.length > 0 ? "pill-warn" : "pill-ok"}`}>
              {duplicates.length} conflict(s)
            </span>
          </div>
          {duplicates.length === 0 ? (
            <div className="p-6 text-[14px] text-[#777b86]">
              {dbReady
                ? "No duplicate active UPSPC registration numbers detected across pharmacies."
                : "Connect and migrate your Supabase database to run live cross-tenant duplicate checks."}
            </div>
          ) : (
            <div className="divide-y divide-[#f2f2f3]">
              {duplicates.map((d) => (
                <div key={d.upspc} className="px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-[14px]">
                  <div>
                    <span className="font-mono-num font-medium text-[#5d2a1a]">{d.upspc}</span>
                    <span className="ml-2 text-[#777b86]">({d.names.join(", ")})</span>
                  </div>
                  <span className="pill-badge pill-warn">{d.count} pharmacies</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Registered Pharmacies Table */}
        <section className="steep-artifact overflow-hidden">
          <div className="border-b border-[#ececec] bg-[#fafafb] px-6 py-3.5 text-[15px] font-medium text-[#17191c]">
            Registered pharmacies
          </div>
          {tenants.length === 0 ? (
            <div className="p-6 text-[14px] text-[#777b86]">
              No pharmacies stored in the database yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Mode</th>
                    <th>District</th>
                    <th>Last update</th>
                    <th>QR link</th>
                  </tr>
                </thead>
                <tbody>
                  {tenants.map((t) => (
                    <tr key={t.id}>
                      <td className="font-medium text-[#17191c]">{t.display_name_en}</td>
                      <td>
                        <span className="pill-badge pill-neutral capitalize">{t.pharmacy_type}</span>
                      </td>
                      <td className="font-mono-num text-xs text-[#777b86]">{t.district_code}</td>
                      <td className="font-mono-num text-xs text-[#777b86]">
                        {formatIstDateTime(t.last_stock_updated_at)}
                      </td>
                      <td>
                        <Link href={`/${t.slug}`} target="_blank" className="text-[13px] text-[#17191c] underline underline-offset-4">
                          /{t.slug}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Drug Licence Verification Queue */}
        <section className="steep-artifact overflow-hidden">
          <div className="border-b border-[#ececec] bg-[#fafafb] px-6 py-3.5 text-[15px] font-medium text-[#17191c]">
            Drug licence verification queue
          </div>
          {licences.length === 0 ? (
            <div className="p-6 text-[14px] text-[#777b86]">No licences awaiting review.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Licence</th>
                    <th>Holder name</th>
                    <th>Valid till</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {licences.map((lic) => (
                    <tr key={lic.id}>
                      <td className="font-mono-num text-xs font-medium text-[#17191c]">
                        {lic.form_type.toUpperCase()}: {lic.licence_number}
                      </td>
                      <td className="text-sm text-[#777b86]">{lic.licence_holder_name}</td>
                      <td className="font-mono-num text-xs text-[#777b86]">{formatDateShort(lic.expiry_date)}</td>
                      <td>
                        <span
                          className={`pill-badge ${
                            lic.verification_status === "verified"
                              ? "pill-ok"
                              : lic.verification_status === "rejected"
                              ? "pill-rose"
                              : "pill-warn"
                          }`}
                        >
                          {lic.verification_status}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleDecision(lic.id, "verified")}
                            className="btn-primary min-h-[34px] px-3 text-[12px]"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecision(lic.id, "rejected")}
                            className="btn-secondary min-h-[34px] px-3 text-[12px] border-[#5d2a1a] text-[#5d2a1a]"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
