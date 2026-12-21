import type { MasterMedicineRef, ProductCategory } from "./types";

export interface UpDistrict {
  code: string;
  name_en: string;
  name_hi: string;
  division: string;
}

export const UP_DISTRICTS: UpDistrict[] = [
  { code: "UP-AG", name_en: "Agra", name_hi: "आगरा", division: "Agra" },
  { code: "UP-AL", name_en: "Aligarh", name_hi: "अलीगढ़", division: "Aligarh" },
  { code: "UP-AN", name_en: "Ambedkar Nagar", name_hi: "अम्बेडकर नगर", division: "Ayodhya" },
  { code: "UP-AM", name_en: "Amethi", name_hi: "अमेठी", division: "Ayodhya" },
  { code: "UP-JP", name_en: "Amroha", name_hi: "अमरोहा", division: "Moradabad" },
  { code: "UP-AU", name_en: "Auraiya", name_hi: "औरैया", division: "Kanpur" },
  { code: "UP-AY", name_en: "Ayodhya", name_hi: "अयोध्या", division: "Ayodhya" },
  { code: "UP-AZ", name_en: "Azamgarh", name_hi: "आजमगढ़", division: "Azamgarh" },
  { code: "UP-BG", name_en: "Baghpat", name_hi: "बागपत", division: "Meerut" },
  { code: "UP-BH", name_en: "Bahraich", name_hi: "बहराइच", division: "Devipatan" },
  { code: "UP-BL", name_en: "Ballia", name_hi: "बलिया", division: "Azamgarh" },
  { code: "UP-BP", name_en: "Balrampur", name_hi: "बलरामपुर", division: "Devipatan" },
  { code: "UP-BN", name_en: "Banda", name_hi: "बांदा", division: "Chitrakoot" },
  { code: "UP-BB", name_en: "Barabanki", name_hi: "बाराबंकी", division: "Ayodhya" },
  { code: "UP-BR", name_en: "Bareilly", name_hi: "बरेली", division: "Bareilly" },
  { code: "UP-BS", name_en: "Basti", name_hi: "बस्ती", division: "Basti" },
  { code: "UP-SR", name_en: "Bhadohi", name_hi: "भदोही", division: "Mirzapur" },
  { code: "UP-BI", name_en: "Bijnor", name_hi: "बिजनौर", division: "Moradabad" },
  { code: "UP-BD", name_en: "Budaun", name_hi: "बदायूं", division: "Bareilly" },
  { code: "UP-BU", name_en: "Bulandshahr", name_hi: "बुलंदशहर", division: "Meerut" },
  { code: "UP-CD", name_en: "Chandauli", name_hi: "चंदौली", division: "Varanasi" },
  { code: "UP-CT", name_en: "Chitrakoot", name_hi: "चित्रकूट", division: "Chitrakoot" },
  { code: "UP-DE", name_en: "Deoria", name_hi: "देवरिया", division: "Gorakhpur" },
  { code: "UP-ET", name_en: "Etah", name_hi: "एटा", division: "Aligarh" },
  { code: "UP-EW", name_en: "Etawah", name_hi: "इटावा", division: "Kanpur" },
  { code: "UP-FR", name_en: "Farrukhabad", name_hi: "फर्रुखाबाद", division: "Kanpur" },
  { code: "UP-FT", name_en: "Fatehpur", name_hi: "फतेहपुर", division: "Prayagraj" },
  { code: "UP-FI", name_en: "Firozabad", name_hi: "फिरोजाबाद", division: "Agra" },
  { code: "UP-GB", name_en: "Gautam Buddha Nagar (Noida)", name_hi: "गौतम बुद्ध नगर (नोएडा)", division: "Meerut" },
  { code: "UP-GZ", name_en: "Ghaziabad", name_hi: "गाजियाबाद", division: "Meerut" },
  { code: "UP-GP", name_en: "Ghazipur", name_hi: "गाजीपुर", division: "Varanasi" },
  { code: "UP-GN", name_en: "Gonda", name_hi: "गोंडा", division: "Devipatan" },
  { code: "UP-GR", name_en: "Gorakhpur", name_hi: "गोरखपुर", division: "Gorakhpur" },
  { code: "UP-HM", name_en: "Hamirpur", name_hi: "हमीरपुर", division: "Chitrakoot" },
  { code: "UP-HA", name_en: "Hapur", name_hi: "हापुड़", division: "Meerut" },
  { code: "UP-HR", name_en: "Hardoi", name_hi: "हरदोई", division: "Lucknow" },
  { code: "UP-HT", name_en: "Hathras", name_hi: "हाथरस", division: "Aligarh" },
  { code: "UP-JL", name_en: "Jalaun", name_hi: "जालौन", division: "Jhansi" },
  { code: "UP-JU", name_en: "Jaunpur", name_hi: "जौनपुर", division: "Varanasi" },
  { code: "UP-JH", name_en: "Jhansi", name_hi: "झांसी", division: "Jhansi" },
  { code: "UP-KJ", name_en: "Kannauj", name_hi: "कन्नौज", division: "Kanpur" },
  { code: "UP-KD", name_en: "Kanpur Dehat", name_hi: "कानपुर देहात", division: "Kanpur" },
  { code: "UP-KN", name_en: "Kanpur Nagar", name_hi: "कानपुर नगर", division: "Kanpur" },
  { code: "UP-KR", name_en: "Kasganj", name_hi: "कासगंज", division: "Aligarh" },
  { code: "UP-KS", name_en: "Kaushambi", name_hi: "कौशाम्बी", division: "Prayagraj" },
  { code: "UP-KU", name_en: "Kushinagar", name_hi: "कुशीनगर", division: "Gorakhpur" },
  { code: "UP-LK", name_en: "Lakhimpur Kheri", name_hi: "लखीमपुर खीरी", division: "Lucknow" },
  { code: "UP-LA", name_en: "Lalitpur", name_hi: "ललितपुर", division: "Jhansi" },
  { code: "UP-LU", name_en: "Lucknow", name_hi: "लखनऊ", division: "Lucknow" },
  { code: "UP-MG", name_en: "Maharajganj", name_hi: "महराजगंज", division: "Gorakhpur" },
  { code: "UP-MH", name_en: "Mahoba", name_hi: "महोबा", division: "Chitrakoot" },
  { code: "UP-MP", name_en: "Mainpuri", name_hi: "मैनपुरी", division: "Agra" },
  { code: "UP-MT", name_en: "Mathura", name_hi: "मथुरा", division: "Agra" },
  { code: "UP-MB", name_en: "Mau", name_hi: "मऊ", division: "Azamgarh" },
  { code: "UP-ME", name_en: "Meerut", name_hi: "मेरठ", division: "Meerut" },
  { code: "UP-MI", name_en: "Mirzapur", name_hi: "मिर्जापुर", division: "Mirzapur" },
  { code: "UP-MO", name_en: "Moradabad", name_hi: "मुरादाबाद", division: "Moradabad" },
  { code: "UP-MU", name_en: "Muzaffarnagar", name_hi: "मुजफ्फरनगर", division: "Saharanpur" },
  { code: "UP-PI", name_en: "Pilibhit", name_hi: "पीलीभीत", division: "Bareilly" },
  { code: "UP-PR", name_en: "Pratapgarh", name_hi: "प्रतापगढ़", division: "Prayagraj" },
  { code: "UP-PY", name_en: "Prayagraj", name_hi: "प्रयागराज", division: "Prayagraj" },
  { code: "UP-RB", name_en: "Rae Bareli", name_hi: "रायबरेली", division: "Lucknow" },
  { code: "UP-RA", name_en: "Rampur", name_hi: "रामपुर", division: "Moradabad" },
  { code: "UP-SA", name_en: "Saharanpur", name_hi: "सहारनपुर", division: "Saharanpur" },
  { code: "UP-SM", name_en: "Sambhal", name_hi: "संभल", division: "Moradabad" },
  { code: "UP-SK", name_en: "Sant Kabir Nagar", name_hi: "संत कबीर नगर", division: "Basti" },
  { code: "UP-SJ", name_en: "Shahjahanpur", name_hi: "शाहजहांपुर", division: "Bareilly" },
  { code: "UP-SH", name_en: "Shamli", name_hi: "शामली", division: "Saharanpur" },
  { code: "UP-SV", name_en: "Shravasti", name_hi: "श्रावस्ती", division: "Devipatan" },
  { code: "UP-SN", name_en: "Siddharthnagar", name_hi: "सिद्धार्थनगर", division: "Basti" },
  { code: "UP-SI", name_en: "Sitapur", name_hi: "सीतापुर", division: "Lucknow" },
  { code: "UP-SO", name_en: "Sonbhadra", name_hi: "सोनभद्र", division: "Mirzapur" },
  { code: "UP-SU", name_en: "Sultanpur", name_hi: "सुल्तानपुर", division: "Ayodhya" },
  { code: "UP-UN", name_en: "Unnao", name_hi: "उन्नाव", division: "Lucknow" },
  { code: "UP-VA", name_en: "Varanasi", name_hi: "वाराणसी", division: "Varanasi" },
];

