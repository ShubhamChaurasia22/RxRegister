/**
 * Exact PTR calculation mirroring PostgreSQL trigger `compute_batch_ptr_fields`.
 * All three tiers are stored internally:
 *  - invoice_ptr: Raw distributor invoice rate per pack (excl. GST, before trade discount & scheme)
 *  - gst_inclusive_ptr: invoice_ptr * (1 + gst_slab / 100)
 *  - net_effective_ptr: Net Landed PTR (Incl. GST + trade discount + free scheme goods)
 */
export interface PtrCalculationInput {
  invoicePtr: number;
  gstSlab: number;
  tradeDiscountPct: number;
  schemePaidQty: number;
  schemeFreeQty: number;
}

export interface PtrCalculationResult {
  invoicePtr: number;
  gstInclusivePtr: number;
  netEffectivePtr: number;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculatePtrTiers(input: PtrCalculationInput): PtrCalculationResult {
  const invoicePtr = Math.max(0, Number(input.invoicePtr) || 0);
  const gstSlab = Math.max(0, Number(input.gstSlab) || 0);
  const tdPct = Math.min(100, Math.max(0, Number(input.tradeDiscountPct) || 0));
  const paidQty = Math.max(1, Number(input.schemePaidQty) || 1);
  const freeQty = Math.max(0, Number(input.schemeFreeQty) || 0);

  const afterTd = invoicePtr * (1 - tdPct / 100);
  const schemeFactor = paidQty / (paidQty + freeQty);
  const gstMultiplier = 1 + gstSlab / 100;

  return {
    invoicePtr: round2(invoicePtr),
    gstInclusivePtr: round2(invoicePtr * gstMultiplier),
    netEffectivePtr: round2(afterTd * schemeFactor * gstMultiplier),
  };
}

export function formatInr(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || Number.isNaN(Number(amount))) {
    return "₹0.00";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function formatIstDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function getDaysSince(iso: string): number {
  const diffMs = Date.now() - new Date(iso).getTime();
  return Math.max(0, diffMs / (1000 * 60 * 60 * 24));
}

export function getPublicBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return "https://byop-beige.vercel.app";
}

export function buildCanonicalQrUrl(slug: string): string {
  return `${getPublicBaseUrl()}/${encodeURIComponent(slug)}`;
}

export function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
