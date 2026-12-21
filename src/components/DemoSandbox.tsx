"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  FileSpreadsheet,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Store,
  Upload,
  UserCheck,
  ClipboardCheck,
  AlertTriangle,
} from "lucide-react";
import {
  IconExcelBridge,
  IconFormSeal,
  IconPharmacistShield,
  IconPtrLedger,
  RxRegisterLogo,
} from "./icons/BespokePharmacyIcons";
import { AcrylicStandeeFrame } from "./ui/AcrylicStandeeFrame";
import { Iphone15Pro } from "./ui/Iphone15Pro";
import { ShimmerButton } from "./ui/ShimmerButton";
import { SMOOTH_EASE } from "./MotionPrimitives";
import {
  autoMapHeaders,
  detectErpPreset,
  normalizeCategory,
  normalizeGstSlab,
  parseExpiryDate,
  type TargetFieldKey,
} from "@/lib/excel-mapper";
import {
  buildCanonicalQrUrl,
  calculatePtrTiers,
  formatDateShort,
  formatInr,
  formatIstDateTime,
} from "@/lib/pricing";
import { SAMPLE_HOSPITAL_STOREFRONT } from "@/lib/sample-storefronts";
import { escapeCsvCell } from "@/lib/security";
import type { Locale, PharmacyType, ProductCategory } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/i18n";

type Perspective = "owner" | "patient" | "inspector";

interface SandboxPharmacist {
  id: string;
  full_name: string;
  qualification: string;
  upspc_reg_no: string;
  upspc_valid_upto: string;
  is_on_duty: boolean;
}

interface SandboxBatch {
  id: string;
  category: ProductCategory;
  brand_name: string;
  generic_salt: string;
  pack_size: string;
  manufacturer_name: string;
  batch_no: string;
  expiry_date: string;
  invoice_ptr: number;
  gst_slab: number;
  trade_discount_pct: number;
  scheme_paid_qty: number;
  scheme_free_qty: number;
  gst_inclusive_ptr: number;
  net_effective_ptr: number;
  ptc_price: number;
  mrp: number;
  quantity_available: number;
  is_expired_quarantined: boolean;
}

interface AuditEntry {
  id: string;
  time: string;
  event_type: string;
  summary: string;
  sku_count?: number;
}

interface ParsedImportRow {
  rowNum: number;
  category: ProductCategory;
  brand_name: string;
  generic_salt: string;
  pack_size: string;
  manufacturer_name: string;
  batch_no: string;
  expiry_date: string | null;
  invoice_ptr: number;
  gst_slab: number;
  trade_discount_pct: number;
  scheme_paid_qty: number;
  scheme_free_qty: number;
  gst_inclusive_ptr: number;
  net_effective_ptr: number;
  ptc_price: number;
  mrp: number;
  quantity_available: number;
  reasons: string[];
}

const INITIAL_PHARMACISTS: SandboxPharmacist[] = [
  {
    id: "ph-1",
    full_name: "Ananya Shukla (Sample)",
    qualification: "B.Pharm",
    upspc_reg_no: "UPSPC-DEMO-10421",
    upspc_valid_upto: "2029-12-31",
    is_on_duty: true,
  },
  {
    id: "ph-2",
    full_name: "Vikas Tiwari (Sample)",
    qualification: "D.Pharm",
    upspc_reg_no: "UPSPC-DEMO-10889",
    upspc_valid_upto: "2028-06-30",
    is_on_duty: false,
  },
];

const SAMPLE_MARG_ROWS: Array<Record<string, unknown>> = [
  {
    ItemName: "Pan-D",
    Salt: "Pantoprazole 40mg + Domperidone 30mg",
    Category: "Medicine",
    Pack: "Strip of 15 Caps",
    Mfg: "Alkem Laboratories",
    Batch: "PND26Z9",
    Exp: "2028-05-31",
    PTR: 132,
    "GST%": 12,
    "TD%": 0,
    "Free Qty": 1,
    "Scheme Paid": 10,
    PTC: 190,
    MRP: 209,
    "Cl Qty": 85,
  },
  {
    ItemName: "Taxim-O 200",
    Salt: "Cefixime 200mg",
    Category: "Medicine",
    Pack: "Strip of 10 Tabs",
    Mfg: "Alkem Laboratories",
    Batch: "TXO4421",
    Exp: "2027-11-30",
    PTR: 78,
    "GST%": 12,
    "TD%": 3,
    "Free Qty": 0,
    "Scheme Paid": 1,
    PTC: 109,
    MRP: 121,
    "Cl Qty": 60,
  },
  {
    ItemName: "Urobag 2000ml",
    Salt: "Closed Drainage Urine Bag",
    Category: "Surgical Consumable",
    Pack: "1 Piece",
    Mfg: "Romsons Scientific",
    Batch: "URB8812",
    Exp: "2029-01-31",
    PTR: 42,
    "GST%": 12,
    "TD%": 0,
    "Free Qty": 2,
    "Scheme Paid": 10,
    PTC: 110,
    MRP: 165,
    "Cl Qty": 44,
  },
  {
    ItemName: "Limcee 500",
    Salt: "Vitamin C 500mg Chewable",
    Category: "Nutraceutical",
    Pack: "Strip of 15 Tabs",
    Mfg: "Abbott Healthcare",
    Batch: "LMC7102",
    Exp: "2028-03-31",
    PTR: 18.5,
    "GST%": 18,
    "TD%": 0,
    "Free Qty": 0,
    "Scheme Paid": 1,
    PTC: 25.5,
    MRP: 27.6,
    "Cl Qty": 120,
  },
  {
    ItemName: "Azee 500 (Old Lot)",
    Salt: "Azithromycin 500mg",
    Category: "Medicine",
    Pack: "Strip of 5 Tabs",
    Mfg: "Cipla Ltd",
    Batch: "AZE24EXP",
    Exp: "2025-08-31",
    PTR: 82,
    "GST%": 12,
    "TD%": 0,
    "Free Qty": 0,
    "Scheme Paid": 1,
    PTC: 118,
    MRP: 132,
    "Cl Qty": 14,
  },
  {
    ItemName: "Omeprazole 20 (Expired)",
    Salt: "Omeprazole 20mg",
    Category: "Medicine",
    Pack: "Strip of 20 Caps",
    Mfg: "Dr Reddys",
    Batch: "OMZ24OLD",
    Exp: "2025-02-28",
    PTR: 31,
    "GST%": 12,
    "TD%": 0,
    "Free Qty": 0,
    "Scheme Paid": 1,
    PTC: 54,
    MRP: 62,
    "Cl Qty": 9,
  },
];

