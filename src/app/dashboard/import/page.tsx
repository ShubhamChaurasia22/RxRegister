"use client";

import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import Link from "next/link";
import { motion } from "motion/react";
import { DashboardShell } from "@/components/DashboardShell";
import { useTenantContext } from "@/lib/use-tenant-context";
import { createClient } from "@/lib/supabase/client";
import {
  autoMapHeaders,
  detectErpPreset,
  matchMasterMedicine,
  normalizeCategory,
  normalizeGstSlab,
  parseExpiryDate,
  type TargetFieldKey,
} from "@/lib/excel-mapper";
import { calculatePtrTiers, formatInr } from "@/lib/pricing";
import type { MasterMedicineRef, ProductCategory } from "@/lib/types";
import { IconUpload } from "@/components/icons";

const TARGET_FIELDS: Array<{ key: TargetFieldKey; label: string; required?: boolean }> = [
  { key: "brand_name", label: "Brand / Item Name", required: true },
  { key: "generic_salt", label: "Generic Salt" },
  { key: "category", label: "Category" },
  { key: "pack_size", label: "Pack Size" },
  { key: "manufacturer_name", label: "Manufacturer" },
  { key: "batch_no", label: "Batch No.", required: true },
  { key: "expiry_date", label: "Expiry Date", required: true },
  { key: "invoice_ptr", label: "Invoice PTR (excl. GST)" },
  { key: "gst_slab", label: "GST %" },
  { key: "trade_discount_pct", label: "Trade Disc %" },
  { key: "scheme_paid_qty", label: "Scheme Paid Qty" },
  { key: "scheme_free_qty", label: "Scheme Free Qty" },
  { key: "ptc_price", label: "PTC (Sale Rate)" },
  { key: "mrp", label: "MRP" },
  { key: "quantity_available", label: "Stock Qty" },
  { key: "rack_location", label: "Rack / Shelf" },
];

interface ParsedCandidateRow {
  rowNum: number;
  category: ProductCategory;
  brand_name: string;
  generic_salt: string;
  pack_size: string;
  manufacturer_name: string;
  hsn_code: string;
  drug_schedule: "otc" | "h" | "h1" | "x" | "c_c1";
  batch_no: string;
  expiry_date: string | null;
  invoice_ptr: number;
  gst_slab: number;
  trade_discount_pct: number;
  scheme_paid_qty: number;
  scheme_free_qty: number;
  net_effective_ptr: number;
  ptc_price: number;
  mrp: number;
  quantity_available: number;
  rack_location: string;
  enriched: boolean;
  reasons: string[];
}

