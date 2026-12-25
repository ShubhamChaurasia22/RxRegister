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
  shift_label?: string | null;
  shift_timing?: string | null;
}

interface LicenceDoc {
  id: string;
  kind: "form_20" | "form_21" | "form_20b" | "qr_standee_logo";
  label: string;
  required: boolean;
  number: string;
  validUpto: string;
  fileName: string | null;
  fileUrl?: string | null;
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
    fileUrl: null,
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
    fileUrl: null,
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
    fileUrl: null,
    uploadedAt: null,
    status: "missing",
  },
  {
    id: "doc-qr",
    kind: "qr_standee_logo",
    label: "Shop Logo for QR Standee (Optional)",
    required: false,
    number: "Auto-Generated QR",
    validUpto: "",
    fileName: null,
    fileUrl: null,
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
  const [loadingData, setLoadingData] = useState(true);
  const [batchCount, setBatchCount] = useState(0);
  const [categoryCount, setCategoryCount] = useState(0);
  const [lastAttestedAt, setLastAttestedAt] = useState<string>(() => new Date().toISOString());

  // Pharmacist roster + passport photo state
  const [pharmacists, setPharmacists] = useState<LocalPharmacist[]>([]);
  const [newPhName, setNewPhName] = useState("");
  const [newPhQual, setNewPhQual] = useState("B.Pharm");
  const [newPhUpspc, setNewPhUpspc] = useState("");
  const [newPhExp, setNewPhExp] = useState("2028-12-31");
  const [newPhMobile, setNewPhMobile] = useState("");
  const [newPhShiftLabel, setNewPhShiftLabel] = useState("Morning Shift");
  const [newPhShiftTiming, setNewPhShiftTiming] = useState("08:00 AM - 04:00 PM");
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

  const loadLogs = async (_tenantId: string) => {
    try {
      const res = await fetch("/api/compliance", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        logs?: AuditLogRow[];
        pharmacists?: LocalPharmacist[];
        licences?: Array<{
          form_type: string;
          licence_number: string;
          expiry_date: string;
          verification_status: string;
          document_storage_path: string | null;
          created_at: string;
        }>;
        batchCount?: number;
        categoryCount?: number;
        logoUrl?: string | null;
      };
      if (data.logs && data.logs.length > 0) {
        setLogs(data.logs);
      }
      if (data.pharmacists) {
        setPharmacists(data.pharmacists);
      }
      if (typeof data.batchCount === "number") setBatchCount(data.batchCount);
      if (typeof data.categoryCount === "number") setCategoryCount(data.categoryCount);

      setDocs((prev) =>
        prev.map((doc) => {
          if (doc.kind === "qr_standee_logo") {
            if (data.logoUrl) {
              return {
                ...doc,
                fileUrl: data.logoUrl,
                fileName: data.logoUrl.split("/").pop() || "shop-logo.png",
                status: "verified",
              };
            }
            return doc;
          }
          const matched = (data.licences ?? []).find((l) => l.form_type === doc.kind);
          if (!matched) return doc;
          const fileUrl = matched.document_storage_path;
          const fileName = fileUrl ? fileUrl.split("/").pop() || `${doc.kind}.pdf` : null;
          const status =
            matched.verification_status === "verified"
              ? "verified"
              : fileUrl
              ? "self_declared"
              : "missing";
          return {
            ...doc,
            number: matched.licence_number || doc.number,
            validUpto: matched.expiry_date || doc.validUpto,
            fileUrl,
            fileName,
            uploadedAt: fileUrl ? matched.created_at : doc.uploadedAt,
            status,
          };
        })
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (ctx.tenant?.id) {
      loadLogs(ctx.tenant.id);
      setLastAttestedAt(ctx.tenant.last_stock_updated_at);
    } else if (!ctx.loading) {
      setLoadingData(false);
    }
  }, [ctx.tenant?.id, ctx.tenant?.last_stock_updated_at, ctx.loading]);

  // Passport photo upload with validation (FSDA-07) -> uploads to Supabase Storage
  const handlePhotoSelect = async (file: File | undefined, targetPharmacistId?: string) => {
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
    const fd = new FormData();
    fd.append("file", file);
    if (targetPharmacistId) {
      fd.append("pharmacistId", targetPharmacistId);
    }
    const res = await fetch("/api/compliance/photo", { method: "POST", body: fd });
    const json = (await res.json().catch(() => ({}))) as { photoUrl?: string; error?: string };
    if (res.ok && json.photoUrl) {
      if (targetPharmacistId) {
        setPharmacists((prev) =>
          prev.map((p) => (p.id === targetPharmacistId ? { ...p, photo_url: json.photoUrl! } : p))
        );
        showToast("Pharmacist photo updated and synced to your live website.");
      } else {
        setNewPhPhoto(json.photoUrl);
      }
    } else {
      setPhotoError(json.error || "Could not upload photo.");
    }
  };

  // Document vault file upload -> persisted to Supabase Storage + drug_licences / tenants
  const handleDocUpload = async (docId: string, file: File | undefined) => {
    setDocError(null);
    if (!file) return;
    const targetDoc = docs.find((d) => d.id === docId);
    if (!targetDoc) return;

    const allowed =
      targetDoc.kind === "qr_standee_logo"
        ? ["image/jpeg", "image/png", "image/webp", "image/svg+xml"]
        : ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setDocError(
        targetDoc.kind === "qr_standee_logo"
          ? "Upload PNG, JPG, WebP, or SVG for your shop logo."
          : "Upload PDF, JPG, PNG, or WebP files only."
      );
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setDocError("Document must be under 5 MB.");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", targetDoc.kind);
    if (targetDoc.number) fd.append("licenceNumber", targetDoc.number);
    if (targetDoc.validUpto) fd.append("validUpto", targetDoc.validUpto);

    const res = await fetch("/api/compliance/document", { method: "POST", body: fd });
    const json = (await res.json().catch(() => ({}))) as {
      error?: string;
      fileUrl?: string;
      fileName?: string;
    };
    if (!res.ok || !json.fileUrl) {
      setDocError(json.error || "Could not upload document.");
      return;
    }

    const nowIso = new Date().toISOString();
    setDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              fileName: json.fileName || file.name,
              fileUrl: json.fileUrl,
              uploadedAt: nowIso,
              status: targetDoc.kind === "qr_standee_logo" ? "verified" : "self_declared",
            }
          : d
      )
    );
    appendLocalAudit("DOCUMENT_UPLOADED", { doc_id: docId, file_name: file.name, file_url: json.fileUrl });
    showToast(
      targetDoc.kind === "qr_standee_logo"
        ? "Shop logo saved and applied to your QR standee & website."
        : `Saved ${file.name} to your compliance vault.`
    );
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

    // Save via server API when live tenant exists
    let createdId = `ph-${Date.now()}`;
    if (ctx.tenant) {
      const res = await fetch("/api/compliance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: newPhName.trim(),
          qualification: newPhQual,
          upspc_reg_no: normalizedUpspc,
          upspc_valid_upto: newPhExp,
          mobile_number: newPhMobile.trim(),
          photo_url: newPhPhoto,
          shift_label: newPhShiftLabel.trim() || "General Shift",
          shift_timing: newPhShiftTiming.trim() || "09:00 AM - 09:00 PM",
          is_primary: pharmacists.length === 0,
          is_on_duty: pharmacists.length === 0,
        }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string; id?: string };
      if (!res.ok) {
        showToast(j.error || "Could not add pharmacist.");
        return;
      }
      if (j.id) createdId = j.id;
    }

    const added: LocalPharmacist = {
      id: createdId,
      full_name: newPhName.trim(),
      qualification: newPhQual,
      upspc_reg_no: normalizedUpspc,
      upspc_valid_upto: newPhExp,
      mobile_number: newPhMobile.trim(),
      is_on_duty: pharmacists.length === 0,
      otp_verified: false,
      photo_url: newPhPhoto,
      shift_label: newPhShiftLabel.trim() || "General Shift",
      shift_timing: newPhShiftTiming.trim() || "09:00 AM - 09:00 PM",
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

  const handleToggleDuty = async (phId: string) => {
    const target = pharmacists.find((p) => p.id === phId);
    const nextDuty = !(target?.is_on_duty ?? false);
    setPharmacists((prev) =>
      prev.map((p) => (p.id === phId ? { ...p, is_on_duty: nextDuty } : p))
    );
    if (ctx.tenant) {
      await fetch("/api/compliance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pharmacistId: phId, is_on_duty: nextDuty }),
      });
    }
    appendLocalAudit("PHARMACIST_SHIFT_SWAP", {
      pharmacist: target?.full_name ?? phId,
      upspc_reg_no: target?.upspc_reg_no ?? "",
      is_on_duty: nextDuty,
    });
    showToast("On-duty pharmacist status updated for public QR & website.");
  };

  const handleRemovePharmacist = async (phId: string) => {
    const target = pharmacists.find((p) => p.id === phId);
    if (ctx.tenant) {
      const res = await fetch("/api/compliance", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pharmacistId: phId }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(j.error || "Could not remove pharmacist.");
        return;
      }
    }
    setPharmacists((prev) => prev.filter((p) => p.id !== phId));
    appendLocalAudit("PHARMACIST_REMOVED", {
      pharmacist: target?.full_name ?? phId,
      upspc_reg_no: target?.upspc_reg_no ?? "",
    });
    showToast("Pharmacist removed from active roster.");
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

  const daysOld = getDaysSince(lastAttestedAt);
  const daysLeft = Math.max(0, Math.ceil(7 - daysOld));
  const missingDocsCount = docs.filter((d) => d.required && !d.fileName).length;
  const onDutyPharmacist = pharmacists.find((p) => p.is_on_duty) ?? null;

  // Auto-evaluate 15 inspection checkpoints from real uploaded/onboarded data
  const autoChecked = useMemo<Record<number, boolean>>(() => {
    const f20 = docs.find((d) => d.kind === "form_20");
    const f21 = docs.find((d) => d.kind === "form_21");
    const hasBothScans = Boolean((f20?.fileName || f20?.fileUrl) && (f21?.fileName || f21?.fileUrl));
    const hasBothNumbers = Boolean(f20?.number && f21?.number);
    const isHospital = ctx.tenant?.pharmacy_type === "hospital";
    return {
      1: Boolean(ctx.tenant?.slug),
      2: Boolean(ctx.tenant?.slug && ctx.tenant?.is_public_active !== false),
      3: Boolean(ctx.tenant?.firm_legal_name && hasBothNumbers),
      4: hasBothScans || hasBothNumbers,
      5: Boolean(ctx.tenant?.premises_address),
      6: Boolean(onDutyPharmacist),
      7: Boolean(onDutyPharmacist?.photo_url),
      8: batchCount > 0 && daysOld <= 7,
      9: batchCount > 0,
      10: isHospital ? categoryCount >= 4 : true,
      11: batchCount > 0,
      12: isHospital ? batchCount > 0 : true,
      13: Boolean(ctx.tenant?.slug),
      14: Boolean(f20?.fileName || f20?.fileUrl),
      15: logs.length > 0 || batchCount > 0,
    };
  }, [ctx.tenant, docs, onDutyPharmacist, batchCount, categoryCount, daysOld, logs.length]);

  const completedCount = FSDA_INSPECTION_POINTS.filter(
    (p) => Boolean(autoChecked[p.id] || checked[p.id])
  ).length;
  const pct = Math.round((completedCount / FSDA_INSPECTION_POINTS.length) * 100);

  const filteredChecks = useMemo(
    () =>
      FSDA_INSPECTION_POINTS.map((point) => ({
        point,
        autoDone: Boolean(autoChecked[point.id]),
        done: Boolean(autoChecked[point.id] || checked[point.id]),
      })).filter((item) =>
        checkFilter === "all" ? true : checkFilter === "passed" ? item.done : !item.done
      ),
    [autoChecked, checked, checkFilter]
  );

  // Active live alerts derived from real state (suppressed while loading to avoid flash)
  const alerts = useMemo(() => {
    if (loadingData) return [];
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
        detail: "Upload Form 20 and Form 21 licence scans to pass field audit.",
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
            <a href="/api/account/export" className="btn-secondary min-h-[40px] px-4 text-[13.5px]">
              DPDP Export (JSON)
            </a>
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm("Take your public pharmacy QR website offline immediately?")) return;
                const res = await fetch("/api/account/deactivate", { method: "POST" });
                const j = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
                showToast(j.message || j.error || "Could not deactivate storefront.");
              }}
              className="btn-secondary min-h-[40px] px-4 text-[13.5px] text-[#5d2a1a]"
            >
              Deactivate Site
            </button>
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
                      {loadingData ? (
                        <div className="mt-1.5 h-6 w-12 rounded-md bg-[#f2f2f3] animate-pulse" />
                      ) : (
                        <div className="font-mono-num text-[20px] text-[#17191c]">{pct}%</div>
                      )}
                    </div>
                    <div className="rounded-[14px] bg-white p-3">
                      <div className="text-[11px] text-[#979799]">Docs uploaded</div>
                      {loadingData ? (
                        <div className="mt-1.5 h-6 w-12 rounded-md bg-[#f2f2f3] animate-pulse" />
                      ) : (
                        <div className="font-mono-num text-[20px] text-[#17191c]">
                          {docs.filter((d) => d.fileName).length}/{docs.length}
                        </div>
                      )}
                    </div>
                    <div className="rounded-[14px] bg-white p-3">
                      <div className="text-[11px] text-[#979799]">On-duty photo</div>
                      {loadingData ? (
                        <div className="mt-1.5 h-5 w-16 rounded-md bg-[#f2f2f3] animate-pulse" />
                      ) : (
                        <div className="text-[14px] font-medium text-[#17191c] mt-1">
                          {onDutyPharmacist?.photo_url ? "Ready" : "Missing"}
                        </div>
                      )}
                    </div>
                    <div className="rounded-[14px] bg-white p-3">
                      <div className="text-[11px] text-[#979799]">Audit events</div>
                      {loadingData ? (
                        <div className="mt-1.5 h-6 w-10 rounded-md bg-[#f2f2f3] animate-pulse" />
                      ) : (
                        <div className="font-mono-num text-[20px] text-[#17191c]">{logs.length}</div>
                      )}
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
                  {loadingData ? (
                    <>
                      <div className="h-[88px] rounded-[20px] bg-[#f2f2f3] animate-pulse p-5 space-y-2.5">
                        <div className="h-4 w-48 rounded bg-black/10" />
                        <div className="h-3 w-64 rounded bg-black/5" />
                      </div>
                      <div className="h-[88px] rounded-[20px] bg-[#f2f2f3] animate-pulse p-5 space-y-2.5">
                        <div className="h-4 w-44 rounded bg-black/10" />
                        <div className="h-3 w-56 rounded bg-black/5" />
                      </div>
                    </>
                  ) : (
                    alerts.map((a) => (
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
                    ))
                  )}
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

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="add-ph-shift" className="text-[13px] text-[#777b86]">Duty Shift</label>
                    <CustomSelect
                      id="add-ph-shift"
                      value={newPhShiftLabel}
                      onChange={(val) => {
                        setNewPhShiftLabel(val);
                        if (val === "Morning Shift") setNewPhShiftTiming("08:00 AM - 04:00 PM");
                        else if (val === "Evening Shift") setNewPhShiftTiming("04:00 PM - 12:00 AM");
                        else if (val === "Night Shift") setNewPhShiftTiming("12:00 AM - 08:00 AM");
                        else setNewPhShiftTiming("09:00 AM - 09:00 PM");
                      }}
                      options={[
                        { value: "Morning Shift", label: "Morning Shift" },
                        { value: "Evening Shift", label: "Evening Shift" },
                        { value: "Night Shift", label: "Night Shift" },
                        { value: "General Shift", label: "General / Full Day" },
                      ]}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="add-ph-timing" className="text-[13px] text-[#777b86]">Shift Timing</label>
                    <input
                      id="add-ph-timing"
                      value={newPhShiftTiming}
                      onChange={(e) => setNewPhShiftTiming(e.target.value)}
                      placeholder="08:00 AM - 04:00 PM"
                      className="saas-input text-[13px]"
                    />
                  </div>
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
                                <span className="pill-badge pill-neutral">
                                  {ph.shift_label || "General Shift"} · {ph.shift_timing || "09:00 AM - 09:00 PM"}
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

                          <div className="flex flex-wrap items-center gap-2">
                            <label
                              htmlFor={`ph-update-photo-${ph.id}`}
                              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#ececec] bg-[#fafafb] px-3 py-1.5 text-[12px] text-[#17191c] hover:bg-[#f2f2f3]"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              {ph.photo_url ? "Update photo" : "Upload photo"}
                              <input
                                id={`ph-update-photo-${ph.id}`}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => handlePhotoSelect(e.target.files?.[0], ph.id)}
                              />
                            </label>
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
                              onClick={() => handleRemovePharmacist(ph.id)}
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

              <div className="rounded-[14px] border border-[#ececec] bg-[#fafafb] px-4 py-3 text-[12.5px] text-[#777b86]">
                <strong className="text-[#17191c]">Private KYC Storage &amp; Legal Attestation:</strong> Uploaded Drug Licence scans are stored in a private encrypted vault (never public). Submitting forged electronic documents or impersonating a registered pharmacist is punishable under <strong className="text-[#17191c]">BNS Sections 336/340</strong> and <strong className="text-[#17191c]">IT Act Section 66D</strong>.
              </div>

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

                      {doc.kind !== "qr_standee_logo" ? (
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
                      ) : (
                        <div className="flex items-center gap-3 rounded-xl bg-[#fafafb] border border-[#ececec] p-3 text-[12px] text-[#777b86]">
                          {doc.fileUrl ? (
                            <img src={doc.fileUrl} alt="Shop Logo" className="h-10 w-10 rounded-lg object-cover border border-[#ececec] shrink-0" />
                          ) : null}
                          <span>
                            Your QR code is auto-generated from your pharmacy URL. Upload your shop logo to display above the QR standee.
                          </span>
                        </div>
                      )}

                      {rem !== null && rem <= 90 && (
                        <div className="text-[12px] text-[#5d2a1a]">
                          Renewal alert: expires in {Math.max(0, rem)} day(s).
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#f2f2f3]">
                        <div className="text-[12px] text-[#777b86] truncate max-w-[240px]">
                          {doc.fileName ? `${doc.fileName}` : doc.kind === "qr_standee_logo" ? "PNG, JPG, WebP, or SVG · Max 5 MB" : "PDF, JPG, PNG, or WebP · Max 5 MB"}
                        </div>
                        <label className="btn-secondary min-h-[36px] px-3.5 text-[12px] cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          {doc.fileName ? "Replace file" : doc.kind === "qr_standee_logo" ? "Upload logo" : "Upload scan"}
                          <input
                            type="file"
                            accept={doc.kind === "qr_standee_logo" ? "image/jpeg,image/png,image/webp,image/svg+xml" : ".pdf,image/jpeg,image/png,image/webp"}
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
                {filteredChecks.map(({ point, done, autoDone }) => {
                  const isOpen = expandedPoint === point.id;
                  return (
                    <div key={point.id} className="px-6 py-4 space-y-3 hover:bg-[#fafafb]/70 transition-colors">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded accent-[#17191c] shrink-0"
                          checked={done}
                          disabled={autoDone}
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