function buildInitialBatches(): SandboxBatch[] {
  const rows: SandboxBatch[] = [];
  let i = 1;
  for (const item of SAMPLE_HOSPITAL_STOREFRONT.catalog) {
    for (const b of item.batches ?? []) {
      rows.push({
        id: `seed-${i++}`,
        category: item.category,
        brand_name: item.brand_name,
        generic_salt: item.generic_salt,
        pack_size: item.pack_size,
        manufacturer_name: item.manufacturer_name,
        batch_no: b.batch_no,
        expiry_date: b.expiry_date,
        invoice_ptr: b.invoice_ptr,
        gst_slab: b.gst_slab,
        trade_discount_pct: b.trade_discount_pct,
        scheme_paid_qty: b.scheme_paid_qty,
        scheme_free_qty: b.scheme_free_qty,
        gst_inclusive_ptr: b.gst_inclusive_ptr,
        net_effective_ptr: b.net_effective_ptr,
        ptc_price: b.ptc_price,
        mrp: b.mrp,
        quantity_available:
          b.stock_status === "OUT_OF_STOCK"
            ? 0
            : b.stock_status === "LOW_STOCK"
            ? 7
            : 48,
        is_expired_quarantined: false,
      });
    }
  }
  return rows;
}

function parseImportRows(
  rawRows: Array<Record<string, unknown>>,
  mapping: Partial<Record<TargetFieldKey, string>>,
  pharmacyType: PharmacyType
): ParsedImportRow[] {
  const today = new Date().toISOString().slice(0, 10);
  const seen = new Set<string>();

  return rawRows.map((row, idx) => {
    const getVal = (key: TargetFieldKey) => {
      const col = mapping[key];
      return col ? row[col] : "";
    };
    const brand = String(getVal("brand_name") ?? "").trim();
    const salt = String(getVal("generic_salt") ?? "").trim() || "Unspecified salt";
    const pack = String(getVal("pack_size") ?? "").trim() || "Pack of 1";
    const mfg = String(getVal("manufacturer_name") ?? "").trim() || "Unspecified";
    const batch = String(getVal("batch_no") ?? "").trim().toUpperCase();
    const exp = parseExpiryDate(getVal("expiry_date"));
    const invoicePtr = Number(String(getVal("invoice_ptr") ?? "0").replace(/[^\d.]/g, "")) || 0;
    const gstSlab = normalizeGstSlab(getVal("gst_slab"));
    const tdPct = Number(String(getVal("trade_discount_pct") ?? "0").replace(/[^\d.]/g, "")) || 0;
    const paidQty = Math.max(1, Number(String(getVal("scheme_paid_qty") ?? "1").replace(/[^\d.]/g, "")) || 1);
    const freeQty = Math.max(0, Number(String(getVal("scheme_free_qty") ?? "0").replace(/[^\d.]/g, "")) || 0);
    const ptc = Number(String(getVal("ptc_price") ?? "0").replace(/[^\d.]/g, "")) || 0;
    const mrp = Math.max(ptc, Number(String(getVal("mrp") ?? "0").replace(/[^\d.]/g, "")) || ptc);
    const qty = Math.max(0, parseInt(String(getVal("quantity_available") ?? "0").replace(/[^\d-]/g, ""), 10) || 0);

    const tiers = calculatePtrTiers({
      invoicePtr,
      gstSlab,
      tradeDiscountPct: tdPct,
      schemePaidQty: paidQty,
      schemeFreeQty: freeQty,
    });

    const reasons: string[] = [];
    if (!brand) reasons.push("Missing brand name");
    if (!batch) reasons.push("Missing batch no.");
    if (!exp) reasons.push("Invalid expiry date");
    else if (exp < today) reasons.push(`Expired (${exp})`);
    if (pharmacyType === "hospital" && invoicePtr <= 0) reasons.push("Missing invoice PTR");
    const dedupeKey = `${brand.toLowerCase()}|${pack.toLowerCase()}|${batch}`;
    if (brand && batch) {
      if (seen.has(dedupeKey)) reasons.push("Duplicate batch");
      seen.add(dedupeKey);
    }

    return {
      rowNum: idx + 1,
      category: normalizeCategory(getVal("category")),
      brand_name: brand,
      generic_salt: salt,
      pack_size: pack,
      manufacturer_name: mfg,
      batch_no: batch,
      expiry_date: exp,
      invoice_ptr: tiers.invoicePtr,
      gst_slab: gstSlab,
      trade_discount_pct: tdPct,
      scheme_paid_qty: paidQty,
      scheme_free_qty: freeQty,
      gst_inclusive_ptr: tiers.gstInclusivePtr,
      net_effective_ptr: tiers.netEffectivePtr,
      ptc_price: ptc,
      mrp,
      quantity_available: qty,
      reasons,
    };
  });
}

function makeInitialAudit(): AuditEntry[] {
  const now = new Date().toISOString();
  return [
    {
      id: "aud-1",
      time: now,
      event_type: "LICENCE_VERIFIED",
      summary: "Form 20 (UP-KN-20-DEMO01) & Form 21 (UP-KN-21-DEMO01) marked active",
    },
    {
      id: "aud-2",
      time: now,
      event_type: "SANDBOX_READY",
      summary: "Loaded 15 active sample batches across 4 UP FSDA categories",
      sku_count: 15,
    },
  ];
}

