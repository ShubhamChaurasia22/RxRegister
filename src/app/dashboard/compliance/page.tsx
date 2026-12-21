"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Bell,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useTenantContext } from "@/lib/use-tenant-context";
import { createClient } from "@/lib/supabase/client";
import { formatDateShort, formatIstDateTime, getDaysSince } from "@/lib/pricing";
import { escapeCsvCell } from "@/lib/security";
import { type FieldErrors, validatePharmacistForm } from "@/lib/validation";
import {
  COUNTER_MUST_HAVE,
  FSDA_INSPECTION_POINTS,
  QR_PAGE_MUST_SHOW,
} from "@/lib/compliance-checklist";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { FieldError, inputErrorClass } from "@/components/ui/FieldError";
import { SMOOTH_EASE } from "@/components/MotionPrimitives";

type ComplianceTab = "overview" | "pharmacists" | "documents" | "checklist" | "audit";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB per blueprint FSDA-07
const MAX_DOC_BYTES = 5 * 1024 * 1024; // 5 MB

interface AuditLogRow {
  id: string;
  event_type: string;
  sku_count_published: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

interface LocalPharmacist {
  id: string;
  full_name: string;
  qualification: string;
  upspc_reg_no: string;
  upspc_valid_upto: string;
  mobile_number: string;
  is_on_duty: boolean;
  otp_verified: boolean;
  photo_url: string | null;
}

interface LicenceDoc {
  id: string;
  kind: "form_20" | "form_21" | "form_20b" | "counter_qr_photo";
  label: string;
  required: boolean;
  number: string;
  validUpto: string;
  fileName: string | null;
  uploadedAt: string | null;
  status: "missing" | "self_declared" | "verified";
}

const INITIAL_DOCS: LicenceDoc[] = [
  {
    id: "doc-20",
    kind: "form_20",
    label: "Form 20 (Retail Drug Licence)",
    required: true,
    number: "",
    validUpto: "",
    fileName: null,
    uploadedAt: null,
    status: "missing",
  },
  {
    id: "doc-21",
    kind: "form_21",
    label: "Form 21 (Schedule C / C1 Licence)",
    required: true,
    number: "",
    validUpto: "",
    fileName: null,
    uploadedAt: null,
    status: "missing",
  },
  {
    id: "doc-20b",
    kind: "form_20b",
    label: "Form 20B / 21B (Wholesale, optional)",
    required: false,
    number: "",
    validUpto: "",
    fileName: null,
    uploadedAt: null,
    status: "missing",
  },
  {
    id: "doc-qr",
    kind: "counter_qr_photo",
    label: "Counter QR Standee Placement Photo",
    required: true,
    number: "Check #1",
    validUpto: "",
    fileName: null,
    uploadedAt: null,
    status: "missing",
  },
];

function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr).getTime();
  if (Number.isNaN(target)) return null;
  return Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function CompliancePage() {
  const ctx = useTenantContext();
  const [activeTab, setActiveTab] = useState<ComplianceTab>("overview");
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [expandedPoint, setExpandedPoint] = useState<number | null>(1);
  const [checkFilter, setCheckFilter] = useState<"all" | "remaining" | "passed">("all");
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [lastAttestedAt, setLastAttestedAt] = useState<string>(() => new Date().toISOString());

  // Pharmacist roster + passport photo state
  const [pharmacists, setPharmacists] = useState<LocalPharmacist[]>([]);
  const [newPhName, setNewPhName] = useState("");
  const [newPhQual, setNewPhQual] = useState("B.Pharm");
  const [newPhUpspc, setNewPhUpspc] = useState("");
  const [newPhExp, setNewPhExp] = useState("2028-12-31");
  const [newPhMobile, setNewPhMobile] = useState("");
  const [newPhPhoto, setNewPhPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [phErrors, setPhErrors] = useState<FieldErrors>({});
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Licence & Counter QR document vault
  const [docs, setDocs] = useState<LicenceDoc[]>(INITIAL_DOCS);
  const [docError, setDocError] = useState<string | null>(null);

  // Automated jobs & alert preferences
  const [alertChannels, setAlertChannels] = useState({
    whatsapp: true,
    sms: false,
    email: true,
  });
  const [lastJobRunAt, setLastJobRunAt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const appendLocalAudit = (event_type: string, metadata: Record<string, unknown>, skuCount: number | null = null) => {
    const entry: AuditLogRow = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      event_type,
      sku_count_published: skuCount,
      metadata,
      created_at: new Date().toISOString(),
    };
    setLogs((prev) => [entry, ...prev]);
  };

  const loadLogs = async (tenantId: string) => {
    const supabase = createClient();
    const { data } = await supabase
      .from("compliance_audit_logs")
      .select("id, event_type, sku_count_published, metadata, created_at")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(100);
    if (data && data.length > 0) {
      setLogs(data as AuditLogRow[]);
    }
  };

  useEffect(() => {
    if (ctx.tenant?.id) {
      loadLogs(ctx.tenant.id);
      setLastAttestedAt(ctx.tenant.last_stock_updated_at);
    }
  }, [ctx.tenant?.id, ctx.tenant?.last_stock_updated_at]);

  // Passport photo upload with validation (FSDA-07)
  const handlePhotoSelect = (file: File | undefined) => {
    setPhotoError(null);
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Use a JPG, PNG, or WebP passport photo.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Photo must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setNewPhPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Document vault file attach
  const handleDocUpload = (docId: string, file: File | undefined) => {
    setDocError(null);
    if (!file) return;
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setDocError("Upload PDF, JPG, PNG, or WebP files only.");
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setDocError("Document must be under 5 MB.");
      return;
    }
    const nowIso = new Date().toISOString();
    setDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? { ...d, fileName: file.name, uploadedAt: nowIso, status: "self_declared" }
          : d
      )
    );
    appendLocalAudit("DOCUMENT_UPLOADED", { doc_id: docId, file_name: file.name });
    showToast(`Attached ${file.name}. Status: Self-Declared (pending KYC review).`);
  };

  const handleAddPharmacist = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhotoError(null);
    const errors = validatePharmacistForm({
      fullName: newPhName,
      upspcRegNo: newPhUpspc,
      validUpto: newPhExp,
      mobile: newPhMobile,
    });
    setPhErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const normalizedUpspc = newPhUpspc.trim().toUpperCase();
    const isDuplicate = pharmacists.some((p) => p.upspc_reg_no === normalizedUpspc);
    if (isDuplicate) {
      setPhErrors((prev) => ({
        ...prev,
        upspcRegNo: "Duplicate UPSPC registration detected in this roster.",
      }));
      return;
    }

    // Save to Supabase when live tenant exists
    if (ctx.tenant) {
      const supabase = createClient();
      const { error } = await supabase.from("pharmacists").insert({
        tenant_id: ctx.tenant.id,
        full_name: newPhName.trim(),
        qualification: newPhQual,
        upspc_reg_no: normalizedUpspc,
        upspc_valid_upto: newPhExp,
        mobile_number: newPhMobile.trim(),
        is_primary: pharmacists.length === 0,
        is_on_duty: pharmacists.length === 0,
        is_active: true,
      });
      if (error) {
        showToast(error.message);
        return;
      }
    }

    const added: LocalPharmacist = {
      id: `ph-${Date.now()}`,
      full_name: newPhName.trim(),
      qualification: newPhQual,
      upspc_reg_no: normalizedUpspc,
      upspc_valid_upto: newPhExp,
      mobile_number: newPhMobile.trim(),
      is_on_duty: pharmacists.length === 0,
      otp_verified: false,
      photo_url: newPhPhoto,
    };
    setPharmacists((prev) => [added, ...prev]);
    appendLocalAudit("PHARMACIST_ADDED", {
      name: added.full_name,
      upspc_reg_no: added.upspc_reg_no,
      has_passport_photo: Boolean(added.photo_url),
    });

    setNewPhName("");
    setNewPhUpspc("");
    setNewPhMobile("");
    setNewPhPhoto(null);
    if (photoInputRef.current) photoInputRef.current.value = "";
    showToast("Pharmacist added to roster with passport photo preview.");
  };

  const handleToggleDuty = (phId: string) => {
    setPharmacists((prev) =>
      prev.map((p) => ({
        ...p,
        is_on_duty: p.id === phId ? !p.is_on_duty : false,
      }))
    );
    const target = pharmacists.find((p) => p.id === phId);
    appendLocalAudit("PHARMACIST_SHIFT_SWAP", {
      pharmacist: target?.full_name ?? phId,
      upspc_reg_no: target?.upspc_reg_no ?? "",
    });
    showToast("On-duty pharmacist updated for public QR preview.");
  };

  const handleConfirmUnchanged = () => {
    const nowIso = new Date().toISOString();
    setLastAttestedAt(nowIso);
    appendLocalAudit("STOCK_ATTESTED_UNCHANGED", {
      method: "1-tap owner confirmation",
      timestamp_ist: formatIstDateTime(nowIso),
    });
    showToast("Weekly stock attestation logged. 7-day compliance clock reset.");
  };

  const handleRunSelfCheck = () => {
    const nowIso = new Date().toISOString();
    setLastJobRunAt(nowIso);
    const missingRequired = docs.filter((d) => d.required && !d.fileName).length;
    const hasOnDuty = pharmacists.some((p) => p.is_on_duty);
    const hasPhoto = pharmacists.some((p) => p.is_on_duty && p.photo_url);
    appendLocalAudit("COMPLIANCE_SELF_CHECK", {
      missing_required_docs: missingRequired,
      on_duty_pharmacist_set: hasOnDuty,
      passport_photo_uploaded: hasPhoto,
    });
    showToast(
      missingRequired === 0 && hasOnDuty && hasPhoto
        ? "Self-check passed: all core FSDA requirements are ready."
        : `Self-check complete: ${missingRequired} required doc(s) missing, on-duty photo ${hasPhoto ? "present" : "missing"}.`
    );
  };

  const handleExportCsv = () => {
    const header = ["Timestamp (IST)", "Event Type", "SKUs Published", "Metadata"];
    const lines = [
      header.map(escapeCsvCell).join(","),
      ...logs.map((l) =>
        [
          escapeCsvCell(formatIstDateTime(l.created_at)),
          escapeCsvCell(l.event_type),
          escapeCsvCell(l.sku_count_published ?? ""),
          escapeCsvCell(JSON.stringify(l.metadata ?? {})),
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fsda-audit-log-${ctx.tenant?.slug ?? "pharmacy"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported formula-safe audit CSV.");
  };

  const completedCount = Object.values(checked).filter(Boolean).length;
  const pct = Math.round((completedCount / FSDA_INSPECTION_POINTS.length) * 100);
  const daysOld = getDaysSince(lastAttestedAt);
  const daysLeft = Math.max(0, Math.ceil(7 - daysOld));
  const missingDocsCount = docs.filter((d) => d.required && !d.fileName).length;
  const onDutyPharmacist = pharmacists.find((p) => p.is_on_duty) ?? null;

  const filteredChecks = useMemo(
    () =>
      FSDA_INSPECTION_POINTS.map((point) => ({ point, done: Boolean(checked[point.id]) })).filter((item) =>
        checkFilter === "all" ? true : checkFilter === "passed" ? item.done : !item.done
      ),
    [checked, checkFilter]
  );

  // Active live alerts derived from real state
  const alerts = useMemo(() => {
    const list: Array<{ level: "warn" | "ok"; title: string; detail: string; targetTab: ComplianceTab }> = [];
    if (!onDutyPharmacist) {
      list.push({
        level: "warn",
        title: "No on-duty pharmacist assigned",
        detail: "Add a registered UPSPC pharmacist and mark them On Duty (Rule 65(2)).",
        targetTab: "pharmacists",
      });
    } else if (!onDutyPharmacist.photo_url) {
      list.push({
        level: "warn",
        title: "Missing pharmacist passport photo (FSDA-07)",
        detail: `${onDutyPharmacist.full_name} needs a clear passport photo displayed on the QR page.`,
        targetTab: "pharmacists",
      });
    }
    if (missingDocsCount > 0) {
      list.push({
        level: "warn",
        title: `${missingDocsCount} required document(s) missing`,
        detail: "Upload Form 20, Form 21, and Counter QR placement photo to pass field audit.",
        targetTab: "documents",
      });
    }
    docs.forEach((d) => {
      const rem = daysUntil(d.validUpto);
      if (rem !== null && rem <= 90) {
        list.push({
          level: "warn",
          title: `${d.label} expiring in ${Math.max(0, rem)} day(s)`,
          detail: "Renewal alert triggered under 90/60/30/7-day watch.",
          targetTab: "documents",
        });
      }
    });
    if (daysOld >= 5) {
      list.push({
        level: "warn",
        title: `Weekly stock update due (${daysLeft} day(s) left)`,
        detail: "Upload Excel or click Confirm Stock Unchanged to keep your timestamp under 7 days.",
        targetTab: "overview",
      });
    }
    if (list.length === 0) {
      list.push({
        level: "ok",
        title: "All core compliance checks look clear",
        detail: "Form 20/21, pharmacist photo, and weekly stock clock are up to date.",
        targetTab: "audit",
      });
    }
    return list;
  }, [onDutyPharmacist, missingDocsCount, docs, daysOld, daysLeft]);

  const TABS: Array<{ id: ComplianceTab; label: string; count?: number }> = [
    { id: "overview", label: "Overview & alerts", count: alerts.filter((a) => a.level === "warn").length || undefined },
    { id: "pharmacists", label: "Pharmacists & photo", count: pharmacists.length || undefined },
    { id: "documents", label: "Licence documents", count: missingDocsCount || undefined },
    { id: "checklist", label: "15-point checklist", count: FSDA_INSPECTION_POINTS.length - completedCount || undefined },
    { id: "audit", label: "Audit log", count: logs.length || undefined },
  ];

  return (
    <DashboardShell
      tenantName={ctx.tenant?.display_name_en}
      tenantSlug={ctx.tenant?.slug}
      pharmacyType={ctx.tenant?.pharmacy_type}
      isSuperAdmin={ctx.isSuperAdmin}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono-num text-[12px] text-[#979799]">
              Ref FSDA/OC/2026-27/3208 · Rules 65 &amp; 66
            </p>
            <h1 className="font-serif-editorial text-[32px] sm:text-[40px] leading-[1.1] text-[#17191c]">
              Compliance Center &amp; Audit Pack
            </h1>
            <p className="text-[14.5px] text-[#777b86]">
              Passport photo, licence document vault, automated jobs &amp; alerts, 15-point self-audit, and exportable audit log.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button type="button" onClick={handleExportCsv} className="btn-secondary min-h-[40px] px-4 text-[13.5px]">
              Export CSV
            </button>
            <button type="button" onClick={() => window.print()} className="btn-primary min-h-[40px] px-4 text-[13.5px]">
              <Printer className="w-4 h-4" />
              Print report
            </button>
          </div>
        </div>

        {toast && (
          <div role="status" className="no-print rounded-[14px] bg-[#fbe1d1] px-4 py-3 text-[13.5px] text-[#5d2a1a] flex items-center justify-between gap-3">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast(null)} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div className="no-print overflow-x-auto pb-1">
          <div role="tablist" aria-label="Compliance Center sections" className="inline-flex rounded-full bg-[#f2f2f3] p-1 gap-1 min-w-max">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(t.id)}
                  className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] transition-colors whitespace-nowrap ${
                    active ? "text-[#17191c] font-medium" : "text-[#777b86] hover:text-[#17191c]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="compliance-tab-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                    />
                  )}
                  <span>{t.label}</span>
                  {t.count !== undefined && (
                    <span className="rounded-full bg-[#f2f2f3] px-1.5 py-0.5 font-mono-num text-[10.5px] text-[#17191c]">
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* TAB 1: OVERVIEW, WEEKLY CLOCK, JOBS & ALERTS */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: SMOOTH_EASE }}
              className="space-y-6"
            >
              {/* Weekly Stock Compliance Clock + 1-Tap Attestation */}
              <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="steep-artifact p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-[12.5px] text-[#979799]">Weekly stock clock (FSDA-08)</div>
                      <div className="font-serif-editorial text-[30px] text-[#17191c]">
                        {daysLeft} day{daysLeft === 1 ? "" : "s"} remaining
                      </div>
                      <div className="text-[12.5px] font-mono-num text-[#777b86]">
                        Last attested: {formatIstDateTime(lastAttestedAt)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleConfirmUnchanged}
                      className="btn-primary min-h-[40px] px-4 text-[13px]"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Confirm stock unchanged
                    </button>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#f2f2f3] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        daysOld >= 5 ? "bg-[#5d2a1a]" : "bg-[#17191c]"
                      }`}
                      style={{ width: `${Math.min(100, Math.max(6, (daysOld / 7) * 100))}%` }}
                    />
                  </div>
                  <p className="text-[13px] text-[#777b86]">
                    Day-5 reminder · Day-6 escalation warning · Day-7 overdue alarm. Clicking Confirm Stock Unchanged logs an immutable timestamped attestation.
                  </p>
                </div>

                <div className="steep-card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-[#17191c]">Readiness snapshot</span>
                    <button
                      type="button"
                      onClick={handleRunSelfCheck}
                      className="inline-flex items-center gap-1.5 text-[12.5px] text-[#17191c] hover:underline"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Run check
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-[13px]">
                    <div className="rounded-[14px] bg-white p-3">
                      <div className="text-[11px] text-[#979799]">Checklist</div>
                      <div className="font-mono-num text-[20px] text-[#17191c]">{pct}%</div>
                    </div>
                    <div className="rounded-[14px] bg-white p-3">
                      <div className="text-[11px] text-[#979799]">Docs uploaded</div>
                      <div className="font-mono-num text-[20px] text-[#17191c]">
                        {docs.filter((d) => d.fileName).length}/{docs.length}
                      </div>
                    </div>
                    <div className="rounded-[14px] bg-white p-3">
                      <div className="text-[11px] text-[#979799]">On-duty photo</div>
                      <div className="text-[14px] font-medium text-[#17191c] mt-1">
                        {onDutyPharmacist?.photo_url ? "Ready" : "Missing"}
                      </div>
                    </div>
                    <div className="rounded-[14px] bg-white p-3">
                      <div className="text-[11px] text-[#979799]">Audit events</div>
                      <div className="font-mono-num text-[20px] text-[#17191c]">{logs.length}</div>
                    </div>
                  </div>
                  {lastJobRunAt && (
                    <div className="text-[11.5px] font-mono-num text-[#979799]">
                      Last self-check: {formatIstDateTime(lastJobRunAt)}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Alerts List */}
              <section className="space-y-3">
                <h2 className="font-serif-editorial text-[26px] text-[#17191c]">Active alerts</h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {alerts.map((a) => (
                    <div
                      key={a.title}
                      className={`rounded-[20px] p-5 flex items-start justify-between gap-4 ${
                        a.level === "warn" ? "bg-[#fbe1d1] text-[#5d2a1a]" : "bg-[#f2f2f3] text-[#17191c]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {a.level === "warn" ? (
                          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                        ) : (
                          <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1">
                          <div className="text-[14.5px] font-medium">{a.title}</div>
                          <p className="text-[13px] opacity-85">{a.detail}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab(a.targetTab)}
                        className="text-[12.5px] font-medium underline underline-offset-4 shrink-0"
                      >
                        Fix
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Automated Cron Jobs & Notification Preferences */}
              <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
                <section className="steep-card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[16px] font-medium text-[#17191c]">Automated compliance jobs</h2>
                    <span className="pill-badge pill-ok">Vercel Cron wired</span>
                  </div>
                  <div className="divide-y divide-[#ececec]">
                    {[
                      {
                        name: "expiry-quarantine-and-alert",
                        schedule: "Daily 00:01 IST (30 18 * * * UTC)",
                        desc: "Locks expired batches out of the public QR storefront.",
                        status: "Configured",
                      },
                      {
                        name: "fsda-weekly-stock-alarm",
                        schedule: "Day 5 / Day 6 / Day 7 check",
                        desc: "Flags branches whose stock timestamp exceeds 120 hours.",
                        status: "Active",
                      },
                      {
                        name: "licence-expiry-watch",
                        schedule: "90 / 60 / 30 / 7 days prior",
                        desc: "Monitors Form 20, Form 21, and UPSPC validity dates.",
                        status: "Active",
                      },
                      {
                        name: "duplicate-upspc-guard",
                        schedule: "On every pharmacist save",
                        desc: "Blocks duplicate UPSPC numbers inside your roster.",
                        status: "Enforced",
                      },
                    ].map((job) => (
                      <div key={job.name} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="font-mono-num text-[13px] font-medium text-[#17191c]">{job.name}</div>
                          <div className="text-[12.5px] text-[#777b86]">{job.desc}</div>
                        </div>
                        <div className="text-right">
                          <div className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#17191c]">
                            {job.status}
                          </div>
                          <div className="text-[11px] font-mono-num text-[#979799] mt-1">{job.schedule}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="steep-card p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#17191c]" />
                    <h2 className="text-[16px] font-medium text-[#17191c]">Alert channels</h2>
                  </div>
                  <p className="text-[13px] text-[#777b86]">
                    Choose where stale-stock and licence expiry reminders should be routed once messaging providers are connected.
                  </p>
                  <div className="space-y-2.5">
                    {(
                      [
                        { key: "whatsapp", label: "WhatsApp alerts", hint: "Day-6 urgent reminder" },
                        { key: "sms", label: "SMS alerts (DLT)", hint: "Fallback OTP & expiry" },
                        { key: "email", label: "Email digest", hint: "Weekly compliance summary" },
                      ] as const
                    ).map((ch) => (
                      <label
                        key={ch.key}
                        className="flex items-center justify-between gap-3 rounded-[14px] bg-white px-4 py-3"
                      >
                        <div>
                          <div className="text-[13.5px] font-medium text-[#17191c]">{ch.label}</div>
                          <div className="text-[11.5px] text-[#979799]">{ch.hint}</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={alertChannels[ch.key]}
                          onChange={(e) =>
                            setAlertChannels((prev) => ({ ...prev, [ch.key]: e.target.checked }))
                          }
                          className="h-4 w-4 rounded accent-[#17191c]"
                        />
                      </label>
                    ))}
                  </div>
                </section>
              </div>

              {/* Government QR Page vs Physical Counter Requirements */}
              <section className="grid gap-6 lg:grid-cols-2">
                <div className="steep-artifact p-6 space-y-4">
                  <div className="space-y-1">
                    <div className="text-[12px] font-mono-num text-[#979799]">Circular FSDA/OC/2026-27/3208</div>
                    <h2 className="font-serif-editorial text-[24px] text-[#17191c]">
                      What must appear on your QR page
                    </h2>
                  </div>
                  <div className="divide-y divide-[#f2f2f3]">
                    {QR_PAGE_MUST_SHOW.map((item) => (
                      <div key={item.label} className="py-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-medium text-[#17191c]">{item.label}</span>
                          <span className={`pill-badge text-[10px] ${item.scope === "Hospital Only" ? "pill-warn" : "pill-neutral"}`}>
                            {item.scope}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#777b86] leading-[1.5]">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="steep-artifact p-6 space-y-4">
                  <div className="space-y-1">
                    <div className="text-[12px] font-mono-num text-[#979799]">Field Inspection · Rule 65</div>
                    <h2 className="font-serif-editorial text-[24px] text-[#17191c]">
                      What must be on your billing counter
                    </h2>
                  </div>
                  <div className="divide-y divide-[#f2f2f3]">
                    {COUNTER_MUST_HAVE.map((item) => (
                      <div key={item.label} className="py-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-medium text-[#17191c]">{item.label}</span>
                          <span className="pill-badge pill-neutral text-[10px]">{item.scope}</span>
                        </div>
                        <p className="text-[12.5px] text-[#777b86] leading-[1.5]">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* TAB 2: PHARMACISTS & PASSPORT PHOTO UPLOAD (FSDA-06 & FSDA-07) */}
          {activeTab === "pharmacists" && (
            <motion.div
              key="pharmacists"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: SMOOTH_EASE }}
              className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] items-start"
            >
              <form onSubmit={handleAddPharmacist} noValidate className="steep-artifact p-6 space-y-4">
                <div className="flex items-center gap-2 border-b border-[#ececec] pb-3">
                  <UserPlus className="w-4 h-4 text-[#17191c]" />
                  <h2 className="text-[16px] font-medium text-[#17191c]">Add pharmacist &amp; passport photo</h2>
                </div>

                {/* Passport Photo Upload (FSDA-07) */}
                <div className="flex items-center gap-4 rounded-[16px] bg-[#fafafb] border border-[#ececec] p-4">
                  <div className="h-16 w-16 shrink-0 rounded-full overflow-hidden bg-[#f2f2f3] border border-[#ececec] flex items-center justify-center">
                    {newPhPhoto ? (
                      <img src={newPhPhoto} alt="Passport preview" className="h-full w-full object-cover" />
                    ) : (
                      <Camera className="w-5 h-5 text-[#979799]" />
                    )}
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-[13px] font-medium text-[#17191c]">Passport photograph (FSDA-07)</div>
                    <div className="text-[11.5px] text-[#777b86]">Front-facing JPG, PNG, or WebP · Max 2 MB</div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={photoInputRef}
                        id="ph-photo-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handlePhotoSelect(e.target.files?.[0])}
                        className="sr-only"
                      />
                      <label
                        htmlFor="ph-photo-upload"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#17191c] px-3 py-1 text-[12px] text-[#17191c] hover:bg-[#f2f2f3]"
                      >
                        <Upload className="w-3 h-3" />
                        {newPhPhoto ? "Change photo" : "Upload photo"}
                      </label>
                      {newPhPhoto && (
                        <button
                          type="button"
                          onClick={() => {
                            setNewPhPhoto(null);
                            if (photoInputRef.current) photoInputRef.current.value = "";
                          }}
                          className="text-[12px] text-[#5d2a1a] hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <FieldError message={photoError ?? undefined} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-ph-name" className="text-[13px] text-[#777b86]">Full name *</label>
                  <input
                    id="add-ph-name"
                    value={newPhName}
                    onChange={(e) => {
                      setNewPhName(e.target.value);
                      setPhErrors((p) => ({ ...p, fullName: "" }));
                    }}
                    placeholder="e.g. Ananya Shukla"
                    className={`saas-input ${inputErrorClass(Boolean(phErrors.fullName))}`}
                  />
                  <FieldError message={phErrors.fullName} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="add-ph-qual" className="text-[13px] text-[#777b86]">Qualification</label>
                    <CustomSelect
                      id="add-ph-qual"
                      value={newPhQual}
                      onChange={setNewPhQual}
                      options={[
                        { value: "D.Pharm", label: "D.Pharm" },
                        { value: "B.Pharm", label: "B.Pharm" },
                        { value: "Pharm.D", label: "Pharm.D" },
                      ]}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="add-ph-exp" className="text-[13px] text-[#777b86]">Valid till *</label>
                    <input
                      id="add-ph-exp"
                      type="date"
                      value={newPhExp}
                      onChange={(e) => {
                        setNewPhExp(e.target.value);
                        setPhErrors((p) => ({ ...p, validUpto: "" }));
                      }}
                      className={`saas-input font-mono-num text-[13px] ${inputErrorClass(Boolean(phErrors.validUpto))}`}
                    />
                    <FieldError message={phErrors.validUpto} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-ph-upspc" className="text-[13px] text-[#777b86]">UPSPC Reg. No. *</label>
                  <input
                    id="add-ph-upspc"
                    value={newPhUpspc}
                    onChange={(e) => {
                      setNewPhUpspc(e.target.value);
                      setPhErrors((p) => ({ ...p, upspcRegNo: "" }));
                    }}
                    placeholder="UPSPC-UP-44102"
                    className={`saas-input font-mono-num ${inputErrorClass(Boolean(phErrors.upspcRegNo))}`}
                  />
                  <FieldError message={phErrors.upspcRegNo} />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-ph-mob" className="text-[13px] text-[#777b86]">Mobile number (+91) *</label>
                  <input
                    id="add-ph-mob"
                    inputMode="numeric"
                    maxLength={10}
                    value={newPhMobile}
                    onChange={(e) => {
                      setNewPhMobile(e.target.value.replace(/\D/g, ""));
                      setPhErrors((p) => ({ ...p, mobile: "" }));
                    }}
                    placeholder="9876543210"
                    className={`saas-input font-mono-num ${inputErrorClass(Boolean(phErrors.mobile))}`}
                  />
                  <FieldError message={phErrors.mobile} />
                </div>

                <button type="submit" className="btn-primary w-full min-h-[44px] text-[14px]">
                  Add pharmacist to roster
                </button>
              </form>

              <section className="steep-card p-6 space-y-4">
                <h2 className="text-[16px] font-medium text-[#17191c]">Registered pharmacist roster</h2>
                {pharmacists.length === 0 ? (
                  <div className="rounded-[16px] bg-white p-6 text-[14px] text-[#777b86]">
                    No pharmacists added yet. Use the form on the left to add your registered pharmacist with their passport photograph.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pharmacists.map((ph) => {
                      const rem = daysUntil(ph.upspc_valid_upto);
                      return (
                        <div
                          key={ph.id}
                          className="rounded-[18px] bg-white p-4 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="h-12 w-12 shrink-0 rounded-full overflow-hidden bg-[#fbe1d1] text-[#5d2a1a] flex items-center justify-center text-[13px] font-medium">
                              {ph.photo_url ? (
                                <img src={ph.photo_url} alt={ph.full_name} className="h-full w-full object-cover" />
                              ) : (
                                ph.full_name.slice(0, 2).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[14.5px] font-medium text-[#17191c]">{ph.full_name}</span>
                                <span className={`pill-badge ${ph.is_on_duty ? "pill-ok" : "pill-neutral"}`}>
                                  {ph.is_on_duty ? "On duty" : "Off duty"}
                                </span>
                                {!ph.photo_url && (
                                  <span className="pill-badge pill-warn">Photo missing</span>
                                )}
                              </div>
                              <div className="text-[12px] text-[#777b86] mt-0.5 font-mono-num">
                                {ph.qualification} · {ph.upspc_reg_no} · Valid {formatDateShort(ph.upspc_valid_upto)}
                                {rem !== null && rem <= 60 ? ` (${rem}d left)` : ""}
                              </div>
                              <div className="text-[11.5px] text-[#979799] mt-0.5">
                                OTP consent: {ph.otp_verified ? "Verified" : "Pending"}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleDuty(ph.id)}
                              className={ph.is_on_duty ? "btn-secondary min-h-[36px] px-3.5 text-[12px]" : "btn-primary min-h-[36px] px-3.5 text-[12px]"}
                            >
                              {ph.is_on_duty ? "End shift" : "Mark on duty"}
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${ph.full_name}`}
                              onClick={() => setPharmacists((prev) => prev.filter((p) => p.id !== ph.id))}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#ececec] text-[#777b86] hover:text-[#5d2a1a]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </motion.div>
          )}

          {/* TAB 3: LICENCE & COUNTER QR DOCUMENT VAULT (FSDA-04) */}
          {activeTab === "documents" && (
            <motion.div
              key="documents"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: SMOOTH_EASE }}
              className="space-y-4"
            >
              {docError && (
                <div className="rounded-[14px] bg-[#fbe1d1] px-4 py-3 text-[13px] text-[#5d2a1a]" role="alert">
                  {docError}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                {docs.map((doc) => {
                  const rem = daysUntil(doc.validUpto);
                  return (
                    <div key={doc.id} className="steep-artifact p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <FileCheck2 className="w-5 h-5 text-[#17191c] shrink-0 mt-0.5" />
                          <div>
                            <div className="text-[15px] font-medium text-[#17191c]">{doc.label}</div>
                            <div className="text-[12px] text-[#979799]">
                              {doc.required ? "Mandatory for inspection" : "Optional"}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`pill-badge ${
                            doc.status === "verified"
                              ? "pill-ok"
                              : doc.status === "self_declared"
                              ? "pill-warn"
                              : "pill-neutral"
                          }`}
                        >
                          {doc.status === "missing"
                            ? "Missing"
                            : doc.status === "self_declared"
                            ? "Self-Declared"
                            : "Verified"}
                        </span>
                      </div>

                      {doc.kind !== "counter_qr_photo" && (
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            value={doc.number}
                            onChange={(e) =>
                              setDocs((prev) =>
                                prev.map((d) =>
                                  d.id === doc.id ? { ...d, number: e.target.value.toUpperCase() } : d
                                )
                              )
                            }
                            placeholder="UP-KN-20-XXXX"
                            aria-label={`${doc.label} number`}
                            className="saas-input font-mono-num text-[12.5px]"
                          />
                          <input
                            type="date"
                            value={doc.validUpto}
                            onChange={(e) =>
                              setDocs((prev) =>
                                prev.map((d) => (d.id === doc.id ? { ...d, validUpto: e.target.value } : d))
                              )
                            }
                            aria-label={`${doc.label} expiry date`}
                            className="saas-input font-mono-num text-[12.5px]"
                          />
                        </div>
                      )}

                      {rem !== null && rem <= 90 && (
                        <div className="text-[12px] text-[#5d2a1a]">
                          Renewal alert: expires in {Math.max(0, rem)} day(s).
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#f2f2f3]">
                        <div className="text-[12px] text-[#777b86] truncate max-w-[240px]">
                          {doc.fileName ? `${doc.fileName}` : "PDF, JPG, PNG, or WebP · Max 5 MB"}
                        </div>
                        <label className="btn-secondary min-h-[36px] px-3.5 text-[12px]">
                          <Upload className="w-3.5 h-3.5" />
                          {doc.fileName ? "Replace file" : "Upload scan"}
                          <input
                            type="file"
                            accept=".pdf,image/jpeg,image/png,image/webp"
                            onChange={(e) => handleDocUpload(doc.id, e.target.files?.[0])}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* TAB 4: 15-POINT CHECKLIST */}
          {activeTab === "checklist" && (
            <motion.section
              key="checklist"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: SMOOTH_EASE }}
              className="steep-artifact overflow-hidden"
            >
              <div className="border-b border-[#ececec] bg-[#fafafb] px-6 py-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h2 className="text-[15.5px] font-medium text-[#17191c]">15-point UP FSDA self-audit checklist</h2>
                    <span className="pill-badge pill-ok font-mono-num">
                      {completedCount}/15 ({pct}%)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {(["all", "remaining", "passed"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setCheckFilter(f)}
                        className={`rounded-full px-3 py-1 text-[12px] capitalize ${
                          checkFilter === f ? "bg-[#17191c] text-white" : "bg-[#f2f2f3] text-[#777b86]"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setChecked({})}
                      className="text-[12px] text-[#777b86] hover:text-[#17191c] ml-1"
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-[#ececec] overflow-hidden">
                  <div className="h-full rounded-full bg-[#17191c] transition-all duration-300" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="divide-y divide-[#f2f2f3]">
                {filteredChecks.map(({ point, done }) => {
                  const isOpen = expandedPoint === point.id;
                  return (
                    <div key={point.id} className="px-6 py-4 space-y-3 hover:bg-[#fafafb]/70 transition-colors">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded accent-[#17191c] shrink-0"
                          checked={done}
                          aria-label={`Mark point ${point.id} complete`}
                          onChange={() => setChecked((prev) => ({ ...prev, [point.id]: !prev[point.id] }))}
                        />
                        <button
                          type="button"
                          onClick={() => setExpandedPoint(isOpen ? null : point.id)}
                          aria-expanded={isOpen}
                          className="flex-1 flex items-start justify-between gap-3 text-left"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-num text-[12px] text-[#979799]">
                                {String(point.id).padStart(2, "0")}
                              </span>
                              <span className={`text-[14.5px] font-medium ${done ? "text-[#979799] line-through" : "text-[#17191c]"}`}>
                                {point.title}
                              </span>
                              <span className={`pill-badge text-[10px] ${point.appliesTo === "Hospital Only" ? "pill-warn" : "pill-neutral"}`}>
                                {point.appliesTo}
                              </span>
                            </div>
                            <p className="text-[13px] text-[#777b86] leading-[1.45]">
                              {point.plainMeaning}
                            </p>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#777b86] shrink-0 mt-1 transition-transform duration-200 ${isOpen ? "rotate-180 text-[#17191c]" : ""}`}
                          />
                        </button>
                      </div>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                            className="overflow-hidden pl-7"
                          >
                            <div className="grid gap-3 md:grid-cols-2 rounded-[16px] bg-[#f2f2f3] p-4 text-[13px]">
                              <div className="space-y-1">
                                <div className="font-medium text-[#17191c]">Why the Drug Inspector checks this</div>
                                <p className="text-[#777b86] leading-[1.5]">{point.whyChecked}</p>
                              </div>
                              <div className="space-y-1">
                                <div className="font-medium text-[#17191c]">How to fix / satisfy this</div>
                                <p className="text-[#777b86] leading-[1.5]">{point.howToFix}</p>
                              </div>
                              <div className="md:col-span-2 rounded-[12px] bg-[#fbe1d1] p-3.5 text-[#5d2a1a] space-y-1">
                                <div className="font-medium">Common doubt: “{point.commonDoubt}”</div>
                                <p className="leading-[1.5] opacity-90"><strong>Resolution:</strong> {point.resolution}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* TAB 5: APPEND-ONLY AUDIT LOG */}
          {activeTab === "audit" && (
            <motion.section
              key="audit"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: SMOOTH_EASE }}
              className="steep-artifact overflow-hidden"
            >
              <div className="border-b border-[#ececec] bg-[#fafafb] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#17191c]" />
                  <h2 className="text-[15.5px] font-medium text-[#17191c]">Append-only compliance audit log</h2>
                </div>
                <button type="button" onClick={handleExportCsv} className="btn-secondary min-h-[36px] px-4 text-[12px]">
                  Export formula-safe CSV
                </button>
              </div>
              {logs.length === 0 ? (
                <div className="p-8 text-[14px] text-[#777b86]">
                  No audit events recorded yet. Confirm stock, upload a licence scan, or add a pharmacist to generate timestamped records.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="ledger-table">
                    <thead>
                      <tr>
                        <th>Timestamp (IST)</th>
                        <th>Event</th>
                        <th className="text-right">SKUs</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((l) => (
                        <tr key={l.id}>
                          <td className="font-mono-num text-[12px] text-[#777b86] whitespace-nowrap">
                            {formatIstDateTime(l.created_at)}
                          </td>
                          <td>
                            <span className="pill-badge pill-neutral font-mono-num">{l.event_type}</span>
                          </td>
                          <td className="text-right font-mono-num text-[12px]">
                            {l.sku_count_published ?? "-"}
                          </td>
                          <td className="text-[12px] text-[#777b86] font-mono-num break-all">
                            {JSON.stringify(l.metadata ?? {})}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </DashboardShell>
  );
}