export default function ExcelImportPage() {
  const ctx = useTenantContext();
  const [filename, setFilename] = useState("");
  const [erpPreset, setErpPreset] = useState("custom");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Array<Record<string, unknown>>>([]);
  const [mapping, setMapping] = useState<Partial<Record<TargetFieldKey, string>>>({});
  const [masterCatalog, setMasterCatalog] = useState<MasterMedicineRef[]>([]);
  const [tab, setTab] = useState<"ready" | "quarantine">("ready");
  const [committing, setCommitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setError(null);
    setResultMsg(null);
    setFilename(file.name);

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const matrix = XLSX.utils.sheet_to_json<unknown[]>(firstSheet, { header: 1, defval: "" });

      let headerIdx = 0;
      for (let i = 0; i < Math.min(matrix.length, 15); i++) {
        const nonEmpty = (matrix[i] ?? []).filter((c) => String(c ?? "").trim().length > 0);
        if (nonEmpty.length >= 3) {
          headerIdx = i;
          break;
        }
      }

      const hdrRow = (matrix[headerIdx] ?? []).map((h, i) => {
        const s = String(h ?? "").trim();
        return s || `Column_${i + 1}`;
      });
      const records: Array<Record<string, unknown>> = [];
      for (let i = headerIdx + 1; i < matrix.length; i++) {
        const arr = matrix[i] ?? [];
        const obj: Record<string, unknown> = {};
        let nonEmpty = 0;
        hdrRow.forEach((h, colIdx) => {
          const val = arr[colIdx] ?? "";
          if (String(val).trim() !== "") nonEmpty++;
          obj[h] = val;
        });
        if (nonEmpty === 0) continue;
        const firstStr = String(Object.values(obj)[0] ?? "").toLowerCase();
        if (firstStr === "total" || firstStr === "grand total" || firstStr.startsWith("total ")) continue;
        records.push(obj);
      }

      setHeaders(hdrRow);
      setRawRows(records);
      setErpPreset(detectErpPreset(hdrRow));
      setMapping(autoMapHeaders(hdrRow));

      const supabase = createClient();
      const { data: masters } = await supabase
        .from("master_medicines")
        .select(
          "id, category, brand_name, generic_salt, dosage_form, pack_size, manufacturer_name, marketer_name, hsn_code, gst_slab, drug_schedule"
        )
        .limit(500);
      if (masters) setMasterCatalog(masters as MasterMedicineRef[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read Excel/CSV file.");
    }
  };

  const candidates = useMemo<ParsedCandidateRow[]>(() => {
    const today = new Date().toISOString().slice(0, 10);
    const isHospital = ctx.tenant?.pharmacy_type === "hospital";
    const seenKeys = new Set<string>();

    return rawRows.map((row, idx) => {
      const getVal = (key: TargetFieldKey) => {
        const col = mapping[key];
        return col ? row[col] : "";
      };

      const brand = String(getVal("brand_name") ?? "").trim();
      const matched = brand ? matchMasterMedicine(brand, masterCatalog) : null;
      const saltRaw = String(getVal("generic_salt") ?? "").trim();
      const mfgRaw = String(getVal("manufacturer_name") ?? "").trim();
      const packRaw = String(getVal("pack_size") ?? "").trim();
      const catRaw = getVal("category");
      const batch = String(getVal("batch_no") ?? "").trim().toUpperCase();
      const exp = parseExpiryDate(getVal("expiry_date"));

      const invoicePtr = Number(String(getVal("invoice_ptr") ?? "0").replace(/[^\d.]/g, "")) || 0;
      const gstSlab = getVal("gst_slab") !== "" ? normalizeGstSlab(getVal("gst_slab")) : (matched?.gst_slab ?? 12);
      const tdPct = Number(String(getVal("trade_discount_pct") ?? "0").replace(/[^\d.]/g, "")) || 0;
      const paidQty = Math.max(1, Number(String(getVal("scheme_paid_qty") ?? "1").replace(/[^\d.]/g, "")) || 1);
      const freeQty = Math.max(0, Number(String(getVal("scheme_free_qty") ?? "0").replace(/[^\d.]/g, "")) || 0);
      const ptc = Number(String(getVal("ptc_price") ?? "0").replace(/[^\d.]/g, "")) || 0;
      const mrpRaw = Number(String(getVal("mrp") ?? "0").replace(/[^\d.]/g, "")) || ptc;
      const mrp = Math.max(mrpRaw, ptc);
      const qty = Math.max(0, parseInt(String(getVal("quantity_available") ?? "0").replace(/[^\d-]/g, ""), 10) || 0);
      const rack = String(getVal("rack_location") ?? "").trim();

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
      if (isHospital && invoicePtr <= 0) reasons.push("Missing invoice PTR (hospital mode)");
      if (isHospital && ptc <= 0) reasons.push("Missing PTC (hospital mode)");

      const dedupeKey = `${brand.toLowerCase()}|${(packRaw || matched?.pack_size || "Pack of 1").toLowerCase()}|${batch}`;
      if (brand && batch) {
        if (seenKeys.has(dedupeKey)) reasons.push("Duplicate batch row in file");
        seenKeys.add(dedupeKey);
      }

      return {
        rowNum: idx + 1,
        category: catRaw ? normalizeCategory(catRaw) : (matched?.category ?? "medicine"),
        brand_name: brand,
        generic_salt: saltRaw || matched?.generic_salt || "Unspecified salt",
        pack_size: packRaw || matched?.pack_size || "Pack of 1",
        manufacturer_name: mfgRaw || matched?.manufacturer_name || "Unspecified",
        hsn_code: matched?.hsn_code ?? "3004",
        drug_schedule: matched?.drug_schedule ?? "h",
        batch_no: batch,
        expiry_date: exp,
        invoice_ptr: tiers.invoicePtr,
        gst_slab: gstSlab,
        trade_discount_pct: tdPct,
        scheme_paid_qty: paidQty,
        scheme_free_qty: freeQty,
        net_effective_ptr: tiers.netEffectivePtr,
        ptc_price: ptc,
        mrp,
        quantity_available: qty,
        rack_location: rack,
        enriched: Boolean(!saltRaw && matched),
        reasons,
      };
    });
  }, [rawRows, mapping, masterCatalog, ctx.tenant?.pharmacy_type]);

  const readyRows = candidates.filter((c) => c.reasons.length === 0);
  const quarantineRows = candidates.filter((c) => c.reasons.length > 0);
  const enrichedCount = readyRows.filter((c) => c.enriched).length;

  const handleCommit = async () => {
    if (!ctx.tenant || readyRows.length === 0) return;
    setCommitting(true);
    setError(null);
    setResultMsg(null);
    try {
      const supabase = createClient();
      const { data, error: rpcErr } = await supabase.rpc("commit_excel_batches", {
        p_filename: filename || "stock_import.xlsx",
        p_erp_preset: erpPreset,
        p_mapping_config: mapping,
        p_rows: readyRows,
        p_total_rows: candidates.length,
        p_quarantined_rows: quarantineRows.length,
        p_enriched_rows: enrichedCount,
      });
      if (rpcErr) throw rpcErr;
      setResultMsg(
        `Published ${(data as { committed?: number })?.committed ?? readyRows.length} batches to your live QR page (${quarantineRows.length} quarantined).`
      );
      await ctx.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish import.");
    } finally {
      setCommitting(false);
    }
  };

  return (
    <DashboardShell
      tenantName={ctx.tenant?.display_name_en}
      tenantSlug={ctx.tenant?.slug}
      pharmacyType={ctx.tenant?.pharmacy_type}
      isSuperAdmin={ctx.isSuperAdmin}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#17191c]">Legacy Excel / CSV Bridge</h1>
          <p className="text-sm text-[#777b86] mt-0.5 max-w-[68ch]">
            Upload <code className="font-mono-num text-xs bg-slate-100 px-1 py-0.5 rounded">.xlsx</code>, <code className="font-mono-num text-xs bg-slate-100 px-1 py-0.5 rounded">.xls</code>, or <code className="font-mono-num text-xs bg-slate-100 px-1 py-0.5 rounded">.csv</code> exports from Marg ERP, Busy, Tally, or Vyapar. Expired rows, duplicates, and missing hospital PTR/PTC values are held in quarantine before publishing.
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-[#e8bfa4] bg-[#fbe1d1] p-3.5 text-sm font-medium text-[#5d2a1a]">
            {error}
          </div>
        )}
        {resultMsg && (
          <div role="status" className="rounded-xl border border-[#ececec] bg-[#f2f2f3] p-4 text-sm font-medium text-[#065F46] flex flex-wrap items-center justify-between gap-2">
            <span>{resultMsg}</span>
            {ctx.tenant && (
              <Link href={`/${ctx.tenant.slug}`} target="_blank" className="font-semibold underline">
                View updated public QR page
              </Link>
            )}
          </div>
        )}

        <label
          htmlFor="excel-file"
          className="saas-card-interactive block border-2 border-dashed border-slate-300 p-8 text-center hover:border-[#5d2a1a] hover:bg-[#f2f2f3]/30"
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f2f2f3] text-[#17191c] ring-1 ring-inset ring-[#ececec]">
            <IconUpload className="w-5 h-5" />
          </div>
          <div className="text-sm font-semibold text-[#17191c]">
            {filename
              ? `Selected: ${filename} (${rawRows.length} rows · preset: ${erpPreset})`
              : "Choose a .xlsx, .xls, or .csv stock export"}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Parsed safely in browser memory before committing ready rows atomically to Supabase.
          </div>
          <input
            id="excel-file"
            type="file"
            accept=".xlsx,.xls,.csv"
            className="sr-only"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />
        </label>

        {headers.length > 0 && (
          <section className="saas-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-[#17191c]">Map spreadsheet columns</h2>
              <span className="pill-badge pill-sapphire">Preset: {erpPreset}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TARGET_FIELDS.map((tf) => (
                <div key={tf.key} className="space-y-1">
                  <label htmlFor={`map-${tf.key}`} className="text-xs font-semibold text-slate-700">
                    {tf.label} {tf.required ? "*" : ""}
                  </label>
                  <select
                    id={`map-${tf.key}`}
                    value={mapping[tf.key] ?? ""}
                    onChange={(e) =>
                      setMapping((prev) => ({
                        ...prev,
                        [tf.key]: e.target.value || undefined,
                      }))
                    }
                    className="saas-input min-h-[38px] text-xs"
                  >
                    <option value="">Not mapped</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>
        )}

        {candidates.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-full bg-slate-200/75 p-1 shadow-inner">
                {(["ready", "quarantine"] as const).map((tKey) => {
                  const active = tab === tKey;
                  return (
                    <button
                      key={tKey}
                      type="button"
                      onClick={() => setTab(tKey)}
                      className={`relative z-10 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        active ? "text-[#17191c]" : "text-[#777b86]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="excel-review-tab"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm"
                        />
                      )}
                      {tKey === "ready"
                        ? `Ready (${readyRows.length})`
                        : `Quarantined (${quarantineRows.length})`}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={committing || readyRows.length === 0}
                onClick={handleCommit}
                className="btn-primary"
              >
                {committing ? "Publishing..." : `Publish ${readyRows.length} rows`}
              </button>
            </div>

            <div className="saas-card overflow-x-auto max-h-[55vh]">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Brand &amp; Salt</th>
                    <th>Batch &amp; Expiry</th>
                    <th className="text-right text-[#17191c]">Net Landed PTR</th>
                    <th className="text-right">PTC / MRP</th>
                    <th className="text-right">Qty</th>
                    <th>{tab === "ready" ? "Salt source" : "Quarantine reason"}</th>
                  </tr>
                </thead>
                <tbody>
                  {(tab === "ready" ? readyRows : quarantineRows).slice(0, 100).map((r) => (
                    <tr key={r.rowNum}>
                      <td className="font-mono-num text-xs text-slate-500">{r.rowNum}</td>
                      <td>
                        <div className="font-semibold text-[#17191c]">{r.brand_name || "(blank)"}</div>
                        <div className="text-xs text-slate-500">{r.generic_salt}</div>
                      </td>
                      <td className="font-mono-num text-xs whitespace-nowrap">
                        <div className="font-semibold text-[#17191c]">{r.batch_no || "(blank)"}</div>
                        <div className="text-slate-500">{r.expiry_date ?? "invalid"}</div>
                      </td>
                      <td className="text-right font-mono-num text-xs font-bold text-[#17191c]">
                        {formatInr(r.net_effective_ptr)}
                      </td>
                      <td className="text-right font-mono-num text-xs">
                        {formatInr(r.ptc_price)} / {formatInr(r.mrp)}
                      </td>
                      <td className="text-right font-mono-num text-xs font-semibold">{r.quantity_available}</td>
                      <td>
                        {tab === "ready" ? (
                          r.enriched ? (
                            <span className="pill-badge pill-sapphire">Auto-enriched</span>
                          ) : (
                            <span className="pill-badge pill-ok">From file</span>
                          )
                        ) : (
                          <span className="text-xs font-semibold text-[#5d2a1a]">
                            {r.reasons.join("; ")}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </DashboardShell>
  );
}