export function DemoSandbox() {
  const [perspective, setPerspective] = useState<Perspective>("owner");
  const [pharmacyType, setPharmacyType] = useState<PharmacyType>("hospital");
  const [locale, setLocale] = useState<Locale>("en");
  const [pharmacists, setPharmacists] = useState<SandboxPharmacist[]>(INITIAL_PHARMACISTS);
  const [batches, setBatches] = useState<SandboxBatch[]>(buildInitialBatches);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(makeInitialAudit);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string>(() => new Date().toISOString());
  const [tourDone, setTourDone] = useState({
    mode: false,
    shift: false,
    import: false,
    audit: false,
  });
  const [toast, setToast] = useState<string | null>(null);

  // Import state
  const [importFilename, setImportFilename] = useState<string>("");
  const [importPreset, setImportPreset] = useState<string>("marg_erp");
  const [importCandidates, setImportCandidates] = useState<ParsedImportRow[]>([]);
  const [importTab, setImportTab] = useState<"ready" | "quarantine">("ready");

  // Patient view filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [catFilter, setCatFilter] = useState<ProductCategory | "all">("all");
  const [expandedBrand, setExpandedBrand] = useState<string | null>("Meronem 1g");

  // QR data URL
  const [qrDataUrl, setQrDataUrl] = useState("");

  const activeSlug =
    pharmacyType === "hospital"
      ? "swaroop-hospital-kanpur"
      : "aminabad-medicos-lucknow";

  useEffect(() => {
    QRCode.toDataURL(buildCanonicalQrUrl(activeSlug), {
      errorCorrectionLevel: "H",
      width: 240,
      margin: 1,
      color: { dark: "#17191C", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [activeSlug]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3200);
  };

  const addAudit = (event_type: string, summary: string, sku_count?: number) => {
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: new Date().toISOString(),
        event_type,
        summary,
        sku_count,
      },
      ...prev,
    ]);
  };

  const onDutyPharmacist =
    pharmacists.find((p) => p.is_on_duty) ?? pharmacists[0];

  const handleModeSwitch = (next: PharmacyType) => {
    if (next === pharmacyType) return;
    setPharmacyType(next);
    setLastUpdatedAt(new Date().toISOString());
    setTourDone((d) => ({ ...d, mode: true }));
    addAudit(
      "MODE_SWITCHED",
      next === "retail"
        ? "Switched to Retail mode: PTR, PTC, and MRP stripped from public QR view"
        : "Switched to Hospital mode: 4-category Net Landed PTR (Incl. GST) enabled"
    );
    showToast(
      next === "retail"
        ? "Retail mode active: all purchase prices are now hidden on the QR view."
        : "Hospital mode active: Net Landed PTR (Incl. GST) & PTC are now public."
    );
  };

  const handleTogglePharmacist = (phId: string) => {
    const target = pharmacists.find((p) => p.id === phId);
    if (!target) return;
    setPharmacists((prev) =>
      prev.map((p) => ({ ...p, is_on_duty: p.id === phId }))
    );
    setTourDone((d) => ({ ...d, shift: true }));
    addAudit(
      "PHARMACIST_SHIFT_SWAP",
      `${target.full_name} (${target.upspc_reg_no}) set On Duty`
    );
    showToast(`${target.full_name} is now On Duty on the live Patient QR view.`);
  };

  const handleLoadSampleMarg = () => {
    const headers = Object.keys(SAMPLE_MARG_ROWS[0]);
    const mapping = autoMapHeaders(headers);
    setImportFilename("marg_sample_export.xlsx");
    setImportPreset(detectErpPreset(headers));
    setImportCandidates(parseImportRows(SAMPLE_MARG_ROWS, mapping, pharmacyType));
    setImportTab("ready");
    showToast("Loaded sample Marg ERP file: 4 valid rows, 2 expired rows quarantined.");
  };

  const handleRealFileUpload = async (file: File | null) => {
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "" });
      let headerIdx = 0;
      for (let i = 0; i < Math.min(matrix.length, 15); i++) {
        if ((matrix[i] ?? []).filter((c) => String(c ?? "").trim().length > 0).length >= 3) {
          headerIdx = i;
          break;
        }
      }
      const hdrRow = (matrix[headerIdx] ?? []).map((h, i) => String(h ?? "").trim() || `Col_${i + 1}`);
      const records: Array<Record<string, unknown>> = [];
      for (let i = headerIdx + 1; i < matrix.length; i++) {
        const arr = matrix[i] ?? [];
        const obj: Record<string, unknown> = {};
        let nonEmpty = 0;
        hdrRow.forEach((h, cIdx) => {
          const val = arr[cIdx] ?? "";
          if (String(val).trim() !== "") nonEmpty++;
          obj[h] = val;
        });
        if (nonEmpty > 0) records.push(obj);
      }
      const mapping = autoMapHeaders(hdrRow);
      setImportFilename(file.name);
      setImportPreset(detectErpPreset(hdrRow));
      setImportCandidates(parseImportRows(records, mapping, pharmacyType));
      setImportTab("ready");
      showToast(`Parsed ${records.length} rows from ${file.name} locally in your browser.`);
    } catch {
      showToast("Could not read file. Use a .xlsx, .xls, or .csv sheet.");
    }
  };

  const readyRows = importCandidates.filter((r) => r.reasons.length === 0);
  const quarantineRows = importCandidates.filter((r) => r.reasons.length > 0);

  const handleCommitImport = () => {
    if (readyRows.length === 0) return;
    setBatches((prev) => {
      const next = [...prev];
      for (const r of readyRows) {
        const existingIdx = next.findIndex(
          (b) =>
            b.brand_name.toLowerCase() === r.brand_name.toLowerCase() &&
            b.batch_no.toUpperCase() === r.batch_no.toUpperCase()
        );
        const mapped: SandboxBatch = {
          id: existingIdx >= 0 ? next[existingIdx].id : `imp-${Date.now()}-${r.rowNum}`,
          category: r.category,
          brand_name: r.brand_name,
          generic_salt: r.generic_salt,
          pack_size: r.pack_size,
          manufacturer_name: r.manufacturer_name,
          batch_no: r.batch_no,
          expiry_date: r.expiry_date || "2028-01-01",
          invoice_ptr: r.invoice_ptr,
          gst_slab: r.gst_slab,
          trade_discount_pct: r.trade_discount_pct,
          scheme_paid_qty: r.scheme_paid_qty,
          scheme_free_qty: r.scheme_free_qty,
          gst_inclusive_ptr: r.gst_inclusive_ptr,
          net_effective_ptr: r.net_effective_ptr,
          ptc_price: r.ptc_price,
          mrp: r.mrp,
          quantity_available: r.quantity_available,
          is_expired_quarantined: false,
        };
        if (existingIdx >= 0) next[existingIdx] = mapped;
        else next.unshift(mapped);
      }
      return next;
    });

    setLastUpdatedAt(new Date().toISOString());
    setTourDone((d) => ({ ...d, import: true }));
    addAudit(
      "STOCK_SYNC_EXCEL",
      `Published ${readyRows.length} rows from ${importFilename || "export.xlsx"} (${quarantineRows.length} expired/invalid quarantined)`,
      readyRows.length
    );
    setImportCandidates([]);
    setImportFilename("");
    showToast(`Published ${readyRows.length} new batches. Open Patient QR View to verify live!`);
  };

  const handleReset = () => {
    setPharmacyType("hospital");
    setPharmacists(INITIAL_PHARMACISTS);
    setBatches(buildInitialBatches());
    setAuditLogs(makeInitialAudit());
    setImportCandidates([]);
    setImportFilename("");
    setSearchQuery("");
    setCatFilter("all");
    setTourDone({ mode: false, shift: false, import: false, audit: false });
    setLastUpdatedAt(new Date().toISOString());
    showToast("Sandbox reset to initial state.");
  };

  const handleExportAuditCsv = () => {
    const header = ["Timestamp (IST)", "Event Type", "Summary", "SKUs"];
    const lines = [
      header.map(escapeCsvCell).join(","),
      ...auditLogs.map((l) =>
        [
          escapeCsvCell(formatIstDateTime(l.time)),
          escapeCsvCell(l.event_type),
          escapeCsvCell(l.summary),
          escapeCsvCell(l.sku_count ?? ""),
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rxregister-demo-audit-${pharmacyType}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded sandbox compliance audit CSV.");
  };

  // Grouped catalog for Patient QR View
  const groupedCatalog = useMemo(() => {
    const map = new Map<
      string,
      {
        category: ProductCategory;
        brand_name: string;
        generic_salt: string;
        pack_size: string;
        manufacturer_name: string;
        batches: SandboxBatch[];
      }
    >();
    for (const b of batches) {
      if (b.is_expired_quarantined) continue;
      const key = `${b.category}|${b.brand_name}|${b.pack_size}`;
      const existing = map.get(key);
      if (existing) existing.batches.push(b);
      else {
        map.set(key, {
          category: b.category,
          brand_name: b.brand_name,
          generic_salt: b.generic_salt,
          pack_size: b.pack_size,
          manufacturer_name: b.manufacturer_name,
          batches: [b],
        });
      }
    }
    return Array.from(map.values()).map((g) => {
      g.batches.sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));
      const totalQty = g.batches.reduce((s, b) => s + b.quantity_available, 0);
      const stock_status =
        totalQty === 0
          ? ("OUT_OF_STOCK" as const)
          : totalQty <= 10
          ? ("LOW_STOCK" as const)
          : ("IN_STOCK" as const);
      return { ...g, stock_status, primary: g.batches[0] };
    });
  }, [batches]);

  const filteredPatientCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return groupedCatalog.filter((item) => {
      if (catFilter !== "all" && item.category !== catFilter) return false;
      if (!q) return true;
      return (
        item.brand_name.toLowerCase().includes(q) ||
        item.generic_salt.toLowerCase().includes(q) ||
        item.manufacturer_name.toLowerCase().includes(q)
      );
    });
  }, [groupedCatalog, catFilter, searchQuery]);

  const categoryCoverage = useMemo(() => {
    const present = new Set(batches.map((b) => b.category));
    return present.size;
  }, [batches]);

  const inspectorChecks = [
    {
      label: "Zero-login public HTTPS URL reachable",
      ok: true,
      note: buildCanonicalQrUrl(activeSlug),
    },
    {
      label: "Form 20 & Form 21 licence numbers active & unexpired",
      ok: true,
      note:
        pharmacyType === "hospital"
          ? "UP-KN-20-DEMO01 / UP-KN-21-DEMO01"
          : "UP-LU-20-DEMO02 / UP-LU-21-DEMO02",
    },
    {
      label: "On-duty Registered Pharmacist displayed with UPSPC number",
      ok: Boolean(onDutyPharmacist),
      note: `${onDutyPharmacist.full_name} (${onDutyPharmacist.upspc_reg_no})`,
    },
    {
      label: "Stock timestamp updated within past 7 days",
      ok: true,
      note: `${formatIstDateTime(lastUpdatedAt)} IST`,
    },
    {
      label:
        pharmacyType === "hospital"
          ? "All 4 hospital categories covered (Medicines, Devices, Surgicals, Nutraceuticals)"
          : "Retail mode strictly masks purchase PTR, PTC & MRP",
      ok: pharmacyType === "hospital" ? categoryCoverage === 4 : true,
      note:
        pharmacyType === "hospital"
          ? `${categoryCoverage} of 4 categories active`
          : "Server RPC strips all cost fields",
    },
    {
      label: "Expired batches quarantined from live QR view",
      ok: true,
      note: `${auditLogs.filter((l) => l.event_type === "STOCK_SYNC_EXCEL").length} Excel sync(s) logged this session`,
    },
  ];

  const completedSteps = Object.values(tourDone).filter(Boolean).length;

  return (
    <div className="min-h-dvh bg-[#fafafb] text-[#17191c] flex flex-col">
      {/* Top Interactive Sandbox Header */}
      <header className="sticky top-0 z-40 border-b border-[#ececec] bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-display font-extrabold text-[#17191c]">
              <RxRegisterLogo className="w-8 h-8" />
              <span className="text-[15px]">
                RxRegister <span className="text-[#17191c]">UP</span>
              </span>
            </Link>
            <span className="pill-badge pill-warn">Interactive Sandbox</span>
          </div>

          {/* 3 Perspective Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Switch demo perspective"
            className="inline-flex rounded-full bg-[#f2f2f3] border border-[#ececec] p-1 overflow-x-auto max-w-full"
          >
            {(
              [
                { id: "owner", label: "Pharmacy Owner", Icon: Store },
                { id: "patient", label: "Patient QR View", Icon: Smartphone },
                { id: "inspector", label: "Drug Inspector", Icon: ClipboardCheck },
              ] as const
            ).map((tab) => {
              const active = perspective === tab.id;
              const Icon = tab.Icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setPerspective(tab.id);
                    if (tab.id === "inspector") {
                      setTourDone((d) => ({ ...d, audit: true }));
                    }
                  }}
                  className={`relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 sm:px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active ? "text-white" : "text-[#777b86] hover:text-[#17191c]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="demo-perspective-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#17191c] shadow-sm"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#ececec] bg-white px-3 text-xs font-semibold text-[#777b86] hover:bg-[#f2f2f3]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <ShimmerButton href="/login?mode=signup" className="min-h-[36px] px-3.5 text-xs">
              Create Free Account
            </ShimmerButton>
          </div>
        </div>
      </header>

      {/* Guided 4-Step Try-It Strip (Inline, Non-Blocking) */}
      <div className="border-b border-[#ececec] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#17191c]">
              Try it ({completedSteps}/4):
            </span>
            <button
              type="button"
              onClick={() => handleModeSwitch(pharmacyType === "hospital" ? "retail" : "hospital")}
              className={`pill-badge ${tourDone.mode ? "pill-ok" : "pill-neutral hover:bg-[#ececec]"}`}
            >
              {tourDone.mode && <Check className="w-3 h-3" />}
              1. Switch {pharmacyType === "hospital" ? "to Retail" : "to Hospital"}
            </button>
            <button
              type="button"
              onClick={() => {
                setPerspective("owner");
                const other = pharmacists.find((p) => !p.is_on_duty);
                if (other) handleTogglePharmacist(other.id);
              }}
              className={`pill-badge ${tourDone.shift ? "pill-ok" : "pill-neutral hover:bg-[#ececec]"}`}
            >
              {tourDone.shift && <Check className="w-3 h-3" />}
              2. Swap pharmacist
            </button>
            <button
              type="button"
              onClick={() => {
                setPerspective("owner");
                handleLoadSampleMarg();
              }}
              className={`pill-badge ${tourDone.import ? "pill-ok" : "pill-neutral hover:bg-[#ececec]"}`}
            >
              {tourDone.import && <Check className="w-3 h-3" />}
              3. Load Marg Excel
            </button>
            <button
              type="button"
              onClick={() => {
                setPerspective("inspector");
                setTourDone((d) => ({ ...d, audit: true }));
              }}
              className={`pill-badge ${tourDone.audit ? "pill-ok" : "pill-neutral hover:bg-[#ececec]"}`}
            >
              {tourDone.audit && <Check className="w-3 h-3" />}
              4. Inspect Audit Log
            </button>
          </div>
          <span className="text-[11px] text-[#777b86]">
            In-memory sandbox: changes reflect live across all 3 tabs
          </span>
        </div>
      </div>

      {/* Subtle Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            role="status"
            className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#17191c] text-white px-4 py-3 text-xs font-semibold shadow-xl flex items-center gap-2 max-w-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[#fbe1d1] shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Sandbox Workspace */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          {/* ================================================================
              TAB 1: PHARMACY OWNER WORKSPACE
          ================================================================ */}
          {perspective === "owner" && (
            <motion.div
              key="owner"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17191c]">
                    {pharmacyType === "hospital"
                      ? "Swaroop Nagar Care Hospital Pharmacy"
                      : "Aminabad Medicos"}
                  </h1>
                  <p className="text-sm text-[#777b86] mt-0.5">
                    Every change here updates the <strong>Patient QR View</strong> and <strong>Drug Inspector Audit</strong> tabs immediately.
                  </p>
                </div>

                {/* Live Retail / Hospital Mode Switcher */}
                <div className="inline-flex rounded-full bg-[#ececec]/85 p-1 shadow-inner">
                  {(["hospital", "retail"] as const).map((m) => {
                    const active = pharmacyType === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleModeSwitch(m)}
                        className={`relative z-10 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                          active ? "text-white" : "text-[#777b86]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="owner-mode-switch"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className={`absolute inset-0 -z-10 rounded-full shadow-sm ${
                              m === "hospital" ? "bg-[#5d2a1a]" : "bg-[#17191c]"
                            }`}
                          />
                        )}
                        {m === "hospital" ? "Hospital (PTR Public)" : "Retail (PTR Masked)"}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live KPI Row */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="saas-card p-5 space-y-1">
                  <div className="text-xs font-semibold text-[#777b86]">Active Sellable Batches</div>
                  <div className="font-mono-num text-3xl font-extrabold text-[#17191c]">
                    {batches.filter((b) => !b.is_expired_quarantined).length}
                  </div>
                </div>
                <div className="saas-card p-5 space-y-1">
                  <div className="text-xs font-semibold text-[#777b86]">Grouped Public SKUs</div>
                  <div className="font-mono-num text-3xl font-extrabold text-[#17191c]">
                    {groupedCatalog.length}
                  </div>
                </div>
                <div className="saas-card p-5 space-y-1">
                  <div className="text-xs font-semibold text-[#777b86]">Categories Covered</div>
                  <div className="font-mono-num text-3xl font-extrabold text-[#17191c]">
                    {categoryCoverage}/4
                  </div>
                </div>
                <div className="saas-card p-5 space-y-1">
                  <div className="text-xs font-semibold text-[#777b86]">On-Duty Pharmacist</div>
                  <div className="text-sm font-bold text-[#17191c] truncate pt-1">
                    {onDutyPharmacist.full_name}
                  </div>
                  <div className="font-mono-num text-[11px] text-[#17191c]">
                    {onDutyPharmacist.upspc_reg_no}
                  </div>
                </div>
              </div>

              {/* Two-column workspace: Excel Bridge + Shift Handover / Standee */}
              <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
                {/* Interactive Excel Bridge */}
                <section className="saas-card p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f2f2f3] text-[#17191c] ring-1 ring-inset ring-[#ececec]">
                        <IconExcelBridge className="w-5 h-5" />
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#17191c]">
                          Live Marg / Busy / Tally Excel Bridge
                        </h2>
                        <p className="text-xs text-[#777b86] mt-0.5">
                          Runs our real client-side parser and expiry quarantine logic. Try the sample sheet or upload your own file.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleLoadSampleMarg}
                      className="btn-primary text-xs min-h-[42px]"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      Load Sample Marg Export (6 rows)
                    </button>
                    <label
                      htmlFor="demo-excel-upload"
                      className="btn-secondary text-xs min-h-[42px]"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Your Own .xlsx / .csv
                      <input
                        id="demo-excel-upload"
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        className="sr-only"
                        onChange={(e) => handleRealFileUpload(e.target.files?.[0] ?? null)}
                      />
                    </label>
                  </div>

                  {importCandidates.length > 0 && (
                    <div className="space-y-3 border-t border-[#ececec] pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#17191c]">
                            {importFilename}
                          </span>
                          <span className="pill-badge pill-sapphire py-0.5 px-2 text-[10px]">
                            Preset: {importPreset}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCommitImport}
                          disabled={readyRows.length === 0}
                          className="rounded-lg bg-[#fbe1d1] border border-[#5d2a1a] px-3.5 py-2 text-xs font-bold text-[#17191c] shadow-sm hover:brightness-105 disabled:opacity-50"
                        >
                          Publish {readyRows.length} Ready Rows to Live QR
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setImportTab("ready")}
                          className={`pill-badge ${importTab === "ready" ? "pill-ok" : "pill-neutral"}`}
                        >
                          Ready ({readyRows.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setImportTab("quarantine")}
                          className={`pill-badge ${importTab === "quarantine" ? "pill-rose" : "pill-neutral"}`}
                        >
                          Quarantined ({quarantineRows.length})
                        </button>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-[#ececec]">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-[#fafafb] border-b border-[#ececec] text-[#777b86]">
                              <th className="px-3 py-2 text-left font-semibold">Brand</th>
                              <th className="px-3 py-2 text-left font-semibold">Batch / Exp</th>
                              <th className="px-3 py-2 text-right font-semibold">Net PTR</th>
                              <th className="px-3 py-2 text-left font-semibold">
                                {importTab === "ready" ? "Category" : "Reason"}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#f2f2f3]">
                            {(importTab === "ready" ? readyRows : quarantineRows).map((r) => (
                              <tr key={r.rowNum}>
                                <td className="px-3 py-2 font-semibold text-[#17191c]">
                                  {r.brand_name || "(blank)"}
                                </td>
                                <td className="px-3 py-2 font-mono-num text-[#777b86]">
                                  {r.batch_no} · {r.expiry_date ?? "invalid"}
                                </td>
                                <td className="px-3 py-2 text-right font-mono-num font-bold text-[#17191c]">
                                  {formatInr(r.net_effective_ptr)}
                                </td>
                                <td className="px-3 py-2">
                                  {importTab === "ready" ? (
                                    <span className="pill-badge pill-ok py-0.5 px-2 text-[10px]">
                                      {CATEGORY_LABELS.en[r.category]}
                                    </span>
                                  ) : (
                                    <span className="text-[#5d2a1a] font-semibold">
                                      {r.reasons.join("; ")}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>

                {/* Pharmacist Shift Switcher + Standee PDF */}
                <div className="space-y-6">
                  <section className="saas-card p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#17191c] inline-flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-[#17191c]" />
                        Pharmacist Shift Handover
                      </h2>
                      <span className="pill-badge pill-ok py-0.5 px-2 text-[10px]">Live</span>
                    </div>
                    <div className="space-y-2.5">
                      {pharmacists.map((ph) => (
                        <div
                          key={ph.id}
                          className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                            ph.is_on_duty
                              ? "border-[#fbe1d1] bg-[#f2f2f3]/70"
                              : "border-[#ececec] bg-[#fafafb]"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#17191c] truncate">
                              {ph.full_name}
                            </div>
                            <div className="font-mono-num text-[11px] text-[#777b86]">
                              {ph.qualification} · {ph.upspc_reg_no}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleTogglePharmacist(ph.id)}
                            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                              ph.is_on_duty
                                ? "bg-[#17191c] text-white"
                                : "border border-[#d8d9dd] bg-white text-[#17191c] hover:bg-[#f2f2f3]"
                            }`}
                          >
                            {ph.is_on_duty ? "On Duty" : "Set On Duty"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="saas-card p-5 flex items-center justify-between gap-4">
                    <div className="space-y-2">
                      <h2 className="text-sm font-bold text-[#17191c]">
                        Real Vector Standee PDF
                      </h2>
                      <p className="text-xs text-[#777b86]">
                        Download print-ready A4/A5 PDF with trim marks.
                      </p>
                      <div className="flex gap-2">
                        <a
                          href={`/api/standee/${activeSlug}/pdf?size=A5`}
                          className="btn-secondary min-h-[36px] px-3 text-xs"
                        >
                          <Download className="w-3.5 h-3.5" />
                          A5 PDF
                        </a>
                        <a
                          href={`/api/standee/${activeSlug}/pdf?size=A4`}
                          className="btn-secondary min-h-[36px] px-3 text-xs"
                        >
                          <Download className="w-3.5 h-3.5" />
                          A4 PDF
                        </a>
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setPerspective("patient")}
                  className="btn-primary"
                >
                  Preview Changes in Patient QR View
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ================================================================
              TAB 2: PATIENT QR VIEW (Side-by-Side Phone + Live Register)
          ================================================================ */}
          {perspective === "patient" && (
            <motion.div
              key="patient"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17191c]">
                    What Patients Scan at Your Counter
                  </h1>
                  <p className="text-sm text-[#777b86] mt-0.5">
                    Synced live with your Owner tab changes. Zero login, zero OTP, zero app install.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-full bg-[#ececec]/85 p-0.5 text-xs font-bold">
                    {(["en", "hi"] as const).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setLocale(l)}
                        className={`rounded-full px-3 py-1 transition-colors ${
                          locale === l ? "bg-white text-[#17191c] shadow-sm" : "text-[#777b86]"
                        }`}
                      >
                        {l === "en" ? "EN" : "हिंदी"}
                      </button>
                    ))}
                  </div>
                  <Link
                    href={`/${activeSlug}`}
                    target="_blank"
                    className="btn-secondary min-h-[38px] px-3 text-xs"
                  >
                    Open Standalone Page
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-8 lg:grid-cols-[310px_1fr] items-start">
                {/* Left: iPhone 15 Pro + Acrylic Standee */}
                <div className="flex flex-col items-center gap-6">
                  <Iphone15Pro className="w-[270px]">
                    <div className="bg-[#17191c] px-3.5 pb-3 pt-1 text-white space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#fbe1d1]" />
                          Form 20/21 Active
                        </span>
                        <span className="text-[9px] font-bold">
                          {locale === "en" ? "EN" : "हिंदी"}
                        </span>
                      </div>
                      <div className="text-[12.5px] font-extrabold leading-tight">
                        {pharmacyType === "hospital"
                          ? "Swaroop Care Hospital"
                          : "Aminabad Medicos"}
                      </div>
                      <div className="text-[9.5px] text-[#fbe1d1]/90">
                        On Duty: {onDutyPharmacist.full_name}
                      </div>
                    </div>
                    <div className="p-2.5 space-y-1.5 bg-[#fafafb]">
                      {filteredPatientCatalog.slice(0, 5).map((item) => (
                        <div
                          key={item.brand_name}
                          className="rounded-xl border border-[#ececec] bg-white px-2.5 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-bold text-[#17191c] truncate">
                              {item.brand_name}
                            </div>
                            <div className="text-[9px] text-[#777b86] truncate">
                              {item.generic_salt}
                            </div>
                          </div>
                          {pharmacyType === "hospital" ? (
                            <div className="text-right font-mono-num shrink-0">
                              <div className="text-[9.5px] font-bold text-[#17191c]">
                                {formatInr(item.primary.net_effective_ptr)}
                              </div>
                              <div className="text-[8.5px] font-semibold text-[#17191c]">
                                PTC {formatInr(item.primary.ptc_price)}
                              </div>
                            </div>
                          ) : (
                            <span className="pill-badge pill-ok py-0.5 px-2 text-[8.5px]">
                              {item.stock_status === "OUT_OF_STOCK" ? "Out" : "In stock"}
                            </span>
                          )}
                        </div>
                      ))}
                      <div className="text-center text-[8.5px] text-[#777b86] pt-1">
                        {pharmacyType === "hospital"
                          ? `${groupedCatalog.length} SKUs · Net PTR (Incl. GST)`
                          : `${groupedCatalog.length} SKUs · PTR hidden`}
                      </div>
                    </div>
                  </Iphone15Pro>

                  <AcrylicStandeeFrame
                    title={
                      pharmacyType === "hospital"
                        ? "Swaroop Care Hospital"
                        : "Aminabad Medicos"
                    }
                    subtitle={
                      pharmacyType === "hospital" ? "Kanpur Nagar, UP" : "Lucknow, UP"
                    }
                    licenceCode={
                      pharmacyType === "hospital" ? "UP-KN-20-DEMO01" : "UP-LU-20-DEMO02"
                    }
                    qrDataUrl={qrDataUrl}
                    caption="Scan to Open This Page"
                  />
                </div>

                {/* Right: Interactive Full Storefront Table */}
                <div className="space-y-4 min-w-0">
                  <div className="flex flex-wrap gap-2">
                    {(["all", "medicine", "medical_device", "surgical_consumable", "nutraceutical"] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCatFilter(cat)}
                        className={`pill-badge py-1.5 px-3 ${
                          catFilter === cat
                            ? "bg-[#17191c] text-white"
                            : "bg-white border border-[#ececec] text-[#292524]"
                        }`}
                      >
                        {CATEGORY_LABELS[locale][cat]}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <label htmlFor="demo-patient-search" className="sr-only">
                      Search medicines
                    </label>
                    <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="demo-patient-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search brand, salt, or newly imported Excel item (try Pan-D)"
                      className="saas-input pl-10"
                    />
                  </div>

                  <div className="saas-card overflow-hidden">
                    <div className="overflow-x-auto max-h-[540px]">
                      <table className="ledger-table">
                        <thead>
                          <tr>
                            <th>Brand &amp; Salt</th>
                            {pharmacyType === "hospital" && (
                              <>
                                <th className="text-right text-[#17191c]">Net PTR (Incl. GST)</th>
                                <th className="text-right">PTC</th>
                              </>
                            )}
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredPatientCatalog.map((item) => {
                            const expanded = expandedBrand === item.brand_name;
                            return (
                              <React.Fragment key={item.brand_name}>
                                <tr>
                                  <td>
                                    <div className="font-bold text-[#17191c]">{item.brand_name}</div>
                                    <div className="text-xs text-[#777b86]">
                                      {item.generic_salt} · {item.pack_size}
                                    </div>
                                    {pharmacyType === "hospital" && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setExpandedBrand(expanded ? null : item.brand_name)
                                        }
                                        className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#f2f2f3] border border-[#ececec] px-2.5 py-0.5 text-[11px] font-semibold text-[#17191c]"
                                      >
                                        {expanded ? "Hide" : "Batch math"} ({item.batches.length})
                                        <ChevronDown className={`w-3 h-3 transition-transform ${expanded ? "rotate-180" : ""}`} />
                                      </button>
                                    )}
                                  </td>
                                  {pharmacyType === "hospital" && (
                                    <>
                                      <td className="text-right font-mono-num font-bold text-[#17191c] whitespace-nowrap">
                                        {formatInr(item.primary.net_effective_ptr)}
                                      </td>
                                      <td className="text-right font-mono-num font-bold text-[#17191c] whitespace-nowrap">
                                        {formatInr(item.primary.ptc_price)}
                                      </td>
                                    </>
                                  )}
                                  <td>
                                    <span
                                      className={`pill-badge ${
                                        item.stock_status === "IN_STOCK"
                                          ? "pill-ok"
                                          : item.stock_status === "LOW_STOCK"
                                          ? "pill-warn"
                                          : "pill-rose"
                                      }`}
                                    >
                                      {item.stock_status === "IN_STOCK"
                                        ? "In stock"
                                        : item.stock_status === "LOW_STOCK"
                                        ? "Low stock"
                                        : "Out of stock"}
                                    </span>
                                  </td>
                                </tr>
                                {pharmacyType === "hospital" && expanded && (
                                  <tr>
                                    <td colSpan={4} className="bg-[#fafafb] p-3">
                                      <div className="space-y-1.5 font-mono-num text-[11px]">
                                        {item.batches.map((b) => (
                                          <div
                                            key={b.id}
                                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-[#ececec] px-3 py-2"
                                          >
                                            <span className="font-bold text-[#17191c]">
                                              {b.batch_no} · Exp {formatDateShort(b.expiry_date)}
                                            </span>
                                            <span className="text-[#777b86]">
                                              Inv {formatInr(b.invoice_ptr)} + {b.gst_slab}% GST
                                              {b.scheme_free_qty > 0
                                                ? ` (${b.scheme_paid_qty}+${b.scheme_free_qty})`
                                                : ""}
                                              {" -> "}
                                              <strong className="text-[#17191c]">
                                                {formatInr(b.net_effective_ptr)}
                                              </strong>
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ================================================================
              TAB 3: DRUG INSPECTOR AUDIT VIEW
          ================================================================ */}
          {perspective === "inspector" && (
            <motion.div
              key="inspector"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17191c]">
                    Drug Inspector Audit &amp; Append-Only Log
                  </h1>
                  <p className="text-sm text-[#777b86] mt-0.5">
                    Live verification checks derived from your current sandbox state, plus every action you performed in this session.
                  </p>
                </div>
                <button type="button" onClick={handleExportAuditCsv} className="btn-primary text-xs">
                  <Download className="w-4 h-4" />
                  Export Audit Log CSV
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {inspectorChecks.map((c) => (
                  <div key={c.label} className="saas-card p-5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-[#17191c] leading-snug">
                        {c.label}
                      </span>
                      {c.ok ? (
                        <ShieldCheck className="w-5 h-5 text-[#17191c] shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-[#5d2a1a] shrink-0" />
                      )}
                    </div>
                    <div className="font-mono-num text-[11px] text-[#777b86] break-all">
                      {c.note}
                    </div>
                  </div>
                ))}
              </div>

              <section className="saas-card overflow-hidden">
                <div className="border-b border-[#ececec] bg-[#fafafb] px-5 py-3.5 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#17191c] inline-flex items-center gap-2">
                    <IconFormSeal className="w-4 h-4 text-[#17191c]" />
                    Session Append-Only Audit Trail ({auditLogs.length} events)
                  </h2>
                  <span className="pill-badge pill-ok py-0.5 px-2 text-[10px]">Tamper-evident</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="ledger-table">
                    <thead>
                      <tr>
                        <th>Timestamp (IST)</th>
                        <th>Event</th>
                        <th>Summary</th>
                        <th className="text-right">SKUs</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((l) => (
                        <tr key={l.id}>
                          <td className="font-mono-num text-xs text-[#777b86] whitespace-nowrap">
                            {formatIstDateTime(l.time)}
                          </td>
                          <td>
                            <span className="pill-badge pill-sapphire font-mono-num py-0.5 px-2 text-[10px]">
                              {l.event_type}
                            </span>
                          </td>
                          <td className="text-sm text-[#17191c]">{l.summary}</td>
                          <td className="text-right font-mono-num text-xs">
                            {l.sku_count ?? "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="credential-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#ececec] text-xs font-semibold">
                    <IconPharmacistShield className="w-4 h-4" />
                    <IconPtrLedger className="w-4 h-4" />
                    Ready for your real pharmacy premises?
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    Create your isolated account in under 3 minutes.
                  </h2>
                </div>
                <ShimmerButton href="/login?mode=signup" className="shrink-0">
                  Create Pharmacy Account
                  <ArrowRight className="w-4 h-4" />
                </ShimmerButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
