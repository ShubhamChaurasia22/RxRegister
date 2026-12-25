"use client";

import React, { useState } from "react";
import { Camera, CheckCircle2, Smartphone } from "lucide-react";
import type { ProductCategory } from "@/lib/types";

const ESSENTIAL_MEDICINES: Array<{
  brand_name: string;
  generic_salt: string;
  category: ProductCategory;
  pack_size: string;
  manufacturer_name: string;
}> = [
  { brand_name: "Dolo 650", generic_salt: "Paracetamol 650mg", category: "medicine", pack_size: "15 Tabs", manufacturer_name: "Micro Labs" },
  { brand_name: "Azithral 500", generic_salt: "Azithromycin 500mg", category: "medicine", pack_size: "5 Tabs", manufacturer_name: "Alembic" },
  { brand_name: "Augmentin 625 Duo", generic_salt: "Amoxycillin 500mg + Clavulanic Acid 125mg", category: "medicine", pack_size: "10 Tabs", manufacturer_name: "GSK" },
  { brand_name: "Pan 40", generic_salt: "Pantoprazole 40mg", category: "medicine", pack_size: "15 Tabs", manufacturer_name: "Alkem" },
  { brand_name: "Montair LC", generic_salt: "Montelukast 10mg + Levocetirizine 5mg", category: "medicine", pack_size: "15 Tabs", manufacturer_name: "Cipla" },
  { brand_name: "Electral ORS", generic_salt: "Oral Rehydration Salts", category: "medicine", pack_size: "21.8g Sachet", manufacturer_name: "FDC" },
  { brand_name: "Metrogyl 400", generic_salt: "Metronidazole 400mg", category: "medicine", pack_size: "15 Tabs", manufacturer_name: "JB Chemicals" },
  { brand_name: "Accu-Chek Active Strips", generic_salt: "Blood Glucose Test Strips", category: "medical_device", pack_size: "50 Strips", manufacturer_name: "Roche" },
  { brand_name: "Dispovan Syringe 5ml", generic_salt: "Disposable Sterile Syringe", category: "surgical_consumable", pack_size: "1 Unit", manufacturer_name: "HMD" },
  { brand_name: "Shelcal 500", generic_salt: "Calcium 500mg + Vitamin D3", category: "nutraceutical", pack_size: "15 Tabs", manufacturer_name: "Torrent" },
];

export function QuickStockChecklist() {
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const toggleItem = (brand: string) => {
    setSelected((prev) => ({ ...prev, [brand]: !prev[brand] }));
  };

  const handleSaveChecklist = async () => {
    const items = ESSENTIAL_MEDICINES.map((m) => ({
      ...m,
      in_stock: Boolean(selected[m.brand_name]),
    }));
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/inventory/quick-add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; count?: number };
      setMessage(
        res.ok
          ? `Saved ${json.count ?? items.length} items to your live website and updated your weekly compliance timestamp!`
          : json.error || "Could not save quick stock."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRegisterPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("docType", "register_photo");
      const res = await fetch("/api/kyc/upload", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      setMessage(
        res.ok
          ? "Paper register / bill photo uploaded securely to private storage for digitization!"
          : json.error || "Upload failed."
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Smartphone className="w-5 h-5 text-[#0F5C5C] mt-0.5 shrink-0" />
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              No Computer / Village Register Mode (Mobile-First)
            </h2>
            <p className="text-xs text-[#475569]">
              No Excel or Marg ERP? Tap the medicines you have in stock, or snap a photo of your paper register.
            </p>
          </div>
        </div>
        <label className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer">
          <Camera className="w-4 h-4 text-[#0F5C5C]" />
          {uploadingPhoto ? "Uploading..." : "Upload Paper Register Photo"}
          <input
            type="file"
            accept="image/*,.pdf"
            capture="environment"
            onChange={handleRegisterPhoto}
            className="hidden"
          />
        </label>
      </div>

      {message && (
        <div className="rounded-xl bg-[#DCFCE7] border border-[#15803D]/30 px-4 py-2.5 text-xs font-semibold text-[#15803D]">
          {message}
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {ESSENTIAL_MEDICINES.map((med) => {
          const isOn = Boolean(selected[med.brand_name]);
          return (
            <button
              key={med.brand_name}
              type="button"
              onClick={() => toggleItem(med.brand_name)}
              className={`rounded-xl border p-3 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                isOn ? "border-[#0F5C5C] bg-[#F0FDFA]" : "border-[#E2E8F0] hover:border-[#94A3B8]"
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F172A]">{med.brand_name}</div>
                <div className="text-[11px] text-[#64748B] truncate">{med.generic_salt}</div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shrink-0 ${
                  isOn ? "bg-[#0F5C5C] text-white" : "bg-[#F1F5F9] text-[#64748B]"
                }`}
              >
                {isOn && <CheckCircle2 className="w-3 h-3" />}
                {isOn ? "In Stock" : "Tap to Mark"}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleSaveChecklist}
        disabled={saving}
        className="rounded-full bg-[#0F5C5C] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0B4646] cursor-pointer disabled:opacity-60"
      >
        {saving ? "Publishing Stock..." : "Publish Quick Stock to Live Website"}
      </button>
    </section>
  );
}