export type TargetFieldKey =
  | "brand_name"
  | "generic_salt"
  | "category"
  | "pack_size"
  | "manufacturer_name"
  | "batch_no"
  | "expiry_date"
  | "invoice_ptr"
  | "gst_slab"
  | "trade_discount_pct"
  | "scheme_paid_qty"
  | "scheme_free_qty"
  | "ptc_price"
  | "mrp"
  | "quantity_available"
  | "rack_location";

export const FIELD_ALIASES: Record<TargetFieldKey, string[]> = {
  brand_name: ["item name", "itemname", "brand", "brand name", "product", "medicine", "description", "particulars"],
  generic_salt: ["salt", "generic", "generic salt", "composition", "formula", "molecule"],
  category: ["category", "type", "group", "item group", "dept"],
  pack_size: ["pack", "pack size", "packing", "unit", "pkg"],
  manufacturer_name: ["mfg", "manufacturer", "company", "comp", "marketer", "make"],
  batch_no: ["batch", "batch no", "batch_no", "lot", "lot no"],
  expiry_date: ["exp", "expiry", "expiry date", "exp date", "exp_dt"],
  invoice_ptr: ["ptr", "p.t.r", "purchase rate", "pur rate", "invoice ptr", "cost", "rate"],
  gst_slab: ["gst", "gst%", "gst slab", "tax", "tax%", "igst"],
  trade_discount_pct: ["td", "td%", "trade disc", "disc%", "discount"],
  scheme_paid_qty: ["scheme paid", "paid qty", "sch paid"],
  scheme_free_qty: ["free", "free qty", "scheme free", "sch free"],
  ptc_price: ["ptc", "p.t.c", "sale rate", "selling price", "srate", "bill rate"],
  mrp: ["mrp", "m.r.p", "max retail price"],
  quantity_available: ["qty", "quantity", "stock", "closing", "bal qty", "balance", "cl qty"],
  rack_location: ["rack", "shelf", "location", "bin"],
};

