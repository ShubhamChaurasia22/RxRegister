"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { AnimatedDrawer } from "@/components/MotionPrimitives";
import { useTenantContext } from "@/lib/use-tenant-context";
import { createClient } from "@/lib/supabase/client";
import { calculatePtrTiers, formatDateShort, formatInr } from "@/lib/pricing";
import { CATEGORY_LABELS } from "@/lib/i18n";
import type { InventoryBatchRow, ProductCategory } from "@/lib/types";
import { IconSearch } from "@/components/icons";

const EMPTY_FORM = {
  category: "medicine" as ProductCategory,
  brand_name: "",
  generic_salt: "",
  dosage_form: "Tablet",
  pack_size: "Strip of 10 Tabs",
  manufacturer_name: "",
  batch_no: "",
  expiry_date: "2027-12-31",
  invoice_ptr: "0",
  gst_slab: "12",
  trade_discount_pct: "0",
  scheme_paid_qty: "1",
  scheme_free_qty: "0",
  ptc_price: "0",
  mrp: "0",
  quantity_available: "0",
  low_stock_threshold: "10",
  rack_location: "",
};

export default function InventoryPage() {
  const ctx = useTenantContext();
  const [rows, setRows] = useState<InventoryBatchRow[]>([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadBatches = useCallback(async (tenantId: string) => {
    setLoadingRows(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("inventory_batches")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("expiry_date", { ascending: true });
      if (error) throw error;
      setRows((data as InventoryBatchRow[]) ?? []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load inventory.");
    } finally {
      setLoadingRows(false);
    }
  }, []);

  useEffect(() => {
    if (!ctx.tenant?.id) return;
    loadBatches(ctx.tenant.id);

    const supabase = createClient();
    const channel = supabase
      .channel(`inv-${ctx.tenant.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "inventory_batches",
          filter: `tenant_id=eq.${ctx.tenant.id}`,
        },
        () => loadBatches(ctx.tenant!.id)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [ctx.tenant?.id, loadBatches]);

  const ptrPreview = useMemo(
    () =>
      calculatePtrTiers({
        invoicePtr: Number(form.invoice_ptr),
        gstSlab: Number(form.gst_slab),
        tradeDiscountPct: Number(form.trade_discount_pct),
        schemePaidQty: Number(form.scheme_paid_qty),
        schemeFreeQty: Number(form.scheme_free_qty),
      }),
    [form.invoice_ptr, form.gst_slab, form.trade_discount_pct, form.scheme_paid_qty, form.scheme_free_qty]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.brand_name.toLowerCase().includes(q) ||
        r.generic_salt.toLowerCase().includes(q) ||
        r.batch_no.toLowerCase().includes(q)
    );
  }, [rows, query]);

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ctx.tenant) return;
    setSaving(true);
    setErrorMsg(null);
    setFeedback(null);

    const ptc = Number(form.ptc_price) || 0;
    const mrp = Number(form.mrp) || ptc;
    if (ptc > mrp) {
      setErrorMsg("PTC (selling price) cannot exceed MRP.");
      setSaving(false);
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.from("inventory_batches").upsert(
        {
          tenant_id: ctx.tenant.id,
          category: form.category,
          brand_name: form.brand_name.trim(),
          generic_salt: form.generic_salt.trim(),
          dosage_form: form.dosage_form.trim() || null,
          pack_size: form.pack_size.trim(),
          manufacturer_name: form.manufacturer_name.trim() || "Unspecified",
          batch_no: form.batch_no.trim().toUpperCase(),
          expiry_date: form.expiry_date,
          invoice_ptr: Number(form.invoice_ptr) || 0,
          gst_slab: Number(form.gst_slab) || 12,
          trade_discount_pct: Number(form.trade_discount_pct) || 0,
          scheme_paid_qty: Math.max(1, Number(form.scheme_paid_qty) || 1),
          scheme_free_qty: Math.max(0, Number(form.scheme_free_qty) || 0),
          ptc_price: ptc,
          mrp,
          quantity_available: Math.max(0, parseInt(form.quantity_available, 10) || 0),
          low_stock_threshold: Math.max(0, parseInt(form.low_stock_threshold, 10) || 10),
          rack_location: form.rack_location.trim() || null,
        },
        { onConflict: "tenant_id,brand_name,pack_size,batch_no" }
      );
      if (error) throw error;

      await supabase
        .from("tenants")
        .update({ last_stock_updated_at: new Date().toISOString(), compliance_state: "COMPLIANT_GREEN" })
        .eq("id", ctx.tenant.id);

      await supabase.from("compliance_audit_logs").insert({
        tenant_id: ctx.tenant.id,
        event_type: "STOCK_BATCH_UPSERT",
        actor_user_id: ctx.userId,
        sku_count_published: 1,
        metadata: { brand_name: form.brand_name, batch_no: form.batch_no },
      });

      setForm(EMPTY_FORM);
      setDrawerOpen(false);
      setFeedback("Batch saved. Net Landed PTR (Incl. GST) computed in PostgreSQL.");
      await loadBatches(ctx.tenant.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save batch.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!ctx.tenant) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("inventory_batches")
      .delete()
      .eq("id", id)
      .eq("tenant_id", ctx.tenant.id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    await loadBatches(ctx.tenant.id);
  };

  return (
    <DashboardShell
      tenantName={ctx.tenant?.display_name_en}
      tenantSlug={ctx.tenant?.slug}
      pharmacyType={ctx.tenant?.pharmacy_type}
      isSuperAdmin={ctx.isSuperAdmin}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#17191c]">Inventory &amp; 3-Tier PTR Ledger</h1>
            <p className="text-sm text-[#777b86] mt-0.5">
              Every batch stores raw invoice PTR, GST-inclusive PTR, and Net Landed PTR after discounts and free schemes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setDrawerOpen(true);
            }}
            className="btn-primary"
          >
            Add / update batch
          </button>
        </div>

        {errorMsg && !drawerOpen && (
          <div role="alert" className="rounded-xl border border-[#e8bfa4] bg-[#fbe1d1] px-4 py-3 text-sm font-medium text-[#5d2a1a]">
            {errorMsg}
          </div>
        )}
        {feedback && (
          <div role="status" className="rounded-xl border border-[#ececec] bg-[#f2f2f3] px-4 py-3 text-sm font-medium text-[#065F46]">
            {feedback}
          </div>
        )}

        <div className="relative max-w-md">
          <label htmlFor="inv-search" className="sr-only">Filter batches</label>
          <IconSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="inv-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by brand, salt, or batch"
            className="saas-input pl-10"
          />
        </div>

        <div className="saas-card overflow-hidden">
          {loadingRows ? (
            <div className="p-8 text-sm text-slate-500">Loading batches...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#17191c]">No batches recorded yet</p>
              <p className="text-xs text-slate-500">
                Add a batch from the drawer or upload a Marg, Busy, or Tally Excel sheet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[68vh]">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Brand / category</th>
                    <th>Batch &amp; expiry</th>
                    <th className="text-right">Invoice PTR</th>
                    <th className="text-right">GST-Incl.</th>
                    <th className="text-right text-[#17191c]">Net Landed</th>
                    <th className="text-right">PTC / MRP</th>
                    <th className="text-right">Qty</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <div className="font-semibold text-[#17191c]">{r.brand_name}</div>
                        <div className="text-xs text-[#777b86]">{r.generic_salt}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {CATEGORY_LABELS.en[r.category]} · {r.pack_size}
                        </div>
                      </td>
                      <td className="font-mono-num text-xs whitespace-nowrap">
                        <div className="font-semibold text-[#17191c]">{r.batch_no}</div>
                        <div className="text-slate-500">{formatDateShort(r.expiry_date)}</div>
                      </td>
                      <td className="text-right font-mono-num text-xs text-[#777b86]">{formatInr(r.invoice_ptr)}</td>
                      <td className="text-right font-mono-num text-xs text-[#777b86]">{formatInr(r.gst_inclusive_ptr)}</td>
                      <td className="text-right font-mono-num font-bold text-[#17191c]">
                        {formatInr(r.net_effective_ptr)}
                      </td>
                      <td className="text-right font-mono-num text-xs whitespace-nowrap">
                        <div className="font-semibold text-[#17191c]">{formatInr(r.ptc_price)}</div>
                        <div className="text-slate-500">MRP {formatInr(r.mrp)}</div>
                      </td>
                      <td className="text-right font-mono-num font-bold text-[#17191c]">{r.quantity_available}</td>
                      <td>
                        {r.is_expired_quarantined ? (
                          <span className="pill-badge pill-rose">Expired</span>
                        ) : r.quantity_available === 0 ? (
                          <span className="pill-badge pill-rose">Out of stock</span>
                        ) : r.quantity_available <= r.low_stock_threshold ? (
                          <span className="pill-badge pill-warn">Low stock</span>
                        ) : (
                          <span className="pill-badge pill-ok">In stock</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleDelete(r.id)}
                          className="text-xs font-semibold text-[#5d2a1a] hover:underline"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modern Slide-Over Drawer for Batch Editing */}
      <AnimatedDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Add or update batch lot"
        subtitle="PostgreSQL trigger recomputes GST-Inclusive and Net Landed PTR automatically."
      >
        <form onSubmit={handleSaveBatch} className="space-y-4">
          {errorMsg && (
            <div role="alert" className="rounded-lg border border-[#e8bfa4] bg-[#fbe1d1] p-3 text-xs font-semibold text-[#5d2a1a]">
              {errorMsg}
            </div>
          )}

          {/* Live 3-Tier PTR Summary */}
          <div className="credential-card p-4 space-y-2">
            <div className="text-[11px] font-semibold text-[#ececec]">
              Live Net Landed PTR preview
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono-num">
              <div>
                <div className="text-[10px] text-white/70 font-sans">Invoice PTR</div>
                <div className="text-sm font-semibold">{formatInr(ptrPreview.invoicePtr)}</div>
              </div>
              <div>
                <div className="text-[10px] text-white/70 font-sans">GST-Incl.</div>
                <div className="text-sm font-semibold">{formatInr(ptrPreview.gstInclusivePtr)}</div>
              </div>
              <div>
                <div className="text-[10px] text-[#ececec] font-sans">Net Landed</div>
                <div className="text-base font-bold text-white">{formatInr(ptrPreview.netEffectivePtr)}</div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="f-cat" className="text-xs font-semibold text-slate-700">Category</label>
              <select id="f-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })} className="saas-input">
                <option value="medicine">Medicine</option>
                <option value="medical_device">Medical device</option>
                <option value="surgical_consumable">Surgical consumable</option>
                <option value="nutraceutical">Nutraceutical</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="f-brand" className="text-xs font-semibold text-slate-700">Brand name *</label>
              <input id="f-brand" required value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} className="saas-input" />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="f-salt" className="text-xs font-semibold text-slate-700">Generic salt / formula *</label>
              <input id="f-salt" required value={form.generic_salt} onChange={(e) => setForm({ ...form, generic_salt: e.target.value })} className="saas-input" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-mfg" className="text-xs font-semibold text-slate-700">Manufacturer *</label>
              <input id="f-mfg" required value={form.manufacturer_name} onChange={(e) => setForm({ ...form, manufacturer_name: e.target.value })} className="saas-input" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-pack" className="text-xs font-semibold text-slate-700">Pack size</label>
              <input id="f-pack" value={form.pack_size} onChange={(e) => setForm({ ...form, pack_size: e.target.value })} className="saas-input" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-batch" className="text-xs font-semibold text-slate-700">Batch no. *</label>
              <input id="f-batch" required value={form.batch_no} onChange={(e) => setForm({ ...form, batch_no: e.target.value })} className="saas-input font-mono-num" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-exp" className="text-xs font-semibold text-slate-700">Expiry date *</label>
              <input id="f-exp" type="date" required value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} className="saas-input font-mono-num" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-iptr" className="text-xs font-semibold text-slate-700">Invoice PTR (excl. GST)</label>
              <input id="f-iptr" type="number" step="0.01" min="0" value={form.invoice_ptr} onChange={(e) => setForm({ ...form, invoice_ptr: e.target.value })} className="saas-input font-mono-num" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-gst" className="text-xs font-semibold text-slate-700">GST slab</label>
              <select id="f-gst" value={form.gst_slab} onChange={(e) => setForm({ ...form, gst_slab: e.target.value })} className="saas-input font-mono-num">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="f-td" className="text-xs font-semibold text-slate-700">Trade discount %</label>
              <input id="f-td" type="number" step="0.1" min="0" max="100" value={form.trade_discount_pct} onChange={(e) => setForm({ ...form, trade_discount_pct: e.target.value })} className="saas-input font-mono-num" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label htmlFor="f-spaid" className="text-xs font-semibold text-slate-700">Paid</label>
                <input id="f-spaid" type="number" min="1" value={form.scheme_paid_qty} onChange={(e) => setForm({ ...form, scheme_paid_qty: e.target.value })} className="saas-input font-mono-num" />
              </div>
              <div className="space-y-1">
                <label htmlFor="f-sfree" className="text-xs font-semibold text-slate-700">Free</label>
                <input id="f-sfree" type="number" min="0" value={form.scheme_free_qty} onChange={(e) => setForm({ ...form, scheme_free_qty: e.target.value })} className="saas-input font-mono-num" />
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="f-ptc" className="text-xs font-semibold text-slate-700">PTC (selling price)</label>
              <input id="f-ptc" type="number" step="0.01" min="0" value={form.ptc_price} onChange={(e) => setForm({ ...form, ptc_price: e.target.value })} className="saas-input font-mono-num" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-mrp" className="text-xs font-semibold text-slate-700">MRP</label>
              <input id="f-mrp" type="number" step="0.01" min="0" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} className="saas-input font-mono-num" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-qty" className="text-xs font-semibold text-slate-700">Quantity</label>
              <input id="f-qty" type="number" min="0" value={form.quantity_available} onChange={(e) => setForm({ ...form, quantity_available: e.target.value })} className="saas-input font-mono-num" />
            </div>
            <div className="space-y-1">
              <label htmlFor="f-rack" className="text-xs font-semibold text-slate-700">Rack / shelf</label>
              <input id="f-rack" value={form.rack_location} onChange={(e) => setForm({ ...form, rack_location: e.target.value })} className="saas-input font-mono-num" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => setDrawerOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Save batch"}
            </button>
          </div>
        </form>
      </AnimatedDrawer>
    </DashboardShell>
  );
}
