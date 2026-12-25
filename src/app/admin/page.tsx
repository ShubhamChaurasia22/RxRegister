"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  KeyRound,
  RefreshCw,
  Search,
  ShieldAlert,
} from "lucide-react";
import { SuperAdminShell, type AdminTabId } from "@/components/SuperAdminShell";
import { useTenantContext } from "@/lib/use-tenant-context";
import { INDIAN_STATE_PROFILES } from "@/lib/states";
import { formatDateShort, formatIstDateTime } from "@/lib/pricing";
import type { CustomDomainRequest } from "@/lib/types";

interface AdminTenant {
  id: string;
  display_name_en: string;
  slug: string;
  pharmacy_type: string;
  state_code?: string;
  district_code: string;
  last_stock_updated_at: string;
  is_public_active: boolean;
  custom_domain?: string | null;
  domain_status?: string;
  kyc_status?: string;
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

interface ConsentRow {
  id: string;
  tenant_id: string;
  signatory_name: string;
  signature_sha256: string;
  ip_address: string;
  consent_version: string;
  signed_at: string;
}

interface KycDocRow {
  id: string;
  tenant_id: string;
  doc_type: string;
  status: string;
  uploaded_at: string;
  signed_url: string | null;
}

interface InquiryRow {
  id: string;
  tenant_id: string;
  event_type: string;
  metadata: {
    inquiry_type?: string;
    name?: string;
    phone?: string;
    email?: string | null;
    pharmacy?: string | null;
    report_slug?: string | null;
    message?: string;
    status?: string;
  };
  created_at: string;
}

export default function SuperAdminPage() {
  const ctx = useTenantContext();
  const [tab, setTab] = useState<AdminTabId>("tenants");
  const [stateFilter, setStateFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [totalTenants, setTotalTenants] = useState<number>(0);
  const [totalLicences, setTotalLicences] = useState<number>(0);
  const limit = 25;
  const [dbReady, setDbReady] = useState(true);
  const [note, setNote] = useState<string | null>(null);
  const [tenants, setTenants] = useState<AdminTenant[]>([]);
  const [licences, setLicences] = useState<PendingLicence[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateConflict[]>([]);
  const [domainRequests, setDomainRequests] = useState<CustomDomainRequest[]>([]);
  const [consentRecords, setConsentRecords] = useState<ConsentRow[]>([]);
  const [kycDocuments, setKycDocuments] = useState<KycDocRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [resetTenantId, setResetTenantId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const loadConsole = useCallback(async () => {
    setLoadingData(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        state: stateFilter,
        q: searchQuery.trim(),
      });
      const res = await fetch(`/api/admin/overview?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setNote(j.error || "Could not load Super Admin data.");
        return;
      }
      const data = (await res.json()) as {
        dbReady: boolean;
        note?: string;
        totalTenants?: number;
        totalLicences?: number;
        tenants: AdminTenant[];
        licences: PendingLicence[];
        duplicates: DuplicateConflict[];
        domainRequests?: CustomDomainRequest[];
        consentRecords?: ConsentRow[];
        kycDocuments?: KycDocRow[];
        inquiries?: InquiryRow[];
      };
      setDbReady(Boolean(data.dbReady));
      setNote(data.note ?? null);
      setTotalTenants(data.totalTenants ?? (data.tenants?.length ?? 0));
      setTotalLicences(data.totalLicences ?? (data.licences?.length ?? 0));
      setTenants(data.tenants ?? []);
      setLicences(data.licences ?? []);
      setDuplicates(data.duplicates ?? []);
      setDomainRequests(data.domainRequests ?? []);
      setConsentRecords(data.consentRecords ?? []);
      setKycDocuments(data.kycDocuments ?? []);
      setInquiries(data.inquiries ?? []);
    } finally {
      setLoadingData(false);
    }
  }, [page, limit, stateFilter, searchQuery]);

  useEffect(() => {
    if (ctx.isSuperAdmin) loadConsole();
  }, [ctx.isSuperAdmin, loadConsole]);

  const filteredTenants = useMemo(() => {
    if (stateFilter === "ALL") return tenants;
    return tenants.filter((t) => (t.state_code || "UP") === stateFilter);
  }, [tenants, stateFilter]);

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

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTenantId) return;
    setMsg(null);
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reset_password",
        tenantId: resetTenantId,
        newPassword,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    setMsg(res.ok ? data.message || "Password updated." : data.error || "Failed to reset password.");
    if (res.ok) {
      setResetTenantId(null);
      setNewPassword("");
    }
  };

  const handleDomainStatus = async (reqItem: CustomDomainRequest, status: "in_progress" | "completed") => {
    setMsg(null);
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_domain_request",
        id: reqItem.id,
        tenantId: reqItem.tenant_id,
        status,
        customDomain: reqItem.requested_domain,
      }),
    });
    if (res.ok) {
      setMsg(`Domain request marked as ${status.replace("_", " ")}.`);
      await loadConsole();
    }
  };

  if (ctx.loading) {
    return (
      <div className="min-h-dvh bg-white text-[#777b86] flex items-center justify-center text-sm">
        Checking Super Admin permissions…
      </div>
    );
  }

  if (!ctx.isSuperAdmin) {
    return (
      <div className="min-h-dvh bg-white text-[#17191c] flex items-center justify-center p-4">
        <div className="steep-card p-8 max-w-md space-y-3">
          <ShieldAlert className="w-8 h-8 text-[#5d2a1a]" />
          <h1 className="font-serif-editorial text-2xl">Super Admin access required</h1>
          <p className="text-sm text-[#777b86]">
            Sign in with a Super Admin account to manage pan-India pharmacies, KYC, and custom domains.
          </p>
          <Link href="/login" className="btn-primary min-h-[40px] px-5 text-xs">
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <SuperAdminShell
      activeTab={tab}
      onSelectTab={setTab}
      adminEmail={ctx.userEmail}
      counts={{
        tenants: tenants.length,
        pendingKyc: licences.filter((l) => l.verification_status === "pending").length,
        duplicates: duplicates.length,
        domains: domainRequests.length,
        inquiries: inquiries.length,
        consents: consentRecords.length,
      }}
    >
      <div className="space-y-8">
        {/* Editorial Header matching Homepage */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ececec] pb-6">
          <div className="space-y-1.5">
            <p className="text-[13px] text-[#979799]">Platform Governance</p>
            <h1 className="font-serif-editorial text-[34px] sm:text-[42px] leading-[1.1] tracking-[-0.02em] text-[#17191c]">
              Pan-India <em className="italic">control room</em>.
            </h1>
          </div>
          <button
            type="button"
            onClick={loadConsole}
            disabled={loadingData}
            className="btn-primary min-h-[40px] px-5 text-xs gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Steep Flat KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="steep-card p-5 space-y-1">
            <div className="text-xs text-[#777b86]">Registered Pharmacies</div>
            <div className="font-mono-num text-2xl font-semibold text-[#17191c]">{tenants.length}</div>
          </div>
          <div className="steep-card-peach p-5 space-y-1">
            <div className="text-xs text-[#5d2a1a]">Signed Consent Proofs</div>
            <div className="font-mono-num text-2xl font-semibold text-[#5d2a1a]">{consentRecords.length}</div>
          </div>
          <div className="steep-card p-5 space-y-1">
            <div className="text-xs text-[#777b86]">Duplicate Pharmacist Alerts</div>
            <div className="font-mono-num text-2xl font-semibold text-[#17191c]">{duplicates.length}</div>
          </div>
          <div className="steep-card p-5 space-y-1">
            <div className="text-xs text-[#777b86]">Custom Domain Requests</div>
            <div className="font-mono-num text-2xl font-semibold text-[#17191c]">{domainRequests.length}</div>
          </div>
        </div>

        {(note || msg || !dbReady) && (
          <div className="rounded-2xl bg-[#f2f2f3] px-4 py-3 text-xs font-medium text-[#17191c]">
            {msg || note}
          </div>
        )}

        {tab === "tenants" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#979799]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search pharmacy name, slug, or district…"
                  className="w-full rounded-full border border-[#ececec] bg-white pl-10 pr-4 py-2 text-xs text-[#17191c]"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <label className="text-xs text-[#777b86]">State:</label>
                <select
                  value={stateFilter}
                  onChange={(e) => {
                    setStateFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-full border border-[#ececec] bg-white px-4 py-2 text-xs text-[#17191c]"
                >
                  <option value="ALL">All States</option>
                  {INDIAN_STATE_PROFILES.map((s) => (
                    <option key={s.state_code} value={s.state_code}>
                      {s.state_name} ({s.state_code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {resetTenantId && (
              <form onSubmit={handleResetPassword} className="steep-card-peach p-4 flex flex-wrap items-center gap-3">
                <KeyRound className="w-4 h-4 text-[#5d2a1a]" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New owner password (min 8 chars)"
                  className="saas-input flex-1 min-w-[200px]"
                />
                <button type="submit" className="btn-primary min-h-[38px] px-4 text-xs">
                  Save Password
                </button>
                <button type="button" onClick={() => setResetTenantId(null)} className="text-xs text-[#5d2a1a] cursor-pointer">
                  Cancel
                </button>
              </form>
            )}

            <div className="steep-artifact overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#ececec] text-[#777b86]">
                  <tr>
                    <th className="p-4 font-medium">Pharmacy</th>
                    <th className="p-4 font-medium">State / District</th>
                    <th className="p-4 font-medium">Type</th>
                    <th className="p-4 font-medium">Domain</th>
                    <th className="p-4 font-medium">Last Stock Update</th>
                    <th className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ececec]">
                  {filteredTenants.map((t) => (
                    <tr key={t.id}>
                      <td className="p-4 font-medium">
                        <Link href={`/${t.slug}`} target="_blank" className="text-[#17191c] hover:underline">
                          {t.display_name_en}
                        </Link>
                        <div className="text-[11px] font-mono-num text-[#979799]">/{t.slug}</div>
                      </td>
                      <td className="p-4 text-[#777b86]">{t.state_code || "UP"} · {t.district_code}</td>
                      <td className="p-4 capitalize">{t.pharmacy_type}</td>
                      <td className="p-4 font-mono-num text-[11px]">{t.custom_domain || "Shared"}</td>
                      <td className="p-4 font-mono-num text-[11px] text-[#777b86]">{formatIstDateTime(t.last_stock_updated_at)}</td>
                      <td className="p-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Link
                            href={`/${t.slug}`}
                            target="_blank"
                            className="btn-secondary min-h-[30px] px-2.5 text-[11px]"
                          >
                            Live
                          </Link>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextType = t.pharmacy_type === "hospital" ? "retail" : "hospital";
                              const res = await fetch("/api/admin/overview", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "switch_tenant_type",
                                  tenantId: t.id,
                                  status: nextType,
                                }),
                              });
                              if (res.ok) {
                                setMsg(`Switched ${t.display_name_en} to ${nextType} mode.`);
                                await loadConsole();
                              }
                            }}
                            className="btn-secondary min-h-[30px] px-2.5 text-[11px]"
                          >
                            To {t.pharmacy_type === "hospital" ? "Retail" : "Hospital"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextAction = t.is_public_active === false ? "activate" : "suspend";
                              const res = await fetch("/api/admin/overview", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "toggle_tenant_active",
                                  tenantId: t.id,
                                  status: nextAction,
                                }),
                              });
                              if (res.ok) {
                                setMsg(`${t.display_name_en} is now ${nextAction === "activate" ? "active" : "suspended"}.`);
                                await loadConsole();
                              }
                            }}
                            className="btn-secondary min-h-[30px] px-2.5 text-[11px] text-[#5d2a1a]"
                          >
                            {t.is_public_active === false ? "Activate" : "Suspend"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setResetTenantId(t.id)}
                            className="btn-secondary min-h-[30px] px-2.5 text-[11px]"
                          >
                            Reset PW
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (
                                !window.confirm(
                                  `Delete "${t.display_name_en}" (/${t.slug})? This removes its storefront, licences, pharmacists, and inventory.`
                                )
                              ) {
                                return;
                              }
                              const res = await fetch("/api/admin/overview", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "delete_tenant",
                                  tenantId: t.id,
                                }),
                              });
                              if (res.ok) {
                                setMsg(`Deleted ${t.display_name_en}.`);
                                await loadConsole();
                              }
                            }}
                            className="btn-secondary min-h-[30px] px-2.5 text-[11px] text-rose-700 border-rose-200 hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredTenants.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[#777b86]">
                        No pharmacies registered yet. New pharmacy signups appear here automatically.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#777b86]">
              <span>
                Showing {filteredTenants.length} of {totalTenants} pharmacies (Page {page} of {Math.max(1, Math.ceil(totalTenants / limit))})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn-secondary min-h-[32px] px-3 text-xs gap-1 disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={page * limit >= totalTenants}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-secondary min-h-[32px] px-3 text-xs gap-1 disabled:opacity-40"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "kyc" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#979799]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search licence number or holder name…"
                  className="w-full rounded-full border border-[#ececec] bg-white pl-10 pr-4 py-2 text-xs text-[#17191c]"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  setMsg(null);
                  const res = await fetch("/api/admin/overview", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "auto_verify_kyc" }),
                  });
                  const j = (await res.json().catch(() => ({}))) as {
                    audited?: number;
                    verifiedCount?: number;
                    flaggedCount?: number;
                  };
                  if (res.ok) {
                    setMsg(
                      `Automated KYC audit finished: ${j.audited ?? 0} checked, ${j.verifiedCount ?? 0} auto-verified, ${j.flaggedCount ?? 0} flagged for review.`
                    );
                    await loadConsole();
                  }
                }}
                className="btn-primary min-h-[38px] px-4 text-xs"
              >
                Auto-Verify Pending KYC
              </button>
            </div>
            {duplicates.length > 0 && (
              <div className="steep-card-peach p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-[#5d2a1a]">
                  <AlertTriangle className="w-4 h-4" />
                  Duplicate Pharmacist Registration Numbers Detected
                </div>
                {duplicates.map((d) => (
                  <div key={d.upspc} className="text-xs font-mono-num text-[#5d2a1a]">
                    {d.upspc} — active on {d.count} pharmacies ({d.names.join(", ")})
                  </div>
                ))}
              </div>
            )}

            {kycDocuments.length > 0 && (
              <div className="steep-card p-5 space-y-3">
                <h2 className="text-sm font-medium">Uploaded KYC &amp; Register Documents (60s Signed URLs)</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {kycDocuments.map((doc) => (
                    <div key={doc.id} className="rounded-2xl bg-white p-3.5 flex items-center justify-between text-xs border border-[#ececec]">
                      <div>
                        <div className="font-medium uppercase">{doc.doc_type.replace("_", " ")}</div>
                        <div className="text-[11px] text-[#777b86]">{formatIstDateTime(doc.uploaded_at)}</div>
                      </div>
                      {doc.signed_url && (
                        <a
                          href={doc.signed_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-primary min-h-[30px] px-3 text-[11px] gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="steep-artifact overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#ececec] text-[#777b86]">
                  <tr>
                    <th className="p-4 font-medium">Licence No.</th>
                    <th className="p-4 font-medium">Form</th>
                    <th className="p-4 font-medium">Holder</th>
                    <th className="p-4 font-medium">Expiry</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ececec]">
                  {licences.map((lic) => (
                    <tr key={lic.id}>
                      <td className="p-4 font-mono-num font-medium">{lic.licence_number}</td>
                      <td className="p-4">{lic.form_type}</td>
                      <td className="p-4">{lic.licence_holder_name}</td>
                      <td className="p-4 font-mono-num">{formatDateShort(lic.expiry_date)}</td>
                      <td className="p-4 capitalize">{lic.verification_status}</td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleDecision(lic.id, "verified")}
                          className="btn-primary min-h-[30px] px-3 text-[11px]"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecision(lic.id, "rejected")}
                          className="btn-secondary min-h-[30px] px-3 text-[11px]"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                  {licences.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[#777b86]">
                        No pending drug licences to review.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#777b86]">
              <span>
                Showing {filteredTenants.length} of {totalTenants} pharmacies (Page {page} of {Math.max(1, Math.ceil(totalTenants / limit))})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn-secondary min-h-[32px] px-3 text-xs gap-1 disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={page * limit >= totalTenants}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-secondary min-h-[32px] px-3 text-xs gap-1 disabled:opacity-40"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "domains" && (
          <div className="space-y-3">
            {domainRequests.length === 0 ? (
              <div className="steep-card p-8 text-center text-xs text-[#777b86]">
                No custom domain or bespoke website requests yet.
              </div>
            ) : (
              domainRequests.map((reqItem) => (
                <div key={reqItem.id} className="steep-artifact p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="font-medium text-sm text-[#17191c]">
                      {reqItem.requested_domain || "Bespoke Website Request"}
                    </div>
                    <div className="text-[#777b86]">Phone: {reqItem.contact_phone} · Status: {reqItem.status}</div>
                    <p className="text-[#17191c]">{reqItem.requirements_note}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDomainStatus(reqItem, "in_progress")}
                      className="btn-secondary min-h-[34px] px-4 text-xs"
                    >
                      Mark In Progress
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDomainStatus(reqItem, "completed")}
                      className="btn-primary min-h-[34px] px-4 text-xs"
                    >
                      Mark Live
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "inquiries" && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="steep-card p-8 text-center text-sm text-[#777b86]">
                No support inquiries or misuse reports yet. Submissions from Contact Us appear here automatically.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="steep-artifact p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">
                        {inq.metadata?.name || "Visitor"} ({inq.metadata?.phone || "No phone"})
                      </span>
                      <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-[#fbe1d1] text-[#5d2a1a]">
                        {inq.event_type === "REPORT_MISUSE"
                          ? "Report Misuse"
                          : inq.metadata?.inquiry_type || "Support"}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono-num text-[#979799]">
                      {formatIstDateTime(inq.created_at)}
                    </span>
                  </div>
                  <div className="text-xs text-[#777b86]">
                    {inq.metadata?.email ? `Email: ${inq.metadata.email} · ` : ""}
                    {inq.metadata?.pharmacy ? `Pharmacy: ${inq.metadata.pharmacy} · ` : ""}
                    {inq.metadata?.report_slug ? `Reported Slug: /${inq.metadata.report_slug}` : ""}
                  </div>
                  <p className="text-xs text-[#17191c] whitespace-pre-wrap bg-[#fafafb] rounded-xl p-3 border border-[#ececec]">
                    {inq.metadata?.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "states" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INDIAN_STATE_PROFILES.map((s) => (
              <div key={s.state_code} className="steep-card p-5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm text-[#17191c]">{s.state_name}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono-num text-[11px] text-[#17191c]">
                    {s.state_code} · {s.native_language_name}
                  </span>
                </div>
                <div className="text-[#777b86]">{s.authority_name}</div>
                <div className="text-[#17191c]">{s.pharmacy_council_name}</div>
                <div className="font-mono-num text-[11px] text-[#5d2a1a]">{s.circular_reference}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "consents" && (
          <div className="steep-artifact overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#ececec] text-[#777b86]">
                <tr>
                  <th className="p-4 font-medium">Signatory</th>
                  <th className="p-4 font-medium">Version</th>
                  <th className="p-4 font-medium">IP Address</th>
                  <th className="p-4 font-medium">Signature SHA-256</th>
                  <th className="p-4 font-medium">Signed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ececec]">
                {consentRecords.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 font-medium">{c.signatory_name}</td>
                    <td className="p-4 font-mono-num">{c.consent_version}</td>
                    <td className="p-4 font-mono-num">{c.ip_address}</td>
                    <td className="p-4 font-mono-num text-[11px] text-[#5d2a1a]">{c.signature_sha256.slice(0, 18)}…</td>
                    <td className="p-4 font-mono-num text-[#777b86]">{formatIstDateTime(c.signed_at)}</td>
                  </tr>
                ))}
                {consentRecords.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#777b86]">
                      No signed digital consent records yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </SuperAdminShell>
  );
}
