/**
 * Single source of truth for UP FSDA Circular FSDA/OC/2026-27/3208 requirements:
 * - What must appear inside the public QR webpage
 * - What must physically sit on the billing counter
 * - Full 15-point Drug Inspector checklist with plain meanings, risks, fixes, and doubt resolutions
 */

export interface InspectionPoint {
  id: number;
  title: string;
  appliesTo: "All Pharmacies" | "Hospital Only";
  plainMeaning: string;
  whyChecked: string;
  howToFix: string;
  commonDoubt: string;
  resolution: string;
}

export interface RequirementItem {
  label: string;
  detail: string;
  scope: "All Pharmacies" | "Hospital Only";
}

export const QR_PAGE_MUST_SHOW: RequirementItem[] = [
  {
    label: "Exact Legal Firm Name",
    detail: "Must match Form 20 & Form 21 Drug Licences verbatim (not just a nickname or signboard short form).",
    scope: "All Pharmacies",
  },
  {
    label: "Form 20 & Form 21 Licence Numbers + Validity",
    detail: "Both retail non-biological (Form 20) and Schedule C/C1 (Form 21) licence numbers with unexpired validity dates.",
    scope: "All Pharmacies",
  },
  {
    label: "Licensed Premises Address & Timings",
    detail: "Full shop/hospital address matching the premises schedule on the licence, plus operating hours.",
    scope: "All Pharmacies",
  },
  {
    label: "On-Duty Pharmacist Name, UPSPC Reg. No. & Passport Photo",
    detail: "Clear front-facing photo and UP State Pharmacy Council registration of the pharmacist physically supervising dispensing.",
    scope: "All Pharmacies",
  },
  {
    label: "Weekly Stock List + Timestamp (≤ 7 Days)",
    detail: "Searchable availability status (In Stock / Low Stock / Out of Stock) with an IST timestamp updated within the last 7 calendar days.",
    scope: "All Pharmacies",
  },
  {
    label: "Zero Login / Zero OTP / Zero App Wall",
    detail: "Opening the QR URL on any phone camera must return the full page directly in under 3 seconds without asking for phone number or signup.",
    scope: "All Pharmacies",
  },
  {
    label: "4 Mandatory Product Categories",
    detail: "Must list Medicines, Medical Devices, Surgical Consumables (IV sets, gloves, catheters), and Nutraceuticals.",
    scope: "Hospital Only",
  },
  {
    label: "Generic Salt, Brand, Manufacturer, Net Landed PTR & PTC",
    detail: "Every active item must show composition, brand & pack, manufacturer, procurement price (PTR incl. GST), selling price (PTC), and MRP.",
    scope: "Hospital Only",
  },
];

export const COUNTER_MUST_HAVE: RequirementItem[] = [
  {
    label: "Tabletop A5/A4 QR Code Standee (Customer-Facing)",
    detail: "Placed visibly at eye level on the customer side of the billing counter, not hidden behind glass or tucked on a back wall.",
    scope: "All Pharmacies",
  },
  {
    label: "Printed Human-Readable URL Below QR",
    detail: "If a phone camera struggles to scan in dim light, patients and inspectors must be able to type the exact short URL.",
    scope: "All Pharmacies",
  },
  {
    label: "PvPI Adverse Drug Reaction Helpline",
    detail: "Display 1800-180-3024 clearly on the standee footer for pharmacovigilance reporting.",
    scope: "All Pharmacies",
  },
  {
    label: "On-Duty Registered Pharmacist Present",
    detail: "Under Rule 65(2), dispensing must occur under personal supervision of the registered pharmacist shown on the QR page.",
    scope: "All Pharmacies",
  },
  {
    label: "Chronological Purchase Invoices & Schedule H1 Register",
    detail: "Keep supplier bills and Schedule H1/cash-credit memos ready for physical inspection under Rule 65(3).",
    scope: "All Pharmacies",
  },
];