export function autoMapHeaders(headers: string[]): Partial<Record<TargetFieldKey, string>> {
  const mapping: Partial<Record<TargetFieldKey, string>> = {};
  const normalized = headers.map((h) => ({
    raw: h,
    clean: h.toLowerCase().replace(/[^a-z0-9% ]+/g, " ").replace(/\s+/g, " ").trim(),
  }));

  (Object.keys(FIELD_ALIASES) as TargetFieldKey[]).forEach((field) => {
    const aliases = FIELD_ALIASES[field];
    const exact = normalized.find((h) => aliases.includes(h.clean));
    if (exact) {
      mapping[field] = exact.raw;
      return;
    }
    const partial = normalized.find((h) =>
      aliases.some((alias) => alias.length >= 3 && h.clean.includes(alias))
    );
    if (partial && !Object.values(mapping).includes(partial.raw)) {
      mapping[field] = partial.raw;
    }
  });
  return mapping;
}

export function detectErpPreset(headers: string[]): string {
  const joined = headers.join(" ").toLowerCase();
  if (joined.includes("itemname") || joined.includes("cl qty") || joined.includes("p.t.r")) return "marg_erp";
  if (joined.includes("particulars") && joined.includes("closing")) return "tally";
  if (joined.includes("item name") && joined.includes("bal qty")) return "busy";
  if (joined.includes("sale rate") && joined.includes("purchase rate")) return "vyapar";
  return "custom";
}

export function parseExpiryDate(raw: unknown): string | null {
  if (raw === null || raw === undefined || raw === "") return null;
  if (typeof raw === "number" && raw > 25000 && raw < 80000) {
    // Excel serial date epoch (1899-12-30)
    const utc = new Date(Date.UTC(1899, 11, 30) + raw * 86400000);
    return utc.toISOString().slice(0, 10);
  }
  const s = String(raw).trim();
  if (!s) return null;

  // YYYY-MM-DD
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m) {
    return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  }

  // DD-MM-YYYY or DD/MM/YYYY
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (m) {
    return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }

  // MM/YY or MM-YYYY (last day of month, common in Indian pharmacy bills)
  m = s.match(/^(\d{1,2})[-/](\d{2}|\d{4})$/);
  if (m) {
    const month = parseInt(m[1], 10);
    const yearRaw = parseInt(m[2], 10);
    const year = yearRaw < 100 ? 2000 + yearRaw : yearRaw;
    if (month >= 1 && month <= 12) {
      const lastDay = new Date(year, month, 0).getDate();
      return `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    }
  }

  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return null;
}

export function normalizeCategory(raw: unknown): ProductCategory {
  const s = String(raw ?? "").toLowerCase();
  if (s.includes("device") || s.includes("cannula") || s.includes("catheter") || s.includes("stent") || s.includes("monitor")) {
    return "medical_device";
  }
  if (s.includes("surg") || s.includes("glove") || s.includes("syringe") || s.includes("suture") || s.includes("iv set") || s.includes("gauze")) {
    return "surgical_consumable";
  }
  if (s.includes("nutra") || s.includes("supplement") || s.includes("vitamin") || s.includes("protein") || s.includes("calcium")) {
    return "nutraceutical";
  }
  return "medicine";
}

export function matchMasterMedicine(
  brandName: string,
  catalog: MasterMedicineRef[]
): MasterMedicineRef | null {
  const needle = brandName.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!needle) return null;
  const exact = catalog.find(
    (m) => m.brand_name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() === needle
  );
  if (exact) return exact;
  return (
    catalog.find((m) => {
      const hay = m.brand_name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      return needle.includes(hay) || hay.includes(needle);
    }) ?? null
  );
}

export function normalizeGstSlab(raw: unknown): 0 | 5 | 12 | 18 | 28 {
  const n = Number(String(raw ?? "").replace(/[^\d.]/g, ""));
  if (n === 0 || n === 5 || n === 12 || n === 18 || n === 28) return n;
  return 12;
}