export const FSDA_INSPECTION_POINTS: InspectionPoint[] = [
  {
    id: 1,
    title: "Counter QR standee and URL visibly displayed",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "Your scannable QR code and full website link must sit right on the customer side of the billing counter where anyone can scan it before paying.",
    whyChecked:
      "Circular FSDA/OC/2026-27/3208 mandates upfront transparency before billing, not hidden after payment.",
    howToFix:
      "Download your A5 or A4 PDF from QR Standee PDF, print it, place it in an acrylic tabletop standee on your cash counter, and upload a placement photo in Licence Documents.",
    commonDoubt: "Can I just print the QR on paper bills instead of keeping a standee?",
    resolution:
      "No. Printing the QR only on paper receipts shows it after the customer has already paid, which fails field inspection.",
  },
  {
    id: 2,
    title: "QR opens cleanly with zero login, OTP, or app wall",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "Any ordinary smartphone camera scanning your QR must open the page directly over mobile data without asking for login, phone number, OTP, or app install.",
    whyChecked:
      "Inspectors and patients cannot be forced to register accounts just to verify a pharmacy licence or medicine rate.",
    howToFix:
      "Test your own QR link in an Incognito browser window on mobile data (not Wi-Fi) and confirm the full licence header and stock load directly.",
    commonDoubt: "Can I use my WhatsApp Business catalog, Instagram, or Facebook page?",
    resolution:
      "No. Social profiles and WhatsApp catalogs do not provide structured Form 20/21 fields, weekly timestamps, or searchable stock/PTR tables.",
  },
  {
    id: 3,
    title: "Legal Firm Name matches Form 20 and Form 21 verbatim",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "The store name printed at the top of your public QR page must match the exact registered legal name printed on your Drug Licence certificate.",
    whyChecked:
      "Mismatch between signboard nickname and licensed firm name slows down verification and triggers show-cause queries.",
    howToFix:
      "Copy the exact spelling (including Pvt. Ltd., Enterprises, or Medical Store suffix) from your Form 20 PDF into onboarding or store settings.",
    commonDoubt: "My shop signboard uses a shorter catchy name — which one should appear?",
    resolution:
      "Always show the exact legal name from Form 20/21 in the compliance header. You can keep a clean display subtitle if needed.",
  },
  {
    id: 4,
    title: "Form 20 and Form 21 licence numbers & expiry dates are valid",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "Both licence numbers (Form 20 for general drugs, Form 21 for Schedule C/C1 biologicals) must be accurate and currently unexpired.",
    whyChecked:
      "Operating on an expired or misquoted licence violates Section 18(c) of the Drugs & Cosmetics Act, 1940.",
    howToFix:
      "Enter both licence numbers and exact expiry dates inside Compliance Center -> Licence Documents and upload clear scans for verification.",
    commonDoubt: "What if my renewal is applied and pending?",
    resolution:
      "Upload your renewal fee receipt/acknowledgement alongside the existing licence scan so an inspector immediately sees proof of active renewal.",
  },
  {
    id: 5,
    title: "Licensed premises address matches Drug Licence verbatim",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "The shop/hospital floor, building, plot number, locality, district, and PIN code on your QR page must match the physical address on your licence.",
    whyChecked:
      "Inspectors verify that medicines are dispensed only from the approved licensed premises.",
    howToFix:
      "Check your Form 20 premises schedule and copy the exact plot/shop number, road, UP district, and 6-digit PIN code.",
    commonDoubt: "We shifted counters inside the same hospital building — do we update?",
    resolution:
      "Yes. Any change in floor, wing, or room number must match your endorsed licence premises.",
  },
  {
    id: 6,
    title: "Registered pharmacist name and UPSPC registration number",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "The full name and valid UP State Pharmacy Council (UPSPC) registration number of your appointed pharmacist must be clearly displayed.",
    whyChecked:
      "Prevents ghost or unverified staffing under Rule 65(2) of the Drugs Rules, 1945.",
    howToFix:
      "Add every full-time and shift pharmacist in Compliance Center -> Pharmacists & Photo with their UPSPC number and validity date.",
    commonDoubt: "Can the same pharmacist registration number be listed at two active shops?",
    resolution:
      "No. Our Duplicate UPSPC Guard flags duplicate numbers automatically to prevent licence suspension risks.",
  },
  {
    id: 7,
    title: "Passport photo of the currently on-duty pharmacist",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "A clear, front-facing passport-size photograph of the pharmacist currently on shift must appear beside their name and UPSPC number.",
    whyChecked:
      "Allows inspectors and patients to visually confirm the qualified person is physically present at the counter.",
    howToFix:
      "Upload a clear JPG, PNG, or WebP photo (under 2 MB) inside Pharmacists & Photo and toggle Mark On Duty whenever shifts change.",
    commonDoubt: "We have two pharmacists on morning and evening shifts — whose photo shows?",
    resolution:
      "Use the 1-tap Mark On Duty switch at shift handover so the public QR page always matches whoever is physically at the counter.",
  },
  {
    id: 8,
    title: "Stock updated within the last 7 calendar days (≤ 168 hours)",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "Your public QR page must display a fresh 'Last Stock Updated' timestamp that is never older than 7 calendar days.",
    whyChecked:
      "A one-time static website goes stale quickly and fails repeat inspections.",
    howToFix:
      "Upload your weekly Marg/Busy/Tally Excel export — or if nothing changed this week, click Confirm Stock Unchanged in Overview & Alerts.",
    commonDoubt: "What if our shop was closed or had almost no movement this week?",
    resolution:
      "Use the 1-tap Confirm Stock Unchanged button to log an honest timestamped attestation without re-uploading a blank spreadsheet.",
  },
  {
    id: 9,
    title: "Five random shelf medicines match public QR availability",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "When an inspector picks 5 random boxes from your shelf and searches them on your QR page, the availability status should match reality.",
    whyChecked:
      "Confirms your digital stock list is genuinely maintained and not a fake dummy file.",
    howToFix:
      "Sync fresh exports from your billing software regularly and mark depleted items Out of Stock promptly.",
    commonDoubt: "What if one item just sold out 10 minutes before inspection?",
    resolution:
      "Inspectors understand minor same-day sales variance when your billing memo matches and your overall catalog timestamp is fresh.",
  },
  {
    id: 10,
    title: "Hospital tier covers all 4 mandatory product categories",
    appliesTo: "Hospital Only",
    plainMeaning:
      "Hospital and in-patient pharmacies must include Medicines, Medical Devices, Surgical Consumables, and Nutraceuticals — not just tablets.",
    whyChecked:
      "High markups often occur on disposables like IV sets, cannulas, gloves, stents, and supplements.",
    howToFix:
      "Ensure your Excel sheet includes category tags for devices, surgical consumables, and nutraceuticals alongside medicines.",
    commonDoubt: "I am a standalone retail chemist — does this require me to expose prices?",
    resolution:
      "No. Standalone retail chemists use Retail Mode, where all PTR, PTC, and MRP columns are stripped completely from the public QR page.",
  },
  {
    id: 11,
    title: "Hospital tier displays generic salt, brand, and manufacturer",
    appliesTo: "Hospital Only",
    plainMeaning:
      "Every item row must clearly name the active salt composition, trade brand name (with pack size), and legal manufacturer/marketer.",
    whyChecked:
      "Lets patients compare identical molecules fairly and supports Section 18A supply-chain traceability.",
    howToFix:
      "Map your Comp/Salt, ItemName, and Mfg columns during Excel import so every published row stays complete.",
    commonDoubt: "What if my Marg export omits the salt name on a few items?",
    resolution:
      "Review flagged rows during import preview and fill missing salt compositions before publishing.",
  },
  {
    id: 12,
    title: "Hospital tier PTR & PTC match purchase invoices and bills",
    appliesTo: "Hospital Only",
    plainMeaning:
      "Net Landed PTR (Incl. GST) on your public QR table must reflect actual procurement cost, and PTC must match what you bill the patient (PTC ≤ MRP).",
    whyChecked:
      "Directly addresses UP FSDA's investigation into excessive institutional markups between buying rate and billed price.",
    howToFix:
      "Import accurate Invoice PTR, GST%, Trade Discount%, and Free Scheme Qty so Net Landed PTR calculates cleanly with an 'Incl. GST' label.",
    commonDoubt: "Does PTR include GST or exclude GST?",
    resolution:
      "We store all three internally (Invoice PTR, GST-Inclusive PTR, and Net Effective PTR) and display Net Landed PTR with an explicit 'Incl. GST' tag.",
  },
  {
    id: 13,
    title: "Separate URL and QR code for each licensed physical branch",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "If you run 2 or more outlets, each licensed premises needs its own dedicated QR URL, licence numbers, pharmacist, and stock list.",
    whyChecked:
      "Under the Drugs & Cosmetics Act, licences are issued per physical premises — never per brand logo.",
    howToFix:
      "Create one branch record per physical shop (e.g. /branch-gomtinagar and /branch-aminabad) and print each branch's unique standee.",
    commonDoubt: "Can a chain put one common QR code at all branches?",
    resolution:
      "No. One shared QR mixes licences and pharmacists across premises and fails inspection.",
  },
  {
    id: 14,
    title: "Chronological purchase invoices & Schedule H1 memos ready",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "Keep supplier purchase bills and Schedule H1 / patient cash-credit memos filed chronologically so they can be verified immediately under Rule 65(3).",
    whyChecked:
      "Inspectors cross-check digital PTR entries against original distributor invoices on the spot.",
    howToFix:
      "Maintain physical or clean digital folders sorted by month and invoice date matching your current batch records.",
    commonDoubt: "Does RxRegister UP replace physical Rule 65(3) records?",
    resolution:
      "No. Your QR page complements — not replaces — your statutory purchase bills and Schedule H1 prescription registers.",
  },
  {
    id: 15,
    title: "Historical weekly stock update log proves continuous compliance",
    appliesTo: "All Pharmacies",
    plainMeaning:
      "Keep an unbroken append-only audit log showing when stock was updated every week (targeting 52 weeks of history).",
    whyChecked:
      "Shows the inspector ongoing compliance habit rather than a rushed update done only on inspection day.",
    howToFix:
      "Every Excel upload and 1-tap attestation automatically logs an IST timestamp. Export your formula-safe CSV from Compliance Center -> Audit Log anytime.",
    commonDoubt: "Can an old timestamp in the log be edited or backdated?",
    resolution:
      "No. Audit logs are append-only so they remain trustworthy during Drug Inspector review.",
  },
];
